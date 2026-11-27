# Typed models for the Edgetier SDK.
#
# GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
# params (op.<name>.points[].g.params[]). Field/param types come from the
# canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
# @voxgig/apidef VALID_CANON). Do not edit by hand.
#
# These are TypedDicts, not dataclasses: the SDK ops return/accept plain dicts
# at runtime, and a TypedDict IS a dict shape, so the types match the runtime.
# Optional (req:false) keys are modelled as TypedDict key-optionality
# (total=False), split into a required base + total=False subclass when a type
# has both required and optional keys.

from __future__ import annotations

from typing import TypedDict, Any


class Agent(TypedDict, total=False):
    agentId: str
    agentState: str | None
    agentStateId: str | None
    agentStateUpdateDateTime: str | None
    clientId: str
    email: str
    externalReference: dict
    isBot: bool
    lastLoginDateTime: str | None
    name: str | None
    tags: list
    userId: str | None


class AgentLoadMatch(TypedDict):
    id: str


class AgentListMatch(TypedDict, total=False):
    cursor: str
    email: str
    external_reference: str
    interaction_end_date_time: str
    interaction_start_date_time: str
    limit: int
    order_by: str


class AgentCreateDataRequired(TypedDict):
    externalReference: dict


class AgentCreateData(AgentCreateDataRequired, total=False):
    email: str
    name: str | None
    tags: list


class AgentUpdateDataRequired(TypedDict):
    id: str


class AgentUpdateData(AgentUpdateDataRequired, total=False):
    email: str
    externalReference: dict
    name: str | None
    tags: list


class Contact(TypedDict, total=False):
    clientId: str
    contactId: str
    contactName: str | None
    emailAddress: str | None
    externalReference: str | None
    phoneNumber: str | None


class ContactLoadMatch(TypedDict):
    id: str


class Event(TypedDict):
    pass


class EventCreateData(TypedDict):
    pass


class EventWebhookRequired(TypedDict):
    url: str


class EventWebhook(EventWebhookRequired, total=False):
    contactEmailAddress: str | None
    createDateTime: str
    eventWebhookId: str
    isEnabled: bool
    topics: list
    updateDateTime: str


class EventWebhookListMatch(TypedDict, total=False):
    cursor: str
    limit: int


class EventWebhookCreateDataRequired(TypedDict):
    url: str


class EventWebhookCreateData(EventWebhookCreateDataRequired, total=False):
    contactEmailAddress: str | None
    isEnabled: bool
    topics: list


class EventWebhookUpdateDataRequired(TypedDict):
    id: str


class EventWebhookUpdateData(EventWebhookUpdateDataRequired, total=False):
    contactEmailAddress: str | None
    isEnabled: bool
    topics: list
    url: str


class EventWebhookRemoveMatch(TypedDict):
    id: str


class EventWebhookSecret(TypedDict, total=False):
    clientId: str
    createDateTime: str
    eventWebhookId: str
    eventWebhookSecretId: str
    id: str
    secretPreview: str
    updateDateTime: str


class EventWebhookSecretListMatch(TypedDict):
    event_webhook_id: str


class EventWebhookSecretCreateDataRequired(TypedDict):
    event_webhook_id: str


class EventWebhookSecretCreateData(EventWebhookSecretCreateDataRequired, total=False):
    clientId: str
    createDateTime: str
    eventWebhookId: str
    eventWebhookSecretId: str
    id: str
    secretPreview: str
    updateDateTime: str


class EventWebhookSecretRemoveMatch(TypedDict):
    event_webhook_id: str
    id: str


class Interaction(TypedDict, total=False):
    agentId: str
    blockedDateTime: str
    clientId: str
    contactId: str
    contentCleaned: str
    contentPlain: str
    endDateTime: str
    enterQueueDateTime: str
    exitQueueDateTime: str
    externalReference: str
    handleDateTime: str
    interactionId: str
    interactionMessages: list
    interactionMetrics: Any
    interactionState: str
    interactionType: str
    interactionVariableValues: list
    languageIsoCode: str
    senderEmail: str
    senderName: str
    senderPhoneNumber: str
    senderReference: str
    startDateTime: str
    subject: str
    surveyedInteractionId: str
    tags: dict
    url: str


