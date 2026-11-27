<?php
declare(strict_types=1);

// Typed models for the Edgetier SDK.
//
// GENERATED from the API model: main.kit.entity.<e>.fields{} and per-op
// params (op.<name>.points[].g.params[]). Field/param types come from the
// canonical type sentinels via @voxgig/sdkgen canonToType (source of truth:
// @voxgig/apidef VALID_CANON). Do not edit by hand.
//
// These are documentation-grade value objects (PHP 8 typed properties),
// registered on the composer classmap autoload. The SDK boundary exchanges
// assoc-arrays; these classes name the shapes for tooling and typed callers.

/** Agent entity data model. */
class Agent
{
    public ?string $agentId = null;
    public mixed $agentState = null;
    public mixed $agentStateId = null;
    public mixed $agentStateUpdateDateTime = null;
    public ?string $clientId = null;
    public ?string $email = null;
    public ?array $externalReference = null;
    public ?bool $isBot = null;
    public mixed $lastLoginDateTime = null;
    public mixed $name = null;
    public ?array $tags = null;
    public mixed $userId = null;
}

/** Request payload for Agent#load. */
class AgentLoadMatch
{
    public string $id;
}

/** Request payload for Agent#list. */
class AgentListMatch
{
    public ?string $cursor = null;
    public ?string $email = null;
    public ?string $external_reference = null;
    public ?string $interaction_end_date_time = null;
    public ?string $interaction_start_date_time = null;
    public ?int $limit = null;
    public ?string $order_by = null;
}

/** Request payload for Agent#create. */
class AgentCreateData
{
    public ?string $email = null;
    public array $externalReference;
    public mixed $name = null;
    public ?array $tags = null;
}

/** Request payload for Agent#update. */
class AgentUpdateData
{
    public string $id;
    public ?string $email = null;
    public ?array $externalReference = null;
    public mixed $name = null;
    public ?array $tags = null;
}

/** Contact entity data model. */
class Contact
{
    public ?string $clientId = null;
    public ?string $contactId = null;
    public mixed $contactName = null;
    public mixed $emailAddress = null;
    public mixed $externalReference = null;
    public mixed $phoneNumber = null;
}

/** Request payload for Contact#load. */
class ContactLoadMatch
{
    public string $id;
}

/** Event entity data model. */
class Event
{
}

/** Request payload for Event#create. */
class EventCreateData
{
}

/** EventWebhook entity data model. */
class EventWebhook
{
    public mixed $contactEmailAddress = null;
    public ?string $createDateTime = null;
    public ?string $eventWebhookId = null;
    public ?bool $isEnabled = null;
    public ?array $topics = null;
    public ?string $updateDateTime = null;
    public string $url;
}

/** Request payload for EventWebhook#list. */
class EventWebhookListMatch
{
    public ?string $cursor = null;
    public ?int $limit = null;
}

/** Request payload for EventWebhook#create. */
class EventWebhookCreateData
{
    public mixed $contactEmailAddress = null;
    public ?bool $isEnabled = null;
    public ?array $topics = null;
    public string $url;
}

/** Request payload for EventWebhook#update. */
class EventWebhookUpdateData
{
    public string $id;
    public mixed $contactEmailAddress = null;
    public ?bool $isEnabled = null;
    public ?array $topics = null;
    public ?string $url = null;
}

/** Request payload for EventWebhook#remove. */
class EventWebhookRemoveMatch
{
    public string $id;
}

/** EventWebhookSecret entity data model. */
class EventWebhookSecret
{
    public ?string $clientId = null;
    public ?string $createDateTime = null;
    public ?string $eventWebhookId = null;
    public ?string $eventWebhookSecretId = null;
    public ?string $id = null;
    public ?string $secretPreview = null;
    public ?string $updateDateTime = null;
}

/** Request payload for EventWebhookSecret#list. */
class EventWebhookSecretListMatch
{
    public string $event_webhook_id;
}

/** Request payload for EventWebhookSecret#create. */
class EventWebhookSecretCreateData
{
    public string $event_webhook_id;
    public ?string $clientId = null;
    public ?string $createDateTime = null;
    public ?string $eventWebhookId = null;
    public ?string $eventWebhookSecretId = null;
    public ?string $id = null;
    public ?string $secretPreview = null;
    public ?string $updateDateTime = null;
}

/** Request payload for EventWebhookSecret#remove. */
class EventWebhookSecretRemoveMatch
{
    public string $event_webhook_id;
    public string $id;
}

/** Interaction entity data model. */
class Interaction
{
    public ?string $agentId = null;
    public ?string $blockedDateTime = null;
    public ?string $clientId = null;
    public ?string $contactId = null;
    public ?string $contentCleaned = null;
    public ?string $contentPlain = null;
    public ?string $endDateTime = null;
    public ?string $enterQueueDateTime = null;
    public ?string $exitQueueDateTime = null;
    public ?string $externalReference = null;
    public ?string $handleDateTime = null;
    public ?string $interactionId = null;
    public ?array $interactionMessages = null;
    public mixed $interactionMetrics = null;
    public ?string $interactionState = null;
    public ?string $interactionType = null;
    public ?array $interactionVariableValues = null;
    public ?string $languageIsoCode = null;
    public ?string $senderEmail = null;
    public ?string $senderName = null;
    public ?string $senderPhoneNumber = null;
    public ?string $senderReference = null;
    public ?string $startDateTime = null;
    public ?string $subject = null;
    public ?string $surveyedInteractionId = null;
    public ?array $tags = null;
    public ?string $url = null;
}

