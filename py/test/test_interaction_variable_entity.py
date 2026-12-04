# InteractionVariable entity test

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


class _FailHook(EdgetierBaseFeature):
    def __init__(self):
        super().__init__()
        self.name = "failhook"
        self.unexpected = 0

    def init(self, ctx, options):
        pass

    def PreSpec(self, ctx):
        raise RuntimeError("interaction_variable hook failed")

    def PreUnexpected(self, ctx):
        self.unexpected += 1



# main.kit.test.live.strict is true (the default is true): a live
# request that fails, or a live test missing an input it needs,
# fails the test.
# An account with no record for a test to read skips it either way.
LIVE_STRICT = True


class TestInteractionVariableEntity:

    def test_should_create_instance(self):
        testsdk = EdgetierSDK.test(None, None)
        ent = testsdk.InteractionVariable(None)
        assert ent is not None

    def test_should_stream(self):
        # The entity stream(action, ...) method runs the op
        # pipeline and yields result items. With the streaming feature active
        # it yields the feature's incremental output; otherwise it falls back
        # to the materialised list so stream always yields.
        seed = {
            "entity": {
                "interaction_variable": {
                    "s1": {"id": "s1"},
                    "s2": {"id": "s2"},
                    "s3": {"id": "s3"},
                }
            }
        }

        # Fallback: streaming inactive -> yields the materialised list items.
        base = EdgetierSDK.test(seed, None)
        seen = list(base.InteractionVariable(None).stream("list", None, None))
        assert len(seen) == 3

        # Inbound: streaming active -> yields each item from the feature.
        from edgetier_sdk.config import shared_config
        cfg = shared_config()
        if isinstance(cfg.get("feature"), dict) and "streaming" in cfg["feature"]:
            sdk = EdgetierSDK.test(
                seed, {"feature": {"streaming": {"active": True}}})
            got = []
            for item in sdk.InteractionVariable(None).stream("list", None, None):
                if isinstance(item, list):
                    got.extend(item)
                else:
                    got.append(item)
            assert len(got) == 3

    def test_should_report_a_failed_stream(self):
        offline = {"net": {"offline": True}}
        with pytest.raises(Exception, match="offline"):
            list(EdgetierSDK.test(offline, None).InteractionVariable(None).stream("list", None, None))

        quiet = {"ctrl": {"throw": False}}
        list(EdgetierSDK.test(offline, None).InteractionVariable(None).stream("list", None, quiet))

        if "rbac" in (shared_config().get("feature") or {}):
            denied = EdgetierSDK.test(
                None, {"feature": {"rbac": {"active": True, "deny": True}}})
            with pytest.raises(Exception) as err:
                list(denied.InteractionVariable(None).stream("list", None, None))
            assert "rbac_denied" == getattr(err.value, "code", None)

    def test_should_leave_the_callers_ctrl(self):
        explain = {}
        ctrl = {"explain": explain}
        list(EdgetierSDK.test(None, None).InteractionVariable(None).stream("list", None, {"ctrl": ctrl}))
        assert ["explain"] == list(ctrl.keys())
        assert explain is ctrl["explain"] and 0 < len(explain)

    def test_should_fire_pre_unexpected(self):
        hook = _FailHook()
        client = EdgetierSDK({"feature": {"test": {"active": True}}, "extend": [hook]})
        with pytest.raises(Exception, match="hook failed"):
            client.InteractionVariable(None).list(None, None)
        assert 0 < hook.unexpected

        fired = hook.unexpected
        assert client.InteractionVariable(None).list(None, {"throw": False}) is None
        assert fired < hook.unexpected

    def test_should_validate_each_listed_record(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        opts = {"feature": {"validate": {"active": True, "request": False, "response": True}}}
        listed = EdgetierSDK.test({"entity": {"interaction_variable": {"v1": {"interactionVariable": "x", "interactionVariableId": "x"}}}}, opts).InteractionVariable(None).list(None, None)
        assert ["v1"] == [ent.data_get().get("id") for ent in listed]
        with pytest.raises(Exception) as err:
            EdgetierSDK.test({"entity": {"interaction_variable": {"v1": {"interactionVariable": 1, "interactionVariableId": "x"}}}}, opts).InteractionVariable(None).list(None, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_refuse_an_invalid_request(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        client = EdgetierSDK.test(
            None, {"feature": {"validate": {"active": True}}})
        with pytest.raises(Exception) as err:
            client.InteractionVariable(None).list({"interaction_variable": 1}, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_run_basic_flow(self):
        setup = _interaction_variable_basic_setup(None)
        # Per-op sdk-test-control.json skip — basic test exercises a flow with
        # multiple ops; skipping any one skips the whole flow (steps depend
        # on each other).
        _live = setup.get("live", False)
        for _op in ["create", "list"]:
            _skip, _reason = runner.is_control_skipped("entityOp", "interaction_variable." + _op, "live" if _live else "unit")
            if _skip:
                pytest.skip(_reason or "skipped via sdk-test-control.json")
                return
        if setup["live"] and os.environ.get("VOXGIG_GETONLY_GUARD") == "TRUE":
            print("LIVE STEP {\"id\":\"interaction_variable.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions/variables\"}")
            return self._run_get_only_flow(setup)

        client = setup["client"]

        if setup["live"]:
            runner.live_pace()
        # CREATE
        interaction_variable_ref01_ent = client.InteractionVariable(None)
        interaction_variable_ref01_data = helpers.to_map(vs.getprop(
            vs.getpath(setup["data"], "new.interaction_variable"), "interaction_variable_ref01"))

        interaction_variable_ref01_data = helpers.to_map(runner.entity_data(interaction_variable_ref01_ent.create(interaction_variable_ref01_data, None)))
        assert interaction_variable_ref01_data is not None

        if setup["live"]:
            runner.live_pace()
        # LIST
        interaction_variable_ref01_match = {}

        interaction_variable_ref01_list_result = interaction_variable_ref01_ent.list(interaction_variable_ref01_match, None)
        assert isinstance(interaction_variable_ref01_list_result, list)


    def _run_get_only_flow(self, setup):
        client = setup["client"]

        # Bootstrap entity data from existing test data.
        interaction_variable_ref01_data_raw = vs.items(helpers.to_map(
            vs.getpath(setup["data"], "existing.interaction_variable")))
        interaction_variable_ref01_data = None
        if len(interaction_variable_ref01_data_raw) > 0:
            interaction_variable_ref01_data = helpers.to_map(interaction_variable_ref01_data_raw[0][1])

        if setup["live"]:
            runner.live_pace()
        # LIST
        interaction_variable_ref01_ent = client.InteractionVariable(None)
        interaction_variable_ref01_match = {}

        interaction_variable_ref01_list_result = interaction_variable_ref01_ent.list(interaction_variable_ref01_match, None)
        assert isinstance(interaction_variable_ref01_list_result, list)



def _interaction_variable_basic_setup(extra):
    runner.load_env_local()

    entity_data_file = os.path.join(_TEST_DIR, "../../.sdk/test/entity/interaction_variable/InteractionVariableTestData.json")
    with open(entity_data_file, "r", encoding="utf-8") as f:
        entity_data_source = f.read()

    entity_data = json.loads(entity_data_source)

    options = {}
    options["entity"] = entity_data.get("existing")

    client = EdgetierSDK.test(options, extra)

    # Generate idmap via transform.
    idmap = vs.transform(
        ["interaction_variable01", "interaction_variable02", "interaction_variable03"],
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
        "EDGETIER_TEST_INTERACTION_VARIABLE_ENTID")
    _idmap_overridden = _entid_env_raw is not None and _entid_env_raw.strip().startswith("{")

    env = runner.env_override({
        "EDGETIER_TEST_INTERACTION_VARIABLE_ENTID": idmap,
        "EDGETIER_TEST_LIVE": "FALSE",
        "EDGETIER_TEST_EXPLAIN": "FALSE",
        "EDGETIER_APIKEY": "",
    })

    idmap_resolved = helpers.to_map(
        env.get("EDGETIER_TEST_INTERACTION_VARIABLE_ENTID"))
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
