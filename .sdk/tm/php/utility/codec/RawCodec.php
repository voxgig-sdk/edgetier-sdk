<?php
declare(strict_types=1);

// Edgetier SDK utility: raw codec

require_once __DIR__ . '/../../schema.php';
require_once __DIR__ . '/../Binary.php';
require_once __DIR__ . '/../Media.php';

class EdgetierRawCodec
{
    public const DEFAULT_MAX = 16777216;
    private const CHUNK = 65536;

    /**
     * @param EdgetierContext $ctx
     * @return int
     */
    public static function maxBuffer(EdgetierContext $ctx): int
    {
        $spec = \Voxgig\Struct\Struct::getprop(EdgetierSchema::optspec(), 'maxBuffer');
        foreach ([$ctx->options['maxBuffer'] ?? null, $spec] as $val) {
            if (is_numeric($val) && is_finite((float)$val) && 0 <= (float)$val) {
                return (int)floor((float)$val);
            }
        }
        return self::DEFAULT_MAX;
    }

    private static function cancel(mixed $body): void
    {
        if (is_resource($body)) {
            @fclose($body);
        }
    }

    private static function tooLarge(EdgetierContext $ctx, string $code, int $max, ?int $declared = null): EdgetierError
    {
        return $ctx->make_error($code, 'response: body ' . (null === $declared ? 'is longer than' :
            "of {$declared} bytes exceeds") . " maxBuffer ({$max} bytes)");
    }

    // Each chunk of a body as it arrives: a string is one chunk, a stream is
    // read in pieces, and a list of strings is its items.
    private static function chunks(mixed $body): iterable
    {
        if (is_string($body)) {
            yield $body;
        } elseif (is_resource($body)) {
            while (!feof($body)) {
                $piece = fread($body, self::CHUNK);
                if (false === $piece || '' === $piece) {
                    break;
                }
                yield $piece;
            }
        } elseif (is_array($body) && array_is_list($body)) {
            foreach ($body as $chunk) {
                yield EdgetierBinaryUtility::toBytes($chunk);
            }
        } elseif (is_iterable($body)) {
            foreach ($body as $chunk) {
                yield EdgetierBinaryUtility::toBytes($chunk);
            }
        } else {
            yield EdgetierBinaryUtility::toBytes($body);
        }
    }

    // The whole body, refused past the bound: by its declared length before
    // a byte is read, else by the count as it arrives. Answers bytes or the refusal.
    /**
     * @param EdgetierContext $ctx
     * @param ?EdgetierResponse $response
     * @param int $max
     * @param string $code
     * @return string|EdgetierError
     */
    public static function readBounded(EdgetierContext $ctx, ?EdgetierResponse $response, int $max,
        string $code): string|EdgetierError
    {
        $body = $response?->body;
        $length = trim(EdgetierMedia::headerValue($response?->headers, 'content-length'));
        $declared = 1 === preg_match('/^\d+$/D', $length) ? (int)$length : null;

        if (null !== $declared && $max < $declared) {
            self::cancel($body);
            return self::tooLarge($ctx, $code, $max, $declared);
        }

        $out = '';
        if (null === $body) {
            return $out;
        }
        foreach (self::chunks($body) as $chunk) {
            if ($max < strlen($out) + strlen($chunk)) {
                self::cancel($body);
                return self::tooLarge($ctx, $code, $max);
            }
            $out .= $chunk;
        }
        return $out;
    }

    // A raw success body: text into the record under `$body`, and as the
    // result's text; bytes only into a binary handle's read, never into the
    // record. A refusal is the result's error.
    /**
     * @param EdgetierContext $ctx
     * @return void
     */
    public static function read(EdgetierContext $ctx): void
    {
        $response = $ctx->response;
        $result = $ctx->result;
        $max = self::maxBuffer($ctx);

        if (true === \Voxgig\Struct\Struct::getpath($ctx->point, 'response.binary')) {
            $result->body = null;
            $transfer = $ctx->ctrl->transfer;
            if (null !== $transfer && 'read' === ($transfer['direction'] ?? null)) {
                $bytes = self::readBounded($ctx, $response, $max, 'binary_too_large');
                if ($bytes instanceof EdgetierError) {
                    $result->err = $bytes;
                    return;
                }
                $ctx->ctrl->transfer['bytes'] = $bytes;
            } else {
                self::cancel($response?->body);
            }
            return;
        }

        $bytes = self::readBounded($ctx, $response, $max, 'response_too_large');
        if ($bytes instanceof EdgetierError) {
            $result->err = $bytes;
            return;
        }
        $text = function_exists('mb_scrub') ? mb_scrub($bytes, 'UTF-8') : $bytes;
        $result->body = [EdgetierMedia::RAW_BODY => $text];
        $result->text = $text;
    }
}
