<?php
declare(strict_types=1);

// Edgetier SDK

require_once __DIR__ . '/utility/struct/Struct.php';
require_once __DIR__ . '/core/UtilityType.php';
require_once __DIR__ . '/core/Spec.php';
require_once __DIR__ . '/core/Helpers.php';

// Load utility registration
require_once __DIR__ . '/utility/Register.php';
require_once __DIR__ . '/utility/Binary.php';

// Load config and features
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/feature/BaseFeature.php';
require_once __DIR__ . '/features.php';

use Voxgig\Struct\Struct;

// Features record diagnostic state on the client as dynamic properties
// (_retry, _cache, _metrics, ...); allow them explicitly (PHP 8.2+
// deprecates implicit dynamic properties).
#[\AllowDynamicProperties]
class EdgetierSDK implements \JsonSerializable
{
    public string $mode;
    public array $features;
    public ?array $options;

    private $_utility;

    // The active binary feature, set by its init; null without it.
    public mixed $_binary = null;
    private ?EdgetierBinaryMaker $_binaryMaker = null;
    private $_rootctx;

    public function __construct(array $options = [])
    {
        $this->mode = "live";
        $this->features = [];
        $this->options = null;

        $utility = new EdgetierUtility();
        $this->_utility = $utility;

        $config = EdgetierConfig::shared_config();

        $this->_rootctx = ($utility->make_context)([
            "client" => $this,
            "utility" => $utility,
            "config" => $config,
            "options" => $options ?? [],
            "shared" => [],
        ], null);

        $this->options = ($utility->make_options)($this->_rootctx);

        if (Struct::getpath($this->options, "feature.test.active") === true) {
            $this->mode = "test";
        }

        $this->_rootctx->options = $this->options;

        // Feature INSTANCES supplied at construction (the station adopt
        // path) are read from the RAW construction options - extend is
        // consumed exactly once, here; make_options strips it from the
        // processed map so options_map() stays clean data.
        $extend_val = is_array($options["extend"] ?? null) ? $options["extend"] : [];

        // Add features in the resolved order (make_options puts an explicit
        // list order first, else defaults to test-first). Ordering matters: the
        // `test` feature installs the base mock transport and the features
        // whose model declares `transport: 'wrap'` wrap whatever is
        // current, so `test` must be added before them to sit at the base.
        $feature_opts = EdgetierHelpers::to_map(Struct::getprop($this->options, "feature"));
        $placed = [];
        if ($feature_opts) {
            $featureorder = Struct::getpath($this->options, "__derived__.featureorder");
            if (is_array($featureorder)) {
                foreach ($featureorder as $fname) {
                    $fopts = EdgetierHelpers::to_map($feature_opts[$fname] ?? null);
                    if ($fopts && isset($fopts["active"]) && $fopts["active"] === true) {
                        // An active name with no generated feature class is
                        // legal when an extend-supplied instance carries that
                        // name (station's adopt path): the instance takes the
                        // slot the order gives its name.
                        if (!EdgetierFeatures::has_feature($fname)) {
                            foreach ($extend_val as $ef) {
                                if (is_object($ef) && method_exists($ef, 'get_name')
                                    && $fname === $ef->get_name()) {
                                    $placed[] = $ef;
                                    ($utility->feature_add)($this->_rootctx, $ef);
                                    continue 2;
                                }
                            }
                        }
                        ($utility->feature_add)($this->_rootctx, EdgetierFeatures::make_feature($fname));
                    }
                }
            }
        }

        // An extend feature is active by its option, else by its own flag.
        foreach ($extend_val as $f) {
            if (!is_object($f) || !method_exists($f, 'get_name') || in_array($f, $placed, true)) {
                continue;
            }
            $fopts = EdgetierHelpers::to_map($feature_opts[$f->get_name()] ?? null);
            $fa = $fopts ? ($fopts["active"] ?? null) : null;
            $own = method_exists($f, 'get_active') ? $f->get_active() : ($f->active ?? null);
            if (true === $fa || (null === $fa && true === $own)) {
                ($utility->feature_add)($this->_rootctx, $f);
            }
        }

        // A signer wraps the base transport wherever it sits in the order: it
        // inits after the last base feature and before every wrapping one.
        $role = fn ($f) => method_exists($f, 'get_name')
            ? Struct::getpath($config, ['feature', $f->get_name(), 'transport']) : null;
        $signers = array_values(array_filter($this->features, fn ($f) => 'sign' === $role($f)));
        $rest = array_values(array_filter($this->features, fn ($f) => 'sign' !== $role($f)));
        $at = 0;
        foreach ($rest as $i => $f) {
            if ('base' === $role($f)) {
                $at = $i + 1;
            }
        }
        array_splice($rest, $at, 0, $signers);
        foreach ($rest as $f) {
            ($utility->feature_init)($this->_rootctx, $f);
        }

        ($utility->feature_hook)($this->_rootctx, "PostConstruct");
    }

