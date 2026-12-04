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

    // Waits $ms as $sleep would, polling the call's signal; true when it
    // cancelled.
    protected function _wait(mixed $ms, mixed $sleep, array $fetchdef): bool
    {
        $signal = $fetchdef['signal'] ?? null;
        if (EdgetierControl::cancelled($signal)) {
            return true;
        }
        if (!is_numeric($ms) || $ms <= 0) {
            return false;
        }
        if (is_callable($sleep)) {
            $sleep($ms);
        } else {
            $end = microtime(true) + $ms / 1000.0;
            while (!EdgetierControl::cancelled($signal)) {
                $left = $end - microtime(true);
                if ($left <= 0) {
                    break;
                }
                usleep((int)(1000000 * (null === $signal ? $left : min($left, 0.01))));
            }
        }
        return EdgetierControl::cancelled($signal);
    }

    protected function _aborted(EdgetierContext $ctx): mixed
    {
        return $ctx->make_error('request_aborted', 'request aborted');
    }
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
