# Interaction entity test

import json
import os
import time

import pytest

from edgetier_sdk.utility.voxgig_struct import voxgig_struct as vs
from edgetier_sdk import EdgetierSDK
from edgetier_sdk.core import helpers
from edgetier_sdk.config import shared_config
from edgetier_sdk.feature.base_feature import EdgetierBaseFeature

_TEST_DIR = os.path.dirname(os.path.abspath(__file__))
from test import runner



# main.kit.test.live.strict is true (the default is true): a live
# request that fails, or a live test missing an input it needs,
# fails the test.
# An account with no record for a test to read skips it either way.
LIVE_STRICT = True


class TestInteractionEntity:

    def test_should_create_instance(self):
        testsdk = EdgetierSDK.test(None, None)
        ent = testsdk.Interaction(None)
        assert ent is not None

    def test_should_refuse_an_invalid_request(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        client = EdgetierSDK.test(
            None, {"feature": {"validate": {"active": True}}})
        with pytest.raises(Exception) as err:
            client.Interaction(None).load({"id": 1}, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_run_basic_flow(self):
        setup = _interaction_basic_setup(None)
        # Per-op sdk-test-control.json skip — basic test exercises a flow with
        # multiple ops; skipping any one skips the whole flow (steps depend
        # on each other).
        _live = setup.get("live", False)
        for _op in ["create", "update", "load"]:
            _skip, _reason = runner.is_control_skipped("entityOp", "interaction." + _op, "live" if _live else "unit")
            if _skip:
                pytest.skip(_reason or "skipped via sdk-test-control.json")
                return
        if setup["live"] and os.environ.get("VOXGIG_GETONLY_GUARD") == "TRUE":
            print("LIVE STEP {\"id\":\"interaction.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions\"}")
            print("LIVE STEP {\"id\":\"interaction.update.1\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /interactions/{interaction_id}\"}")
            print("LIVE STEP {\"id\":\"interaction.load.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: reads a record only interaction.create.0 gives\"}")
            pytest.skip("Live coverage incomplete: interaction.create.0 excluded (GET-only live run: needs POST /interactions); interaction.update.1 excluded (GET-only live run: needs PATCH /interactions/{interaction_id}); interaction.load.2 excluded (GET-only live run: reads a record only interaction.create.0 gives)")

        client = setup["client"]

        if setup["live"]:
            runner.live_pace()
        # CREATE
        interaction_ref01_ent = client.Interaction(None)
        interaction_ref01_data = helpers.to_map(vs.getprop(
            vs.getpath(setup["data"], "new.interaction"), "interaction_ref01"))

        interaction_ref01_data = helpers.to_map(runner.entity_data(interaction_ref01_ent.create(interaction_ref01_data, None)))
        assert interaction_ref01_data is not None
        assert interaction_ref01_data["interactionId"] is not None

        if setup["live"]:
            runner.live_pace()
        # UPDATE
        interaction_ref01_data_up0_up = {
            "id": interaction_ref01_data["interactionId"],
        }

        interaction_ref01_markdef_up0_name = "agentId"
        interaction_ref01_markdef_up0_value = "Mark01-interaction_ref01_" + str(setup["now"])
        interaction_ref01_data_up0_up[interaction_ref01_markdef_up0_name] = interaction_ref01_markdef_up0_value

        interaction_ref01_resdata_up0 = helpers.to_map(runner.entity_data(interaction_ref01_ent.update(interaction_ref01_data_up0_up, None)))
        assert interaction_ref01_resdata_up0 is not None
        assert runner.live_same_id(interaction_ref01_resdata_up0.get("interactionId"), interaction_ref01_data_up0_up["id"])
        assert interaction_ref01_resdata_up0[interaction_ref01_markdef_up0_name] == interaction_ref01_markdef_up0_value

        if setup["live"]:
            runner.live_pace()
        # LOAD
        interaction_ref01_match_dt0 = {
            "id": interaction_ref01_data["interactionId"],
        }
        interaction_ref01_data_dt0_loaded = interaction_ref01_ent.load(interaction_ref01_match_dt0, None)
        interaction_ref01_data_dt0_load_result = helpers.to_map(runner.entity_data(interaction_ref01_data_dt0_loaded))
        assert interaction_ref01_data_dt0_load_result is not None
        assert runner.live_same_id(interaction_ref01_data_dt0_load_result.get("interactionId"), interaction_ref01_data["interactionId"])



def _interaction_basic_setup(extra):
    runner.load_env_local()

    entity_data_file = os.path.join(_TEST_DIR, "../../.sdk/test/entity/interaction/InteractionTestData.json")
    with open(entity_data_file, "r", encoding="utf-8") as f:
        entity_data_source = f.read()

    entity_data = json.loads(entity_data_source)

    for rec in ((entity_data.get("existing") or {}).get("interaction") or {}).values():
        if isinstance(rec, dict) and rec.get("id") is not None:
            rec["interactionId"] = rec["id"]

    options = {}
    options["entity"] = entity_data.get("existing")

    client = EdgetierSDK.test(options, extra)

    # Generate idmap via transform.
    idmap = vs.transform(
        ["interaction01", "interaction02", "interaction03"],
        {
            "`$PACK`": ["", {
                "`$KEY`": "`$COPY`",
                "`$VAL`": ["`$FORMAT`", "upper", "`$COPY`"],
            }],
        }
    )

    # Whether *_ENTID supplied the idmap, read before env_override consumes
    # it: without it, the ids a live flow binds are the fixture's synthetic ones.
    _entid_env_raw = os.environ.get(
        "EDGETIER_TEST_INTERACTION_ENTID")
    _idmap_overridden = _entid_env_raw is not None and _entid_env_raw.strip().startswith("{")

    env = runner.env_override({
        "EDGETIER_TEST_INTERACTION_ENTID": idmap,
        "EDGETIER_TEST_LIVE": "FALSE",
        "EDGETIER_TEST_EXPLAIN": "FALSE",
        "EDGETIER_APIKEY": "",
    })

    idmap_resolved = helpers.to_map(
        env.get("EDGETIER_TEST_INTERACTION_ENTID"))
    if idmap_resolved is None:
        idmap_resolved = helpers.to_map(idmap)

    if env.get("EDGETIER_TEST_LIVE") == "TRUE":
        merged_opts = vs.merge([
            # FIRST, so the generated fields below win: sdk-test-control.json's
            # test.client.options adds to the live client, it does not
            # redirect it.
            runner.live_client_options(),
            {
                "apikey": env.get("EDGETIER_APIKEY"),
            },
            extra or {},
        ])
        client = EdgetierSDK(helpers.to_map(merged_opts))

    _live = env.get("EDGETIER_TEST_LIVE") == "TRUE"
    return {
        "client": client,
        "data": entity_data,
        "idmap": idmap_resolved,
        "env": env,
        "explain": env.get("EDGETIER_TEST_EXPLAIN") == "TRUE",
        "live": _live,
        "synthetic_only": _live and not _idmap_overridden,
        "now": int(time.time() * 1000),
    }