    public function options_map(): array
    {
        $out = Struct::clone($this->options);
        return is_array($out) ? $out : [];
    }

    // The options hold the credential, so the default print and json form
    // name the client and nothing more; options_map() is the way to read
    // them back.
    public function jsonSerialize(): array
    {
        return ['name' => 'Edgetier'];
    }

    public function __debugInfo(): array
    {
        return $this->jsonSerialize();
    }

    public function get_utility()
    {
        return EdgetierUtility::copy($this->_utility);
    }

    public function get_root_ctx()
    {
        return $this->_rootctx;
    }

    // Builds the file sources a binary field or a raw body takes.
    public function binary(): EdgetierBinaryMaker
    {
        return $this->_binaryMaker ??= new EdgetierBinaryMaker($this);
    }

    public function prepare(array $fetchargs = []): mixed
    {
        $utility = $this->_utility;
        $fetchargs = $fetchargs ?? [];

        $ctrl = EdgetierHelpers::to_map(Struct::getprop($fetchargs, "ctrl")) ?? [];

        $ctx = ($utility->make_context)([
            "opname" => "prepare",
            "ctrl" => $ctrl,
        ], $this->_rootctx);

        $opts = $this->options;
        $path = Struct::getprop($fetchargs, "path") ?? "";
        $path = is_string($path) ? $path : "";
        $method_val = Struct::getprop($fetchargs, "method") ?? "GET";
        $method_val = strtoupper(is_string($method_val) && '' !== $method_val ? $method_val : "GET");
        $allow_method = Struct::getpath($opts, "allow.method");
        if (!EdgetierPrepareMethod::allowed($allow_method, $method_val)) {
            return ($utility->make_error)($ctx, $ctx->make_error("spec_method_allow",
                "Method \"" . $method_val . "\" not allowed by SDK option allow.method value: \"" .
                (is_string($allow_method) ? $allow_method : "") . "\""));
        }
        $params = EdgetierParam::directParams($ctx, $path,
            EdgetierHelpers::to_map(Struct::getprop($fetchargs, "params")));
        $query = EdgetierHelpers::to_map(Struct::getprop($fetchargs, "query")) ?? [];
        $headers = ($utility->prepare_headers)($ctx);

        $base = Struct::getprop($opts, "base") ?? "";
        $base = is_string($base) ? $base : "";
        $prefix = Struct::getprop($opts, "prefix") ?? "";
        $prefix = is_string($prefix) ? $prefix : "";
        $suffix = Struct::getprop($opts, "suffix") ?? "";
        $suffix = is_string($suffix) ? $suffix : "";

        $ctx->spec = new EdgetierSpec([
            "base" => $base, "prefix" => $prefix, "suffix" => $suffix,
            "path" => $path, "method" => $method_val,
            "params" => $params, "query" => $query, "headers" => $headers,
            "body" => Struct::getprop($fetchargs, "body"),
            "step" => "start",
        ]);

        // Merge user-provided headers.
        $uh = Struct::getprop($fetchargs, "headers");
        if (is_array($uh)) {
            foreach ($uh as $k => $v) {
                $ctx->spec->headers[$k] = $v;
            }
        }

        // A raw request has no point to declare its response type, so it asks
        // for the JSON it reads: an API that negotiates on Accept otherwise
        // answers in its own default format. A caller's own accept wins.
        $has_accept = false;
        foreach (array_keys($ctx->spec->headers) as $k) {
            if (strtolower((string)$k) === 'accept') {
                $has_accept = true;
                break;
            }
        }
        if (!$has_accept) {
            $ctx->spec->headers['accept'] = 'application/json';
        }

        [$_, $err] = ($utility->prepare_auth)($ctx);
        if ($err) {
            return ($utility->make_error)($ctx, $err);
        }

        [$fetchdef, $fd_err] = ($utility->make_fetch_def)($ctx);
        if ($fd_err) {
            return ($utility->make_error)($ctx, $fd_err);
        }
        return $fetchdef;
    }

