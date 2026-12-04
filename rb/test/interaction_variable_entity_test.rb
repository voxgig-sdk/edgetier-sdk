# InteractionVariable entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::InteractionVariableEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.InteractionVariable(nil)
    assert !ent.nil?
  end

  def test_list_entities
    seed = {
      "entity" => {
        "interaction_variable" => {
          "l1" => { "id" => "l1" },
          "l2" => { "id" => "l2" },
        },
      },
    }
    items = EdgetierSDK.test(seed, nil).InteractionVariable(nil).list(nil, nil)
    # list resolves to one entity per record; data_get reads the record.
    assert_equal 2, items.length
    items.each do |item|
      assert item.respond_to?(:data_get)
      assert item.data_get.is_a?(Hash)
    end
  end

  # The entity stream(action, ...) method runs the op pipeline and
  # returns an Enumerator over result items. With the streaming feature active
  # it yields the feature's incremental output; otherwise it falls back to the
  # materialised list so stream always yields.
  def test_stream
    seed = {
      "entity" => {
        "interaction_variable" => {
          "s1" => { "id" => "s1" },
          "s2" => { "id" => "s2" },
          "s3" => { "id" => "s3" },
        },
      },
    }

    # Fallback: streaming inactive -> yields the materialised list items.
    base = EdgetierSDK.test(seed, nil)
    seen = base.InteractionVariable(nil).stream("list", nil, nil).to_a
    assert_equal 3, seen.length

    # Inbound: streaming active -> yields each item from the feature.
    cfg = EdgetierConfig.shared_config
    if cfg["feature"].is_a?(Hash) && cfg["feature"].key?("streaming")
      sdk = EdgetierSDK.test(seed, { "feature" => { "streaming" => { "active" => true } } })
      got = []
      sdk.InteractionVariable(nil).stream("list", nil, nil).each do |item|
        if item.is_a?(Array)
          got.concat(item)
        else
          got << item
        end
      end
      assert_equal 3, got.length
    end
  end

  class FailHook < EdgetierBaseFeature
    attr_reader :unexpected

    def initialize
      super()
      @name = "failhook"
      @unexpected = 0
    end

    def PreSpec(ctx)
      raise "interaction_variable hook failed"
    end

    def PreUnexpected(ctx)
      @unexpected += 1
    end
  end

  def test_stream_error
    offline = { "net" => { "offline" => true } }
    err = assert_raises(StandardError) do
      EdgetierSDK.test(offline, nil).InteractionVariable(nil).stream("list", nil, nil).to_a
    end
    assert_match(/offline/, err.message)

    EdgetierSDK.test(offline, nil).InteractionVariable(nil)
      .stream("list", nil, { "ctrl" => { "throw" => false } }).to_a

    cfg = EdgetierConfig.shared_config
    if cfg["feature"].is_a?(Hash) && cfg["feature"].key?("rbac")
      denied = EdgetierSDK.test(nil, { "feature" => { "rbac" => { "active" => true, "deny" => true } } })
      err = assert_raises(StandardError) do
        denied.InteractionVariable(nil).stream("list", nil, nil).to_a
      end
      assert_equal "rbac_denied", err.code
    end
  end

  def test_stream_ctrl
    explain = {}
    ctrl = { "explain" => explain }
    EdgetierSDK.test(nil, nil).InteractionVariable(nil).stream("list", nil, { "ctrl" => ctrl }).to_a
    assert_equal ["explain"], ctrl.keys
    assert_same explain, ctrl["explain"]
    refute_empty explain
  end

  def test_unexpected
    hook = FailHook.new
    client = EdgetierSDK.new({ "feature" => { "test" => { "active" => true } }, "extend" => [hook] })

    err = assert_raises(StandardError) do
      client.InteractionVariable(nil).list(nil, nil)
    end
    assert_match(/hook failed/, err.message)
    assert_operator hook.unexpected, :>, 0

    fired = hook.unexpected
    assert_nil client.InteractionVariable(nil).list(nil, { "throw" => false })
    assert_operator hook.unexpected, :>, fired
  end

  def test_validate_list_response
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    opts = { "feature" => { "validate" => { "active" => true, "request" => false, "response" => true } } }
    listed = EdgetierSDK.test({ "entity" => { "interaction_variable" => { "v1" => { "interactionVariable" => "x", "interactionVariableId" => "x" } } } }, opts).InteractionVariable(nil).list(nil, nil)
    assert_equal ["v1"], listed.map { |ent| ent.data_get["id"] }
    err = assert_raises(StandardError) do
      EdgetierSDK.test({ "entity" => { "interaction_variable" => { "v1" => { "interactionVariable" => 1, "interactionVariableId" => "x" } } } }, opts).InteractionVariable(nil).list(nil, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_validate
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    client = EdgetierSDK.test(nil, { "feature" => { "validate" => { "active" => true } } })
    err = assert_raises(StandardError) do
      client.InteractionVariable(nil).list({ "interaction_variable" => 1 }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_basic_flow
    setup = interaction_variable_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["create", "list"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "interaction_variable." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live] && ENV["VOXGIG_GETONLY_GUARD"] == "TRUE"
      puts "LIVE STEP {\"id\":\"interaction_variable.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /interactions/variables\"}"
    client = setup[:client]

    # Bootstrap entity data from existing test data.
    interaction_variable_ref01_data_raw = Vs.items(Helpers.to_map(
      Vs.getpath(setup[:data], "existing.interaction_variable")))
    interaction_variable_ref01_data = nil
    if interaction_variable_ref01_data_raw.length > 0
      interaction_variable_ref01_data = Helpers.to_map(interaction_variable_ref01_data_raw[0][1])
    end

    Runner.live_pace if setup[:live]
    # LIST
    interaction_variable_ref01_ent = client.InteractionVariable(nil)
    interaction_variable_ref01_match = {}

    interaction_variable_ref01_list_result = interaction_variable_ref01_ent.list(interaction_variable_ref01_match, nil)
    assert interaction_variable_ref01_list_result.is_a?(Array)

      return
    end

    client = setup[:client]

    Runner.live_pace if setup[:live]
    # CREATE
    interaction_variable_ref01_ent = client.InteractionVariable(nil)
    interaction_variable_ref01_data = Helpers.to_map(Vs.getprop(
      Vs.getpath(setup[:data], "new.interaction_variable"), "interaction_variable_ref01"))

    interaction_variable_ref01_data_result = interaction_variable_ref01_ent.create(interaction_variable_ref01_data, nil)
    interaction_variable_ref01_data = Helpers.to_map(interaction_variable_ref01_data_result.respond_to?(:data_get) ? interaction_variable_ref01_data_result.data_get : interaction_variable_ref01_data_result)
    assert !interaction_variable_ref01_data.nil?

    Runner.live_pace if setup[:live]
    # LIST
    interaction_variable_ref01_match = {}

    interaction_variable_ref01_list_result = interaction_variable_ref01_ent.list(interaction_variable_ref01_match, nil)
    assert interaction_variable_ref01_list_result.is_a?(Array)

  end
end

def interaction_variable_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "interaction_variable", "InteractionVariableTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["interaction_variable01", "interaction_variable02", "interaction_variable03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_INTERACTION_VARIABLE_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_INTERACTION_VARIABLE_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_INTERACTION_VARIABLE_ENTID"])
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
