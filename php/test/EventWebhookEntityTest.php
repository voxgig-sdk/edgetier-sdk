<?php
declare(strict_types=1);

// EventWebhook entity test

require_once __DIR__ . '/../edgetier_sdk.php';
require_once __DIR__ . '/Runner.php';

use PHPUnit\Framework\TestCase;
use Voxgig\Struct\Struct as Vs;

class EventWebhookEntityTestFailHook extends EdgetierBaseFeature
{
    public int $unexpected = 0;

    public function __construct()
    {
        parent::__construct();
        $this->name = 'failhook';
    }

    public function init(EdgetierContext $ctx, array $options): void
    {
    }

    public function PreSpec(EdgetierContext $ctx): void
    {
        throw new \RuntimeException('event_webhook hook failed');
    }

    public function PreUnexpected(EdgetierContext $ctx): void
    {
        $this->unexpected++;
    }
}

class EventWebhookEntityTest extends TestCase
{
    // main.kit.test.live.strict is true (the default is true): a live
    // request that fails, or a live test missing an input it needs,
    // fails the test.
    // An account with no record for a test to read skips it either way.
    private const LIVE_STRICT = true;

    public function test_create_instance(): void
    {
        $testsdk = EdgetierSDK::test(null, null);
        $ent = $testsdk->EventWebhook(null);
        $this->assertNotNull($ent);
    }

    // The entity stream(action, ...) method runs the op pipeline
    // and yields result items. With the streaming feature active it yields the
    // feature's incremental output; otherwise it falls back to the materialised
    // list so stream always yields.
    public function test_stream(): void
    {
        $seed = [
            "entity" => [
                "event_webhook" => [
                    "s1" => ["id" => "s1"],
                    "s2" => ["id" => "s2"],
                    "s3" => ["id" => "s3"],
                ],
            ],
        ];

        // Fallback: streaming inactive -> yields the materialised list items.
        $base = EdgetierSDK::test($seed, null);
        $seen = iterator_to_array($base->EventWebhook(null)->stream("list", null, null), false);
        $this->assertCount(3, $seen);

        // Inbound: streaming active -> yields each item from the feature.
        $cfg = EdgetierConfig::shared_config();
        if (isset($cfg["feature"]) && is_array($cfg["feature"]) && isset($cfg["feature"]["streaming"])) {
            $sdk = EdgetierSDK::test($seed, ["feature" => ["streaming" => ["active" => true]]]);
            $got = [];
            foreach ($sdk->EventWebhook(null)->stream("list", null, null) as $item) {
                if (is_array($item) && array_is_list($item)) {
                    foreach ($item as $sub) {
                        $got[] = $sub;
                    }
                } else {
                    $got[] = $item;
                }
            }
            $this->assertCount(3, $got);
        }
    }

    public function test_stream_error(): void
    {
        $offline = ["net" => ["offline" => true]];
        $streamerr = null;
        try {
            iterator_to_array(EdgetierSDK::test($offline, null)->EventWebhook(null)
                ->stream("list", null, null), false);
        } catch (\Throwable $e) {
            $streamerr = $e;
        }
        $this->assertNotNull($streamerr, 'the stream should raise the transport failure');
        $this->assertStringContainsString('offline', $streamerr->getMessage());

        iterator_to_array(EdgetierSDK::test($offline, null)->EventWebhook(null)
            ->stream("list", null, ["ctrl" => ["throw" => false]]), false);

        $cfg = EdgetierConfig::shared_config();
        if (isset($cfg["feature"]["rbac"])) {
            $denied = EdgetierSDK::test(null, ["feature" => ["rbac" => ["active" => true, "deny" => true]]]);
            $denyerr = null;
            try {
                iterator_to_array($denied->EventWebhook(null)->stream("list", null, null), false);
            } catch (\Throwable $e) {
                $denyerr = $e;
            }
            $this->assertSame('rbac_denied', $denyerr->sdk_code ?? null);
        }
    }

    public function test_stream_ctrl(): void
    {
        $ctrl = ["explain" => []];
        iterator_to_array(EdgetierSDK::test(null, null)->EventWebhook(null)
            ->stream("list", null, ["ctrl" => $ctrl]), false);
        $this->assertSame(["explain"], array_keys($ctrl));
    }

