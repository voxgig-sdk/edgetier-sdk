-- EventWebhookSecret entity test

local json = require("dkjson")
local vs = require("utility.struct.struct")
local sdk = require("edgetier_sdk")
local helpers = require("core.helpers")
local runner = require("test.runner")

local _test_dir = debug.getinfo(1, "S").source:match("^@(.+/)")  or "./"

-- main.kit.test.live.strict is true (the default is true): a live
-- request that fails, or a live test missing an input it needs,
-- fails the test.
-- An account with no record for a test to read skips it either way.
local LIVE_STRICT = true


describe("EventWebhookSecretEntity", function()
  it("should create instance", function()
    local testsdk = sdk.test(nil, nil)
    local ent = testsdk:EventWebhookSecret(nil)
    assert.is_not_nil(ent)
  end)

  it("should refuse an invalid request", function()
    local config = require("config_shared")()
    if type(config.feature) ~= "table" or config.feature.validate == nil then
      pending("feature not present in this SDK: validate")
      return
    end
    local client = sdk.test(nil, { feature = { validate = { active = true } } })
    local _, err = client:EventWebhookSecret(nil):list({ ["event_webhook_id"] = 1 }, nil)
    assert.are.equal("validate_failed", type(err) == "table" and err.code or nil)
  end)

  it("should run basic flow", function()
    local setup = event_webhook_secret_basic_setup(nil)
    -- Per-op sdk-test-control.json skip.
    local _live = setup.live or false
    for _, _op in ipairs({"create", "list", "remove"}) do
      local _should_skip, _reason = runner.is_control_skipped("entityOp", "event_webhook_secret." .. _op, _live and "live" or "unit")
      if _should_skip then
        pending(_reason or "skipped via sdk-test-control.json")
        return
      end
    end
    if setup.live and os.getenv("VOXGIG_GETONLY_GUARD") == "TRUE" then
      print("LIVE STEP {\"id\":\"event_webhook_secret.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets\"}")
      print("LIVE STEP {\"id\":\"event_webhook_secret.remove.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}\"}")
      print("LIVE STEP {\"id\":\"event_webhook_secret.list.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}")
    if setup.live then
      for _, _live_key in ipairs({"event_webhook01"}) do
        if setup.synthetic_only or setup.idmap[_live_key] == nil then
          runner.live_miss(pending, LIVE_STRICT, "Live entity test blocked: needs " .. _live_key .. " via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
        end
      end
    end
    local client = setup.client

    -- Bootstrap entity data from existing test data.
    local event_webhook_secret_ref01_data_raw = vs.items(helpers.to_map(
      vs.getpath(setup.data, "existing.event_webhook_secret")))
    local event_webhook_secret_ref01_data = nil
    if #event_webhook_secret_ref01_data_raw > 0 then
      event_webhook_secret_ref01_data = helpers.to_map(event_webhook_secret_ref01_data_raw[1][2])
    end

    if setup.live then
      runner.live_pace()
    end
    -- LIST
    local event_webhook_secret_ref01_ent = client:EventWebhookSecret(nil)
    local event_webhook_secret_ref01_match = {
      ["event_webhook_id"] = setup.idmap["event_webhook01"],
    }

    local event_webhook_secret_ref01_list_result, err = event_webhook_secret_ref01_ent:list(event_webhook_secret_ref01_match, nil)
    assert.is_nil(err)
    assert.is_table(event_webhook_secret_ref01_list_result)

      return
    end

    if setup.live then
      for _, _live_key in ipairs({"event_webhook01"}) do
        if setup.synthetic_only or setup.idmap[_live_key] == nil then
          runner.live_miss(pending, LIVE_STRICT, "Live entity test blocked: needs " .. _live_key .. " via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
        end
      end
    end
    local client = setup.client

    if setup.live then
      runner.live_pace()
    end
    -- CREATE
    local event_webhook_secret_ref01_ent = client:EventWebhookSecret(nil)
    local event_webhook_secret_ref01_data = helpers.to_map(vs.getprop(
      vs.getpath(setup.data, "new.event_webhook_secret"), "event_webhook_secret_ref01"))
    event_webhook_secret_ref01_data["event_webhook_id"] = setup.idmap["event_webhook01"]

    local event_webhook_secret_ref01_data_result, err = event_webhook_secret_ref01_ent:create(event_webhook_secret_ref01_data, nil)
    assert.is_nil(err)
    event_webhook_secret_ref01_data = helpers.to_map(type(event_webhook_secret_ref01_data_result) == 'table' and event_webhook_secret_ref01_data_result.data_get and event_webhook_secret_ref01_data_result:data_get() or event_webhook_secret_ref01_data_result)
    assert.is_not_nil(event_webhook_secret_ref01_data)
    assert.is_not_nil(event_webhook_secret_ref01_data["id"])

    if setup.live then
      runner.live_pace()
    end
    -- LIST
    local event_webhook_secret_ref01_match = {
      ["event_webhook_id"] = setup.idmap["event_webhook01"],
    }

    local event_webhook_secret_ref01_list_result, err = event_webhook_secret_ref01_ent:list(event_webhook_secret_ref01_match, nil)
    assert.is_nil(err)
    assert.is_table(event_webhook_secret_ref01_list_result)

    local found_item = vs.select(
      runner.entity_list_to_data(event_webhook_secret_ref01_list_result),
      { id = event_webhook_secret_ref01_data["id"] })
    assert.is_false(vs.isempty(found_item))

    if setup.live then
      runner.live_pace()
    end
    -- REMOVE
    local event_webhook_secret_ref01_match_rm0 = {
      id = event_webhook_secret_ref01_data["id"],
    }
    event_webhook_secret_ref01_match_rm0["event_webhook_id"] = setup.idmap["event_webhook_id"] or setup.idmap["event_webhook01"]
    local _, err = event_webhook_secret_ref01_ent:remove(event_webhook_secret_ref01_match_rm0, nil)
    assert.is_nil(err)

    if setup.live then
      runner.live_pace()
    end
    -- LIST
    local event_webhook_secret_ref01_match_rt0 = {
      ["event_webhook_id"] = setup.idmap["event_webhook01"],
    }

    local event_webhook_secret_ref01_list_rt0_result, err = event_webhook_secret_ref01_ent:list(event_webhook_secret_ref01_match_rt0, nil)
    assert.is_nil(err)
    assert.is_table(event_webhook_secret_ref01_list_rt0_result)

    local not_found_item = vs.select(
      runner.entity_list_to_data(event_webhook_secret_ref01_list_rt0_result),
      { id = event_webhook_secret_ref01_data["id"] })
    assert.is_true(vs.isempty(not_found_item))

  end)
end)

function event_webhook_secret_basic_setup(extra)
  runner.load_env_local()

  local entity_data_file = _test_dir .. "../../.sdk/test/entity/event_webhook_secret/EventWebhookSecretTestData.json"
  local f = io.open(entity_data_file, "r")
  if f == nil then
    error("failed to read event_webhook_secret test data: " .. entity_data_file)
  end
  local entity_data_source = f:read("*a")
  f:close()

  local entity_data = json.decode(entity_data_source)

  local options = {}
  options["entity"] = entity_data["existing"]

  local client = sdk.test(options, extra)

  -- Generate idmap via transform.
  local idmap = vs.transform(
    { "event_webhook_secret01", "event_webhook_secret02", "event_webhook_secret03", "event_webhook01", "event_webhook02", "event_webhook03" },
    {
      ["`$PACK`"] = { "", {
        ["`$KEY`"] = "`$COPY`",
        ["`$VAL`"] = { "`$FORMAT`", "upper", "`$COPY`" },
      }},
    }
  )

  -- Whether *_ENTID supplied the idmap, read before env_override consumes
  -- it: without it, the ids a live flow binds are the fixture's synthetic ones.
  local entid_env_raw = os.getenv("EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
  local idmap_overridden = entid_env_raw ~= nil and entid_env_raw:match("^%s*{") ~= nil

  local env = runner.env_override({
    ["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"] = idmap,
    ["EDGETIER_TEST_LIVE"] = "FALSE",
    ["EDGETIER_TEST_EXPLAIN"] = "FALSE",
    ["EDGETIER_APIKEY"] = "",
  })

  local idmap_resolved = helpers.to_map(
    env["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"])
  if idmap_resolved == nil then
    idmap_resolved = helpers.to_map(idmap)
  end

  if env["EDGETIER_TEST_LIVE"] == "TRUE" then
    local merged_opts = vs.merge({
      -- FIRST, so the generated fields below win: sdk-test-control.json's
      -- test.client.options adds to the live client, it does not redirect it.
      runner.live_client_options(),
      {
        apikey = env["EDGETIER_APIKEY"],
      },
      extra or {},
    })
    client = sdk.new(helpers.to_map(merged_opts))
  end

  local live = env["EDGETIER_TEST_LIVE"] == "TRUE"
  return {
    client = client,
    data = entity_data,
    idmap = idmap_resolved,
    env = env,
    explain = env["EDGETIER_TEST_EXPLAIN"] == "TRUE",
    live = live,
    synthetic_only = live and not idmap_overridden,
    now = os.time() * 1000,
  }
end
