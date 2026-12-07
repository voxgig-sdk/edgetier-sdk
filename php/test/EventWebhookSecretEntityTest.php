<?php
declare(strict_types=1);

// EventWebhookSecret entity test

require_once __DIR__ . '/../edgetier_sdk.php';
require_once __DIR__ . '/Runner.php';

use PHPUnit\Framework\TestCase;
use Voxgig\Struct\Struct as Vs;

class EventWebhookSecretEntityTest extends TestCase
{
    // main.kit.test.live.strict is true (the default is true): a live
    // request that fails, or a live test missing an input it needs,
    // fails the test.
    // An account with no record for a test to read skips it either way.
    private const LIVE_STRICT = true;

    public function test_create_instance(): void
    {
        $testsdk = EdgetierSDK::test(null, null);
        $ent = $testsdk->EventWebhookSecret(null);
        $this->assertNotNull($ent);
    }

    public function test_validate(): void
    {
        $cfg = EdgetierConfig::shared_config();
        if (!isset($cfg["feature"]["validate"])) {
            $this->markTestSkipped('feature not present in this SDK: validate');
        }
        $client = EdgetierSDK::test(null, ["feature" => ["validate" => ["active" => true]]]);
        $err = null;
        try {
            $client->EventWebhookSecret(null)->list(["event_webhook_id" => 1], null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertSame('validate_failed', $err->sdk_code ?? null);
    }

    public function test_create_route(): void
    {
        $client = EdgetierSDK::test(null, null);
        $dflt = EdgetierSDK::test(null, ["params" => ["event_webhook_id" => 'route101']]);
        foreach ([[$client->EventWebhookSecret(["event_webhook_id" => 'route101']), []], [$client->EventWebhookSecret(null), ["event_webhook_id" => 'route101']],
            [$dflt->EventWebhookSecret(null), []]] as [$ent, $data]) {
            $this->assertSame($ent, $ent->create($data, null));
        }
    }

    public function test_direct_route(): void
    {
        $given = ["event_webhook_id" => 'route101'];
        $fetchdef = EdgetierSDK::test(null, ["params" => $given])
            ->prepare(["path" => '/event-webhooks/{event_webhook_id}/secrets', "method" => "GET"]);
        foreach ($given as $val) {
            $this->assertStringContainsString((string) $val, $fetchdef["url"]);
        }
    }

    public function test_basic_flow(): void
    {
        $setup = event_webhook_secret_basic_setup(null);
        // Per-op sdk-test-control.json skip.
        $_live = !empty($setup["live"]);
        foreach (["create", "list", "remove"] as $_op) {
            [$_shouldSkip, $_reason] = Runner::is_control_skipped("entityOp", "event_webhook_secret." . $_op, $_live ? "live" : "unit");
            if ($_shouldSkip) {
                $this->markTestSkipped($_reason ?? "skipped via sdk-test-control.json");
                return;
            }
        }
        if (!empty($setup["live"]) && getenv('VOXGIG_GETONLY_GUARD') === "TRUE") {
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook_secret.create.0","state":"excluded","attempted":false,"reason":"GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets"}' . "\n");
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook_secret.remove.2","state":"excluded","attempted":false,"reason":"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}"}' . "\n");
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook_secret.list.3","state":"excluded","attempted":false,"reason":"GET-only live run: checks a removal this run does not make"}' . "\n");
        if (!empty($setup["live"])) {
            foreach (["event_webhook01"] as $_liveKey) {
                if (!empty($setup["synthetic_only"]) || null === ($setup["idmap"][$_liveKey] ?? null)) {
                    Runner::live_miss(self::LIVE_STRICT, "Live entity test blocked: needs " . $_liveKey . " via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID");
                }
            }
        }
        $client = $setup["client"];

        // Bootstrap entity data from existing test data.
        $event_webhook_secret_ref01_data_raw = Vs::items(Helpers::to_map(
            Vs::getpath($setup["data"], "existing.event_webhook_secret")));
        $event_webhook_secret_ref01_data = null;
        if (count($event_webhook_secret_ref01_data_raw) > 0) {
            $event_webhook_secret_ref01_data = Helpers::to_map($event_webhook_secret_ref01_data_raw[0][1]);
        }

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_secret_ref01_ent = $client->EventWebhookSecret(null);
        $event_webhook_secret_ref01_match = [
            "event_webhook_id" => $setup["idmap"]["event_webhook01"],
        ];

        $event_webhook_secret_ref01_list_result = $event_webhook_secret_ref01_ent->list($event_webhook_secret_ref01_match, null);
        $this->assertIsArray($event_webhook_secret_ref01_list_result);

            return;
        }

        if (!empty($setup["live"])) {
            foreach (["event_webhook01"] as $_liveKey) {
                if (!empty($setup["synthetic_only"]) || null === ($setup["idmap"][$_liveKey] ?? null)) {
                    Runner::live_miss(self::LIVE_STRICT, "Live entity test blocked: needs " . $_liveKey . " via EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID");
                }
            }
        }
        $client = $setup["client"];

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // CREATE
        $event_webhook_secret_ref01_ent = $client->EventWebhookSecret(null);
        $event_webhook_secret_ref01_data = Helpers::to_map(Vs::getprop(
            Vs::getpath($setup["data"], "new.event_webhook_secret"), "event_webhook_secret_ref01"));
        $event_webhook_secret_ref01_data["event_webhook_id"] = $setup["idmap"]["event_webhook01"];

        $event_webhook_secret_ref01_data_result = $event_webhook_secret_ref01_ent->create($event_webhook_secret_ref01_data, null);
        $event_webhook_secret_ref01_data = Helpers::to_map(is_object($event_webhook_secret_ref01_data_result) && method_exists($event_webhook_secret_ref01_data_result, 'data_get') ? $event_webhook_secret_ref01_data_result->data_get() : $event_webhook_secret_ref01_data_result);
        $this->assertNotNull($event_webhook_secret_ref01_data);
        $this->assertNotNull($event_webhook_secret_ref01_data["id"]);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_secret_ref01_match = [
            "event_webhook_id" => $setup["idmap"]["event_webhook01"],
        ];

        $event_webhook_secret_ref01_list_result = $event_webhook_secret_ref01_ent->list($event_webhook_secret_ref01_match, null);
        $this->assertIsArray($event_webhook_secret_ref01_list_result);

        $found_item = sdk_select(
            Runner::entity_list_to_data($event_webhook_secret_ref01_list_result),
            ["id" => $event_webhook_secret_ref01_data["id"]]);
        $this->assertNotEmpty($found_item);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // REMOVE
        $event_webhook_secret_ref01_match_rm0 = [
            "id" => $event_webhook_secret_ref01_data["id"],
        ];
        $event_webhook_secret_ref01_match_rm0["event_webhook_id"] = $setup["idmap"]["event_webhook_id"] ?? $setup["idmap"]["event_webhook01"] ?? null;
        $event_webhook_secret_ref01_ent->remove($event_webhook_secret_ref01_match_rm0, null);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_secret_ref01_match_rt0 = [
            "event_webhook_id" => $setup["idmap"]["event_webhook01"],
        ];

        $event_webhook_secret_ref01_list_rt0_result = $event_webhook_secret_ref01_ent->list($event_webhook_secret_ref01_match_rt0, null);
        $this->assertIsArray($event_webhook_secret_ref01_list_rt0_result);

        $not_found_item = sdk_select(
            Runner::entity_list_to_data($event_webhook_secret_ref01_list_rt0_result),
            ["id" => $event_webhook_secret_ref01_data["id"]]);
        $this->assertEmpty($not_found_item);

    }
}

function event_webhook_secret_basic_setup($extra)
{
    Runner::load_env_local();

    $entity_data_file = __DIR__ . '/../../.sdk/test/entity/event_webhook_secret/EventWebhookSecretTestData.json';
    $entity_data_source = file_get_contents($entity_data_file);
    $entity_data = json_decode($entity_data_source, true);

    $options = [];
    $options["entity"] = $entity_data["existing"];

    $client = EdgetierSDK::test($options, $extra);

    // Generate idmap.
    $idmap = [];
    foreach (["event_webhook_secret01", "event_webhook_secret02", "event_webhook_secret03", "event_webhook01", "event_webhook02", "event_webhook03"] as $k) {
        $idmap[$k] = strtoupper($k);
    }

    // Whether *_ENTID supplied the idmap, read before env_override consumes
    // it: without it, the ids a live flow binds are the fixture's synthetic ones.
    $entid_env_raw = getenv("EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID");
    $idmap_overridden = $entid_env_raw !== false && str_starts_with(trim($entid_env_raw), "{");

    $env = Runner::env_override([
        "EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID" => $idmap,
        "EDGETIER_TEST_LIVE" => "FALSE",
        "EDGETIER_TEST_EXPLAIN" => "FALSE",
        "EDGETIER_APIKEY" => "",
    ]);

    $idmap_resolved = Helpers::to_map(
        $env["EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID"]);
    if ($idmap_resolved === null) {
        $idmap_resolved = Helpers::to_map($idmap);
    }

    if ($env["EDGETIER_TEST_LIVE"] === "TRUE") {
        $merged_opts = Vs::merge([
            // FIRST, so the generated fields below win: sdk-test-control.json's
            // test.client.options adds to the live client, it does not redirect it.
            Runner::live_client_options(),
            [
                "apikey" => $env["EDGETIER_APIKEY"],
            ],
            // ismap, not a plain "?? []" default: an empty PHP array is a
            // LIST, and a non-map later entry REPLACES the accumulated map in
            // merge - so the no-extras call discarded live_client_options()
            // and the apikey/server map above it.
            Vs::ismap($extra) ? $extra : new \stdClass(),
        ]);
        // "?? []" because merge legitimately answers with a stdClass when every
        // contributing entry is an EMPTY map - an SDK with no apikey and no
        // server variables generates an empty middle entry, so that is the
        // common case, not the edge one. to_map returns null for a non-array by
        // design, and the constructor takes a non-nullable array, so without the
        // fallback every such SDK died on "must be of type array, null given"
        // the moment live mode was switched on. Offline mode never reaches this
        // branch, which is why the offline suite stayed green.
        $client = new EdgetierSDK(Helpers::to_map($merged_opts) ?? []);
    }

    $live = $env["EDGETIER_TEST_LIVE"] === "TRUE";
    return [
        "client" => $client,
        "data" => $entity_data,
        "idmap" => $idmap_resolved,
        "env" => $env,
        "explain" => $env["EDGETIER_TEST_EXPLAIN"] === "TRUE",
        "live" => $live,
        "synthetic_only" => $live && !$idmap_overridden,
        "now" => (int)(microtime(true) * 1000),
    ];
}
