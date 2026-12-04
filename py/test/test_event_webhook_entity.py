# EventWebhook entity test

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
        raise RuntimeError("event_webhook hook failed")

    def PreUnexpected(self, ctx):
        self.unexpected += 1



# main.kit.test.live.strict is true (the default is true): a live
# request that fails, or a live test missing an input it needs,
# fails the test.
# An account with no record for a test to read skips it either way.
LIVE_STRICT = True


class TestEventWebhookEntity:

    def test_should_create_instance(self):
        testsdk = EdgetierSDK.test(None, None)
        ent = testsdk.EventWebhook(None)
        assert ent is not None

    def test_should_stream(self):
        # The entity stream(action, ...) method runs the op
        # pipeline and yields result items. With the streaming feature active
        # it yields the feature's incremental output; otherwise it falls back
        # to the materialised list so stream always yields.
        seed = {
            "entity": {
                "event_webhook": {
                    "s1": {"id": "s1"},
                    "s2": {"id": "s2"},
                    "s3": {"id": "s3"},
                }
            }
        }

        # Fallback: streaming inactive -> yields the materialised list items.
        base = EdgetierSDK.test(seed, None)
        seen = list(base.EventWebhook(None).stream("list", None, None))
        assert len(seen) == 3

        # Inbound: streaming active -> yields each item from the feature.
        from edgetier_sdk.config import shared_config
        cfg = shared_config()
        if isinstance(cfg.get("feature"), dict) and "streaming" in cfg["feature"]:
            sdk = EdgetierSDK.test(
                seed, {"feature": {"streaming": {"active": True}}})
            got = []
            for item in sdk.EventWebhook(None).stream("list", None, None):
                if isinstance(item, list):
                    got.extend(item)
                else:
                    got.append(item)
            assert len(got) == 3

    def test_should_report_a_failed_stream(self):
        offline = {"net": {"offline": True}}
        with pytest.raises(Exception, match="offline"):
            list(EdgetierSDK.test(offline, None).EventWebhook(None).stream("list", None, None))

        quiet = {"ctrl": {"throw": False}}
        list(EdgetierSDK.test(offline, None).EventWebhook(None).stream("list", None, quiet))

        if "rbac" in (shared_config().get("feature") or {}):
            denied = EdgetierSDK.test(
                None, {"feature": {"rbac": {"active": True, "deny": True}}})
            with pytest.raises(Exception) as err:
                list(denied.EventWebhook(None).stream("list", None, None))
            assert "rbac_denied" == getattr(err.value, "code", None)

    def test_should_leave_the_callers_ctrl(self):
        explain = {}
        ctrl = {"explain": explain}
        list(EdgetierSDK.test(None, None).EventWebhook(None).stream("list", None, {"ctrl": ctrl}))
        assert ["explain"] == list(ctrl.keys())
        assert explain is ctrl["explain"] and 0 < len(explain)

    def test_should_fire_pre_unexpected(self):
        hook = _FailHook()
        client = EdgetierSDK({"feature": {"test": {"active": True}}, "extend": [hook]})
        with pytest.raises(Exception, match="hook failed"):
            client.EventWebhook(None).list(None, None)
        assert 0 < hook.unexpected

        fired = hook.unexpected
        assert client.EventWebhook(None).list(None, {"throw": False}) is None
        assert fired < hook.unexpected

    def test_should_validate_each_listed_record(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        opts = {"feature": {"validate": {"active": True, "request": False, "response": True}}}
        listed = EdgetierSDK.test({"entity": {"event_webhook": {"v1": {"url": "x"}}}}, opts).EventWebhook(None).list(None, None)
        assert ["v1"] == [ent.data_get().get("id") for ent in listed]
        with pytest.raises(Exception) as err:
            EdgetierSDK.test({"entity": {"event_webhook": {"v1": {"url": "x", "createDateTime": 1}}}}, opts).EventWebhook(None).list(None, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_refuse_an_invalid_request(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        client = EdgetierSDK.test(
            None, {"feature": {"validate": {"active": True}}})
        with pytest.raises(Exception) as err:
            client.EventWebhook(None).list({"cursor": 1}, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_run_basic_flow(self):
        setup = _event_webhook_basic_setup(None)
        # Per-op sdk-test-control.json skip — basic test exercises a flow with
        # multiple ops; skipping any one skips the whole flow (steps depend
        # on each other).
        _live = setup.get("live", False)
        for _op in ["create", "list", "update", "remove"]:
            _skip, _reason = runner.is_control_skipped("entityOp", "event_webhook." + _op, "live" if _live else "unit")
            if _skip:
                pytest.skip(_reason or "skipped via sdk-test-control.json")
                return
        if setup["live"] and os.environ.get("VOXGIG_GETONLY_GUARD") == "TRUE":
            print("LIVE STEP {\"id\":\"event_webhook.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks\"}")
            print("LIVE STEP {\"id\":\"event_webhook.update.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}\"}")
            print("LIVE STEP {\"id\":\"event_webhook.remove.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}\"}")
            print("LIVE STEP {\"id\":\"event_webhook.list.4\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}")
            return self._run_get_only_flow(setup)

        client = setup["client"]

        if setup["live"]:
            runner.live_pace()
        # CREATE
        event_webhook_ref01_ent = client.EventWebhook(None)
        event_webhook_ref01_data = helpers.to_map(vs.getprop(
            vs.getpath(setup["data"], "new.event_webhook"), "event_webhook_ref01"))

        event_webhook_ref01_data = helpers.to_map(runner.entity_data(event_webhook_ref01_ent.create(event_webhook_ref01_data, None)))
        assert event_webhook_ref01_data is not None
        assert event_webhook_ref01_data["eventWebhookId"] is not None

        if setup["live"]:
            runner.live_pace()
        # LIST
        event_webhook_ref01_match = {}

        event_webhook_ref01_list_result = event_webhook_ref01_ent.list(event_webhook_ref01_match, None)
        assert isinstance(event_webhook_ref01_list_result, list)

        found_item = vs.select(
            runner.entity_list_to_data(event_webhook_ref01_list_result),
            {"eventWebhookId": event_webhook_ref01_data["eventWebhookId"]})
        assert not vs.isempty(found_item)

        if setup["live"]:
            runner.live_pace()
        # UPDATE
        event_webhook_ref01_data_up0_up = {
            "id": event_webhook_ref01_data["eventWebhookId"],
        }

        event_webhook_ref01_markdef_up0_name = "contactEmailAddress"
        event_webhook_ref01_markdef_up0_value = "Mark01-event_webhook_ref01_" + str(setup["now"])
        event_webhook_ref01_data_up0_up[event_webhook_ref01_markdef_up0_name] = event_webhook_ref01_markdef_up0_value

        event_webhook_ref01_resdata_up0 = helpers.to_map(runner.entity_data(event_webhook_ref01_ent.update(event_webhook_ref01_data_up0_up, None)))
        assert event_webhook_ref01_resdata_up0 is not None
        assert runner.live_same_id(event_webhook_ref01_resdata_up0.get("eventWebhookId"), event_webhook_ref01_data_up0_up["id"])
        assert event_webhook_ref01_resdata_up0[event_webhook_ref01_markdef_up0_name] == event_webhook_ref01_markdef_up0_value

        if setup["live"]:
            runner.live_pace()
        # REMOVE
        event_webhook_ref01_match_rm0 = {
            "id": event_webhook_ref01_data["eventWebhookId"],
        }
        event_webhook_ref01_ent.remove(event_webhook_ref01_match_rm0, None)

        if setup["live"]:
            runner.live_pace()
        # LIST
        event_webhook_ref01_match_rt0 = {}

        event_webhook_ref01_list_rt0_result = event_webhook_ref01_ent.list(event_webhook_ref01_match_rt0, None)
        assert isinstance(event_webhook_ref01_list_rt0_result, list)

        not_found_item = vs.select(
            runner.entity_list_to_data(event_webhook_ref01_list_rt0_result),
            {"eventWebhookId": event_webhook_ref01_data["eventWebhookId"]})
        assert vs.isempty(not_found_item)


    def _run_get_only_flow(self, setup):
        client = setup["client"]

        # Bootstrap entity data from existing test data.
        event_webhook_ref01_data_raw = vs.items(helpers.to_map(
            vs.getpath(setup["data"], "existing.event_webhook")))
        event_webhook_ref01_data = None
        if len(event_webhook_ref01_data_raw) > 0:
            event_webhook_ref01_data = helpers.to_map(event_webhook_ref01_data_raw[0][1])

        if setup["live"]:
            runner.live_pace()
        # LIST
        event_webhook_ref01_ent = client.EventWebhook(None)
        event_webhook_ref01_match = {}

        event_webhook_ref01_list_result = event_webhook_ref01_ent.list(event_webhook_ref01_match, None)
        assert isinstance(event_webhook_ref01_list_result, list)



def _event_webhook_basic_setup(extra):
    runner.load_env_local()

    entity_data_file = os.path.join(_TEST_DIR, "../../.sdk/test/entity/event_webhook/EventWebhookTestData.json")
    with open(entity_data_file, "r", encoding="utf-8") as f:
        entity_data_source = f.read()

    entity_data = json.loads(entity_data_source)

    for rec in ((entity_data.get("existing") or {}).get("event_webhook") or {}).values():
        if isinstance(rec, dict) and rec.get("id") is not None:
            rec["eventWebhookId"] = rec["id"]

    options = {}
    options["entity"] = entity_data.get("existing")

    client = EdgetierSDK.test(options, extra)

    # Generate idmap via transform.
    idmap = vs.transform(
        ["event_webhook01", "event_webhook02", "event_webhook03"],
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
        "EDGETIER_TEST_EVENT_WEBHOOK_ENTID")
    _idmap_overridden = _entid_env_raw is not None and _entid_env_raw.strip().startswith("{")

    env = runner.env_override({
        "EDGETIER_TEST_EVENT_WEBHOOK_ENTID": idmap,
        "EDGETIER_TEST_LIVE": "FALSE",
        "EDGETIER_TEST_EXPLAIN": "FALSE",
        "EDGETIER_APIKEY": "",
    })

    idmap_resolved = helpers.to_map(
        env.get("EDGETIER_TEST_EVENT_WEBHOOK_ENTID"))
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
