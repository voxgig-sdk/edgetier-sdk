-- Typed models for the Edgetier SDK (LuaLS annotations).
--
-- GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
-- params (op.<name>.points[].g.params[]). Field/param types come from the
-- canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
-- @voxgig/apidef VALID_CANON). Annotations only — no runtime effect. Do not
-- edit by hand.

---@class Agent
---@field agentId? string
---@field agentState? string|nil
---@field agentStateId? string|nil
---@field agentStateUpdateDateTime? string|nil
---@field clientId? string
---@field email? string
---@field externalReference? table
---@field isBot? boolean
---@field lastLoginDateTime? string|nil
---@field name? string|nil
---@field tags? table
---@field userId? string|nil

---@class AgentLoadMatch
---@field id string

---@class AgentListMatch
---@field cursor? string
---@field email? string
---@field external_reference? string
---@field interaction_end_date_time? string
---@field interaction_start_date_time? string
---@field limit? number
---@field order_by? string

---@class AgentCreateData
---@field email? string
---@field externalReference table
---@field name? string|nil
---@field tags? table

---@class AgentUpdateData
---@field id string
---@field email? string
---@field externalReference? table
---@field name? string|nil
---@field tags? table

---@class Contact
---@field clientId? string
---@field contactId? string
---@field contactName? string|nil
---@field emailAddress? string|nil
---@field externalReference? string|nil
---@field phoneNumber? string|nil

---@class ContactLoadMatch
---@field id string

---@class Event

---@class EventCreateData

---@class EventWebhook
---@field contactEmailAddress? string|nil
---@field createDateTime? string
---@field eventWebhookId? string
---@field isEnabled? boolean
---@field topics? table
---@field updateDateTime? string
---@field url string

---@class EventWebhookListMatch
---@field cursor? string
---@field limit? number

---@class EventWebhookCreateData
---@field contactEmailAddress? string|nil
---@field isEnabled? boolean
---@field topics? table
---@field url string

---@class EventWebhookUpdateData
---@field id string
---@field contactEmailAddress? string|nil
---@field isEnabled? boolean
---@field topics? table
---@field url? string

---@class EventWebhookRemoveMatch
---@field id string

---@class EventWebhookSecret
---@field clientId? string
---@field createDateTime? string
---@field eventWebhookId? string
---@field eventWebhookSecretId? string
---@field id? string
---@field secretPreview? string
---@field updateDateTime? string

---@class EventWebhookSecretListMatch
---@field event_webhook_id string

---@class EventWebhookSecretCreateData
---@field event_webhook_id string
---@field clientId? string
---@field createDateTime? string
---@field eventWebhookId? string
---@field eventWebhookSecretId? string
---@field id? string
---@field secretPreview? string
---@field updateDateTime? string

---@class EventWebhookSecretRemoveMatch
---@field event_webhook_id string
---@field id string

---@class Interaction
---@field agentId? string
---@field blockedDateTime? string
---@field clientId? string
---@field contactId? string
---@field contentCleaned? string
---@field contentPlain? string
---@field endDateTime? string
---@field enterQueueDateTime? string
---@field exitQueueDateTime? string
---@field externalReference? string
---@field handleDateTime? string
---@field interactionId? string
---@field interactionMessages? table
---@field interactionMetrics? any
---@field interactionState? string
---@field interactionType? string
---@field interactionVariableValues? table
---@field languageIsoCode? string
---@field senderEmail? string
---@field senderName? string
---@field senderPhoneNumber? string
---@field senderReference? string
---@field startDateTime? string
---@field subject? string
---@field surveyedInteractionId? string
---@field tags? table
---@field url? string

---@class InteractionLoadMatch
---@field id string

---@class InteractionCreateData
---@field agentId? string
---@field blockedDateTime? string
---@field endDateTime? string
---@field enterQueueDateTime? string
---@field exitQueueDateTime? string
---@field externalReference string
---@field handleDateTime? string
---@field interactionMessages? table
---@field interactionMetrics? any
---@field interactionType string
---@field interactionVariableValues? table
---@field languageIsoCode? string
---@field senderEmail? string
---@field senderName? string
---@field senderPhoneNumber? string
---@field senderReference? string
---@field startDateTime string
---@field subject string
---@field surveyedInteractionId? string
---@field tags? table
---@field url string

---@class InteractionUpdateData
---@field id string
---@field agentId? string
---@field blockedDateTime? string
---@field endDateTime? string
---@field enterQueueDateTime? string
---@field exitQueueDateTime? string
---@field externalReference? string
---@field handleDateTime? string
---@field interactionMessages? table
---@field interactionMetrics? any
---@field interactionType? string
---@field interactionVariableValues? table
---@field languageIsoCode? string
---@field senderEmail? string
---@field senderName? string
---@field senderPhoneNumber? string
---@field senderReference? string
---@field startDateTime? string
---@field subject? string
---@field surveyedInteractionId? string
---@field tags? table
---@field url? string

---@class InteractionVariable
---@field interactionVariable string
---@field interactionVariableId string

---@class InteractionVariableListMatch
---@field interaction_variable? string

---@class InteractionVariableCreateData
---@field interactionVariable string

---@class Recording
---@field agentChannel? number
---@field fileName string
---@field languageLocale? string
---@field postTranscriptionSpeakerCorrection? boolean
---@field preferDualChannel boolean
---@field region? string

---@class RecordingCreateData
---@field interaction_id string
---@field agentChannel? number
---@field fileName string
---@field languageLocale? string
---@field postTranscriptionSpeakerCorrection? boolean
---@field preferDualChannel boolean
---@field region? string

---@class RecordingUrl
---@field expiryDateTime? string
---@field fields? table
---@field fileExtension string
---@field fileName? string
---@field url? string

---@class RecordingUrlCreateData
---@field interaction_id string
---@field fileExtension string

---@class Tag
---@field tag? string
---@field tagGroup? string
---@field tagGroupId? string
---@field tagId? string

---@class TagLoadMatch
---@field id string

---@class TagListMatch
---@field cursor? string
---@field limit? number
---@field tag_group_id? string
---@field tag_group_type? table
---@field tag_id? table

---@class TagGroup
---@field defaultExternalTagValue? string|nil
---@field filtersLastUpdateDateTime? string|nil
---@field isCommonFilter? boolean
---@field isExternalEnabled? boolean
---@field isTagGroupExternalForMessagesEnabled? boolean
---@field isUnaryForAgents? boolean
---@field isUnaryForInteractions? boolean
---@field tagFilters? table
---@field tagGroup? string
---@field tagGroupId? string
---@field tagGroupType? string

---@class TagGroupLoadMatch
---@field id string

---@class TagGroupListMatch
---@field cursor? string
---@field limit? number
---@field tag_group_type? table

---@class Token
---@field access_token string
---@field client_id string
---@field client_secret string
---@field expires_in string
---@field grant_type string
---@field token_type string

---@class TokenCreateData
---@field client_id string
---@field client_secret string
---@field grant_type string

local M = {}

return M
