<?php
declare(strict_types=1);

// Edgetier SDK utility: make_fetch_def

require_once __DIR__ . '/../core/Result.php';
require_once __DIR__ . '/Media.php';

class EdgetierMakeFetchDef
{
    /**
     * @param EdgetierContext $ctx
     * @return array{0: ?array<string, mixed>, 1: ?EdgetierError}
     */
    public static function call(EdgetierContext $ctx): array
    {
        $spec = $ctx->spec;
        if (!$spec) {
            return [null, $ctx->make_error('fetchdef_no_spec', 'Expected context spec property to be defined.')];
        }

        if (!$ctx->result) {
            $ctx->result = new EdgetierResult([]);
        }
        $spec->step = 'prepare';

        [$url, $err] = ($ctx->utility->make_url)($ctx);
        if ($err) {
            return [null, $err];
        }

        $spec->url = $url;

        $fetchdef = ['url' => $url, 'method' => $spec->method, 'headers' => $spec->headers];
        if (null !== $ctx->ctrl->signal) {
            $fetchdef['signal'] = $ctx->ctrl->signal;
        }
        if ($spec->body !== null) {
            $fetchdef['body'] = EdgetierMedia::requestBody($ctx->point, $spec->body);
        }

        return [$fetchdef, null];
    }
}
