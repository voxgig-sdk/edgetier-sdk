-- RecordingUrl entity test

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


describe("RecordingUrlEntity", function()
  it("should create instance", function()
    local testsdk = sdk.test(nil, nil)
    local ent = testsdk:RecordingUrl(nil)
    assert.is_not_nil(ent)
  end)

  it("should refuse an invalid request", function()
    local config = require("config_shared")()
    if type(config.feature) ~= "table" or config.feature.validate == nil then
      pending("feature not present in this SDK: validate")
      return
    end
    local client = sdk.test(nil, { feature = { validate = { active = true } } })
    local _, err = client:RecordingUrl(nil):create({ ["interaction_id"] = 1, ["fileExtension"] = "x" }, nil)
    assert.are.equal("validate_failed", type(err) == "table" and err.code or nil)
  end)

  it("should run basic flow", function()
    local setup = recording_url_basic_setup(nil)
    -- Per-op sdk-test-control.json skip.
    local _live = setup.live or false
    for _, _op in ipairs({"create"}) do
      local _should_skip, _reason = runner.is_control_skipped("entityOp", "recording_url." .. _op, _live and "live" or "unit")
      if _should_skip then
        pending(_reason or "skipped via sdk-test-control.json")
        return
      end
    end
    if setup.live and os.getenv("VOXGIG_GETONLY_GUARD") == "TRUE" then
      print("LIVE STEP {\"id\":\"recording_url.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls\"}")
      pending("Live coverage incomplete: recording_url.create.0 excluded (GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls)")
      return
    end

    if setup.live then
      for _, _live_key in ipairs({"interaction01"}) do
        if setup.synthetic_only or setup.idmap[_live_key] == nil then
          runner.live_miss(pending, LIVE_STRICT, "Live entity test blocked: needs " .. _live_key .. " via EDGETIER_TEST_RECORDING_URL_ENTID")
        end
      end
    end
    local client = setup.client

    if setup.live then
      runner.live_pace()
    end
    -- CREATE
    local recording_url_ref01_ent = client:RecordingUrl(nil)
    local recording_url_ref01_data = helpers.to_map(vs.getprop(
      vs.getpath(setup.data, "new.recording_url"), "recording_url_ref01"))
    recording_url_ref01_data["interaction_id"] = setup.idmap["interaction01"]

    local recording_url_ref01_data_result, err = recording_url_ref01_ent:create(recording_url_ref01_data, nil)
    assert.is_nil(err)
    recording_url_ref01_data = helpers.to_map(type(recording_url_ref01_data_result) == 'table' and recording_url_ref01_data_result.data_get and recording_url_ref01_data_result:data_get() or recording_url_ref01_data_result)
    assert.is_not_nil(recording_url_ref01_data)

  end)
end)

function recording_url_basic_setup(extra)
  runner.load_env_local()

  local entity_data_file = _test_dir .. "../../.sdk/test/entity/recording_url/RecordingUrlTestData.json"
  local f = io.open(entity_data_file, "r")
  if f == nil then
    error("failed to read recording_url test data: " .. entity_data_file)
  end
  local entity_data_source = f:read("*a")
  f:close()

  local entity_data = json.decode(entity_data_source)

  local options = {}
  options["entity"] = entity_data["existing"]

  local client = sdk.test(options, extra)

  -- Generate idmap via transform.
  local idmap = vs.transform(
    { "recording_url01", "recording_url02", "recording_url03", "interaction01", "interaction02", "interaction03" },
    {
      ["`$PACK`"] = { "", {
        ["`$KEY`"] = "`$COPY`",
        ["`$VAL`"] = { "`$FORMAT`", "upper", "`$COPY`" },
      }},
    }
  )

  -- Whether *_ENTID supplied the idmap, read before env_override consumes
  -- it: without it, the ids a live flow binds are the fixture's synthetic ones.
  local entid_env_raw = os.getenv("EDGETIER_TEST_RECORDING_URL_ENTID")
  local idmap_overridden = entid_env_raw ~= nil and entid_env_raw:match("^%s*{") ~= nil

  local env = runner.env_override({
    ["EDGETIER_TEST_RECORDING_URL_ENTID"] = idmap,
    ["EDGETIER_TEST_LIVE"] = "FALSE",
    ["EDGETIER_TEST_EXPLAIN"] = "FALSE",
    ["EDGETIER_APIKEY"] = "",
  })

  local idmap_resolved = helpers.to_map(
    env["EDGETIER_TEST_RECORDING_URL_ENTID"])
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
