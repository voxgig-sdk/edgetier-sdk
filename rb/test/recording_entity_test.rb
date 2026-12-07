# Recording entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::RecordingEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.Recording(nil)
    assert !ent.nil?
  end

  def test_validate
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    client = EdgetierSDK.test(nil, { "feature" => { "validate" => { "active" => true } } })
    err = assert_raises(StandardError) do
      client.Recording(nil).create({ "interaction_id" => 1, "fileName" => "x", "preferDualChannel" => true }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_create_route
    client = EdgetierSDK.test(nil, nil)
    dflt = EdgetierSDK.test(nil, { "params" => { "interaction_id" => "route101" } })
    [[client.Recording({ "interaction_id" => "route101" }), {}], [client.Recording(nil), { "interaction_id" => "route101" }],
     [dflt.Recording(nil), {}]].each do |ent, data|
      assert_same ent, ent.create(data, nil)
    end
  end

  def test_direct_route
    given = { "interaction_id" => "route101" }
    fetchdef = EdgetierSDK.test(nil, { "params" => given })
      .prepare({ "path" => "/interactions/{interaction_id}/recordings", "method" => "GET" })
    given.each_value { |val| assert_includes fetchdef["url"], val.to_s }
  end

  def test_basic_flow
    setup = recording_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["create"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "recording." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live] && ENV["VOXGIG_GETONLY_GUARD"] == "TRUE"
      puts "LIVE STEP {\"id\":\"recording.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions/{interaction_id}/recordings\"}"
      skip("Live coverage incomplete: recording.create.0 excluded (GET-only live run: needs POST /interactions/{interaction_id}/recordings)")
    end

    if setup[:live]
      ["interaction01"].each do |_live_key|
        if setup[:synthetic_only] || setup[:idmap][_live_key].nil?
          Runner.live_miss(LIVE_STRICT, "Live entity test blocked: needs #{_live_key} via EDGETIER_TEST_RECORDING_ENTID")
        end
      end
    end
    client = setup[:client]

    Runner.live_pace if setup[:live]
    # CREATE
    recording_ref01_ent = client.Recording(nil)
    recording_ref01_data = Helpers.to_map(Vs.getprop(
      Vs.getpath(setup[:data], "new.recording"), "recording_ref01"))
    recording_ref01_data["interaction_id"] = setup[:idmap]["interaction01"]

    recording_ref01_data_result = recording_ref01_ent.create(recording_ref01_data, nil)
    recording_ref01_data = Helpers.to_map(recording_ref01_data_result.respond_to?(:data_get) ? recording_ref01_data_result.data_get : recording_ref01_data_result)
    assert !recording_ref01_data.nil?

  end
end

def recording_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "recording", "RecordingTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["recording01", "recording02", "recording03", "interaction01", "interaction02", "interaction03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_RECORDING_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_RECORDING_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_RECORDING_ENTID"])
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
