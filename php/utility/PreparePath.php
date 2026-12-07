<?php
declare(strict_types=1);

// Edgetier SDK utility: prepare_path

class EdgetierPreparePath
{
    /**
     * @param EdgetierContext $ctx
     * @return string
     */
    public static function call(EdgetierContext $ctx): string
    {
        $point = $ctx->point;
        $parts = [];
        if ($point) {
            $p = \Voxgig\Struct\Struct::getprop($point, 'parts');
            if (is_array($p)) {
                $parts = $p;
            }
        }
        return \Voxgig\Struct\Struct::join($parts, '/', true);
    }
}
