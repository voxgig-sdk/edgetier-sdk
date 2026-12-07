<?php
declare(strict_types=1);

// Edgetier SDK utility: result_headers

class EdgetierResultHeaders
{
    /**
     * @param EdgetierContext $ctx
     * @return ?EdgetierResult
     */
    public static function call(EdgetierContext $ctx): ?EdgetierResult
    {
        $response = $ctx->response;
        $result = $ctx->result;
        if ($result) {
            if ($response && is_array($response->headers)) {
                $result->headers = $response->headers;
            } else {
                $result->headers = [];
            }
        }
        return $result;
    }
}
