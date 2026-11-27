# Edgetier SDK feature factory

from edgetier_sdk.feature.base_feature import EdgetierBaseFeature
from edgetier_sdk.feature.debug_feature import EdgetierDebugFeature
from edgetier_sdk.feature.idempotency_feature import EdgetierIdempotencyFeature
from edgetier_sdk.feature.metrics_feature import EdgetierMetricsFeature
from edgetier_sdk.feature.paging_feature import EdgetierPagingFeature
from edgetier_sdk.feature.ratelimit_feature import EdgetierRatelimitFeature
from edgetier_sdk.feature.retry_feature import EdgetierRetryFeature
from edgetier_sdk.feature.secrets_feature import EdgetierSecretsFeature
from edgetier_sdk.feature.test_feature import EdgetierTestFeature
from edgetier_sdk.feature.timeout_feature import EdgetierTimeoutFeature


_FEATURES = {
    "base": lambda: EdgetierBaseFeature(),
    "debug": lambda: EdgetierDebugFeature(),
    "idempotency": lambda: EdgetierIdempotencyFeature(),
    "metrics": lambda: EdgetierMetricsFeature(),
    "paging": lambda: EdgetierPagingFeature(),
    "ratelimit": lambda: EdgetierRatelimitFeature(),
    "retry": lambda: EdgetierRetryFeature(),
    "secrets": lambda: EdgetierSecretsFeature(),
    "test": lambda: EdgetierTestFeature(),
    "timeout": lambda: EdgetierTimeoutFeature(),
}


def _make_feature(name):
    factory = _FEATURES.get(name)
    if factory is not None:
        return factory()
    return _FEATURES["base"]()


# True when this SDK was generated with the named feature class - the
# constructor's tolerance for extend-carried features reads this (an
# active name with no generated class must not become a BaseFeature
# stray when an extend instance carries it).
def _has_feature(name):
    return name in _FEATURES