    // Raw endpoint access is operator-controllable, like every entity op.
    // Blocking it means denying BOTH the 'direct' and 'graphql' tokens,
    // since either one reaches the same endpoint.
    public function direct(array $fetchargs = []): mixed
    {
        if (!$this->op_allowed("direct")) {
            return $this->op_denied("direct");
        }

        return $this->raw_request($fetchargs);
    }

    // Is this raw-access op permitted by the SDK's allow.op option?
    private function op_allowed(string $op): bool
    {
        return EdgetierPrepareMethod::allowed(Struct::getpath($this->options, "allow.op"), $op);
    }

    private function op_denied(string $op): array
    {
        $allow_op = Struct::getpath($this->options, "allow.op");
        return [
            "ok" => false,
            "err" => new EdgetierError($op . "_allow",
                "EdgetierSDK: " . $op . ": operation not allowed by" .
                " SDK option allow.op value: \"" . (string)$allow_op . "\""),
        ];
    }

    // Ungated request path shared by direct and graphql, each of which
    // checks its own allow.op token first. Private, rather than a flag on
    // fetchargs: a caller-supplied marker would let anyone opt straight back
    // out of the gate by passing it.
    private function raw_request(array $fetchargs = []): mixed
    {
        $utility = $this->_utility;

        // direct() is the raw-HTTP escape hatch: it never throws, it returns
        // an {ok, err, ...} dict. prepare() now raises on error, so catch it
        // and surface the failure through the dict instead.
        try {
            $fetchdef = $this->prepare($fetchargs);
        } catch (\Throwable $err) {
            return ["ok" => false, "err" => $err];
        }

        $fetchargs = $fetchargs ?? [];
        $ctrl = EdgetierHelpers::to_map(Struct::getprop($fetchargs, "ctrl")) ?? [];

        $ctx = ($utility->make_context)([
            "opname" => "direct",
            "ctrl" => $ctrl,
        ], $this->_rootctx);

        $url = $fetchdef["url"] ?? "";
        [$fetched, $fetch_err] = ($utility->fetcher)($ctx, $url, $fetchdef);

        if ($fetch_err) {
            return ["ok" => false, "err" => ($utility->clean)($ctx, $fetch_err)];
        }

        if ($fetched === null) {
            return [
                "ok" => false,
                "err" => $ctx->make_error("direct_no_response", "response: undefined"),
            ];
        }

        if (is_array($fetched)) {
            $status = EdgetierHelpers::to_int(Struct::getprop($fetched, "status"));
            $headers = Struct::getprop($fetched, "headers") ?? [];

            // No-body responses (204, 304) and explicit zero content-length
            // must skip JSON parsing — calling json() on an empty body errors.
            $content_length = is_array($headers) ? ($headers["content-length"] ?? null) : null;
            $no_body = $status === 204 || $status === 304 || (string)$content_length === "0";

            $json_data = null;
            $body_err = null;
            if (!$no_body) {
                $jf = Struct::getprop($fetched, "json");
                if (is_callable($jf)) {
                    try {
                        $json_data = $jf();
                    } catch (\Throwable $e) {
                        // Non-JSON body — leave data null but keep status/ok.
                        $json_data = null;
                    }
                }
                if (true === Struct::getprop($fetched, "unreadable")) {
                    $failed = ($status >= 200 && $status < 300) ? null : $ctx->make_error(
                        "request_status",
                        "request: {$status}: " . (string)Struct::getprop($fetched, "statusText"));
                    $sent = $fetchdef["headers"] ?? [];
                    if (EdgetierFetcher::usesDefault($ctx)) {
                        $sent = EdgetierFetcher::sentHeaders($sent);
                    }
                    $body_err = EdgetierResultBody::unreadable($ctx, $status, $headers,
                        Struct::getprop($fetched, "body"), $sent, $failed);
                }
            }

            $out = [
                "ok" => null === $body_err && $status >= 200 && $status < 300,
                "status" => $status,
                "headers" => Struct::getprop($fetched, "headers"),
                "data" => $json_data,
            ];
            // Bytes are not text: decoding them would invent characters.
            $text = $no_body ? "" : Struct::getprop($fetched, "body");
            if (is_string($text) && !EdgetierMedia::isBinaryResponse(null,
                EdgetierMedia::headerValue($headers, "content-type"))) {
                $out["text"] = $text;
            }
            if (null !== $body_err) {
                $out["err"] = ($utility->clean)($ctx, $body_err);
            }
            return $out;
        }

        return [
            "ok" => false,
            "err" => $ctx->make_error("direct_invalid", "invalid response type"),
        ];
    }

