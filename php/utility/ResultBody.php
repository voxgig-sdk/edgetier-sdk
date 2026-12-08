<?php
declare(strict_types=1);

// Edgetier SDK utility: result_body

require_once __DIR__ . '/Media.php';
require_once __DIR__ . '/Transfer.php';

class EdgetierResultBody
{
    public const PREVIEW_LENGTH = 160;

    /**
     * @param EdgetierContext $ctx
     * @return ?EdgetierResult
     */
    public static function call(EdgetierContext $ctx): ?EdgetierResult
    {
        $response = $ctx->response;
        $result = $ctx->result;
        $raw = is_array($ctx->utility?->codec) ? ($ctx->utility->codec['raw'] ?? null) : null;
        if ($result && $response && is_callable($raw) &&
            'raw' === \Voxgig\Struct\Struct::getpath($ctx->point, 'response.kind') &&
            null === $result->err && null === $response->err && $result->status < 400) {
            $raw($ctx);
            return $result;
        }
        if ($result && $response && true === \Voxgig\Struct\Struct::getpath($ctx->point, 'response.binary') &&
            400 <= $result->status) {
            $text = self::boundedText($response, EdgetierTransfer::ERROR_BODY_MAX);
            $parsed = '' === trim($text) ? null : json_decode($text, true);
            $result->body = JSON_ERROR_NONE === json_last_error() ? $parsed : null;
            return $result;
        }
        if ($result && $response && $response->json_func && null !== $response->body) {
            $result->body = ($response->json_func)();
        }
        if ($result && $response && is_string($response->body)) {
            $result->text = $response->body;
        }
        if ($result && $response && $response->unreadable) {
            $sent = null !== $ctx->spec ? $ctx->spec->headers : null;
            $result->err = self::unreadable($ctx, $result->status, $result->headers,
                $response->body, $sent, $result->err);
        }
        return $result;
    }

    // A body's first `max` bytes as text; the rest is never read.
    /**
     * @param EdgetierResponse $response
     * @param int $max
     * @return string
     */
    public static function boundedText(EdgetierResponse $response, int $max): string
    {
        $source = $response->stream ?? $response->body;
        if (is_string($source)) {
            return substr($source, 0, $max);
        }
        $out = '';
        if (is_resource($source)) {
            $out = (string)fread($source, $max);
            @fclose($source);
        } elseif (is_iterable($source)) {
            foreach ($source as $chunk) {
                $out .= EdgetierBinaryUtility::toBytes($chunk);
                if ($max <= strlen($out)) {
                    break;
                }
            }
            if (is_object($source) && method_exists($source, 'close')) {
                $source->close();
            }
        }
        return substr($out, 0, $max);
    }

    // A body that is not JSON. An HTTP failure keeps its own error, with the
    // response described; otherwise the code tells a wrong content type from
    // malformed JSON.
    /**
     * @param EdgetierContext $ctx
     * @param int $status
     * @param mixed $headers
     * @param mixed $text
     * @param mixed $sent
     * @param mixed $failed
     * @return mixed the error to raise
     */
    public static function unreadable(EdgetierContext $ctx, int $status, mixed $headers,
        mixed $text, mixed $sent, mixed $failed): mixed
    {
        $type = EdgetierMedia::headerValue($headers, 'content-type');
        $agent = (string)($ctx->utility->clean)($ctx, EdgetierMedia::headerValue($sent, 'user-agent'));
        if ('' === $agent) {
            $agent = 'transport default';
        }
        $detail = "HTTP {$status}, content-type " . ('' === $type ? 'none' : $type) .
            ", user-agent {$agent}";
        // Only text is quoted: bytes are a file's, by the model or by their type.
        if (null !== $text && !EdgetierMedia::isBinaryResponse($ctx->point, $type)) {
            $detail .= ', body: ' . self::preview($ctx, $text);
        }

        if (null !== $failed) {
            if (is_string($failed)) {
                return "{$failed} ({$detail})";
            }
            if ($failed instanceof EdgetierError) {
                return $ctx->make_error($failed->sdk_code, "{$failed->msg} ({$detail})");
            }
            if ($failed instanceof \Throwable) {
                return new \RuntimeException("{$failed->getMessage()} ({$detail})", 0, $failed);
            }
            return $failed;
        }

        if ('' === $type || false !== stripos($type, 'json')) {
            return $ctx->make_error('response_json_invalid',
                "response: body is not valid JSON ({$detail})");
        }
        return $ctx->make_error('response_content_type',
            "response: expected JSON, got {$type} ({$detail})");
    }

    // Cleaned whole: a secret the bound would split could leave its prefix.
    private static function preview(EdgetierContext $ctx, mixed $text): string
    {
        $flat = trim((string)preg_replace('/\s+/', ' ', (string)$text));
        $flat = (string)($ctx->utility->clean)($ctx, $flat);
        $chars = preg_split('//u', $flat, -1, PREG_SPLIT_NO_EMPTY);
        if (false === $chars) {
            $chars = str_split($flat);
        }
        return count($chars) > self::PREVIEW_LENGTH
            ? implode('', array_slice($chars, 0, self::PREVIEW_LENGTH)) . '...' : $flat;
    }
}
