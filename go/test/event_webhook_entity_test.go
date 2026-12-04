package sdktest

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	sdk "github.com/voxgig-sdk/edgetier-sdk/go"
	"github.com/voxgig-sdk/edgetier-sdk/go/core"

	vs "github.com/voxgig-sdk/edgetier-sdk/go/utility/struct"
)

// main.kit.test.live.strict is true (the default is true): a live
// request that fails, or a live test missing an input it needs,
// fails the test.
// An account with no record for a test to read skips it either way.
const event_webhookEntityLiveStrict = true


type event_webhookFailHook struct {
	sdk.BaseFeature
	unexpected int
}

func (f *event_webhookFailHook) PreSpec(ctx *sdk.Context) {
	panic("event_webhook hook failed")
}

func (f *event_webhookFailHook) PreUnexpected(ctx *sdk.Context) {
	f.unexpected++
}

func TestEventWebhookEntity(t *testing.T) {
	t.Run("instance", func(t *testing.T) {
		testsdk := sdk.TestSDK(nil, nil)
		ent := testsdk.EventWebhook(nil)
		if ent == nil {
			t.Fatal("expected non-nil EventWebhookEntity")
		}
	})

	// The entity Stream(action, ...) method runs the op pipeline and
	// returns a channel over result items. With the streaming feature active it
	// yields the feature's incremental output; otherwise it falls back to the
	// materialised list so Stream always yields.
	t.Run("stream", func(t *testing.T) {
		seed := map[string]any{
			"entity": map[string]any{
				"event_webhook": map[string]any{
					"s1": map[string]any{"id": "s1"},
					"s2": map[string]any{"id": "s2"},
					"s3": map[string]any{"id": "s3"},
				},
			},
		}

		// Fallback: streaming inactive -> yields the materialised list items.
		base := sdk.TestSDK(seed, nil)
		var seen []any
		for si := range base.EventWebhook(nil).Stream("list", nil, nil) {
			if si.Err != nil {
				t.Fatalf("stream failed: %v", si.Err)
			}
			seen = append(seen, si.Item)
		}
		if len(seen) != 3 {
			t.Fatalf("expected 3 streamed items, got %d", len(seen))
		}

		// Inbound: streaming active -> yields each item from the feature iterator.
		hasStreaming := false
		if fm, ok := core.SharedConfig()["feature"].(map[string]any); ok {
			_, hasStreaming = fm["streaming"]
		}
		if hasStreaming {
			streamSdk := sdk.TestSDK(seed, map[string]any{
				"feature": map[string]any{"streaming": map[string]any{"active": true}},
			})
			var got []any
			for si := range streamSdk.EventWebhook(nil).Stream("list", nil, nil) {
				if si.Err != nil {
					t.Fatalf("stream failed: %v", si.Err)
				}
				if sub, ok := si.Item.([]any); ok {
					got = append(got, sub...)
				} else {
					got = append(got, si.Item)
				}
			}
			if len(got) != 3 {
				t.Fatalf("expected 3 items via streaming feature, got %d", len(got))
			}
		}
	})

	t.Run("stream-error", func(t *testing.T) {
		offline := map[string]any{"net": map[string]any{"offline": true}}
		var streamerr error
		for si := range sdk.TestSDK(offline, nil).EventWebhook(nil).Stream("list", nil, nil) {
			if si.Err != nil {
				streamerr = si.Err
			}
		}
		if nil == streamerr || !strings.Contains(streamerr.Error(), "offline") {
			t.Fatalf("expected the transport failure as a stream value, got %v", streamerr)
		}

		quiet := map[string]any{"ctrl": map[string]any{"throw": false}}
		for si := range sdk.TestSDK(offline, nil).EventWebhook(nil).Stream("list", nil, quiet) {
			if si.Err != nil {
				t.Fatalf("throw false: expected no error value, got %v", si.Err)
			}
		}

		if fhHasFeature("rbac") {
			denied := sdk.TestSDK(nil, map[string]any{
				"feature": map[string]any{"rbac": map[string]any{"active": true, "deny": true}},
			})
			var denyerr error
			for si := range denied.EventWebhook(nil).Stream("list", nil, nil) {
				if si.Err != nil {
					denyerr = si.Err
				}
			}
			if sdkerr, ok := denyerr.(*core.EdgetierError); !ok || "rbac_denied" != sdkerr.Code {
				t.Fatalf("expected the rbac denial as a stream value, got %v", denyerr)
			}
		}
	})

	t.Run("stream-ctrl", func(t *testing.T) {
		explain := map[string]any{}
		ctrl := map[string]any{"explain": explain}
		for range sdk.TestSDK(nil, nil).EventWebhook(nil).Stream("list", nil, map[string]any{"ctrl": ctrl}) {
		}
		if _, has := ctrl["stream"]; has || 1 != len(ctrl) {
			t.Fatalf("the stream changed the caller's ctrl")
		}
		if 0 == len(explain) {
			t.Fatalf("the caller's explain record was not filled")
		}
	})

	t.Run("unexpected", func(t *testing.T) {
		hook := &event_webhookFailHook{
			BaseFeature: sdk.BaseFeature{Version: "0.0.1", Name: "failhook", Active: true}}
		client := sdk.TestSDK(nil, map[string]any{"extend": []any{hook}})

		_, err := client.EventWebhook(nil).List(nil, nil)
		if nil == err || !strings.Contains(err.Error(), "hook failed") {
			t.Fatalf("expected the hook's failure, got %v", err)
		}
		if 0 == hook.unexpected {
			t.Fatalf("PreUnexpected did not fire")
		}

		fired := hook.unexpected
		if _, err := client.EventWebhook(nil).List(nil, map[string]any{"throw": false}); nil != err {
			t.Fatalf("throw false: expected no error, got %v", err)
		}
		if fired == hook.unexpected {
			t.Fatalf("throw false: PreUnexpected did not fire")
		}
	})

	t.Run("validate", func(t *testing.T) {
		if !fhHasFeature("validate") {
			t.Skip("feature not present in this SDK: validate")
		}
		called := 0
		onInvalid := func(map[string]any) { called++; panic("onInvalid failure") }
		client := sdk.TestSDK(nil, map[string]any{
			"feature": map[string]any{"validate": map[string]any{"active": true, "onInvalid": onInvalid}},
		})
		_, err := client.EventWebhook(nil).List(map[string]any{"cursor": 1}, nil)
		if sdkerr, ok := err.(*core.EdgetierError); !ok || "validate_failed" != sdkerr.Code {
			t.Fatalf("expected validate_failed, got %v", err)
		}
		if 1 != called {
			t.Fatalf("expected onInvalid once, got %d call(s)", called)
		}
	})

	t.Run("basic", func(tt *testing.T) {
		var t testing.TB = tt
		setup := event_webhookBasicSetup(nil)
		// Per-op sdk-test-control.json skip — basic test exercises a flow
		// with multiple ops; skipping any op skips the whole flow.
		_mode := "unit"
		if setup.live {
			_mode = "live"
		}
		for _, _op := range []string{"create", "list", "update", "remove"} {
			if _shouldSkip, _reason := isControlSkipped("entityOp", "event_webhook." + _op, _mode); _shouldSkip {
				if _reason == "" {
					_reason = "skipped via sdk-test-control.json"
				}
				t.Skip(_reason)
				return
			}
		}
		if setup.live && os.Getenv("VOXGIG_GETONLY_GUARD") == "TRUE" {
			t.Log("LIVE STEP {\"id\":\"event_webhook.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks\"}")
			t.Log("LIVE STEP {\"id\":\"event_webhook.update.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}\"}")
			t.Log("LIVE STEP {\"id\":\"event_webhook.remove.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}\"}")
			t.Log("LIVE STEP {\"id\":\"event_webhook.list.4\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}")
		client := setup.client
		_ = client

		// Bootstrap entity data from existing test data (no create step in flow).
		eventWebhookRef01DataRaw := vs.Items(core.ToMapAny(vs.GetPath(setup.data, "existing.event_webhook")))
		var eventWebhookRef01Data map[string]any
		if len(eventWebhookRef01DataRaw) > 0 {
			eventWebhookRef01Data = core.ToMapAny(eventWebhookRef01DataRaw[0][1])
		}
		// Discard guards against Go's unused-var check when the flow's steps
		// happen not to consume the bootstrap data (e.g. list-only flows).
		_ = eventWebhookRef01Data

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookRef01Ent := client.EventWebhook(nil)
		eventWebhookRef01Match := map[string]any{}

		eventWebhookRef01ListResult, err := eventWebhookRef01Ent.List(eventWebhookRef01Match, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		_, eventWebhookRef01ListOk := eventWebhookRef01ListResult.([]any)
		if !eventWebhookRef01ListOk {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookRef01ListResult)
		}

		return
		}

		client := setup.client
		_ = client

		if setup.live {
			livePace()
		}
		// CREATE
		eventWebhookRef01Ent := client.EventWebhook(nil)
		eventWebhookRef01Data := core.ToMapAny(vs.GetProp(
			vs.GetPath(setup.data, []any{"new", "event_webhook"}), "event_webhook_ref01"))

		eventWebhookRef01DataResult, err := eventWebhookRef01Ent.Create(eventWebhookRef01Data, nil)
		if err != nil {
			t.Fatalf("create failed: %v", err)
		}
		eventWebhookRef01Data = core.ToMapAny(entityData(eventWebhookRef01DataResult))
		if eventWebhookRef01Data == nil {
			t.Fatal("expected create result to be a map")
		}
		if eventWebhookRef01Data["eventWebhookId"] == nil {
			t.Fatal("expected created entity to have an id")
		}

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookRef01Match := map[string]any{}

		eventWebhookRef01ListResult, err := eventWebhookRef01Ent.List(eventWebhookRef01Match, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		eventWebhookRef01List, eventWebhookRef01ListOk := eventWebhookRef01ListResult.([]any)
		if !eventWebhookRef01ListOk {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookRef01ListResult)
		}

		foundItem := vs.Select(entityListToData(eventWebhookRef01List), map[string]any{"eventWebhookId": eventWebhookRef01Data["eventWebhookId"]})
		if vs.IsEmpty(foundItem) {
			t.Fatal("expected to find created entity in list")
		}

		if setup.live {
			livePace()
		}
		// UPDATE
		eventWebhookRef01DataUp0Up := map[string]any{
			"id": eventWebhookRef01Data["eventWebhookId"],
		}

		eventWebhookRef01MarkdefUp0Name := "contactEmailAddress"
		eventWebhookRef01MarkdefUp0Value := fmt.Sprintf("Mark01-event_webhook_ref01_%d", setup.now)
		eventWebhookRef01DataUp0Up[eventWebhookRef01MarkdefUp0Name] = eventWebhookRef01MarkdefUp0Value

		eventWebhookRef01ResdataUp0Result, err := eventWebhookRef01Ent.Update(eventWebhookRef01DataUp0Up, nil)
		if err != nil {
			t.Fatalf("update failed: %v", err)
		}
		eventWebhookRef01ResdataUp0 := core.ToMapAny(entityData(eventWebhookRef01ResdataUp0Result))
		if eventWebhookRef01ResdataUp0 == nil {
			t.Fatal("expected update result to be a map")
		}
		if !liveSameId(eventWebhookRef01ResdataUp0["eventWebhookId"], eventWebhookRef01DataUp0Up["id"]) {
			t.Fatal("expected update result id to match")
		}
		if eventWebhookRef01ResdataUp0[eventWebhookRef01MarkdefUp0Name] != eventWebhookRef01MarkdefUp0Value {
			t.Fatalf("expected %s to be updated, got %v", eventWebhookRef01MarkdefUp0Name, eventWebhookRef01ResdataUp0[eventWebhookRef01MarkdefUp0Name])
		}

		if setup.live {
			livePace()
		}
		// REMOVE
		eventWebhookRef01MatchRm0 := map[string]any{
			"id": eventWebhookRef01Data["eventWebhookId"],
		}
		_, err = eventWebhookRef01Ent.Remove(eventWebhookRef01MatchRm0, nil)
		if err != nil {
			t.Fatalf("remove failed: %v", err)
		}

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookRef01MatchRt0 := map[string]any{}

		eventWebhookRef01ListRt0Result, err := eventWebhookRef01Ent.List(eventWebhookRef01MatchRt0, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		eventWebhookRef01ListRt0, eventWebhookRef01ListRt0Ok := eventWebhookRef01ListRt0Result.([]any)
		if !eventWebhookRef01ListRt0Ok {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookRef01ListRt0Result)
		}

		notFoundItem := vs.Select(entityListToData(eventWebhookRef01ListRt0), map[string]any{"eventWebhookId": eventWebhookRef01Data["eventWebhookId"]})
		if !vs.IsEmpty(notFoundItem) {
			t.Fatal("expected removed entity to not be in list")
		}

	})
}

