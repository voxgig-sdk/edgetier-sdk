# EventWebhookSecret entity test

require "minitest/autorun"
require "json"
require_relative "../Edgetier_sdk"
require_relative "runner"

class Edgetier::EventWebhookSecretEntityTest < Minitest::Test
  # main.kit.test.live.strict is true (the default is true): a live
  # request that fails, or a live test missing an input it needs,
  # fails the test.
  # An account with no record for a test to read skips it either way.
  LIVE_STRICT = true

  def test_create_instance
    testsdk = EdgetierSDK.test(nil, nil)
    ent = testsdk.EventWebhookSecret(nil)
    assert !ent.nil?
  end

  def test_validate
    cfg = EdgetierConfig.shared_config
    unless cfg["feature"].is_a?(Hash) && cfg["feature"].key?("validate")
      skip("feature not present in this SDK: validate")
    end
    client = EdgetierSDK.test(nil, { "feature" => { "validate" => { "active" => true } } })
    err = assert_raises(StandardError) do
      client.EventWebhookSecret(nil).list({ "event_webhook_id" => 1 }, nil)
    end
    assert_equal "validate_failed", err.code
  end

  def test_create_route
    client = EdgetierSDK.test(nil, nil)
    dflt = EdgetierSDK.test(nil, { "params" => { "event_webhook_id" => "route101" } })
    [[client.EventWebhookSecret({ "event_webhook_id" => "route101" }), {}], [client.EventWebhookSecret(nil), { "event_webhook_id" => "route101" }],
     [dflt.EventWebhookSecret(nil), {}]].each do |ent, data|
      assert_same ent, ent.create(data, nil)
    end
  end

  def test_direct_route
    given = { "event_webhook_id" => "route101" }
    fetchdef = EdgetierSDK.test(nil, { "params" => given })
      .prepare({ "path" => "/event-webhooks/{event_webhook_id}/secrets", "method" => "GET" })
    given.each_value { |val| assert_includes fetchdef["url"], val.to_s }
  end

  def test_basic_flow
    setup = event_webhook_secret_basic_setup(nil)
    # Per-op sdk-test-control.json skip.
    _live = setup[:live] || false
    ["create", "list", "remove"].each do |_op|
      _should_skip, _reason = Runner.is_control_skipped("entityOp", "event_webhook_secret." + _op, _live ? "live" : "unit")
      if _should_skip
        skip(_reason || "skipped via sdk-test-control.json")
        return
      end
    end
    if setup[:live] && ENV["VOXGIG_GETONLY_GUARD"] == "TRUE"
      puts "LIVE STEP {\"id\":\"event_webhook_secret.create.0\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets\"}"
      puts "LIVE STEP {\"id\":\"event_webhook_secret.remove.2\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}\"}"
      puts "LIVE STEP {\"id\":\"event_webhook_secret.list.3\",\"state\":\"excluded\",\"attempted\":false,\"reason\":\"GET-only live run: checks a removal this run does not make\"}"
    if setup[:live]
      ["event_webhook01"].each do |_live_key|
        if setup[:synthetic_only] || setup[:idmap][_live_key].nil?
          Runner.live_miss(LIVE_STRICT, "Live entity test blocked: needs #{_live_key} via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
        end
      end
    end
    client = setup[:client]

    # Bootstrap entity data from existing test data.
    event_webhook_secret_ref01_data_raw = Vs.items(Helpers.to_map(
      Vs.getpath(setup[:data], "existing.event_webhook_secret")))
    event_webhook_secret_ref01_data = nil
    if event_webhook_secret_ref01_data_raw.length > 0
      event_webhook_secret_ref01_data = Helpers.to_map(event_webhook_secret_ref01_data_raw[0][1])
    end

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_secret_ref01_ent = client.EventWebhookSecret(nil)
    event_webhook_secret_ref01_match = {
      "event_webhook_id" => setup[:idmap]["event_webhook01"],
    }

    event_webhook_secret_ref01_list_result = event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match, nil)
    assert event_webhook_secret_ref01_list_result.is_a?(Array)

      return
    end

    if setup[:live]
      ["event_webhook01"].each do |_live_key|
        if setup[:synthetic_only] || setup[:idmap][_live_key].nil?
          Runner.live_miss(LIVE_STRICT, "Live entity test blocked: needs #{_live_key} via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID")
        end
      end
    end
    client = setup[:client]

    Runner.live_pace if setup[:live]
    # CREATE
    event_webhook_secret_ref01_ent = client.EventWebhookSecret(nil)
    event_webhook_secret_ref01_data = Helpers.to_map(Vs.getprop(
      Vs.getpath(setup[:data], "new.event_webhook_secret"), "event_webhook_secret_ref01"))
    event_webhook_secret_ref01_data["event_webhook_id"] = setup[:idmap]["event_webhook01"]

    event_webhook_secret_ref01_data_result = event_webhook_secret_ref01_ent.create(event_webhook_secret_ref01_data, nil)
    event_webhook_secret_ref01_data = Helpers.to_map(event_webhook_secret_ref01_data_result.respond_to?(:data_get) ? event_webhook_secret_ref01_data_result.data_get : event_webhook_secret_ref01_data_result)
    assert !event_webhook_secret_ref01_data.nil?
    assert !event_webhook_secret_ref01_data["id"].nil?

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_secret_ref01_match = {
      "event_webhook_id" => setup[:idmap]["event_webhook01"],
    }

    event_webhook_secret_ref01_list_result = event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match, nil)
    assert event_webhook_secret_ref01_list_result.is_a?(Array)

    found_item = Vs.select(
      Runner.entity_list_to_data(event_webhook_secret_ref01_list_result),
      { "id" => event_webhook_secret_ref01_data["id"] })
    assert !Vs.isempty(found_item)

    Runner.live_pace if setup[:live]
    # REMOVE
    event_webhook_secret_ref01_match_rm0 = {
      "id" => event_webhook_secret_ref01_data["id"],
    }
    event_webhook_secret_ref01_match_rm0["event_webhook_id"] = setup[:idmap]["event_webhook_id"] || setup[:idmap]["event_webhook01"]
    event_webhook_secret_ref01_ent.remove(event_webhook_secret_ref01_match_rm0, nil)

    Runner.live_pace if setup[:live]
    # LIST
    event_webhook_secret_ref01_match_rt0 = {
      "event_webhook_id" => setup[:idmap]["event_webhook01"],
    }

    event_webhook_secret_ref01_list_rt0_result = event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match_rt0, nil)
    assert event_webhook_secret_ref01_list_rt0_result.is_a?(Array)

    not_found_item = Vs.select(
      Runner.entity_list_to_data(event_webhook_secret_ref01_list_rt0_result),
      { "id" => event_webhook_secret_ref01_data["id"] })
    assert Vs.isempty(not_found_item)

  end
