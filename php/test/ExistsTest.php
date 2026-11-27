<?php
declare(strict_types=1);

// Edgetier SDK exists test

require_once __DIR__ . '/../edgetier_sdk.php';

use PHPUnit\Framework\TestCase;

class ExistsTest extends TestCase
{
    public function test_create_test_sdk(): void
    {
        $testsdk = EdgetierSDK::test(null, null);
        $this->assertNotNull($testsdk);
    }
}
