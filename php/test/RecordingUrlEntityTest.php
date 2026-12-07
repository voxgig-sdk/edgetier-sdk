<?php
declare(strict_types=1);

// RecordingUrl entity test

require_once __DIR__ . '/../edgetier_sdk.php';
require_once __DIR__ . '/Runner.php';

use PHPUnit\Framework\TestCase;
use Voxgig\Struct\Struct as Vs;

class RecordingUrlEntityTest extends TestCase
{
    // main.kit.test.live.strict is true (the default is true): a live
    // request that fails, or a live test missing an input it needs,
    // fails the test.
    // An account with no record for a test to read skips it either way.
    private const LIVE_STRICT = true;

    public function test_create_instance(): void
    {
        $testsdk = EdgetierSDK::test(null, null);
        $ent = $testsdk->RecordingUrl(null);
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
            $client->RecordingUrl(null)->create(["interaction_id" => 1, "fileExtension" => 'x'], null);
        } catch (\Throwable $e) {
            $err = $e;
        }
        $this->assertSame('validate_failed', $err->sdk_code ?? null);
    }

    public function test_create_route(): void
    {
        $client = EdgetierSDK::test(null, null);
        $dflt = EdgetierSDK::test(null, ["params" => ["interaction_id" => 'route101']]);
        foreach ([[$client->RecordingUrl(["interaction_id" => 'route101']), []], [$client->RecordingUrl(null), ["interaction_id" => 'route101']],
            [$dflt->RecordingUrl(null), []]] as [$ent, $data]) {
            $this->assertSame($ent, $ent->create($data, null));
        }
    }

    public function test_direct_route(): void
    {
        $given = ["interaction_id" => 'route101'];
        $fetchdef = EdgetierSDK::test(null, ["params" => $given])
            ->prepare(["path" => '/interactions/{interaction_id}/recordings/urls', "method" => "GET"]);
        foreach ($given as $val) {
            $this->assertStringContainsString((string) $val, $fetchdef["url"]);
        }
    }

    public function test_basic_flow(): void
    {
        $setup = recording_url_basic_setup(null);
        // Per-op sdk-test-control.json skip.
        $_live = !empty($setup["live"]);
        foreach (["create"] as $_op) {
            [$_shouldSkip, $_reason] = Runner::is_control_skipped("entityOp", "recording_url." . $_op, $_live ? "live" : "unit");
            if ($_shouldSkip) {
                $this->markTestSkipped($_reason ?? "skipped via sdk-test-control.json");
                return;
            }
        }
        if (!empty($setup["live"]) && getenv('VOXGIG_GETONLY_GUARD') === "TRUE") {
            fwrite(STDOUT, 'LIVE STEP {"id":"recording_url.create.0","state":"excluded","attempted":false,"reason":"GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls"}' . "\n");
            $this->markTestSkipped('Live coverage incomplete: recording_url.create.0 excluded (GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls)');
        }

        if (!empty($setup["live"])) {
            foreach (["interaction01"] as $_liveKey) {
                if (!empty($setup["synthetic_only"]) || null === ($setup["idmap"][$_liveKey] ?? null)) {
                    Runner::live_miss(self::LIVE_STRICT, "Live entity test blocked: needs " . $_liveKey . " via EDGETIER_TEST_RECORDING_URL_ENTID");
                }
            }
        }
        $client = $setup["client"];

        if (!empty($setup["live"])) {
            Runner::live_pace();
        }
        // CREATE
        $recording_url_ref01_ent = $client->RecordingUrl(null);
        $recording_url_ref01_data = Helpers::to_map(Vs::getprop(
            Vs::getpath($setup["data"], "new.recording_url"), "recording_url_ref01"));
        $recording_url_ref01_data["interaction_id"] = $setup["idmap"]["interaction01"];

        $recording_url_ref01_data_result = $recording_url_ref01_ent->create($recording_url_ref01_data, null);
        $recording_url_ref01_data = Helpers::to_map(is_object($recording_url_ref01_data_result) && method_exists($recording_url_ref01_data_result, 'data_get') ? $recording_url_ref01_data_result->data_get() : $recording_url_ref01_data_result);
        $this->assertNotNull($recording_url_ref01_data);

    }
}

function recording_url_basic_setup($extra)
{
    Runner::load_env_local();

    $entity_data_file = __DIR__ . '/../../.sdk/test/entity/recording_url/RecordingUrlTestData.json';
    $entity_data_source = file_get_contents($entity_data_file);
    $entity_data = json_decode($entity_data_source, true);

    $options = [];
    $options["entity"] = $entity_data["existing"];

    $client = EdgetierSDK::test($options, $extra);

    // Generate idmap.
    $idmap = [];
    foreach (["recording_url01", "recording_url02", "recording_url03", "interaction01", "interaction02", "interaction03"] as $k) {
        $idmap[$k] = strtoupper($k);
    }

    // Whether *_ENTID supplied the idmap, read before env_override consumes
    // it: without it, the ids a live flow binds are the fixture's synthetic ones.
    $entid_env_raw = getenv("EDGETIER_TEST_RECORDING_URL_ENTID");
    $idmap_overridden = $entid_env_raw !== false && str_starts_with(trim($entid_env_raw), "{");

    $env = Runner::env_override([
        "EDGETIER_TEST_RECORDING_URL_ENTID" => $idmap,
        "EDGETIER_TEST_LIVE" => "FALSE",
        "EDGETIER_TEST_EXPLAIN" => "FALSE",
        "EDGETIER_APIKEY" => "",
    ]);

    $idmap_resolved = Helpers::to_map(
        $env["EDGETIER_TEST_RECORDING_URL_ENTID"]);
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