end

def event_webhook_secret_basic_setup(extra)
  Runner.load_env_local

  entity_data_file = File.join(__dir__, "..", "..", ".sdk", "test", "entity", "event_webhook_secret", "EventWebhookSecretTestData.json")
  entity_data_source = File.read(entity_data_file, encoding: "UTF-8")
  entity_data = JSON.parse(entity_data_source)

  options = {}
  options["entity"] = entity_data["existing"]

  client = EdgetierSDK.test(options, extra)

  # Generate idmap via transform.
  idmap = Vs.transform(
    ["event_webhook_secret01", "event_webhook_secret02", "event_webhook_secret03", "event_webhook01", "event_webhook02", "event_webhook03"],
    {
      "`$PACK`" => ["", {
        "`$KEY`" => "`$COPY`",
        "`$VAL`" => ["`$FORMAT`", "upper", "`$COPY`"],
      }],
    }
  )

  # Whether *_ENTID supplied the idmap, read before env_override consumes
  # it: without it, the ids a live flow binds are the fixture's synthetic ones.
  entid_env_raw = ENV["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"]
  idmap_overridden = !entid_env_raw.nil? && entid_env_raw.strip.start_with?("{")

  env = Runner.env_override({
    "EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID" => idmap,
    "EDGETIER_TEST_LIVE" => "FALSE",
    "EDGETIER_TEST_EXPLAIN" => "FALSE",
    "EDGETIER_APIKEY" => "",
  })

  idmap_resolved = Helpers.to_map(
    env["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"])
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
