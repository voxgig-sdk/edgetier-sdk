package sdktest

import (
	"encoding/json"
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
const event_webhook_secretEntityLiveStrict = true


func TestEventWebhookSecretEntity(t *testing.T) {
	t.Run("instance", func(t *testing.T) {
		testsdk := sdk.TestSDK(nil, nil)
		ent := testsdk.EventWebhookSecret(nil)
		if ent == nil {
			t.Fatal("expected non-nil EventWebhookSecretEntity")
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
		_, err := client.EventWebhookSecret(nil).List(map[string]any{"event_webhook_id": 1}, nil)
		if sdkerr, ok := err.(*core.EdgetierError); !ok || "validate_failed" != sdkerr.Code {
			t.Fatalf("expected validate_failed, got %v", err)
		}
		if 1 != called {
			t.Fatalf("expected onInvalid once, got %d call(s)", called)
		}
	})

	t.Run("create-route", func(t *testing.T) {
		client := sdk.TestSDK(nil, nil)
		given := func() map[string]any { return map[string]any{"event_webhook_id": "route101"} }
		dflt := sdk.TestSDK(nil, map[string]any{"params": given()})
		for i, call := range []struct {
			ent  core.EdgetierEntityBase
			data map[string]any
		}{{client.EventWebhookSecret(given()), map[string]any{}}, {client.EventWebhookSecret(nil), given()},
			{dflt.EventWebhookSecret(nil), map[string]any{}}} {
			explain := map[string]any{}
			if _, err := call.ent.Create(call.data, map[string]any{"explain": explain}); err != nil {
				t.Fatalf("create %d: %v", i, err)
			}
			fetchdef, _ := explain["fetchdef"].(map[string]any)
			url, _ := fetchdef["url"].(string)
			for _, val := range []string{"route101"} {
				if !strings.Contains(url, val) {
					t.Fatalf("create %d: %q lacks %q", i, url, val)
				}
			}
		}
	})

	t.Run("direct-route", func(t *testing.T) {
		dflt := sdk.TestSDK(nil, map[string]any{"params": map[string]any{"event_webhook_id": "route101"}})
		fetchdef, err := dflt.Prepare(map[string]any{"path": "/event-webhooks/{event_webhook_id}/secrets", "method": "GET"})
		if err != nil {
			t.Fatalf("prepare: %v", err)
		}
		url, _ := fetchdef["url"].(string)
		for _, val := range []string{"route101"} {
			if !strings.Contains(url, val) {
				t.Fatalf("%q lacks %q", url, val)
			}
		}
	})

	t.Run("basic", func(tt *testing.T) {
		var t testing.TB = tt
		setup := event_webhook_secretBasicSetup(nil)
		// Per-op sdk-test-control.json skip — basic test exercises a flow
		// with multiple ops; skipping any op skips the whole flow.
		_mode := "unit"
		if setup.live {
			_mode = "live"
		}
		for _, _op := range []string{"create", "list", "remove"} {
			if _shouldSkip, _reason := isControlSkipped("entityOp", "event_webhook_secret." + _op, _mode); _shouldSkip {
				if _reason == "" {
					_reason = "skipped via sdk-test-control.json"
				}
				t.Skip(_reason)
				return
			}
		}
		if setup.live && os.Getenv("VOXGIG_GETONLY_GUARD") == "TRUE" {
			t.Log("LIVE STEP {\"id\":\"event_webhook_secret.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets\"}")
			t.Log("LIVE STEP {\"id\":\"event_webhook_secret.remove.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}\"}")
			t.Log("LIVE STEP {\"id\":\"event_webhook_secret.list.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}")
		if setup.live {
			for _, _liveKey := range []string{"event_webhook01"} {
				if setup.syntheticOnly || setup.idmap[_liveKey] == nil {
					liveMiss(t, event_webhook_secretEntityLiveStrict, "Live entity test blocked: needs %s via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID", _liveKey)
				}
			}
		}
		client := setup.client
		_ = client

		// Bootstrap entity data from existing test data (no create step in flow).
		eventWebhookSecretRef01DataRaw := vs.Items(core.ToMapAny(vs.GetPath(setup.data, "existing.event_webhook_secret")))
		var eventWebhookSecretRef01Data map[string]any
		if len(eventWebhookSecretRef01DataRaw) > 0 {
			eventWebhookSecretRef01Data = core.ToMapAny(eventWebhookSecretRef01DataRaw[0][1])
		}
		// Discard guards against Go's unused-var check when the flow's steps
		// happen not to consume the bootstrap data (e.g. list-only flows).
		_ = eventWebhookSecretRef01Data

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookSecretRef01Ent := client.EventWebhookSecret(nil)
		eventWebhookSecretRef01Match := map[string]any{
			"event_webhook_id": setup.idmap["event_webhook01"],
		}

		eventWebhookSecretRef01ListResult, err := eventWebhookSecretRef01Ent.List(eventWebhookSecretRef01Match, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		_, eventWebhookSecretRef01ListOk := eventWebhookSecretRef01ListResult.([]any)
		if !eventWebhookSecretRef01ListOk {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookSecretRef01ListResult)
		}

		return
		}

		if setup.live {
			for _, _liveKey := range []string{"event_webhook01"} {
				if setup.syntheticOnly || setup.idmap[_liveKey] == nil {
					liveMiss(t, event_webhook_secretEntityLiveStrict, "Live entity test blocked: needs %s via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID", _liveKey)
				}
			}
		}
		client := setup.client
		_ = client

		if setup.live {
			livePace()
		}
		// CREATE
		eventWebhookSecretRef01Ent := client.EventWebhookSecret(nil)
		eventWebhookSecretRef01Data := core.ToMapAny(vs.GetProp(
			vs.GetPath(setup.data, []any{"new", "event_webhook_secret"}), "event_webhook_secret_ref01"))
		eventWebhookSecretRef01Data["event_webhook_id"] = setup.idmap["event_webhook01"]

		eventWebhookSecretRef01DataResult, err := eventWebhookSecretRef01Ent.Create(eventWebhookSecretRef01Data, nil)
		if err != nil {
			t.Fatalf("create failed: %v", err)
		}
		eventWebhookSecretRef01Data = core.ToMapAny(entityData(eventWebhookSecretRef01DataResult))
		if eventWebhookSecretRef01Data == nil {
			t.Fatal("expected create result to be a map")
		}
		if eventWebhookSecretRef01Data["id"] == nil {
			t.Fatal("expected created entity to have an id")
		}

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookSecretRef01Match := map[string]any{
			"event_webhook_id": setup.idmap["event_webhook01"],
		}

		eventWebhookSecretRef01ListResult, err := eventWebhookSecretRef01Ent.List(eventWebhookSecretRef01Match, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		eventWebhookSecretRef01List, eventWebhookSecretRef01ListOk := eventWebhookSecretRef01ListResult.([]any)
		if !eventWebhookSecretRef01ListOk {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookSecretRef01ListResult)
		}

		foundItem := vs.Select(entityListToData(eventWebhookSecretRef01List), map[string]any{"id": eventWebhookSecretRef01Data["id"]})
		if vs.IsEmpty(foundItem) {
			t.Fatal("expected to find created entity in list")
		}

		if setup.live {
			livePace()
		}
		// REMOVE
		eventWebhookSecretRef01MatchRm0 := map[string]any{
			"id": eventWebhookSecretRef01Data["id"],
		}
		if v := setup.idmap["event_webhook_id"]; v != nil {
			eventWebhookSecretRef01MatchRm0["event_webhook_id"] = v
		} else {
			eventWebhookSecretRef01MatchRm0["event_webhook_id"] = setup.idmap["event_webhook01"]
		}
		_, err = eventWebhookSecretRef01Ent.Remove(eventWebhookSecretRef01MatchRm0, nil)
		if err != nil {
			t.Fatalf("remove failed: %v", err)
		}

		if setup.live {
			livePace()
		}
		// LIST
		eventWebhookSecretRef01MatchRt0 := map[string]any{
			"event_webhook_id": setup.idmap["event_webhook01"],
		}

		eventWebhookSecretRef01ListRt0Result, err := eventWebhookSecretRef01Ent.List(eventWebhookSecretRef01MatchRt0, nil)
		if err != nil {
			t.Fatalf("list failed: %v", err)
		}
		eventWebhookSecretRef01ListRt0, eventWebhookSecretRef01ListRt0Ok := eventWebhookSecretRef01ListRt0Result.([]any)
		if !eventWebhookSecretRef01ListRt0Ok {
			t.Fatalf("expected list result to be an array, got %T", eventWebhookSecretRef01ListRt0Result)
		}

		notFoundItem := vs.Select(entityListToData(eventWebhookSecretRef01ListRt0), map[string]any{"id": eventWebhookSecretRef01Data["id"]})
		if !vs.IsEmpty(notFoundItem) {
			t.Fatal("expected removed entity to not be in list")
		}

	})
}

func event_webhook_secretBasicSetup(extra map[string]any) *entityTestSetup {
	loadEnvLocal()

	_, filename, _, _ := runtime.Caller(0)
	dir := filepath.Dir(filename)

	entityDataFile := filepath.Join(dir, "..", "..", ".sdk", "test", "entity", "event_webhook_secret", "EventWebhookSecretTestData.json")

	entityDataSource, err := os.ReadFile(entityDataFile)
	if err != nil {
		panic("failed to read event_webhook_secret test data: " + err.Error())
	}

	var entityData map[string]any
	if err := json.Unmarshal(entityDataSource, &entityData); err != nil {
		panic("failed to parse event_webhook_secret test data: " + err.Error())
	}

	options := map[string]any{}
	options["entity"] = entityData["existing"]

	client := sdk.TestSDK(options, extra)

	// Generate idmap via transform, matching TS pattern.
	idmap, _ := vs.Transform(
		[]any{"event_webhook_secret01", "event_webhook_secret02", "event_webhook_secret03", "event_webhook01", "event_webhook02", "event_webhook03"},
		map[string]any{
			"`$PACK`": []any{"", map[string]any{
				"`$KEY`": "`$COPY`",
				"`$VAL`": []any{"`$FORMAT`", "upper", "`$COPY`"},
			}},
		},
	)

	// Whether *_ENTID supplied the idmap, read before envOverride consumes it:
	// without it, the ids a live flow binds are the fixture's synthetic ones.
	entidEnvRaw := os.Getenv("EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
	idmapOverridden := entidEnvRaw != "" && strings.HasPrefix(strings.TrimSpace(entidEnvRaw), "{")

	env := envOverride(map[string]any{
		"EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID": idmap,
		"EDGETIER_TEST_LIVE":      "FALSE",
		"EDGETIER_TEST_EXPLAIN":   "FALSE",
		"EDGETIER_APIKEY":         "",
	})

	idmapResolved := core.ToMapAny(env["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"])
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
