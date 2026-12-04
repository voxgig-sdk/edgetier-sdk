// Typed models for the Edgetier SDK.
//
// GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
// params (op.<name>.points[].g.params[]). Field/param types come from the
// canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
// @voxgig/apidef VALID_CANON). Do not edit by hand.
package entity

import (
	"encoding/json"

	"github.com/voxgig-sdk/edgetier-sdk/go/core"
)

// Agent is the typed data model for the agent entity.
type Agent struct {
	AgentId *string `json:"agentId,omitempty"`
	AgentState *any `json:"agentState,omitempty"`
	AgentStateId *any `json:"agentStateId,omitempty"`
	AgentStateUpdateDateTime *any `json:"agentStateUpdateDateTime,omitempty"`
	ClientId *string `json:"clientId,omitempty"`
	Email *string `json:"email,omitempty"`
	ExternalReference *map[string]any `json:"externalReference,omitempty"`
	IsBot *bool `json:"isBot,omitempty"`
	LastLoginDateTime *any `json:"lastLoginDateTime,omitempty"`
	Name *any `json:"name,omitempty"`
	Tags *[]any `json:"tags,omitempty"`
	UserId *any `json:"userId,omitempty"`
}

// AgentLoadMatch is the typed request payload for AgentEntity.LoadTyped.
type AgentLoadMatch struct {
	Id string `json:"id"`
}

// AgentListMatch is the typed request payload for AgentEntity.ListTyped.
type AgentListMatch struct {
	Cursor *string `json:"cursor,omitempty"`
	Email *string `json:"email,omitempty"`
	ExternalReference *string `json:"external_reference,omitempty"`
	InteractionEndDateTime *string `json:"interaction_end_date_time,omitempty"`
	InteractionStartDateTime *string `json:"interaction_start_date_time,omitempty"`
	Limit *int `json:"limit,omitempty"`
	OrderBy *string `json:"order_by,omitempty"`
}

// AgentCreateData is the typed request payload for AgentEntity.CreateTyped.
type AgentCreateData struct {
	Email *string `json:"email,omitempty"`
	ExternalReference map[string]any `json:"externalReference"`
	Name *any `json:"name,omitempty"`
	Tags *[]any `json:"tags,omitempty"`
}

// AgentUpdateData is the typed request payload for AgentEntity.UpdateTyped.
type AgentUpdateData struct {
	Id string `json:"id"`
	Email *string `json:"email,omitempty"`
	ExternalReference *map[string]any `json:"externalReference,omitempty"`
	Name *any `json:"name,omitempty"`
	Tags *[]any `json:"tags,omitempty"`
}

// Contact is the typed data model for the contact entity.
type Contact struct {
	ClientId *string `json:"clientId,omitempty"`
	ContactId *string `json:"contactId,omitempty"`
	ContactName *any `json:"contactName,omitempty"`
	EmailAddress *any `json:"emailAddress,omitempty"`
	ExternalReference *any `json:"externalReference,omitempty"`
	PhoneNumber *any `json:"phoneNumber,omitempty"`
}

// ContactLoadMatch is the typed request payload for ContactEntity.LoadTyped.
type ContactLoadMatch struct {
	Id string `json:"id"`
}

// Event is the typed data model for the event entity.
type Event struct {
}

// EventCreateData is the typed request payload for EventEntity.CreateTyped.
type EventCreateData struct {
}

// EventWebhook is the typed data model for the event_webhook entity.
type EventWebhook struct {
	ContactEmailAddress *any `json:"contactEmailAddress,omitempty"`
	CreateDateTime *string `json:"createDateTime,omitempty"`
	EventWebhookId *string `json:"eventWebhookId,omitempty"`
	IsEnabled *bool `json:"isEnabled,omitempty"`
	Topics *[]any `json:"topics,omitempty"`
	UpdateDateTime *string `json:"updateDateTime,omitempty"`
	Url string `json:"url"`
}

// EventWebhookListMatch is the typed request payload for EventWebhookEntity.ListTyped.
type EventWebhookListMatch struct {
	Cursor *string `json:"cursor,omitempty"`
	Limit *int `json:"limit,omitempty"`
}

// EventWebhookCreateData is the typed request payload for EventWebhookEntity.CreateTyped.
type EventWebhookCreateData struct {
	ContactEmailAddress *any `json:"contactEmailAddress,omitempty"`
	IsEnabled *bool `json:"isEnabled,omitempty"`
	Topics *[]any `json:"topics,omitempty"`
	Url string `json:"url"`
}

// EventWebhookUpdateData is the typed request payload for EventWebhookEntity.UpdateTyped.
type EventWebhookUpdateData struct {
	Id string `json:"id"`
	ContactEmailAddress *any `json:"contactEmailAddress,omitempty"`
	IsEnabled *bool `json:"isEnabled,omitempty"`
	Topics *[]any `json:"topics,omitempty"`
	Url *string `json:"url,omitempty"`
}

