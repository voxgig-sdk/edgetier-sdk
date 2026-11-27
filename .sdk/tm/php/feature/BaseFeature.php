<?php
declare(strict_types=1);

// Edgetier SDK base feature

class EdgetierBaseFeature
{
    public string $version;
    public string $name;
    public bool $active;

    // Positions this feature when added via the client `extend` option:
    // "__before__" / "__after__" / "__replace__" name an already-added
    // feature (mirrors the ts feature `_options`). Declared so setting it
    // on an extension instance avoids the dynamic-property deprecation.
    public ?array $_options = null;

    public function __construct()
    {
        $this->version = '0.0.1';
        $this->name = 'base';
        $this->active = true;
    }

    public function get_version(): string { return $this->version; }
    public function get_name(): string { return $this->name; }
    public function get_active(): bool { return $this->active; }

    public function init(EdgetierContext $ctx, array $options): void {}
    public function PostConstruct(EdgetierContext $ctx): void {}
    public function PostConstructEntity(EdgetierContext $ctx): void {}
    public function SetData(EdgetierContext $ctx): void {}
    public function GetData(EdgetierContext $ctx): void {}
    public function GetMatch(EdgetierContext $ctx): void {}
    public function SetMatch(EdgetierContext $ctx): void {}
    public function PrePoint(EdgetierContext $ctx): void {}
    public function PreSpec(EdgetierContext $ctx): void {}
    public function PreRequest(EdgetierContext $ctx): void {}
    public function PreResponse(EdgetierContext $ctx): void {}
    public function PreResult(EdgetierContext $ctx): void {}
    public function PreDone(EdgetierContext $ctx): void {}
    public function PreUnexpected(EdgetierContext $ctx): void {}
}
