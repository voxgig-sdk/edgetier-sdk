<?php
declare(strict_types=1);

// Edgetier SDK utility: make_context

require_once __DIR__ . '/../core/Context.php';

class EdgetierMakeContext
{
    public static function call(array $ctxmap, ?EdgetierContext $basectx): EdgetierContext
    {
        return new EdgetierContext($ctxmap, $basectx);
    }
}