// EventWebhookRemoveMatch is the typed request payload for EventWebhookEntity.RemoveTyped.
type EventWebhookRemoveMatch struct {
	Id string `json:"id"`
}

// EventWebhookSecret is the typed data model for the event_webhook_secret entity.
type EventWebhookSecret struct {
	ClientId *string `json:"clientId,omitempty"`
	CreateDateTime *string `json:"createDateTime,omitempty"`
	EventWebhookId *string `json:"eventWebhookId,omitempty"`
	EventWebhookSecretId *string `json:"eventWebhookSecretId,omitempty"`
	Id *string `json:"id,omitempty"`
	SecretPreview *string `json:"secretPreview,omitempty"`
	UpdateDateTime *string `json:"updateDateTime,omitempty"`
}

// EventWebhookSecretListMatch is the typed request payload for EventWebhookSecretEntity.ListTyped.
type EventWebhookSecretListMatch struct {
	EventWebhookId string `json:"event_webhook_id"`
}

// EventWebhookSecretCreateData is the typed request payload for EventWebhookSecretEntity.CreateTyped.
type EventWebhookSecretCreateData struct {
	EventWebhookId string `json:"event_webhook_id"`
	ClientId *string `json:"clientId,omitempty"`
	CreateDateTime *string `json:"createDateTime,omitempty"`
	EventWebhookId2 *string `json:"eventWebhookId,omitempty"`
	EventWebhookSecretId *string `json:"eventWebhookSecretId,omitempty"`
	Id *string `json:"id,omitempty"`
	SecretPreview *string `json:"secretPreview,omitempty"`
	UpdateDateTime *string `json:"updateDateTime,omitempty"`
}

// EventWebhookSecretRemoveMatch is the typed request payload for EventWebhookSecretEntity.RemoveTyped.
type EventWebhookSecretRemoveMatch struct {
	EventWebhookId string `json:"event_webhook_id"`
	Id string `json:"id"`
}

// Interaction is the typed data model for the interaction entity.
type Interaction struct {
	AgentId *string `json:"agentId,omitempty"`
	BlockedDateTime *string `json:"blockedDateTime,omitempty"`
	ClientId *string `json:"clientId,omitempty"`
	ContactId *string `json:"contactId,omitempty"`
	ContentCleaned *string `json:"contentCleaned,omitempty"`
	ContentPlain *string `json:"contentPlain,omitempty"`
	EndDateTime *string `json:"endDateTime,omitempty"`
	EnterQueueDateTime *string `json:"enterQueueDateTime,omitempty"`
	ExitQueueDateTime *string `json:"exitQueueDateTime,omitempty"`
	ExternalReference *string `json:"externalReference,omitempty"`
	HandleDateTime *string `json:"handleDateTime,omitempty"`
	InteractionId *string `json:"interactionId,omitempty"`
	InteractionMessages *[]any `json:"interactionMessages,omitempty"`
	InteractionMetrics *any `json:"interactionMetrics,omitempty"`
	InteractionState *string `json:"interactionState,omitempty"`
	InteractionType *string `json:"interactionType,omitempty"`
	InteractionVariableValues *[]any `json:"interactionVariableValues,omitempty"`
	LanguageIsoCode *string `json:"languageIsoCode,omitempty"`
	SenderEmail *string `json:"senderEmail,omitempty"`
	SenderName *string `json:"senderName,omitempty"`
	SenderPhoneNumber *string `json:"senderPhoneNumber,omitempty"`
	SenderReference *string `json:"senderReference,omitempty"`
	StartDateTime *string `json:"startDateTime,omitempty"`
	Subject *string `json:"subject,omitempty"`
	SurveyedInteractionId *string `json:"surveyedInteractionId,omitempty"`
	Tags *map[string]any `json:"tags,omitempty"`
	Url *string `json:"url,omitempty"`
}

// InteractionLoadMatch is the typed request payload for InteractionEntity.LoadTyped.
type InteractionLoadMatch struct {
	Id string `json:"id"`
}