class InteractionLoadMatch(TypedDict):
    id: str


class InteractionCreateDataRequired(TypedDict):
    externalReference: str
    interactionType: str
    startDateTime: str
    subject: str
    url: str


class InteractionCreateData(InteractionCreateDataRequired, total=False):
    agentId: str
    blockedDateTime: str
    endDateTime: str
    enterQueueDateTime: str
    exitQueueDateTime: str
    handleDateTime: str
    interactionMessages: list
    interactionMetrics: Any
    interactionVariableValues: list
    languageIsoCode: str
    senderEmail: str
    senderName: str
    senderPhoneNumber: str
    senderReference: str
    surveyedInteractionId: str
    tags: dict


class InteractionUpdateDataRequired(TypedDict):
    id: str


class InteractionUpdateData(InteractionUpdateDataRequired, total=False):
    agentId: str
    blockedDateTime: str
    endDateTime: str
    enterQueueDateTime: str
    exitQueueDateTime: str
    externalReference: str
    handleDateTime: str
    interactionMessages: list
    interactionMetrics: Any
    interactionType: str
    interactionVariableValues: list
    languageIsoCode: str
    senderEmail: str
    senderName: str
    senderPhoneNumber: str
    senderReference: str
    startDateTime: str
    subject: str
    surveyedInteractionId: str
    tags: dict
    url: str


class InteractionVariable(TypedDict):
    interactionVariable: str
    interactionVariableId: str


class InteractionVariableListMatch(TypedDict, total=False):
    interaction_variable: str


class InteractionVariableCreateData(TypedDict):
    interactionVariable: str


class RecordingRequired(TypedDict):
    fileName: str
    preferDualChannel: bool


class Recording(RecordingRequired, total=False):
    agentChannel: int
    languageLocale: str
    postTranscriptionSpeakerCorrection: bool
    region: str


class RecordingCreateDataRequired(TypedDict):
    interaction_id: str
    fileName: str
    preferDualChannel: bool


class RecordingCreateData(RecordingCreateDataRequired, total=False):
    agentChannel: int
    languageLocale: str
    postTranscriptionSpeakerCorrection: bool
    region: str


class RecordingUrlRequired(TypedDict):
    fileExtension: str


class RecordingUrl(RecordingUrlRequired, total=False):
    expiryDateTime: str
    fields: dict
    fileName: str
    url: str


class RecordingUrlCreateData(TypedDict):
    interaction_id: str
    fileExtension: str


class Tag(TypedDict, total=False):
    tag: str
    tagGroup: str
    tagGroupId: str
    tagId: str


class TagLoadMatch(TypedDict):
    id: str


class TagListMatch(TypedDict, total=False):
    cursor: str
    limit: int
    tag_group_id: str
    tag_group_type: list
    tag_id: list


class TagGroup(TypedDict, total=False):
    defaultExternalTagValue: str | None
    filtersLastUpdateDateTime: str | None
    isCommonFilter: bool
    isExternalEnabled: bool
    isTagGroupExternalForMessagesEnabled: bool
    isUnaryForAgents: bool
    isUnaryForInteractions: bool
    tagFilters: list
    tagGroup: str
    tagGroupId: str
    tagGroupType: str


class TagGroupLoadMatch(TypedDict):
    id: str


class TagGroupListMatch(TypedDict, total=False):
    cursor: str
    limit: int
    tag_group_type: list


class Token(TypedDict):
    access_token: str
    client_id: str
    client_secret: str
    expires_in: str
    grant_type: str
    token_type: str


class TokenCreateData(TypedDict):
    client_id: str
    client_secret: str
    grant_type: str
