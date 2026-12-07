<?php
declare(strict_types=1);

// Edgetier SDK utility: feature_hook

class EdgetierFeatureHook
{
    /**
     * @param EdgetierContext $ctx
     * @param string $name
     * @return void
     */
    public static function call(EdgetierContext $ctx, string $name): void
    {
        if (!$ctx->client) {
            return;
        }
        $features = $ctx->client->features ?? null;
        if (!$features) {
            return;
        }
        foreach ($features as $f) {
            if (method_exists($f, $name)) {
                $f->$name($ctx);
            }
        }
    }
}
