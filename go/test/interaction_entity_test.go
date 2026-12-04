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
const interactionEntityLiveStrict = true


func TestInteractionEntity(t *testing.T) {
	t.Run("instance", func(t *testing.T) {
		testsdk := sdk.TestSDK(nil, nil)
		ent := testsdk.Interaction(nil)
		if ent == nil {
			t.Fatal("expected non-nil InteractionEntity")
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
		_, err := client.Interaction(nil).Load(map[string]any{"id": 1}, nil)
		if sdkerr, ok := err.(*core.EdgetierError); !ok || "validate_failed" != sdkerr.Code {
			t.Fatalf("expected validate_failed, got %v", err)
		}
		if 1 != called {
			t.Fatalf("expected onInvalid once, got %d call(s)", called)
		}
	})

	t.Run("basic", func(tt *testing.T) {
		var t testing.TB = tt
		setup := interactionBasicSetup(nil)
		// Per-op sdk-test-control.json skip — basic test exercises a flow
		// with multiple ops; skipping any op skips the whole flow.
		_mode := "unit"
		if setup.live {
			_mode = "live"
		}
		for _, _op := range []string{"create", "update", "load"} {
			if _shouldSkip, _reason := isControlSkipped("entityOp", "interaction." + _op, _mode); _shouldSkip {
				if _reason == "" {
					_reason = "skipped via sdk-test-control.json"
				}
				t.Skip(_reason)
				return
			}
		}
		if setup.live && os.Getenv("VOXGIG_GETONLY_GUARD") == "TRUE" {
			t.Log("LIVE STEP {\"id\":\"interaction.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions\"}")
			t.Log("LIVE STEP {\"id\":\"interaction.update.1\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /interactions/{interaction_id}\"}")
			t.Log("LIVE STEP {\"id\":\"interaction.load.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: reads a record only interaction.create.0 gives\"}")
			t.Skip("Live coverage incomplete: interaction.create.0 excluded (GET-only live run: needs POST /interactions); interaction.update.1 excluded (GET-only live run: needs PATCH /interactions/{interaction_id}); interaction.load.2 excluded (GET-only live run: reads a record only interaction.create.0 gives)")
			return
		}

		client := setup.client
		_ = client

		if setup.live {
			livePace()
		}
		// CREATE
		interactionRef01Ent := client.Interaction(nil)
		interactionRef01Data := core.ToMapAny(vs.GetProp(
			vs.GetPath(setup.data, []any{"new", "interaction"}), "interaction_ref01"))

		interactionRef01DataResult, err := interactionRef01Ent.Create(interactionRef01Data, nil)
		if err != nil {
			t.Fatalf("create failed: %v", err)
		}
		interactionRef01Data = core.ToMapAny(entityData(interactionRef01DataResult))
		if interactionRef01Data == nil {
			t.Fatal("expected create result to be a map")
		}
		if interactionRef01Data["interactionId"] == nil {
			t.Fatal("expected created entity to have an id")
		}

		if setup.live {
			livePace()
		}
		// UPDATE
		interactionRef01DataUp0Up := map[string]any{
			"id": interactionRef01Data["interactionId"],
		}

		interactionRef01MarkdefUp0Name := "agentId"
		interactionRef01MarkdefUp0Value := fmt.Sprintf("Mark01-interaction_ref01_%d", setup.now)
		interactionRef01DataUp0Up[interactionRef01MarkdefUp0Name] = interactionRef01MarkdefUp0Value

		interactionRef01ResdataUp0Result, err := interactionRef01Ent.Update(interactionRef01DataUp0Up, nil)
		if err != nil {
			t.Fatalf("update failed: %v", err)
		}
		interactionRef01ResdataUp0 := core.ToMapAny(entityData(interactionRef01ResdataUp0Result))
		if interactionRef01ResdataUp0 == nil {
			t.Fatal("expected update result to be a map")
		}
		if !liveSameId(interactionRef01ResdataUp0["interactionId"], interactionRef01DataUp0Up["id"]) {
			t.Fatal("expected update result id to match")
		}
		if interactionRef01ResdataUp0[interactionRef01MarkdefUp0Name] != interactionRef01MarkdefUp0Value {
			t.Fatalf("expected %s to be updated, got %v", interactionRef01MarkdefUp0Name, interactionRef01ResdataUp0[interactionRef01MarkdefUp0Name])
		}

		if setup.live {
			livePace()
		}
		// LOAD
		interactionRef01MatchDt0 := map[string]any{
			"id": interactionRef01Data["interactionId"],
		}
		interactionRef01DataDt0Loaded, err := interactionRef01Ent.Load(interactionRef01MatchDt0, nil)
		if err != nil {
			t.Fatalf("load failed: %v", err)
		}
		interactionRef01DataDt0LoadResult := core.ToMapAny(entityData(interactionRef01DataDt0Loaded))
		if interactionRef01DataDt0LoadResult == nil {
			t.Fatal("expected load result to be a map")
		}
		if !liveSameId(interactionRef01DataDt0LoadResult["interactionId"], interactionRef01Data["interactionId"]) {
			t.Fatal("expected load result id to match")
		}

	})
}

func interactionBasicSetup(extra map[string]any) *entityTestSetup {
	loadEnvLocal()

	_, filename, _, _ := runtime.Caller(0)
	dir := filepath.Dir(filename)

	entityDataFile := filepath.Join(dir, "..", "..", ".sdk", "test", "entity", "interaction", "InteractionTestData.json")

	entityDataSource, err := os.ReadFile(entityDataFile)
	if err != nil {
		panic("failed to read interaction test data: " + err.Error())
	}

	var entityData map[string]any
	if err := json.Unmarshal(entityDataSource, &entityData); err != nil {
		panic("failed to parse interaction test data: " + err.Error())
	}

	for _, rec := range core.ToMapAny(vs.GetPath(entityData, "existing.interaction")) {
		if recMap := core.ToMapAny(rec); recMap != nil && recMap["id"] != nil {
			recMap["interactionId"] = recMap["id"]
		}
	}

	options := map[string]any{}
	options["entity"] = entityData["existing"]

	client := sdk.TestSDK(options, extra)

	// Generate idmap via transform, matching TS pattern.
	idmap, _ := vs.Transform(
		[]any{"interaction01", "interaction02", "interaction03"},
		map[string]any{
			"`$PACK`": []any{"", map[string]any{
				"`$KEY`": "`$COPY`",
				"`$VAL`": []any{"`$FORMAT`", "upper", "`$COPY`"},
			}},
		},
	)

	// Whether *_ENTID supplied the idmap, read before envOverride consumes it:
	// without it, the ids a live flow binds are the fixture's synthetic ones.
	entidEnvRaw := os.Getenv("EDGETIER_TEST_INTERACTION_ENTID")
	idmapOverridden := entidEnvRaw != "" && strings.HasPrefix(strings.TrimSpace(entidEnvRaw), "{")

	env := envOverride(map[string]any{
		"EDGETIER_TEST_INTERACTION_ENTID": idmap,
		"EDGETIER_TEST_LIVE":      "FALSE",
		"EDGETIER_TEST_EXPLAIN":   "FALSE",
		"EDGETIER_APIKEY":         "",
	})

	idmapResolved := core.ToMapAny(env["EDGETIER_TEST_INTERACTION_ENTID"])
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
