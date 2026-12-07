# Recording entity test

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


class TestRecordingEntity:

    def test_should_create_instance(self):
        testsdk = EdgetierSDK.test(None, None)
        ent = testsdk.Recording(None)
        assert ent is not None

    def test_should_refuse_an_invalid_request(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        client = EdgetierSDK.test(
            None, {"feature": {"validate": {"active": True}}})
        with pytest.raises(Exception) as err:
            client.Recording(None).create({"interaction_id": 1, "fileName": "x", "preferDualChannel": True}, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_take_create_route_params(self):
        client = EdgetierSDK.test(None, None)
        dflt = EdgetierSDK.test(None, {"params": {"interaction_id": "route101"}})
        for ent, data in [(client.Recording({"interaction_id": "route101"}), {}), (client.Recording(None), {"interaction_id": "route101"}),
                          (dflt.Recording(None), {})]:
            assert ent.create(data, None) is ent

    def test_should_take_direct_route_params(self):
        given = {"interaction_id": "route101"}
        fetchdef = EdgetierSDK.test(None, {"params": given}).prepare(
            {"path": "/interactions/{interaction_id}/recordings", "method": "GET"})
        for val in given.values():
            assert str(val) in fetchdef["url"], fetchdef["url"]

    def test_should_run_basic_flow(self):
        setup = _recording_basic_setup(None)
        # Per-op sdk-test-control.json skip — basic test exercises a flow with
        # multiple ops; skipping any one skips the whole flow (steps depend
        # on each other).
        _live = setup.get("live", False)
        for _op in ["create"]:
            _skip, _reason = runner.is_control_skipped("entityOp", "recording." + _op, "live" if _live else "unit")
            if _skip:
                pytest.skip(_reason or "skipped via sdk-test-control.json")
                return
        if setup["live"] and os.environ.get("VOXGIG_GETONLY_GUARD") == "TRUE":
            print("LIVE STEP {\"id\":\"recording.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions/{interaction_id}/recordings\"}")
            pytest.skip("Live coverage incomplete: recording.create.0 excluded (GET-only live run: needs POST /interactions/{interaction_id}/recordings)")

        if setup["live"]:
            for _live_key in ["interaction01"]:
                if setup.get("synthetic_only") or setup["idmap"].get(_live_key) is None:
                    runner.live_miss(LIVE_STRICT, f"Live entity test blocked: needs {_live_key} via EDGETIER_TEST_RECORDING_ENTID")
        client = setup["client"]

        if setup["live"]:
            runner.live_pace()
        # CREATE
        recording_ref01_ent = client.Recording(None)
        recording_ref01_data = helpers.to_map(vs.getprop(
            vs.getpath(setup["data"], "new.recording"), "recording_ref01"))
        recording_ref01_data["interaction_id"] = setup["idmap"]["interaction01"]

        recording_ref01_data = helpers.to_map(runner.entity_data(recording_ref01_ent.create(recording_ref01_data, None)))
        assert recording_ref01_data is not None



def _recording_basic_setup(extra):
    runner.load_env_local()

    entity_data_file = os.path.join(_TEST_DIR, "../../.sdk/test/entity/recording/RecordingTestData.json")
    with open(entity_data_file, "r", encoding="utf-8") as f:
        entity_data_source = f.read()

    entity_data = json.loads(entity_data_source)

    options = {}
    options["entity"] = entity_data.get("existing")

    client = EdgetierSDK.test(options, extra)

    # Generate idmap via transform.
    idmap = vs.transform(
        ["recording01", "recording02", "recording03", "interaction01", "interaction02", "interaction03"],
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
        "EDGETIER_TEST_RECORDING_ENTID")
    _idmap_overridden = _entid_env_raw is not None and _entid_env_raw.strip().startswith("{")

    env = runner.env_override({
        "EDGETIER_TEST_RECORDING_ENTID": idmap,
        "EDGETIER_TEST_LIVE": "FALSE",
        "EDGETIER_TEST_EXPLAIN": "FALSE",
        "EDGETIER_APIKEY": "",
    })

    idmap_resolved = helpers.to_map(
        env.get("EDGETIER_TEST_RECORDING_ENTID"))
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
