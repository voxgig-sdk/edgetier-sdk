<?php
declare(strict_types=1);

// Edgetier SDK utility: make_request

require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../core/Result.php';
require_once __DIR__ . '/Binary.php';
require_once __DIR__ . '/Fetcher.php';

class EdgetierMakeRequest
{
    /**
     * @param EdgetierContext $ctx
     * @return array{0: mixed, 1: ?EdgetierError}
     */
    public static function call(EdgetierContext $ctx): array
    {
        // A PreRequest hook refuses the operation by placing its error here.
        if (($ctx->out['request'] ?? null) instanceof EdgetierError) {
            return [null, $ctx->out['request']];
        }
        if (isset($ctx->out['request'])) {
            return [$ctx->out['request'], null];
        }

        $spec = $ctx->spec;
        $utility = $ctx->utility;
        $response = new EdgetierResponse([]);
        $result = new EdgetierResult([]);
        $ctx->result = $result;

        if (!$spec) {
            return [null, $ctx->make_error('request_no_spec', 'Expected context spec property to be defined.')];
        }

        [$fetchdef, $err] = ($utility->make_fetch_def)($ctx);
        if ($err) {
            $response->err = $err;
            $ctx->response = $response;
            $spec->step = 'postrequest';
            return [$response, null];
        }

        if ($ctx->ctrl->explain) {
            // The transfer record can come to hold the bytes it read: never shown.
            $shown = $fetchdef;
            unset($shown['transfer'], $shown['reopen']);
            $ctx->ctrl->explain['fetchdef'] = $shown;
        }

        // What the transport is handed, for the hooks after this step.
        $ctx->out['fetchdef'] = $fetchdef;

        $spec->step = 'prerequest';
        $url = $fetchdef['url'] ?? '';
        $signal = $ctx->ctrl->signal;
        if (EdgetierControl::cancelled($signal)) {
            [$fetched, $fetch_err] = [null, true];
        } else {
            [$fetched, $fetch_err] = ($utility->fetcher)($ctx, $url, $fetchdef);
        }

        // The transport runs to its end: a request whose signal cancelled
        // meanwhile is cancelled, whatever the transport returned for it.
        if (EdgetierControl::cancelled($signal)) {
            $response->err = $ctx->make_error('request_aborted', 'request aborted');
        } elseif ($fetch_err) {
            $response->err = $fetch_err;
        } elseif ($fetched === null) {
            $response = new EdgetierResponse(['err' => $ctx->make_error('request_no_response', 'response: undefined')]);
        } elseif (is_array($fetched)) {
            EdgetierTransfer::registerLocation($ctx, $url, $fetched);
            $response = new EdgetierResponse($fetched);
        } else {
            $response->err = $ctx->make_error('request_invalid_response', 'response: invalid type');
        }

        // A source that failed while the transport read it says why; the
        // transport's own report names only itself.
        $failure = $spec->body instanceof EdgetierBodyPlan ? $spec->body->failure : null;
        if ($spec->body instanceof EdgetierBodyPlan) {
            $spec->body->release();
        }
        if (null !== $failure && null !== $response->err) {
            $response->err = $failure;
        }

        $spec->step = 'postrequest';
        $ctx->response = $response;
        return [$response, null];
    }
}
