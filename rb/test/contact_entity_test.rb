# Contact entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::ContactEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.Contact(nil)
    assert !ent.nil?
  end

  def test_validate
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    client = EdgetierSDK.test(nil, { "feature" => { "validate" => { "active" => true } } })
    err = assert_raises(StandardError) do
      client.Contact(nil).load({ "id" => 1 }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_basic_flow
    setup = contact_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["load"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "contact." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live]
      ["contact01"].each do |_live_key|
        if setup[:synthetic_only] || setup[:idmap][_live_key].nil?
          Runner.live_miss(LIVE_STRICT, "Live entity test blocked: needs #{_live_key} via EDGETIER_TEST_CONTACT_ENTID")
        end
      end
    end
    client = setup[:client]
    if setup[:live]
      Runner.live_existing(setup, LIVE_STRICT, "contact", "contactId", setup[:idmap]["contact01"]) do
        [{ "id" => setup[:idmap]["contact01"] }]
      end
    end

    # Bootstrap entity data from existing test data.
    contact_ref01_data_raw = Vs.items(Helpers.to_map(
      Vs.getpath(setup[:data], "existing.contact")))
    contact_ref01_data = nil
    if contact_ref01_data_raw.length > 0
      contact_ref01_data = Helpers.to_map(contact_ref01_data_raw[0][1])
    end

    Runner.live_pace if setup[:live]
    # LOAD
    contact_ref01_ent = client.Contact(nil)
    contact_ref01_match_dt0 = {
      "id" => contact_ref01_data["contactId"],
    }
    contact_ref01_data_dt0_loaded = contact_ref01_ent.load(contact_ref01_match_dt0, nil)
    contact_ref01_data_dt0_load_result = Helpers.to_map(contact_ref01_data_dt0_loaded.respond_to?(:data_get) ? contact_ref01_data_dt0_loaded.data_get : contact_ref01_data_dt0_loaded)
    assert !contact_ref01_data_dt0_load_result.nil?
    assert Runner.live_same_id(contact_ref01_data_dt0_load_result["contactId"], contact_ref01_data["contactId"])

  end
end

def contact_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "contact", "ContactTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  ((entity_data["existing"] || {})["contact"] || {}).each_value do |rec|
    rec["contactId"] = rec["id"] if rec.is_a?(Hash) && !rec["id"].nil?
  end

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["contact01", "contact02", "contact03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_CONTACT_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_CONTACT_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_CONTACT_ENTID"])
  if idmap_resolved.nil?
    idmap_resolved = Helpers.to_map(idmap)
  end

  if env["EDGETIER_TEST_LIVE"] == "TRUE"
    merged_opts = Vs.merge([
      # FIRST, so the generated fields below win: sdk-test-control.json's
      # test.client.options adds to the live client, it does not redirect it.
      Runner.live_client_options,
      {
        "apikey" => env["EDGETIER_APIKEY"],
      },
      extra || {},
    ])
    client = EdgetierSDK.new(Helpers.to_map(merged_opts))
  end

  live = env["EDGETIER_TEST_LIVE"] == "TRUE"
  {
    client: client,
    data: entity_data,
    idmap: idmap_resolved,
    env: env,
    explain: env["EDGETIER_TEST_EXPLAIN"] == "TRUE",
    live: live,
    synthetic_only: live && !idmap_overridden,
    now: (Time.now.to_f * 1000).to_i,
  }
end
