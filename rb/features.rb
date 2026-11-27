# Edgetier SDK feature factory

require_relative 'feature/base_feature'
require_relative 'feature/debug_feature'
require_relative 'feature/idempotency_feature'
require_relative 'feature/metrics_feature'
require_relative 'feature/paging_feature'
require_relative 'feature/ratelimit_feature'
require_relative 'feature/retry_feature'
require_relative 'feature/secrets_feature'
require_relative 'feature/test_feature'
require_relative 'feature/timeout_feature'


module EdgetierFeatures
  def self.make_feature(name)
    case name
    when "base"
      EdgetierBaseFeature.new
    when "debug"
      EdgetierDebugFeature.new
    when "idempotency"
      EdgetierIdempotencyFeature.new
    when "metrics"
      EdgetierMetricsFeature.new
    when "paging"
      EdgetierPagingFeature.new
    when "ratelimit"
      EdgetierRatelimitFeature.new
    when "retry"
      EdgetierRetryFeature.new
    when "secrets"
      EdgetierSecretsFeature.new
    when "test"
      EdgetierTestFeature.new
    when "timeout"
      EdgetierTimeoutFeature.new
    else
      EdgetierBaseFeature.new
    end
  end
end
