# EventWebhook entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::EventWebhookEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.EventWebhook(nil)
    assert !ent.nil?
  end

  def test_list_entities
    seed = {
      "entity" => {
        "event_webhook" => {
          "l1" => { "id" => "l1" },
          "l2" => { "id" => "l2" },
        },
      },
    }
    items = EdgetierSDK.test(seed, nil).EventWebhook(nil).list(nil, nil)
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
        "event_webhook" => {
          "s1" => { "id" => "s1" },
          "s2" => { "id" => "s2" },
          "s3" => { "id" => "s3" },
        },
      },
    }

    # Fallback: streaming inactive -> yields the materialised list items.
    base = EdgetierSDK.test(seed, nil)
    seen = base.EventWebhook(nil).stream("list", nil, nil).to_a
    assert_equal 3, seen.length

    # Inbound: streaming active -> yields each item from the feature.
    cfg = EdgetierConfig.shared_config
    if cfg["feature"].is_a?(Hash) && cfg["feature"].key?("streaming")
      sdk = EdgetierSDK.test(seed, { "feature" => { "streaming" => { "active" => true } } })
      got = []
      sdk.EventWebhook(nil).stream("list", nil, nil).each do |item|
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
      raise "event_webhook hook failed"
    end

    def PreUnexpected(ctx)
      @unexpected += 1
    end
  end

  def test_stream_error
    offline = { "net" => { "offline" => true } }
    err = assert_raises(StandardError) do
      EdgetierSDK.test(offline, nil).EventWebhook(nil).stream("list", nil, nil).to_a
    end
    assert_match(/offline/, err.message)

    EdgetierSDK.test(offline, nil).EventWebhook(nil)
      .stream("list", nil, { "ctrl" => { "throw" => false } }).to_a

    cfg = EdgetierConfig.shared_config
    if cfg["feature"].is_a?(Hash) && cfg["feature"].key?("rbac")
      denied = EdgetierSDK.test(nil, { "feature" => { "rbac" => { "active" => true, "deny" => true } } })
      err = assert_raises(StandardError) do
        denied.EventWebhook(nil).stream("list", nil, nil).to_a
      end
      assert_equal "rbac_denied", err.code
    end
  end

  def test_stream_ctrl
    explain = {}
    ctrl = { "explain" => explain }
    EdgetierSDK.test(nil, nil).EventWebhook(nil).stream("list", nil, { "ctrl" => ctrl }).to_a
    assert_equal ["explain"], ctrl.keys
    assert_same explain, ctrl["explain"]
    refute_empty explain
  end

  def test_unexpected
    hook = FailHook.new
    client = EdgetierSDK.new({ "feature" => { "test" => { "active" => true } }, "extend" => [hook] })

    err = assert_raises(StandardError) do
      client.EventWebhook(nil).list(nil, nil)
    end
    assert_match(/hook failed/, err.message)
    assert_operator hook.unexpected, :>, 0

    fired = hook.unexpected
    assert_nil client.EventWebhook(nil).list(nil, { "throw" => false })
    assert_operator hook.unexpected, :>, fired
  end

  def test_validate_list_response
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    opts = { "feature" => { "validate" => { "active" => true, "request" => false, "response" => true } } }
    listed = EdgetierSDK.test({ "entity" => { "event_webhook" => { "v1" => { "url" => "x" } } } }, opts).EventWebhook(nil).list(nil, nil)
    assert_equal ["v1"], listed.map { |ent| ent.data_get["id"] }
    err = assert_raises(StandardError) do
      EdgetierSDK.test({ "entity" => { "event_webhook" => { "v1" => { "url" => "x", "createDateTime" => 1 } } } }, opts).EventWebhook(nil).list(nil, nil)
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
      client.EventWebhook(nil).list({ "cursor" => 1 }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_basic_flow
    setup = event_webhook_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["create", "list", "update", "remove"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "event_webhook." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live] && ENV["VOXGIG_GETONLY_GUARD"] == "TRUE"
      puts "LIVE STEP {\"id\":\"event_webhook.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks\"}"
      puts "LIVE STEP {\"id\":\"event_webhook.update.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}\"}"
      puts "LIVE STEP {\"id\":\"event_webhook.remove.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}\"}"
      puts "LIVE STEP {\"id\":\"event_webhook.list.4\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}"
    client = setup[:client]

    # Bootstrap entity data from existing test data.
    event_webhook_ref01_data_raw = Vs.items(Helpers.to_map(
      Vs.getpath(setup[:data], "existing.event_webhook")))
    event_webhook_ref01_data = nil
    if event_webhook_ref01_data_raw.length > 0
      event_webhook_ref01_data = Helpers.to_map(event_webhook_ref01_data_raw[0][1])
    end

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_ref01_ent = client.EventWebhook(nil)
    event_webhook_ref01_match = {}

    event_webhook_ref01_list_result = event_webhook_ref01_ent.list(event_webhook_ref01_match, nil)
    assert event_webhook_ref01_list_result.is_a?(Array)

      return
    end

    client = setup[:client]

    Runner.live_pace if setup[:live]
    # CREATE
    event_webhook_ref01_ent = client.EventWebhook(nil)
    event_webhook_ref01_data = Helpers.to_map(Vs.getprop(
      Vs.getpath(setup[:data], "new.event_webhook"), "event_webhook_ref01"))

    event_webhook_ref01_data_result = event_webhook_ref01_ent.create(event_webhook_ref01_data, nil)
    event_webhook_ref01_data = Helpers.to_map(event_webhook_ref01_data_result.respond_to?(:data_get) ? event_webhook_ref01_data_result.data_get : event_webhook_ref01_data_result)
    assert !event_webhook_ref01_data.nil?
    assert !event_webhook_ref01_data["eventWebhookId"].nil?

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_ref01_match = {}

    event_webhook_ref01_list_result = event_webhook_ref01_ent.list(event_webhook_ref01_match, nil)
    assert event_webhook_ref01_list_result.is_a?(Array)

    found_item = Vs.select(
      Runner.entity_list_to_data(event_webhook_ref01_list_result),
      { "eventWebhookId" => event_webhook_ref01_data["eventWebhookId"] })
    assert !Vs.isempty(found_item)

    Runner.live_pace if setup[:live]
    # UPDATE
    event_webhook_ref01_data_up0_up = {
      "id" => event_webhook_ref01_data["eventWebhookId"],
    }

    event_webhook_ref01_markdef_up0_name = "contactEmailAddress"
    event_webhook_ref01_markdef_up0_value = "Mark01-event_webhook_ref01_#{setup[:now]}"
    event_webhook_ref01_data_up0_up[event_webhook_ref01_markdef_up0_name] = event_webhook_ref01_markdef_up0_value

    event_webhook_ref01_resdata_up0_result = event_webhook_ref01_ent.update(event_webhook_ref01_data_up0_up, nil)
    event_webhook_ref01_resdata_up0 = Helpers.to_map(event_webhook_ref01_resdata_up0_result.respond_to?(:data_get) ? event_webhook_ref01_resdata_up0_result.data_get : event_webhook_ref01_resdata_up0_result)
    assert !event_webhook_ref01_resdata_up0.nil?
    assert Runner.live_same_id(event_webhook_ref01_resdata_up0["eventWebhookId"], event_webhook_ref01_data_up0_up["id"])
    assert_equal event_webhook_ref01_resdata_up0[event_webhook_ref01_markdef_up0_name], event_webhook_ref01_markdef_up0_value

    Runner.live_pace if setup[:live]
    # REMOVE
    event_webhook_ref01_match_rm0 = {
      "id" => event_webhook_ref01_data["eventWebhookId"],
    }
    event_webhook_ref01_ent.remove(event_webhook_ref01_match_rm0, nil)

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_ref01_match_rt0 = {}

    event_webhook_ref01_list_rt0_result = event_webhook_ref01_ent.list(event_webhook_ref01_match_rt0, nil)
    assert event_webhook_ref01_list_rt0_result.is_a?(Array)

    not_found_item = Vs.select(
      Runner.entity_list_to_data(event_webhook_ref01_list_rt0_result),
      { "eventWebhookId" => event_webhook_ref01_data["eventWebhookId"] })
    assert Vs.isempty(not_found_item)

  end
end

def event_webhook_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "event_webhook", "EventWebhookTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  ((entity_data["existing"] || {})["event_webhook"] || {}).each_value do |rec|
    rec["eventWebhookId"] = rec["id"] if rec.is_a?(Hash) && !rec["id"].nil?
  end

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["event_webhook01", "event_webhook02", "event_webhook03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_EVENT_WEBHOOK_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_EVENT_WEBHOOK_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_EVENT_WEBHOOK_ENTID"])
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