// InteractionCreateData is the typed request payload for InteractionEntity.CreateTyped.
type InteractionCreateData struct {
	AgentId *string `json:"agentId,omitempty"`
	BlockedDateTime *string `json:"blockedDateTime,omitempty"`
	EndDateTime *string `json:"endDateTime,omitempty"`
	EnterQueueDateTime *string `json:"enterQueueDateTime,omitempty"`
	ExitQueueDateTime *string `json:"exitQueueDateTime,omitempty"`
	ExternalReference string `json:"externalReference"`
	HandleDateTime *string `json:"handleDateTime,omitempty"`
	InteractionMessages *[]any `json:"interactionMessages,omitempty"`
	InteractionMetrics *any `json:"interactionMetrics,omitempty"`
	InteractionType string `json:"interactionType"`
	InteractionVariableValues *[]any `json:"interactionVariableValues,omitempty"`
	LanguageIsoCode *string `json:"languageIsoCode,omitempty"`
	SenderEmail *string `json:"senderEmail,omitempty"`
	SenderName *string `json:"senderName,omitempty"`
	SenderPhoneNumber *string `json:"senderPhoneNumber,omitempty"`
	SenderReference *string `json:"senderReference,omitempty"`
	StartDateTime string `json:"startDateTime"`
	Subject string `json:"subject"`
	SurveyedInteractionId *string `json:"surveyedInteractionId,omitempty"`
	Tags *map[string]any `json:"tags,omitempty"`
	Url string `json:"url"`
}

// InteractionUpdateData is the typed request payload for InteractionEntity.UpdateTyped.
type InteractionUpdateData struct {
	Id string `json:"id"`
	AgentId *string `json:"agentId,omitempty"`
	BlockedDateTime *string `json:"blockedDateTime,omitempty"`
	EndDateTime *string `json:"endDateTime,omitempty"`
	EnterQueueDateTime *string `json:"enterQueueDateTime,omitempty"`
	ExitQueueDateTime *string `json:"exitQueueDateTime,omitempty"`
	ExternalReference *string `json:"externalReference,omitempty"`
	HandleDateTime *string `json:"handleDateTime,omitempty"`
	InteractionMessages *[]any `json:"interactionMessages,omitempty"`
	InteractionMetrics *any `json:"interactionMetrics,omitempty"`
	InteractionType *string `json:"interactionType,omitempty"`
	InteractionVariableValues *[]any `json:"interactionVariableValues,omitempty"`
	LanguageIsoCode *string `json:"languageIsoCode,omitempty"`
	SenderEmail *string `json:"senderEmail,omitempty"`
	SenderName *string `json:"senderName,omitempty"`
	SenderPhoneNumber *string `json:"senderPhoneNumber,omitempty"`
	SenderReference *string `json:"senderReference,omitempty"`
	StartDateTime *string `json:"startDateTime,omitempty"`
	Subject *string `json:"subject,omitempty"`
	SurveyedInteractionId *string `json:"surveyedInteractionId,omitempty"`
	Tags *map[string]any `json:"tags,omitempty"`
	Url *string `json:"url,omitempty"`
}

// InteractionVariable is the typed data model for the interaction_variable entity.
type InteractionVariable struct {
	InteractionVariable string `json:"interactionVariable"`
	InteractionVariableId string `json:"interactionVariableId"`
}

// InteractionVariableListMatch is the typed request payload for InteractionVariableEntity.ListTyped.
type InteractionVariableListMatch struct {
	InteractionVariable *string `json:"interaction_variable,omitempty"`
}

// InteractionVariableCreateData is the typed request payload for InteractionVariableEntity.CreateTyped.
type InteractionVariableCreateData struct {
	InteractionVariable string `json:"interactionVariable"`
}

// Recording is the typed data model for the recording entity.
type Recording struct {
	AgentChannel *int `json:"agentChannel,omitempty"`
	FileName string `json:"fileName"`
	LanguageLocale *string `json:"languageLocale,omitempty"`
	PostTranscriptionSpeakerCorrection *bool `json:"postTranscriptionSpeakerCorrection,omitempty"`
	PreferDualChannel bool `json:"preferDualChannel"`
	Region *string `json:"region,omitempty"`
}

// RecordingCreateData is the typed request payload for RecordingEntity.CreateTyped.
type RecordingCreateData struct {
	InteractionId string `json:"interaction_id"`
	AgentChannel *int `json:"agentChannel,omitempty"`
	FileName string `json:"fileName"`
	LanguageLocale *string `json:"languageLocale,omitempty"`
	PostTranscriptionSpeakerCorrection *bool `json:"postTranscriptionSpeakerCorrection,omitempty"`
	PreferDualChannel bool `json:"preferDualChannel"`
	Region *string `json:"region,omitempty"`
}

// RecordingUrl is the typed data model for the recording_url entity.
type RecordingUrl struct {
	ExpiryDateTime *string `json:"expiryDateTime,omitempty"`
	Fields *map[string]any `json:"fields,omitempty"`
	FileExtension string `json:"fileExtension"`
	FileName *string `json:"fileName,omitempty"`
	Url *string `json:"url,omitempty"`
}

// RecordingUrlCreateData is the typed request payload for RecordingUrlEntity.CreateTyped.
type RecordingUrlCreateData struct {
	InteractionId string `json:"interaction_id"`
	FileExtension string `json:"fileExtension"`
}