    // Raw GraphQL access: the pressure valve that makes the generated
    // surface's deliberate omissions (per-call selection sets, typed filter
    // builders, batching, subscriptions) livable — the whole schema stays
    // reachable.
    //
    // Thin wrapper over the same prepare/fetch path direct uses, with the
    // one thing raw direct cannot do for GraphQL: a GraphQL failure rides
    // HTTP 200 as a top-level `errors` array, so status alone would report
    // a failed query as ok.
    //
    // NOTE: like direct, this bypasses the feature pipeline: no feature
    // hook runs on this path.
    public function graphql(string $query, ?array $variables = null, ?array $ctrl = null): mixed
    {
        if (!$this->op_allowed("graphql")) {
            return $this->op_denied("graphql");
        }

        $res = $this->raw_request([
            "method" => "POST",
            "headers" => ["content-type" => "application/json"],
            "body" => ["query" => $query, "variables" => $variables ?? []],
            "ctrl" => $ctrl ?? [],
        ]);

        if (!is_array($res)) {
            return $res;
        }

        // Errors are read BEFORE any status check: a GraphQL parse or
        // validation failure comes back as HTTP 400 carrying the standard
        // { errors: [...] } body, and the raw path represents a non-2xx as
        // ok:false with no err — so returning early on status would discard
        // the server's own diagnostics, which are the only useful part of
        // that response.
        $errors = Struct::getpath($res, "data.errors");

        if (is_array($errors) && 0 < count($errors)) {
            $first = is_array($errors[0]) ? $errors[0] : [];
            $msg = $first["message"] ?? "";
            if (!is_string($msg) || "" === $msg) {
                $msg = "graphql error";
            }
            $res["ok"] = false;
            $res["err"] = new EdgetierError("graphql_error",
                "EdgetierSDK: graphql: " . $msg);
            $res["graphql"] = $errors;
        }

        return $res;
    }


    private $_agent = null;

    // Canonical facade: $client->Agent()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->agent()
    // resolves here too.
    public function Agent($data = null)
    {
        require_once __DIR__ . '/entity/agent_entity.php';
        if ($data === null) {
            if ($this->_agent === null) {
                $this->_agent = new AgentEntity($this, null);
            }
            return $this->_agent;
        }
        return new AgentEntity($this, $data);
    }


    private $_contact = null;

    // Canonical facade: $client->Contact()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->contact()
    // resolves here too.
    public function Contact($data = null)
    {
        require_once __DIR__ . '/entity/contact_entity.php';
        if ($data === null) {
            if ($this->_contact === null) {
                $this->_contact = new ContactEntity($this, null);
            }
            return $this->_contact;
        }
        return new ContactEntity($this, $data);
    }


    private $_event = null;

    // Canonical facade: $client->Event()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->event()
    // resolves here too.
    public function Event($data = null)
    {
        require_once __DIR__ . '/entity/event_entity.php';
        if ($data === null) {
            if ($this->_event === null) {
                $this->_event = new EventEntity($this, null);
            }
            return $this->_event;
        }
        return new EventEntity($this, $data);
    }


    private $_event_webhook = null;

    // Canonical facade: $client->EventWebhook()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->event_webhook()
    // resolves here too.
    public function EventWebhook($data = null)
    {
        require_once __DIR__ . '/entity/event_webhook_entity.php';
        if ($data === null) {
            if ($this->_event_webhook === null) {
                $this->_event_webhook = new EventWebhookEntity($this, null);
            }
            return $this->_event_webhook;
        }
        return new EventWebhookEntity($this, $data);
    }


    private $_event_webhook_secret = null;

