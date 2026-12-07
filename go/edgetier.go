// Package voxgigedgetiersdk: Unofficial generated Go SDK for the EdgeTier public API. Not affiliated with or endorsed by the upstream API provider.
package voxgigedgetiersdk

import (
	"github.com/voxgig-sdk/edgetier-sdk/go/core"
	"github.com/voxgig-sdk/edgetier-sdk/go/entity"
	"github.com/voxgig-sdk/edgetier-sdk/go/feature"
	_ "github.com/voxgig-sdk/edgetier-sdk/go/utility"
)

// Type aliases preserve external API.
type EdgetierSDK = core.EdgetierSDK
type Context = core.Context
type Utility = core.Utility
type Feature = core.Feature
type Entity = core.Entity
type EdgetierEntityBase = core.EdgetierEntityBase

// Deprecated: use EdgetierEntityBase.
type EdgetierEntity = core.EdgetierEntityBase

type StreamItem = core.StreamItem
type FetcherFunc = core.FetcherFunc
type Spec = core.Spec
type Result = core.Result
type Response = core.Response
type Operation = core.Operation
type Control = core.Control
type EdgetierError = core.EdgetierError
type BinarySource = core.BinarySource
type ParamDef = core.ParamDef

// BaseFeature from feature package.
type BaseFeature = feature.BaseFeature

func init() {
	core.NewBaseFeatureFunc = func() core.Feature {
		return feature.NewBaseFeature()
	}
	core.NewDebugFeatureFunc = func() core.Feature {
		return feature.NewDebugFeature()
	}
	core.NewIdempotencyFeatureFunc = func() core.Feature {
		return feature.NewIdempotencyFeature()
	}
	core.NewMetricsFeatureFunc = func() core.Feature {
		return feature.NewMetricsFeature()
	}
	core.NewPagingFeatureFunc = func() core.Feature {
		return feature.NewPagingFeature()
	}
	core.NewRatelimitFeatureFunc = func() core.Feature {
		return feature.NewRatelimitFeature()
	}
	core.NewRetryFeatureFunc = func() core.Feature {
		return feature.NewRetryFeature()
	}
	core.NewSecretsFeatureFunc = func() core.Feature {
		return feature.NewSecretsFeature()
	}
	core.NewTestFeatureFunc = func() core.Feature {
		return feature.NewTestFeature()
	}
	core.NewTimeoutFeatureFunc = func() core.Feature {
		return feature.NewTimeoutFeature()
	}
	core.NewAgentEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewAgentEntity(client, entopts)
	}
	core.NewContactEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewContactEntity(client, entopts)
	}
	core.NewEventEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewEventEntity(client, entopts)
	}
	core.NewEventWebhookEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewEventWebhookEntity(client, entopts)
	}
	core.NewEventWebhookSecretEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewEventWebhookSecretEntity(client, entopts)
	}
	core.NewInteractionEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewInteractionEntity(client, entopts)
	}
	core.NewInteractionVariableEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewInteractionVariableEntity(client, entopts)
	}
	core.NewRecordingEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewRecordingEntity(client, entopts)
	}
	core.NewRecordingUrlEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewRecordingUrlEntity(client, entopts)
	}
	core.NewTagEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewTagEntity(client, entopts)
	}
	core.NewTagGroupEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewTagGroupEntity(client, entopts)
	}
	core.NewTokenEntityFunc = func(client *core.EdgetierSDK, entopts map[string]any) core.EdgetierEntityBase {
		return entity.NewTokenEntity(client, entopts)
	}
}

// Constructor re-exports.
var NewEdgetierSDK = core.NewEdgetierSDK
var TestSDK = core.TestSDK
var NewContext = core.NewContext
var NewSpec = core.NewSpec
var NewResult = core.NewResult
var NewResponse = core.NewResponse
var NewOperation = core.NewOperation
var MakeConfig = core.MakeConfig
var SharedConfig = core.SharedConfig

// Builds the file sources a binary field or a raw body takes.
var Binary = core.BinaryMaker{}

// No-arg convenience constructors. Go has no default-argument syntax,
// so these aliases let callers write `sdk.New()` / `sdk.Test()`
// instead of `sdk.NewEdgetierSDK(nil)` / `sdk.TestSDK(nil, nil)`
// for the common no-options case.
func New() (*EdgetierSDK, error) { return NewEdgetierSDK(nil) }
func Test() *EdgetierSDK          { return TestSDK(nil, nil) }
var NewBaseFeature = feature.NewBaseFeature
var NewDebugFeature = feature.NewDebugFeature
var NewIdempotencyFeature = feature.NewIdempotencyFeature
var NewMetricsFeature = feature.NewMetricsFeature
var NewPagingFeature = feature.NewPagingFeature
var NewRatelimitFeature = feature.NewRatelimitFeature
var NewRetryFeature = feature.NewRetryFeature
var NewSecretsFeature = feature.NewSecretsFeature
var NewTestFeature = feature.NewTestFeature
var NewTimeoutFeature = feature.NewTimeoutFeature
