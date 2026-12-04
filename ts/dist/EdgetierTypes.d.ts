export interface Agent {
    agentId?: string;
    agentState?: string | null;
    agentStateId?: string | null;
    agentStateUpdateDateTime?: string | null;
    clientId?: string;
    email?: string;
    externalReference?: Record<string, any>;
    isBot?: boolean;
    lastLoginDateTime?: string | null;
    name?: string | null;
    tags?: any[];
    userId?: string | null;
}
export interface AgentLoadMatch {
    id: string;
}
export interface AgentListMatch {
    cursor?: string;
    email?: string;
    external_reference?: string;
    interaction_end_date_time?: string;
    interaction_start_date_time?: string;
    limit?: number;
    order_by?: string;
}
export interface AgentCreateData {
    email?: string;
    externalReference: Record<string, any>;
    name?: string | null;
    tags?: any[];
}
export interface AgentUpdateData {
    id: string;
    email?: string;
    externalReference?: Record<string, any>;
    name?: string | null;
    tags?: any[];
}
export interface Contact {
    clientId?: string;
    contactId?: string;
    contactName?: string | null;
    emailAddress?: string | null;
    externalReference?: string | null;
    phoneNumber?: string | null;
}
export interface ContactLoadMatch {
    id: string;
}
export interface Event {
}
export interface EventCreateData {
}
export interface EventWebhook {
    contactEmailAddress?: string | null;
    createDateTime?: string;
    eventWebhookId?: string;
    isEnabled?: boolean;
    topics?: any[];
    updateDateTime?: string;
    url: string;
}
export interface EventWebhookListMatch {
    cursor?: string;
    limit?: number;
}
export interface EventWebhookCreateData {
    contactEmailAddress?: string | null;
    isEnabled?: boolean;
    topics?: any[];
    url: string;
}
export interface EventWebhookUpdateData {
    id: string;
    contactEmailAddress?: string | null;
    isEnabled?: boolean;
    topics?: any[];
    url?: string;
}
export interface EventWebhookRemoveMatch {
    id: string;
}
export interface EventWebhookSecret {
    clientId?: string;
    createDateTime?: string;
    eventWebhookId?: string;
    eventWebhookSecretId?: string;
    id?: string;
    secretPreview?: string;
    updateDateTime?: string;
}
export interface EventWebhookSecretListMatch {
    event_webhook_id: string;
}
export interface EventWebhookSecretCreateData {
    event_webhook_id: string;
    clientId?: string;
    createDateTime?: string;
    eventWebhookId?: string;
    eventWebhookSecretId?: string;
    id?: string;
    secretPreview?: string;
    updateDateTime?: string;
}
export interface EventWebhookSecretRemoveMatch {
    event_webhook_id: string;
    id: string;
}
export interface Interaction {
    agentId?: string;
    blockedDateTime?: string;
    clientId?: string;
    contactId?: string;
    contentCleaned?: string;
    contentPlain?: string;
    endDateTime?: string;
    enterQueueDateTime?: string;
    exitQueueDateTime?: string;
    externalReference?: string;
    handleDateTime?: string;
    interactionId?: string;
    interactionMessages?: any[];
    interactionMetrics?: any;
    interactionState?: string;
    interactionType?: string;
    interactionVariableValues?: any[];
    languageIsoCode?: string;
    senderEmail?: string;
    senderName?: string;
    senderPhoneNumber?: string;
    senderReference?: string;
    startDateTime?: string;
    subject?: string;
    surveyedInteractionId?: string;
    tags?: Record<string, any>;
    url?: string;
}
export interface InteractionLoadMatch {
    id: string;
}
export interface InteractionCreateData {
    agentId?: string;
    blockedDateTime?: string;
    endDateTime?: string;
    enterQueueDateTime?: string;
    exitQueueDateTime?: string;
    externalReference: string;
    handleDateTime?: string;
    interactionMessages?: any[];
    interactionMetrics?: any;
    interactionType: string;
    interactionVariableValues?: any[];
    languageIsoCode?: string;
    senderEmail?: string;
    senderName?: string;
    senderPhoneNumber?: string;
    senderReference?: string;
    startDateTime: string;
    subject: string;
    surveyedInteractionId?: string;
    tags?: Record<string, any>;
    url: string;
}
export interface InteractionUpdateData {
    id: string;
    agentId?: string;
    blockedDateTime?: string;
    endDateTime?: string;
    enterQueueDateTime?: string;
    exitQueueDateTime?: string;
    externalReference?: string;
    handleDateTime?: string;
    interactionMessages?: any[];
    interactionMetrics?: any;
    interactionType?: string;
    interactionVariableValues?: any[];
    languageIsoCode?: string;
    senderEmail?: string;
    senderName?: string;
    senderPhoneNumber?: string;
    senderReference?: string;
    startDateTime?: string;
    subject?: string;
    surveyedInteractionId?: string;
    tags?: Record<string, any>;
    url?: string;
}
export interface InteractionVariable {
    interactionVariable: string;
    interactionVariableId: string;
}
export interface InteractionVariableListMatch {
    interaction_variable?: string;
}
export interface InteractionVariableCreateData {
    interactionVariable: string;
}
export interface Recording {
    agentChannel?: number;
    fileName: string;
    languageLocale?: string;
    postTranscriptionSpeakerCorrection?: boolean;
    preferDualChannel: boolean;
    region?: string;
}
export interface RecordingCreateData {
    interaction_id: string;
    agentChannel?: number;
    fileName: string;
    languageLocale?: string;
    postTranscriptionSpeakerCorrection?: boolean;
    preferDualChannel: boolean;
    region?: string;
}
export interface RecordingUrl {
    expiryDateTime?: string;
    fields?: Record<string, any>;
    fileExtension: string;
    fileName?: string;
    url?: string;
}
export interface RecordingUrlCreateData {
    interaction_id: string;
    fileExtension: string;
}
export interface Tag {
    tag?: string;
    tagGroup?: string;
    tagGroupId?: string;
    tagId?: string;
}
export interface TagLoadMatch {
    id: string;
}
export interface TagListMatch {
    cursor?: string;
    limit?: number;
    tag_group_id?: string;
    tag_group_type?: any[];
    tag_id?: any[];
}
export interface TagGroup {
    defaultExternalTagValue?: string | null;
    filtersLastUpdateDateTime?: string | null;
    isCommonFilter?: boolean;
    isExternalEnabled?: boolean;
    isTagGroupExternalForMessagesEnabled?: boolean;
    isUnaryForAgents?: boolean;
    isUnaryForInteractions?: boolean;
    tagFilters?: any[];
    tagGroup?: string;
    tagGroupId?: string;
    tagGroupType?: string;
}
export interface TagGroupLoadMatch {
    id: string;
}
export interface TagGroupListMatch {
    cursor?: string;
    limit?: number;
    tag_group_type?: any[];
}
export interface Token {
    access_token: string;
    client_id: string;
    client_secret: string;
    expires_in: string;
    grant_type: string;
    token_type: string;
}
export interface TokenCreateData {
    client_id: string;
    client_secret: string;
    grant_type: string;
}
