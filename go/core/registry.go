package core

var UtilityRegistrar func(u *Utility)

var NewBaseFeatureFunc func() Feature

var NewDebugFeatureFunc func() Feature

var NewIdempotencyFeatureFunc func() Feature

var NewMetricsFeatureFunc func() Feature

var NewPagingFeatureFunc func() Feature

var NewRatelimitFeatureFunc func() Feature

var NewRetryFeatureFunc func() Feature

var NewSecretsFeatureFunc func() Feature

var NewTestFeatureFunc func() Feature

var NewTimeoutFeatureFunc func() Feature

var NewAgentEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewContactEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewEventEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewEventWebhookEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewEventWebhookSecretEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewInteractionEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewInteractionVariableEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewRecordingEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewRecordingUrlEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewTagEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewTagGroupEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

var NewTokenEntityFunc func(client *EdgetierSDK, entopts map[string]any) EdgetierEntityBase