/** Request payload for Interaction#load. */
class InteractionLoadMatch
{
    public string $id;
}

/** Request payload for Interaction#create. */
class InteractionCreateData
{
    public ?string $agentId = null;
    public ?string $blockedDateTime = null;
    public ?string $endDateTime = null;
    public ?string $enterQueueDateTime = null;
    public ?string $exitQueueDateTime = null;
    public string $externalReference;
    public ?string $handleDateTime = null;
    public ?array $interactionMessages = null;
    public mixed $interactionMetrics = null;
    public string $interactionType;
    public ?array $interactionVariableValues = null;
    public ?string $languageIsoCode = null;
    public ?string $senderEmail = null;
    public ?string $senderName = null;
    public ?string $senderPhoneNumber = null;
    public ?string $senderReference = null;
    public string $startDateTime;
    public string $subject;
    public ?string $surveyedInteractionId = null;
    public ?array $tags = null;
    public string $url;
}

/** Request payload for Interaction#update. */
class InteractionUpdateData
{
    public string $id;
    public ?string $agentId = null;
    public ?string $blockedDateTime = null;
    public ?string $endDateTime = null;
    public ?string $enterQueueDateTime = null;
    public ?string $exitQueueDateTime = null;
    public ?string $externalReference = null;
    public ?string $handleDateTime = null;
    public ?array $interactionMessages = null;
    public mixed $interactionMetrics = null;
    public ?string $interactionType = null;
    public ?array $interactionVariableValues = null;
    public ?string $languageIsoCode = null;
    public ?string $senderEmail = null;
    public ?string $senderName = null;
    public ?string $senderPhoneNumber = null;
    public ?string $senderReference = null;
    public ?string $startDateTime = null;
    public ?string $subject = null;
    public ?string $surveyedInteractionId = null;
    public ?array $tags = null;
    public ?string $url = null;
}

/** InteractionVariable entity data model. */
class InteractionVariable
{
    public string $interactionVariable;
    public string $interactionVariableId;
}

/** Request payload for InteractionVariable#list. */
class InteractionVariableListMatch
{
    public ?string $interaction_variable = null;
}

/** Request payload for InteractionVariable#create. */
class InteractionVariableCreateData
{
    public string $interactionVariable;
}

/** Recording entity data model. */
class Recording
{
    public ?int $agentChannel = null;
    public string $fileName;
    public ?string $languageLocale = null;
    public ?bool $postTranscriptionSpeakerCorrection = null;
    public bool $preferDualChannel;
    public ?string $region = null;
}

/** Request payload for Recording#create. */
class RecordingCreateData
{
    public string $interaction_id;
    public ?int $agentChannel = null;
    public string $fileName;
    public ?string $languageLocale = null;
    public ?bool $postTranscriptionSpeakerCorrection = null;
    public bool $preferDualChannel;
    public ?string $region = null;
}

/** RecordingUrl entity data model. */
class RecordingUrl
{
    public ?string $expiryDateTime = null;
    public ?array $fields = null;
    public string $fileExtension;
    public ?string $fileName = null;
    public ?string $url = null;
}

/** Request payload for RecordingUrl#create. */
class RecordingUrlCreateData
{
    public string $interaction_id;
    public string $fileExtension;
}

/** Tag entity data model. */
class Tag
{
    public ?string $tag = null;
    public ?string $tagGroup = null;
    public ?string $tagGroupId = null;
    public ?string $tagId = null;
}

/** Request payload for Tag#load. */
class TagLoadMatch
{
    public string $id;
}

/** Request payload for Tag#list. */
class TagListMatch
{
    public ?string $cursor = null;
    public ?int $limit = null;
    public ?string $tag_group_id = null;
    public ?array $tag_group_type = null;
    public ?array $tag_id = null;
}

/** TagGroup entity data model. */
class TagGroup
{
    public mixed $defaultExternalTagValue = null;
    public mixed $filtersLastUpdateDateTime = null;
    public ?bool $isCommonFilter = null;
    public ?bool $isExternalEnabled = null;
    public ?bool $isTagGroupExternalForMessagesEnabled = null;
    public ?bool $isUnaryForAgents = null;
    public ?bool $isUnaryForInteractions = null;
    public ?array $tagFilters = null;
    public ?string $tagGroup = null;
    public ?string $tagGroupId = null;
    public ?string $tagGroupType = null;
}

/** Request payload for TagGroup#load. */
class TagGroupLoadMatch
{
    public string $id;
}

/** Request payload for TagGroup#list. */
class TagGroupListMatch
{
    public ?string $cursor = null;
    public ?int $limit = null;
    public ?array $tag_group_type = null;
}

/** Token entity data model. */
class Token
{
    public string $access_token;
    public string $client_id;
    public string $client_secret;
    public string $expires_in;
    public string $grant_type;
    public string $token_type;
}

/** Request payload for Token#create. */
class TokenCreateData
{
    public string $client_id;
    public string $client_secret;
    public string $grant_type;
}