    // Canonical facade: $client->EventWebhookSecret()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->event_webhook_secret()
    // resolves here too.
    public function EventWebhookSecret($data = null)
    {
        require_once __DIR__ . '/entity/event_webhook_secret_entity.php';
        if ($data === null) {
            if ($this->_event_webhook_secret === null) {
                $this->_event_webhook_secret = new EventWebhookSecretEntity($this, null);
            }
            return $this->_event_webhook_secret;
        }
        return new EventWebhookSecretEntity($this, $data);
    }


    private $_interaction = null;

    // Canonical facade: $client->Interaction()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->interaction()
    // resolves here too.
    public function Interaction($data = null)
    {
        require_once __DIR__ . '/entity/interaction_entity.php';
        if ($data === null) {
            if ($this->_interaction === null) {
                $this->_interaction = new InteractionEntity($this, null);
            }
            return $this->_interaction;
        }
        return new InteractionEntity($this, $data);
    }


    private $_interaction_variable = null;

    // Canonical facade: $client->InteractionVariable()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->interaction_variable()
    // resolves here too.
    public function InteractionVariable($data = null)
    {
        require_once __DIR__ . '/entity/interaction_variable_entity.php';
        if ($data === null) {
            if ($this->_interaction_variable === null) {
                $this->_interaction_variable = new InteractionVariableEntity($this, null);
            }
            return $this->_interaction_variable;
        }
        return new InteractionVariableEntity($this, $data);
    }


    private $_recording = null;

    // Canonical facade: $client->Recording()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->recording()
    // resolves here too.
    public function Recording($data = null)
    {
        require_once __DIR__ . '/entity/recording_entity.php';
        if ($data === null) {
            if ($this->_recording === null) {
                $this->_recording = new RecordingEntity($this, null);
            }
            return $this->_recording;
        }
        return new RecordingEntity($this, $data);
    }


    private $_recording_url = null;

    // Canonical facade: $client->RecordingUrl()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->recording_url()
    // resolves here too.
    public function RecordingUrl($data = null)
    {
        require_once __DIR__ . '/entity/recording_url_entity.php';
        if ($data === null) {
            if ($this->_recording_url === null) {
                $this->_recording_url = new RecordingUrlEntity($this, null);
            }
            return $this->_recording_url;
        }
        return new RecordingUrlEntity($this, $data);
    }


    private $_tag = null;

    // Canonical facade: $client->Tag()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->tag()
    // resolves here too.
    public function Tag($data = null)
    {
        require_once __DIR__ . '/entity/tag_entity.php';
        if ($data === null) {
            if ($this->_tag === null) {
                $this->_tag = new TagEntity($this, null);
            }
            return $this->_tag;
        }
        return new TagEntity($this, $data);
    }


    private $_tag_group = null;

    // Canonical facade: $client->TagGroup()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->tag_group()
    // resolves here too.
    public function TagGroup($data = null)
    {
        require_once __DIR__ . '/entity/tag_group_entity.php';
        if ($data === null) {
            if ($this->_tag_group === null) {
                $this->_tag_group = new TagGroupEntity($this, null);
            }
            return $this->_tag_group;
        }
        return new TagGroupEntity($this, $data);
    }


    private $_token = null;

    // Canonical facade: $client->Token()->list() / ->load(["id" => ...]).
    // PHP method names are case-insensitive, so lowercase $client->token()
    // resolves here too.
    public function Token($data = null)
    {
        require_once __DIR__ . '/entity/token_entity.php';
        if ($data === null) {
            if ($this->_token === null) {
                $this->_token = new TokenEntity($this, null);
            }
            return $this->_token;
        }
        return new TokenEntity($this, $data);
    }



    public static function test(?array $testopts = null, ?array $sdkopts = null): self
    {
        $sdkopts = $sdkopts ?? [];
        $sdkopts = Struct::clone($sdkopts);
        $sdkopts = is_array($sdkopts) ? $sdkopts : [];

        $testopts = $testopts ?? [];
        $testopts = Struct::clone($testopts);
        $testopts = is_array($testopts) ? $testopts : [];
        $testopts["active"] = true;

        if (!isset($sdkopts["feature"])) {
            $sdkopts["feature"] = [];
        }
        $sdkopts["feature"]["test"] = $testopts;

        $sdk = new EdgetierSDK($sdkopts);
        $sdk->mode = "test";
        return $sdk;
    }
}
