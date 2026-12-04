# frozen_string_literal: true

# Typed models for the Edgetier SDK.
#
# GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
# params (op.<name>.points[].g.params[]). Member types come from the
# canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
# @voxgig/apidef VALID_CANON). Ruby types are unenforced; these YARD
# annotations document the shapes. Do not edit by hand.

module Edgetier
  # Agent entity data model.
  #
  # @!attribute [rw] agentId
  #   @return [String, nil]
  #
  # @!attribute [rw] agentState
  #   @return [Object, nil]
  #
  # @!attribute [rw] agentStateId
  #   @return [Object, nil]
  #
  # @!attribute [rw] agentStateUpdateDateTime
  #   @return [Object, nil]
  #
  # @!attribute [rw] clientId
  #   @return [String, nil]
  #
  # @!attribute [rw] email
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [Hash, nil]
  #
  # @!attribute [rw] isBot
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] lastLoginDateTime
  #   @return [Object, nil]
  #
  # @!attribute [rw] name
  #   @return [Object, nil]
  #
  # @!attribute [rw] tags
  #   @return [Array, nil]
  #
  # @!attribute [rw] userId
  #   @return [Object, nil]
  Agent = Struct.new(
    :agentId,
    :agentState,
    :agentStateId,
    :agentStateUpdateDateTime,
    :clientId,
    :email,
    :externalReference,
    :isBot,
    :lastLoginDateTime,
    :name,
    :tags,
    :userId,
    keyword_init: true
  )

  # Request payload for Agent#load.
  #
  # @!attribute [rw] id
  #   @return [String]
  AgentLoadMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # Request payload for Agent#list.
  #
  # @!attribute [rw] cursor
  #   @return [String, nil]
  #
  # @!attribute [rw] email
  #   @return [String, nil]
  #
  # @!attribute [rw] external_reference
  #   @return [String, nil]
  #
  # @!attribute [rw] interaction_end_date_time
  #   @return [String, nil]
  #
  # @!attribute [rw] interaction_start_date_time
  #   @return [String, nil]
  #
  # @!attribute [rw] limit
  #   @return [Integer, nil]
  #
  # @!attribute [rw] order_by
  #   @return [String, nil]
  AgentListMatch = Struct.new(
    :cursor,
    :email,
    :external_reference,
    :interaction_end_date_time,
    :interaction_start_date_time,
    :limit,
    :order_by,
    keyword_init: true
  )

  # Request payload for Agent#create.
  #
  # @!attribute [rw] email
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [Hash]
  #
  # @!attribute [rw] name
  #   @return [Object, nil]
  #
  # @!attribute [rw] tags
  #   @return [Array, nil]
  AgentCreateData = Struct.new(
    :email,
    :externalReference,
    :name,
    :tags,
    keyword_init: true
  )

  # Request payload for Agent#update.
  #
  # @!attribute [rw] id
  #   @return [String]
  #
  # @!attribute [rw] email
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [Hash, nil]
  #
  # @!attribute [rw] name
  #   @return [Object, nil]
  #
  # @!attribute [rw] tags
  #   @return [Array, nil]
  AgentUpdateData = Struct.new(
    :id,
    :email,
    :externalReference,
    :name,
    :tags,
    keyword_init: true
  )

  # Contact entity data model.
  #
  # @!attribute [rw] clientId
  #   @return [String, nil]
  #
  # @!attribute [rw] contactId
  #   @return [String, nil]
  #
  # @!attribute [rw] contactName
  #   @return [Object, nil]
  #
  # @!attribute [rw] emailAddress
  #   @return [Object, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [Object, nil]
  #
  # @!attribute [rw] phoneNumber
  #   @return [Object, nil]
  Contact = Struct.new(
    :clientId,
    :contactId,
    :contactName,
    :emailAddress,
    :externalReference,
    :phoneNumber,
    keyword_init: true
  )

  # Request payload for Contact#load.
  #
  # @!attribute [rw] id
  #   @return [String]
  ContactLoadMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # Event entity data model.
  class Event
  end

  # Request payload for Event#create.
  class EventCreateData
  end

  # EventWebhook entity data model.
  #
  # @!attribute [rw] contactEmailAddress
  #   @return [Object, nil]
  #
  # @!attribute [rw] createDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] eventWebhookId
  #   @return [String, nil]
  #
  # @!attribute [rw] isEnabled
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] topics
  #   @return [Array, nil]
  #
  # @!attribute [rw] updateDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] url
  #   @return [String]
  EventWebhook = Struct.new(
    :contactEmailAddress,
    :createDateTime,
    :eventWebhookId,
    :isEnabled,
    :topics,
    :updateDateTime,
    :url,
    keyword_init: true
  )

  # Request payload for EventWebhook#list.
  #
  # @!attribute [rw] cursor
  #   @return [String, nil]
  #
  # @!attribute [rw] limit
  #   @return [Integer, nil]
  EventWebhookListMatch = Struct.new(
    :cursor,
    :limit,
    keyword_init: true
  )

  # Request payload for EventWebhook#create.
  #
  # @!attribute [rw] contactEmailAddress
  #   @return [Object, nil]
  #
  # @!attribute [rw] isEnabled
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] topics
  #   @return [Array, nil]
  #
  # @!attribute [rw] url
  #   @return [String]
  EventWebhookCreateData = Struct.new(
    :contactEmailAddress,
    :isEnabled,
    :topics,
    :url,
    keyword_init: true
  )

  # Request payload for EventWebhook#update.
  #
  # @!attribute [rw] id
  #   @return [String]
  #
  # @!attribute [rw] contactEmailAddress
  #   @return [Object, nil]
  #
  # @!attribute [rw] isEnabled
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] topics
  #   @return [Array, nil]
  #
  # @!attribute [rw] url
  #   @return [String, nil]
  EventWebhookUpdateData = Struct.new(
    :id,
    :contactEmailAddress,
    :isEnabled,
    :topics,
    :url,
    keyword_init: true
  )

  # Request payload for EventWebhook#remove.
  #
  # @!attribute [rw] id
  #   @return [String]
  EventWebhookRemoveMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # EventWebhookSecret entity data model.
  #
  # @!attribute [rw] clientId
  #   @return [String, nil]
  #
  # @!attribute [rw] createDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] eventWebhookId
  #   @return [String, nil]
  #
  # @!attribute [rw] eventWebhookSecretId
  #   @return [String, nil]
  #
  # @!attribute [rw] id
  #   @return [String, nil]
  #
  # @!attribute [rw] secretPreview
  #   @return [String, nil]
  #
  # @!attribute [rw] updateDateTime
  #   @return [String, nil]
  EventWebhookSecret = Struct.new(
    :clientId,
    :createDateTime,
    :eventWebhookId,
    :eventWebhookSecretId,
    :id,
    :secretPreview,
    :updateDateTime,
    keyword_init: true
  )

  # Request payload for EventWebhookSecret#list.
  #
  # @!attribute [rw] event_webhook_id
  #   @return [String]
  EventWebhookSecretListMatch = Struct.new(
    :event_webhook_id,
    keyword_init: true
  )

  # Request payload for EventWebhookSecret#create.
  #
  # @!attribute [rw] event_webhook_id
  #   @return [String]
  #
  # @!attribute [rw] clientId
  #   @return [String, nil]
  #
  # @!attribute [rw] createDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] eventWebhookId
  #   @return [String, nil]
  #
  # @!attribute [rw] eventWebhookSecretId
  #   @return [String, nil]
  #
  # @!attribute [rw] id
  #   @return [String, nil]
  #
  # @!attribute [rw] secretPreview
  #   @return [String, nil]
  #
  # @!attribute [rw] updateDateTime
  #   @return [String, nil]
  EventWebhookSecretCreateData = Struct.new(
    :event_webhook_id,
    :clientId,
    :createDateTime,
    :eventWebhookId,
    :eventWebhookSecretId,
    :id,
    :secretPreview,
    :updateDateTime,
    keyword_init: true
  )

  # Request payload for EventWebhookSecret#remove.
  #
  # @!attribute [rw] event_webhook_id
  #   @return [String]
  #
  # @!attribute [rw] id
  #   @return [String]
  EventWebhookSecretRemoveMatch = Struct.new(
    :event_webhook_id,
    :id,
    keyword_init: true
  )

  # Interaction entity data model.
  #
  # @!attribute [rw] agentId
  #   @return [String, nil]
  #
  # @!attribute [rw] blockedDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] clientId
  #   @return [String, nil]
  #
  # @!attribute [rw] contactId
  #   @return [String, nil]
  #
  # @!attribute [rw] contentCleaned
  #   @return [String, nil]
  #
  # @!attribute [rw] contentPlain
  #   @return [String, nil]
  #
  # @!attribute [rw] endDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] enterQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] exitQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [String, nil]
  #
  # @!attribute [rw] handleDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionId
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionMessages
  #   @return [Array, nil]
  #
  # @!attribute [rw] interactionMetrics
  #   @return [Object, nil]
  #
  # @!attribute [rw] interactionState
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionType
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionVariableValues
  #   @return [Array, nil]
  #
  # @!attribute [rw] languageIsoCode
  #   @return [String, nil]
  #
  # @!attribute [rw] senderEmail
  #   @return [String, nil]
  #
  # @!attribute [rw] senderName
  #   @return [String, nil]
  #
  # @!attribute [rw] senderPhoneNumber
  #   @return [String, nil]
  #
  # @!attribute [rw] senderReference
  #   @return [String, nil]
  #
  # @!attribute [rw] startDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] subject
  #   @return [String, nil]
  #
  # @!attribute [rw] surveyedInteractionId
  #   @return [String, nil]
  #
  # @!attribute [rw] tags
  #   @return [Hash, nil]
  #
  # @!attribute [rw] url
  #   @return [String, nil]
  Interaction = Struct.new(
    :agentId,
    :blockedDateTime,
    :clientId,
    :contactId,
    :contentCleaned,
    :contentPlain,
    :endDateTime,
    :enterQueueDateTime,
    :exitQueueDateTime,
    :externalReference,
    :handleDateTime,
    :interactionId,
    :interactionMessages,
    :interactionMetrics,
    :interactionState,
    :interactionType,
    :interactionVariableValues,
    :languageIsoCode,
    :senderEmail,
    :senderName,
    :senderPhoneNumber,
    :senderReference,
    :startDateTime,
    :subject,
    :surveyedInteractionId,
    :tags,
    :url,
    keyword_init: true
  )

  # Request payload for Interaction#load.
  #
  # @!attribute [rw] id
  #   @return [String]
  InteractionLoadMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # Request payload for Interaction#create.
  #
  # @!attribute [rw] agentId
  #   @return [String, nil]
  #
  # @!attribute [rw] blockedDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] endDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] enterQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] exitQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [String]
  #
  # @!attribute [rw] handleDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionMessages
  #   @return [Array, nil]
  #
  # @!attribute [rw] interactionMetrics
  #   @return [Object, nil]
  #
  # @!attribute [rw] interactionType
  #   @return [String]
  #
  # @!attribute [rw] interactionVariableValues
  #   @return [Array, nil]
  #
  # @!attribute [rw] languageIsoCode
  #   @return [String, nil]
  #
  # @!attribute [rw] senderEmail
  #   @return [String, nil]
  #
  # @!attribute [rw] senderName
  #   @return [String, nil]
  #
  # @!attribute [rw] senderPhoneNumber
  #   @return [String, nil]
  #
  # @!attribute [rw] senderReference
  #   @return [String, nil]
  #
  # @!attribute [rw] startDateTime
  #   @return [String]
  #
  # @!attribute [rw] subject
  #   @return [String]
  #
  # @!attribute [rw] surveyedInteractionId
  #   @return [String, nil]
  #
  # @!attribute [rw] tags
  #   @return [Hash, nil]
  #
  # @!attribute [rw] url
  #   @return [String]
  InteractionCreateData = Struct.new(
    :agentId,
    :blockedDateTime,
    :endDateTime,
    :enterQueueDateTime,
    :exitQueueDateTime,
    :externalReference,
    :handleDateTime,
    :interactionMessages,
    :interactionMetrics,
    :interactionType,
    :interactionVariableValues,
    :languageIsoCode,
    :senderEmail,
    :senderName,
    :senderPhoneNumber,
    :senderReference,
    :startDateTime,
    :subject,
    :surveyedInteractionId,
    :tags,
    :url,
    keyword_init: true
  )

  # Request payload for Interaction#update.
  #
  # @!attribute [rw] id
  #   @return [String]
  #
  # @!attribute [rw] agentId
  #   @return [String, nil]
  #
  # @!attribute [rw] blockedDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] endDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] enterQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] exitQueueDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] externalReference
  #   @return [String, nil]
  #
  # @!attribute [rw] handleDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionMessages
  #   @return [Array, nil]
  #
  # @!attribute [rw] interactionMetrics
  #   @return [Object, nil]
  #
  # @!attribute [rw] interactionType
  #   @return [String, nil]
  #
  # @!attribute [rw] interactionVariableValues
  #   @return [Array, nil]
  #
  # @!attribute [rw] languageIsoCode
  #   @return [String, nil]
  #
  # @!attribute [rw] senderEmail
  #   @return [String, nil]
  #
  # @!attribute [rw] senderName
  #   @return [String, nil]
  #
  # @!attribute [rw] senderPhoneNumber
  #   @return [String, nil]
  #
  # @!attribute [rw] senderReference
  #   @return [String, nil]
  #
  # @!attribute [rw] startDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] subject
  #   @return [String, nil]
  #
  # @!attribute [rw] surveyedInteractionId
  #   @return [String, nil]
  #
  # @!attribute [rw] tags
  #   @return [Hash, nil]
  #
  # @!attribute [rw] url
  #   @return [String, nil]
  InteractionUpdateData = Struct.new(
    :id,
    :agentId,
    :blockedDateTime,
    :endDateTime,
    :enterQueueDateTime,
    :exitQueueDateTime,
    :externalReference,
    :handleDateTime,
    :interactionMessages,
    :interactionMetrics,
    :interactionType,
    :interactionVariableValues,
    :languageIsoCode,
    :senderEmail,
    :senderName,
    :senderPhoneNumber,
    :senderReference,
    :startDateTime,
    :subject,
    :surveyedInteractionId,
    :tags,
    :url,
    keyword_init: true
  )

  # InteractionVariable entity data model.
  #
  # @!attribute [rw] interactionVariable
  #   @return [String]
  #
  # @!attribute [rw] interactionVariableId
  #   @return [String]
  InteractionVariable = Struct.new(
    :interactionVariable,
    :interactionVariableId,
    keyword_init: true
  )

  # Request payload for InteractionVariable#list.
  #
  # @!attribute [rw] interaction_variable
  #   @return [String, nil]
  InteractionVariableListMatch = Struct.new(
    :interaction_variable,
    keyword_init: true
  )

  # Request payload for InteractionVariable#create.
  #
  # @!attribute [rw] interactionVariable
  #   @return [String]
  InteractionVariableCreateData = Struct.new(
    :interactionVariable,
    keyword_init: true
  )

  # Recording entity data model.
  #
  # @!attribute [rw] agentChannel
  #   @return [Integer, nil]
  #
  # @!attribute [rw] fileName
  #   @return [String]
  #
  # @!attribute [rw] languageLocale
  #   @return [String, nil]
  #
  # @!attribute [rw] postTranscriptionSpeakerCorrection
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] preferDualChannel
  #   @return [Boolean]
  #
  # @!attribute [rw] region
  #   @return [String, nil]
  Recording = Struct.new(
    :agentChannel,
    :fileName,
    :languageLocale,
    :postTranscriptionSpeakerCorrection,
    :preferDualChannel,
    :region,
    keyword_init: true
  )

  # Request payload for Recording#create.
  #
  # @!attribute [rw] interaction_id
  #   @return [String]
  #
  # @!attribute [rw] agentChannel
  #   @return [Integer, nil]
  #
  # @!attribute [rw] fileName
  #   @return [String]
  #
  # @!attribute [rw] languageLocale
  #   @return [String, nil]
  #
  # @!attribute [rw] postTranscriptionSpeakerCorrection
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] preferDualChannel
  #   @return [Boolean]
  #
  # @!attribute [rw] region
  #   @return [String, nil]
  RecordingCreateData = Struct.new(
    :interaction_id,
    :agentChannel,
    :fileName,
    :languageLocale,
    :postTranscriptionSpeakerCorrection,
    :preferDualChannel,
    :region,
    keyword_init: true
  )

  # RecordingUrl entity data model.
  #
  # @!attribute [rw] expiryDateTime
  #   @return [String, nil]
  #
  # @!attribute [rw] fields
  #   @return [Hash, nil]
  #
  # @!attribute [rw] fileExtension
  #   @return [String]
  #
  # @!attribute [rw] fileName
  #   @return [String, nil]
  #
  # @!attribute [rw] url
  #   @return [String, nil]
  RecordingUrl = Struct.new(
    :expiryDateTime,
    :fields,
    :fileExtension,
    :fileName,
    :url,
    keyword_init: true
  )

  # Request payload for RecordingUrl#create.
  #
  # @!attribute [rw] interaction_id
  #   @return [String]
  #
  # @!attribute [rw] fileExtension
  #   @return [String]
  RecordingUrlCreateData = Struct.new(
    :interaction_id,
    :fileExtension,
    keyword_init: true
  )

  # Tag entity data model.
  #
  # @!attribute [rw] tag
  #   @return [String, nil]
  #
  # @!attribute [rw] tagGroup
  #   @return [String, nil]
  #
  # @!attribute [rw] tagGroupId
  #   @return [String, nil]
  #
  # @!attribute [rw] tagId
  #   @return [String, nil]
  Tag = Struct.new(
    :tag,
    :tagGroup,
    :tagGroupId,
    :tagId,
    keyword_init: true
  )

  # Request payload for Tag#load.
  #
  # @!attribute [rw] id
  #   @return [String]
  TagLoadMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # Request payload for Tag#list.
  #
  # @!attribute [rw] cursor
  #   @return [String, nil]
  #
  # @!attribute [rw] limit
  #   @return [Integer, nil]
  #
  # @!attribute [rw] tag_group_id
  #   @return [String, nil]
  #
  # @!attribute [rw] tag_group_type
  #   @return [Array, nil]
  #
  # @!attribute [rw] tag_id
  #   @return [Array, nil]
  TagListMatch = Struct.new(
    :cursor,
    :limit,
    :tag_group_id,
    :tag_group_type,
    :tag_id,
    keyword_init: true
  )

  # TagGroup entity data model.
  #
  # @!attribute [rw] defaultExternalTagValue
  #   @return [Object, nil]
  #
  # @!attribute [rw] filtersLastUpdateDateTime
  #   @return [Object, nil]
  #
  # @!attribute [rw] isCommonFilter
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] isExternalEnabled
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] isTagGroupExternalForMessagesEnabled
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] isUnaryForAgents
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] isUnaryForInteractions
  #   @return [Boolean, nil]
  #
  # @!attribute [rw] tagFilters
  #   @return [Array, nil]
  #
  # @!attribute [rw] tagGroup
  #   @return [String, nil]
  #
  # @!attribute [rw] tagGroupId
  #   @return [String, nil]
  #
  # @!attribute [rw] tagGroupType
  #   @return [String, nil]
  TagGroup = Struct.new(
    :defaultExternalTagValue,
    :filtersLastUpdateDateTime,
    :isCommonFilter,
    :isExternalEnabled,
    :isTagGroupExternalForMessagesEnabled,
    :isUnaryForAgents,
    :isUnaryForInteractions,
    :tagFilters,
    :tagGroup,
    :tagGroupId,
    :tagGroupType,
    keyword_init: true
  )

  # Request payload for TagGroup#load.
  #
  # @!attribute [rw] id
  #   @return [String]
  TagGroupLoadMatch = Struct.new(
    :id,
    keyword_init: true
  )

  # Request payload for TagGroup#list.
  #
  # @!attribute [rw] cursor
  #   @return [String, nil]
  #
  # @!attribute [rw] limit
  #   @return [Integer, nil]
  #
  # @!attribute [rw] tag_group_type
  #   @return [Array, nil]
  TagGroupListMatch = Struct.new(
    :cursor,
    :limit,
    :tag_group_type,
    keyword_init: true
  )

  # Token entity data model.
  #
  # @!attribute [rw] access_token
  #   @return [String]
  #
  # @!attribute [rw] client_id
  #   @return [String]
  #
  # @!attribute [rw] client_secret
  #   @return [String]
  #
  # @!attribute [rw] expires_in
  #   @return [String]
  #
  # @!attribute [rw] grant_type
  #   @return [String]
  #
  # @!attribute [rw] token_type
  #   @return [String]
  Token = Struct.new(
    :access_token,
    :client_id,
    :client_secret,
    :expires_in,
    :grant_type,
    :token_type,
    keyword_init: true
  )

  # Request payload for Token#create.
  #
  # @!attribute [rw] client_id
  #   @return [String]
  #
  # @!attribute [rw] client_secret
  #   @return [String]
  #
  # @!attribute [rw] grant_type
  #   @return [String]
  TokenCreateData = Struct.new(
    :client_id,
    :client_secret,
    :grant_type,
    keyword_init: true
  )

end