func event_webhookBasicSetup(extra map[string]any) *entityTestSetup {
	loadEnvLocal()

	_, filename, _, _ := runtime.Caller(0)
	dir := filepath.Dir(filename)

	entityDataFile := filepath.Join(dir, "..", "..", ".sdk", "test", "entity", "event_webhook", "EventWebhookTestData.json")

	entityDataSource, err := os.ReadFile(entityDataFile)
	if err != nil {
		panic("failed to read event_webhook test data: " + err.Error())
	}

	var entityData map[string]any
	if err := json.Unmarshal(entityDataSource, &entityData); err != nil {
		panic("failed to parse event_webhook test data: " + err.Error())
	}

	for _, rec := range core.ToMapAny(vs.GetPath(entityData, "existing.event_webhook")) {
		if recMap := core.ToMapAny(rec); recMap != nil && recMap["id"] != nil {
			recMap["eventWebhookId"] = recMap["id"]
		}
	}

	options := map[string]any{}
	options["entity"] = entityData["existing"]

	client := sdk.TestSDK(options, extra)

	// Generate idmap via transform, matching TS pattern.
	idmap, _ := vs.Transform(
		[]any{"event_webhook01", "event_webhook02", "event_webhook03"},
		map[string]any{
			"`$PACK`": []any{"", map[string]any{
				"`$KEY`": "`$COPY`",
				"`$VAL`": []any{"`$FORMAT`", "upper", "`$COPY`"},
			}},
		},
	)

	// Whether *_ENTID supplied the idmap, read before envOverride consumes it:
	// without it, the ids a live flow binds are the fixture's synthetic ones.
	entidEnvRaw := os.Getenv("EDGETIER_TEST_EVENT_WEBHOOK_ENTID")
	idmapOverridden := entidEnvRaw != "" && strings.HasPrefix(strings.TrimSpace(entidEnvRaw), "{")

	env := envOverride(map[string]any{
		"EDGETIER_TEST_EVENT_WEBHOOK_ENTID": idmap,
		"EDGETIER_TEST_LIVE":      "FALSE",
		"EDGETIER_TEST_EXPLAIN":   "FALSE",
		"EDGETIER_APIKEY":         "",
	})

	idmapResolved := core.ToMapAny(env["EDGETIER_TEST_EVENT_WEBHOOK_ENTID"])
	if idmapResolved == nil {
		idmapResolved = core.ToMapAny(idmap)
	}

	if env["EDGETIER_TEST_LIVE"] == "TRUE" {
		// An empty map, not a nil one: Merge returns nil when its last entry
		// is nil, and BasicSetup is normally called with no extras - so a
		// bare nil silently discarded the apikey and server values below.
		extraOpts := extra
		if extraOpts == nil {
			extraOpts = map[string]any{}
		}

		mergedOpts := vs.Merge([]any{
			// liveClientOptions() FIRST, so the generated fields below win:
			// sdk-test-control.json's test.client.options adds to the live
			// client, it does not redirect it.
			liveClientOptions(),
			map[string]any{
				"apikey": env["EDGETIER_APIKEY"],
			},
			extraOpts,
		})
		client = newClient(core.ToMapAny(mergedOpts))
	}

	live := env["EDGETIER_TEST_LIVE"] == "TRUE"
	return &entityTestSetup{
		client:        client,
		data:          entityData,
		idmap:         idmapResolved,
		env:           env,
		explain:       env["EDGETIER_TEST_EXPLAIN"] == "TRUE",
		live:          live,
		syntheticOnly: live && !idmapOverridden,
		now:           time.Now().UnixMilli(),
	}
}
