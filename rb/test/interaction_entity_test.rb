# Interaction entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::InteractionEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.Interaction(nil)
    assert !ent.nil?
  end

  def test_validate
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    client = EdgetierSDK.test(nil, { "feature" => { "validate" => { "active" => true } } })
    err = assert_raises(StandardError) do
      client.Interaction(nil).load({ "id" => 1 }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_basic_flow
    setup = interaction_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["create", "update", "load"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "interaction." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live] && ENV["VOXGIG_GETONLY_GUARD"] == "TRUE"
      puts "LIVE STEP {\"id\":\"interaction.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions\"}"
      puts "LIVE STEP {\"id\":\"interaction.update.1\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /interactions/{interaction_id}\"}"
      puts "LIVE STEP {\"id\":\"interaction.load.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: reads a record only interaction.create.0 gives\"}"
      skip("Live coverage incomplete: interaction.create.0 excluded (GET-only live run: needs POST /interactions); interaction.update.1 excluded (GET-only live run: needs PATCH /interactions/{interaction_id}); interaction.load.2 excluded (GET-only live run: reads a record only interaction.create.0 gives)")
    end

    client = setup[:client]

    Runner.live_pace if setup[:live]
    # CREATE
    interaction_ref01_ent = client.Interaction(nil)
    interaction_ref01_data = Helpers.to_map(Vs.getprop(
      Vs.getpath(setup[:data], "new.interaction"), "interaction_ref01"))

    interaction_ref01_data_result = interaction_ref01_ent.create(interaction_ref01_data, nil)
    interaction_ref01_data = Helpers.to_map(interaction_ref01_data_result.respond_to?(:data_get) ? interaction_ref01_data_result.data_get : interaction_ref01_data_result)
    assert !interaction_ref01_data.nil?
    assert !interaction_ref01_data["interactionId"].nil?

    Runner.live_pace if setup[:live]
    # UPDATE
    interaction_ref01_data_up0_up = {
      "id" => interaction_ref01_data["interactionId"],
    }

    interaction_ref01_markdef_up0_name = "agentId"
    interaction_ref01_markdef_up0_value = "Mark01-interaction_ref01_#{setup[:now]}"
    interaction_ref01_data_up0_up[interaction_ref01_markdef_up0_name] = interaction_ref01_markdef_up0_value

    interaction_ref01_resdata_up0_result = interaction_ref01_ent.update(interaction_ref01_data_up0_up, nil)
    interaction_ref01_resdata_up0 = Helpers.to_map(interaction_ref01_resdata_up0_result.respond_to?(:data_get) ? interaction_ref01_resdata_up0_result.data_get : interaction_ref01_resdata_up0_result)
    assert !interaction_ref01_resdata_up0.nil?
    assert Runner.live_same_id(interaction_ref01_resdata_up0["interactionId"], interaction_ref01_data_up0_up["id"])
    assert_equal interaction_ref01_resdata_up0[interaction_ref01_markdef_up0_name], interaction_ref01_markdef_up0_value

    Runner.live_pace if setup[:live]
    # LOAD
    interaction_ref01_match_dt0 = {
      "id" => interaction_ref01_data["interactionId"],
    }
    interaction_ref01_data_dt0_loaded = interaction_ref01_ent.load(interaction_ref01_match_dt0, nil)
    interaction_ref01_data_dt0_load_result = Helpers.to_map(interaction_ref01_data_dt0_loaded.respond_to?(:data_get) ? interaction_ref01_data_dt0_loaded.data_get : interaction_ref01_data_dt0_loaded)
    assert !interaction_ref01_data_dt0_load_result.nil?
    assert Runner.live_same_id(interaction_ref01_data_dt0_load_result["interactionId"], interaction_ref01_data["interactionId"])

  end
end

def interaction_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "interaction", "InteractionTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  ((entity_data["existing"] || {})["interaction"] || {}).each_value do |rec|
    rec["interactionId"] = rec["id"] if rec.is_a?(Hash) && !rec["id"].nil?
  end

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["interaction01", "interaction02", "interaction03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_INTERACTION_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_INTERACTION_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_INTERACTION_ENTID"])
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