    public function test_unexpected(): void
    {
        $hook = new EventWebhookEntityTestFailHook();
        $client = new EdgetierSDK(["feature" => ["test" => ["active" => true]], "extend" => [$hook]]);

        $err = null;
        try {
            $client->EventWebhook(null)->list(null, null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertNotNull($err, 'the throwing hook should fail the operation');
        $this->assertStringContainsString('hook failed', $err->getMessage());
        $this->assertGreaterThan(0, $hook->unexpected, 'PreUnexpected did not fire');

        $fired = $hook->unexpected;
        $this->assertNull($client->EventWebhook(null)->list(null, ["throw" => false]));
        $this->assertGreaterThan($fired, $hook->unexpected, 'PreUnexpected did not fire');
    }

    public function test_cost_commits_a_throwing_transport(): void
    {
        $cfg = EdgetierConfig::shared_config();
        if (!isset($cfg["feature"]["cost"])) {
            $this->markTestSkipped('feature not present in this SDK: cost');
        }
        $client = new EdgetierSDK([
            "test" => ["active" => true],
            "feature" => ["cost" => ["active" => true, "unit" => 1]],
            "utility" => ["fetcher" => function ($ctx, $url, $fetchdef) {
                throw new \RuntimeException('event_webhook transport failed');
            }],
        ]);

        $err = null;
        try {
            $client->EventWebhook(null)->list(null, null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertInstanceOf(EdgetierError::class, $err);
        $this->assertStringContainsString('transport failed', $err->getMessage());

        $client->EventWebhook(null)->list(null, ["throw" => false]);
        $this->assertSame(2, $client->_cost["total"]["calls"]);
        $this->assertSame(2, $client->_cost["total"]["attempts"]);
    }

    public function test_validate_list_response(): void
    {
        $cfg = EdgetierConfig::shared_config();
        if (!isset($cfg["feature"]["validate"])) {
            $this->markTestSkipped('feature not present in this SDK: validate');
        }
        $opts = ["feature" => ["validate" => ["active" => true, "request" => false, "response" => true]]];
        $listed = EdgetierSDK::test(['entity' => ['event_webhook' => ['v1' => ['url' => 'x']]]], $opts)->EventWebhook(null)->list(null, null);
        $this->assertSame(['v1'], array_map(fn($ent) => $ent->data_get()['id'] ?? null, $listed));
        $err = null;
        try {
            EdgetierSDK::test(['entity' => ['event_webhook' => ['v1' => ['url' => 'x', 'createDateTime' => 1]]]], $opts)->EventWebhook(null)->list(null, null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertSame('validate_failed', $err->sdk_code ?? null);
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
            $client->EventWebhook(null)->list(["cursor" => 1], null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertSame('validate_failed', $err->sdk_code ?? null);
    }

    public function test_validate_bare_list(): void
    {
        $cfg = EdgetierConfig::shared_config();
        if (!isset($cfg["feature"]["validate"])) {
            $this->markTestSkipped('feature not present in this SDK: validate');
        }
        $client = EdgetierSDK::test(null, ["feature" => ["validate" => ["active" => true]]]);
        $this->assertIsArray($client->EventWebhook(null)->list(null, null));
    }

    public function test_basic_flow(): void
    {
        $setup = event_webhook_basic_setup(null);
        // Per-op sdk-test-control.json skip.
        $_live = !empty($setup["live"]);
        foreach (["create", "list", "update", "remove"] as $_op) {
            [$_shouldSkip, $_reason] = Runner::is_control_skipped("entityOp", "event_webhook." . $_op, $_live ? "live" : "unit");
            if ($_shouldSkip) {
                $this->markTestSkipped($_reason ?? "skipped via sdk-test-control.json");
                return;
            }
        }
        if (!empty($setup["live"]) && getenv('VOXGIG_GETONLY_GUARD') === "TRUE") {
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook.create.0","state":"excluded","attempted":false,"reason":"GET-only live run: needs POST /event-webhooks"}' . "\n");
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook.update.2","state":"excluded","attempted":false,"reason":"GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}"}' . "\n");
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook.remove.3","state":"excluded","attempted":false,"reason":"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}"}' . "\n");
            fwrite(STDOUT, 'LIVE STEP {"id":"event_webhook.list.4","state":"excluded","attempted":false,"reason":"GET-only live run: checks a removal this run does not make"}' . "\n");
        $client = $setup["client"];

        // Bootstrap entity data from existing test data.
        $event_webhook_ref01_data_raw = Vs::items(Helpers::to_map(
            Vs::getpath($setup["data"], "existing.event_webhook")));
        $event_webhook_ref01_data = null;
        if (count($event_webhook_ref01_data_raw) > 0) {
            $event_webhook_ref01_data = Helpers::to_map($event_webhook_ref01_data_raw[0][1]);
        }

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_ref01_ent = $client->EventWebhook(null);
        $event_webhook_ref01_match = [];

        $event_webhook_ref01_list_result = $event_webhook_ref01_ent->list($event_webhook_ref01_match, null);
        $this->assertIsArray($event_webhook_ref01_list_result);

            return;
        }

        $client = $setup["client"];

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // CREATE
        $event_webhook_ref01_ent = $client->EventWebhook(null);
        $event_webhook_ref01_data = Helpers::to_map(Vs::getprop(
            Vs::getpath($setup["data"], "new.event_webhook"), "event_webhook_ref01"));

        $event_webhook_ref01_data_result = $event_webhook_ref01_ent->create($event_webhook_ref01_data, null);
        $event_webhook_ref01_data = Helpers::to_map(is_object($event_webhook_ref01_data_result) && method_exists($event_webhook_ref01_data_result, 'data_get') ? $event_webhook_ref01_data_result->data_get() : $event_webhook_ref01_data_result);
        $this->assertNotNull($event_webhook_ref01_data);
        $this->assertNotNull($event_webhook_ref01_data["eventWebhookId"]);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_ref01_match = [];

        $event_webhook_ref01_list_result = $event_webhook_ref01_ent->list($event_webhook_ref01_match, null);
        $this->assertIsArray($event_webhook_ref01_list_result);

        $found_item = sdk_select(
            Runner::entity_list_to_data($event_webhook_ref01_list_result),
            ["eventWebhookId" => $event_webhook_ref01_data["eventWebhookId"]]);
        $this->assertNotEmpty($found_item);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // UPDATE
        $event_webhook_ref01_data_up0_up = [
            "id" => $event_webhook_ref01_data["eventWebhookId"],
        ];

        $event_webhook_ref01_markdef_up0_name = "contactEmailAddress";
        $event_webhook_ref01_markdef_up0_value = "Mark01-event_webhook_ref01_" . $setup["now"];
        $event_webhook_ref01_data_up0_up[$event_webhook_ref01_markdef_up0_name] = $event_webhook_ref01_markdef_up0_value;

        $event_webhook_ref01_resdata_up0_result = $event_webhook_ref01_ent->update($event_webhook_ref01_data_up0_up, null);
        $event_webhook_ref01_resdata_up0 = Helpers::to_map(is_object($event_webhook_ref01_resdata_up0_result) && method_exists($event_webhook_ref01_resdata_up0_result, 'data_get') ? $event_webhook_ref01_resdata_up0_result->data_get() : $event_webhook_ref01_resdata_up0_result);
        $this->assertNotNull($event_webhook_ref01_resdata_up0);
        $this->assertTrue(Runner::live_same_id($event_webhook_ref01_resdata_up0["eventWebhookId"] ?? null, $event_webhook_ref01_data_up0_up["id"]));
        $this->assertEquals($event_webhook_ref01_resdata_up0[$event_webhook_ref01_markdef_up0_name], $event_webhook_ref01_markdef_up0_value);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // REMOVE
        $event_webhook_ref01_match_rm0 = [
            "id" => $event_webhook_ref01_data["eventWebhookId"],
        ];
        $event_webhook_ref01_ent->remove($event_webhook_ref01_match_rm0, null);

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // LIST
        $event_webhook_ref01_match_rt0 = [];

        $event_webhook_ref01_list_rt0_result = $event_webhook_ref01_ent->list($event_webhook_ref01_match_rt0, null);
        $this->assertIsArray($event_webhook_ref01_list_rt0_result);

        $not_found_item = sdk_select(
            Runner::entity_list_to_data($event_webhook_ref01_list_rt0_result),
            ["eventWebhookId" => $event_webhook_ref01_data["eventWebhookId"]]);
        $this->assertEmpty($not_found_item);

    }
}

function event_webhook_basic_setup($extra)
{
    Runner::load_env_local();

    $entity_data_file = __DIR__ . '/../../.sdk/test/entity/event_webhook/EventWebhookTestData.json';
    $entity_data_source = file_get_contents($entity_data_file);
    $entity_data = json_decode($entity_data_source, true);

    foreach (($entity_data["existing"]["event_webhook"] ?? []) as $rec_key => $rec) {
        if (is_array($rec) && isset($rec["id"])) {
            $entity_data["existing"]["event_webhook"][$rec_key]["eventWebhookId"] = $rec["id"];
        }
    }

    $options = [];
    $options["entity"] = $entity_data["existing"];

    $client = EdgetierSDK::test($options, $extra);

    // Generate idmap.
    $idmap = [];
    foreach (["event_webhook01", "event_webhook02", "event_webhook03"] as $k) {
        $idmap[$k] = strtoupper($k);
    }

    // Whether *_ENTID supplied the idmap, read before env_override consumes
    // it: without it, the ids a live flow binds are the fixture's synthetic ones.
    $entid_env_raw = getenv("EDGETIER_TEST_EVENT_WEBHOOK_ENTID");
    $idmap_overridden = $entid_env_raw !== false && str_starts_with(trim($entid_env_raw), "{");

    $env = Runner::env_override([
        "EDGETIER_TEST_EVENT_WEBHOOK_ENTID" => $idmap,
        "EDGETIER_TEST_LIVE" => "FALSE",
        "EDGETIER_TEST_EXPLAIN" => "FALSE",
        "EDGETIER_APIKEY" => "",
    ]);

    $idmap_resolved = Helpers::to_map(
        $env["EDGETIER_TEST_EVENT_WEBHOOK_ENTID"]);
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