// Tag is the typed data model for the tag entity.
type Tag struct {
	Tag *string `json:"tag,omitempty"`
	TagGroup *string `json:"tagGroup,omitempty"`
	TagGroupId *string `json:"tagGroupId,omitempty"`
	TagId *string `json:"tagId,omitempty"`
}

// TagLoadMatch is the typed request payload for TagEntity.LoadTyped.
type TagLoadMatch struct {
	Id string `json:"id"`
}

// TagListMatch is the typed request payload for TagEntity.ListTyped.
type TagListMatch struct {
	Cursor *string `json:"cursor,omitempty"`
	Limit *int `json:"limit,omitempty"`
	TagGroupId *string `json:"tag_group_id,omitempty"`
	TagGroupType *[]any `json:"tag_group_type,omitempty"`
	TagId *[]any `json:"tag_id,omitempty"`
}

// TagGroup is the typed data model for the tag_group entity.
type TagGroup struct {
	DefaultExternalTagValue *any `json:"defaultExternalTagValue,omitempty"`
	FiltersLastUpdateDateTime *any `json:"filtersLastUpdateDateTime,omitempty"`
	IsCommonFilter *bool `json:"isCommonFilter,omitempty"`
	IsExternalEnabled *bool `json:"isExternalEnabled,omitempty"`
	IsTagGroupExternalForMessagesEnabled *bool `json:"isTagGroupExternalForMessagesEnabled,omitempty"`
	IsUnaryForAgents *bool `json:"isUnaryForAgents,omitempty"`
	IsUnaryForInteractions *bool `json:"isUnaryForInteractions,omitempty"`
	TagFilters *[]any `json:"tagFilters,omitempty"`
	TagGroup *string `json:"tagGroup,omitempty"`
	TagGroupId *string `json:"tagGroupId,omitempty"`
	TagGroupType *string `json:"tagGroupType,omitempty"`
}

// TagGroupLoadMatch is the typed request payload for TagGroupEntity.LoadTyped.
type TagGroupLoadMatch struct {
	Id string `json:"id"`
}

// TagGroupListMatch is the typed request payload for TagGroupEntity.ListTyped.
type TagGroupListMatch struct {
	Cursor *string `json:"cursor,omitempty"`
	Limit *int `json:"limit,omitempty"`
	TagGroupType *[]any `json:"tag_group_type,omitempty"`
}

// Token is the typed data model for the token entity.
type Token struct {
	AccessToken string `json:"access_token"`
	ClientId string `json:"client_id"`
	ClientSecret string `json:"client_secret"`
	ExpiresIn string `json:"expires_in"`
	GrantType string `json:"grant_type"`
	TokenType string `json:"token_type"`
}

// TokenCreateData is the typed request payload for TokenEntity.CreateTyped.
type TokenCreateData struct {
	ClientId string `json:"client_id"`
	ClientSecret string `json:"client_secret"`
	GrantType string `json:"grant_type"`
}

// asMap turns a typed request/data struct into the map[string]any the
// runtime op pipeline consumes, honouring the json tags above.
func asMap(v any) map[string]any {
	out := map[string]any{}
	b, err := json.Marshal(v)
	if err != nil {
		return out
	}
	_ = json.Unmarshal(b, &out)
	return out
}

// entityData unwraps an entity to its data map.
//
// Operations resolve to the ENTITY, not the raw data, and an
// entity's fields are UNEXPORTED — marshalling one directly yields `{}`, so
// every typed accessor would silently hand back a zero-valued struct. The
// typed boundary therefore takes the data hop first.
func entityData(v any) any {
	if ent, ok := v.(core.Entity); ok {
		return ent.Data()
	}
	return v
}

// typedFrom decodes a runtime value (an entity, or the map[string]any the op
// pipeline produced) into a typed model T via a JSON round-trip. On any error
// it returns the zero value of T; the op's own (value, error) tuple carries
// the real error.
func typedFrom[T any](v any) T {
	var out T
	v = entityData(v)
	if v == nil {
		return out
	}
	b, err := json.Marshal(v)
	if err != nil {
		return out
	}
	_ = json.Unmarshal(b, &out)
	return out
}

// typedSliceFrom decodes a runtime list value into a typed slice []T via a
// JSON round-trip, for list ops. `list` resolves to a slice of ENTITY
// instances, so each element takes the data hop.
func typedSliceFrom[T any](v any) []T {
	var out []T
	if v == nil {
		return out
	}
	if list, ok := v.([]any); ok {
		unwrapped := make([]any, 0, len(list))
		for _, item := range list {
			unwrapped = append(unwrapped, entityData(item))
		}
		v = unwrapped
	}
	b, err := json.Marshal(v)
	if err != nil {
		return out
	}
	_ = json.Unmarshal(b, &out)
	return out
}
