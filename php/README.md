# Edgetier PHP SDK



The PHP SDK for the Edgetier API — an entity-oriented client using PHP conventions.

The SDK exposes the API as capitalised, semantic **Entities** — for example `$client->Agent()` — with named operations (`list`/`load`/`create`/`update`/`remove`) instead of raw URL paths and query strings. Working with resources and verbs keeps call sites self-describing and reduces cognitive load.

> Other languages, the CLI, and MCP server live alongside this one — see
> the [top-level README](../README.md).


## Install
This package is not yet published to Packagist. Install it from the
GitHub release tag (`php/vX.Y.Z`, see [Tags](https://github.com/voxgig-sdk/edgetier-sdk/tags)), or
from a clone as a Composer path repository:

```bash
git clone https://github.com/voxgig-sdk/edgetier-sdk
composer config repositories.edgetier-sdk path ./edgetier-sdk/php
composer require voxgig-sdk/edgetier-sdk:@dev
```


### On Windows

The Makefile's `publish` and `test` recipes run Unix shell commands: on Windows, run
them from Git Bash or WSL. Its other recipes call the toolchain
directly and run from any shell, and each one names the command it runs.

## Set up with a coding agent

To add this SDK to a project with a coding agent, paste this prompt into
the agent in that project:

```text
Add the EdgeTier API SDK for PHP to this project.
Install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. Its test client is `EdgetierSDK::test()`.
Write one test that builds the test client, which answers from an
in-memory mock with no network or credentials, calls one entity
operation and checks the result. Entity operations return the entity,
not plain data. Run the test until it passes.
Then show me how to build the live client with my API key.
```


## Tutorial: your first API call

This tutorial walks through creating a client, listing entities, and loading a specific record.

### 1. Create a client

```php
<?php
require_once 'edgetier_sdk.php';

$client = new EdgetierSDK([
    "apikey" => getenv("EDGETIER_APIKEY"),
]);
```

### 2. List agent records

```php
try {
    // list() returns entity instances; data_get() reads each record.
    $agent_list = $client->Agent()->list();
    foreach ($agent_list as $record) {
        $item = $record->data_get();
        echo $item["agentId"] . " " . $item["agentId"] . "\n";
    }
} catch (\Throwable $err) {
    echo "Error: " . $err->getMessage();
}
```

### 3. Load an agent

```php
try {
    // load() returns the ENTITY — call data_get() for the Agent record (throws on error).
    $agent = $client->Agent()->load(["id" => "example_id"]);
    print_r($agent->data_get());
} catch (\Throwable $err) {
    echo "Error: " . $err->getMessage();
}
```

### 4. Create and update

```php
// create() returns the ENTITY — call data_get() for the created Agent record.
$created = $client->Agent()->create(["externalReference" => []]);

// Update — index the record via data_get() ($created->data_get()["agentId"]).
$client->Agent()->update(["id" => $created->data_get()["agentId"], "email" => "example_email", "externalReference" => []]);

```


## Error handling

Entity operations throw a `\Throwable` on failure, so wrap them in
`try` / `catch`:

```php
try {
    $eventwebhook_list = $client->EventWebhook()->list();
} catch (\Throwable $err) {
    echo "Error: " . $err->getMessage();
}
```

`direct()` does **not** throw — it returns the result array. Branch on
`ok`; on failure `status` holds the HTTP status (for error responses) and
`err` holds a transport error, so read both defensively:

```php
$result = $client->direct([
    "path" => "/agents/{agent_id}",
    "method" => "GET",
    "params" => ["agent_id" => "example_id"],
]);

if (! $result["ok"]) {
    $err = $result["err"] ?? null;
    echo "request failed: " . ($err ? $err->getMessage() : "HTTP " . $result["status"]);
}
```


## How-to guides

### Make a direct HTTP request

For endpoints not covered by entity methods:

```php
// direct() is the raw-HTTP escape hatch: it returns a result array
// (it does not throw). Branch on $result["ok"].
$result = $client->direct([
    "path" => "/agents/{agent_id}",
    "method" => "GET",
    "params" => ["agent_id" => "example"],
]);

if ($result["ok"]) {
    echo $result["status"];  // 200
    print_r($result["data"]);  // response body
} else {
    // On an HTTP error status there is no err (only a transport failure sets
    // it), so fall back to the status code.
    $err = $result["err"] ?? null;
    echo "Error: " . ($err ? $err->getMessage() : "HTTP " . $result["status"]);
}
```

### Prepare a request without sending it

```php
// prepare() throws on error and returns the fetch definition.
$fetchdef = $client->prepare([
    "path" => "/agents/{agent_id}",
    "method" => "GET",
    "params" => ["agent_id" => "example"],
]);

echo $fetchdef["url"];
echo $fetchdef["method"];
print_r($fetchdef["headers"]);
```

### Use test mode

Create a mock client for unit testing — no server required. Seed fixture
data via the `entity` option so offline calls resolve without a live server:

```php
$client = EdgetierSDK::test([
    "entity" => ["tag_group" => ["test01" => ["id" => "test01"]]],
]);

// list() returns entity instances (throws on error);
// call data_get() for the mock record.
$taggroup = $client->TagGroup()->list();
print_r(array_map(fn($item) => $item->data_get(), $taggroup));
```

### Use a custom fetch function

Replace the HTTP transport with your own function:

```php
$mock_fetch = function ($url, $init) {
    return [
        [
            "status" => 200,
            "statusText" => "OK",
            "headers" => [],
            "json" => function () { return ["id" => "mock01"]; },
        ],
        null,
    ];
};

$client = new EdgetierSDK([
    "base" => "http://localhost:8080",
    "system" => [
        "fetch" => $mock_fetch,
    ],
]);
```

### Run live tests

Create a `.env.local` file at the project root:

```
EDGETIER_TEST_LIVE=TRUE
EDGETIER_APIKEY=<your-key>
```

Each entity's tests also read `EDGETIER_TEST_<ENTITY>_ENTID`, with the
entity's name in capitals: a JSON object of the ids of existing records, for
the tests that do not create their own.

Then run:

```bash
cd php && ./vendor/bin/phpunit test/
```


## Reference

### EdgetierSDK

```php
require_once 'edgetier_sdk.php';
$client = new EdgetierSDK($options);
```

Creates a new SDK client.

| Option | Type | Description |
| --- | --- | --- |
| `apikey` | `string` | API key for authentication. |
| `base` | `string` | Base URL of the API server. |
| `prefix` | `string` | URL path prefix prepended to all requests. |
| `suffix` | `string` | URL path suffix appended to all requests. |
| `headers` | `array` | Headers sent with every request. |
| `params` | `array` | Defaults for the path and query parameters an operation declares, keyed by the model's name or the API's: used where the call and the entity give none, and for the placeholders of a direct request's path. A parameter no operation declares is never sent. |
| `feature` | `array` | Feature activation flags. |
| `extend` | `array` | Additional feature instances to load. |
| `system` | `array` | System overrides, such as a custom fetch function. |
| `tls` | `array` | Trust for the transport's TLS: `fingerprint`, the server certificate's SHA-256, bare or colon-paired, or `ca`, a PEM trusted as the authority. Verification stays on. |

### test

```php
$client = EdgetierSDK::test($testopts, $sdkopts);
```

Creates a test-mode client with mock transport. Both arguments may be `null`.

### EdgetierSDK methods

| Method | Signature | Description |
| --- | --- | --- |
| `options_map` | `(): array` | Deep copy of current SDK options. |
| `get_utility` | `(): Utility` | Copy of the SDK utility object. |
| `prepare` | `(array $fetchargs): array` | Build an HTTP request definition without sending. |
| `direct` | `(array $fetchargs): array` | Build and send an HTTP request. |
| `Agent` | `($data): AgentEntity` | Create an Agent entity instance. |
| `Contact` | `($data): ContactEntity` | Create a Contact entity instance. |
| `Event` | `($data): EventEntity` | Create an Event entity instance. |
| `EventWebhook` | `($data): EventWebhookEntity` | Create an EventWebhook entity instance. |
| `EventWebhookSecret` | `($data): EventWebhookSecretEntity` | Create an EventWebhookSecret entity instance. |
| `Interaction` | `($data): InteractionEntity` | Create an Interaction entity instance. |
| `InteractionVariable` | `($data): InteractionVariableEntity` | Create an InteractionVariable entity instance. |
| `Recording` | `($data): RecordingEntity` | Create a Recording entity instance. |
| `RecordingUrl` | `($data): RecordingUrlEntity` | Create a RecordingUrl entity instance. |
| `Tag` | `($data): TagEntity` | Create a Tag entity instance. |
| `TagGroup` | `($data): TagGroupEntity` | Create a TagGroup entity instance. |
| `Token` | `($data): TokenEntity` | Create a Token entity instance. |

### Entity interface

Each entity has only the operations its model declares; see its section below.

| Method | Signature | Description |
| --- | --- | --- |
| `load` | `($reqmatch, $ctrl): mixed` | Load a single entity by match criteria, and return it. |
| `list` | `(?array $reqmatch = null, $ctrl): mixed` | List entities matching the criteria, one per record. |
| `create` | `($reqdata, $ctrl): mixed` | Create a new entity, and return it. |
| `update` | `($reqdata, $ctrl): mixed` | Update an existing entity, and return it. |
| `remove` | `($reqmatch, $ctrl): mixed` | Remove an entity, and return it marked as deleted. |
| `data_get` | `(): array` | Get entity data. |
| `data_set` | `($data): void` | Set entity data. |
| `match_get` | `(): array` | Get entity match criteria. |
| `match_set` | `($match): void` | Set entity match criteria. |
| `make` | `(): Entity` | Create a new instance with the same options. |
| `get_name` | `(): string` | Return the entity name. |

### Result shape

Entity operations return the entity, and `list` an `array` of entities, one
per record; an entity's `data_get()` reads its record (an `array`). They
throw on error, so wrap calls in `try`/`catch` to handle failures.

The `direct()` escape hatch never throws — it returns a result `array`
you branch on via `$result["ok"]`:

| Key | Type | Description |
| --- | --- | --- |
| `ok` | `bool` | `true` if the HTTP status is 2xx. |
| `status` | `int` | HTTP status code. |
| `headers` | `array` | Response headers. |
| `data` | `mixed` | Parsed JSON response body. |
| `text` | `string` | Response body as received, before parsing. |

`text` is empty when the response has no body, and absent when the body is
bytes rather than text or the client is in test mode.
On error, `ok` is `false` and `$err` contains the error value.

### Entities

#### Agent

| Field | Description |
| --- | --- |
| `agentId` |  |
| `agentState` |  |
| `agentStateId` | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | Time of the latest agent state change. |
| `clientId` |  |
| `email` | Email of the agent. |
| `externalReference` | Agent information coming from the external integration. |
| `isBot` | Whether the agent is a bot. |
| `lastLoginDateTime` | Last time the agent logged in. |
| `name` | Name of the agent. |
| `tags` | Tags associated to an agent. |
| `userId` |  |

Operations: list, load, create, update.

API path: `/agents`

#### Contact

| Field | Description |
| --- | --- |
| `clientId` |  |
| `contactId` |  |
| `contactName` | Name of the contact. |
| `emailAddress` | Email address of the contact. |
| `externalReference` | Reference for the contact in your own system. |
| `phoneNumber` | Phone number of the contact. |

Operations: load.

API path: `/contacts/{contact_id}`

#### Event


Operations: create.

API path: `/events`

#### EventWebhook

| Field | Description |
| --- | --- |
| `contactEmailAddress` | Developer contact address for webhook degradations. |
| `createDateTime` | When the webhook registration was created. |
| `eventWebhookId` | Unique identifier for the webhook. |
| `isEnabled` | Whether EdgeTier should publish to this webhook. |
| `topics` | Which events are in the subscription. |
| `updateDateTime` | When the webhook registration was last updated. |
| `url` | HTTPS endpoint that will receive broadcast events. |

Operations: list, create, update, remove.

API path: `/event-webhooks`

#### EventWebhookSecret

| Field | Description |
| --- | --- |
| `clientId` |  |
| `createDateTime` | When the secret was created. |
| `eventWebhookId` | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | Unique identifier for the secret. |
| `id` |  |
| `secretPreview` | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | When the secret was last updated. |

Operations: list, create, remove.

API path: `/event-webhooks/{event_webhook_id}/secrets`

#### Interaction

| Field | Description |
| --- | --- |
| `agentId` | Agent that handled the interaction. |
| `blockedDateTime` | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` |  |
| `contactId` |  |
| `contentCleaned` |  |
| `contentPlain` |  |
| `endDateTime` | Time at which the interaction ended. |
| `enterQueueDateTime` | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | Time at which the agent/bot finished handling the interaction. |
| `interactionId` |  |
| `interactionMessages` | Messages sent on an interaction. |
| `interactionMetrics` | Metrics associated to an interaction. |
| `interactionState` |  |
| `interactionType` | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | Values for interaction variables. |
| `languageIsoCode` | Language ISO code of the interaction. |
| `senderEmail` | Email address of the customer that submitted the interaction. |
| `senderName` | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | Customer phone number |
| `senderReference` | Identifier of the customer that submitted the interaction. |
| `startDateTime` | Time at which the interaction started. |
| `subject` | Email subject line or chat context. |
| `surveyedInteractionId` | For Survey interactions, parent interaction that started this survey. |
| `tags` | Tags associated to an interaction. |
| `url` | URL from the external source. |

Operations: load, create, update.

API path: `/interactions/{interaction_id}`

#### InteractionVariable

| Field | Description |
| --- | --- |
| `interactionVariable` | Name of the interaction variable to save. |
| `interactionVariableId` | Unique identifier for the interaction variable |

Operations: list, create.

API path: `/interactions/variables`

#### Recording

| Field | Description |
| --- | --- |
| `agentChannel` | Channel number for agent audio in dual channel recordings. |
| `fileName` | Name of file on S3. |
| `languageLocale` | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | Region for transcription processing, e.g. |

Operations: create.

API path: `/interactions/{interaction_id}/recordings`

#### RecordingUrl

| Field | Description |
| --- | --- |
| `expiryDateTime` | ISO 8601 datetime when the presigned URL expires. |
| `fields` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | Presigned POST URL for uploading the file to S3. |

Operations: create.

API path: `/interactions/{interaction_id}/recordings/urls`

#### Tag

| Field | Description |
| --- | --- |
| `tag` | Name of the tag. |
| `tagGroup` | Name of the group the tag belongs to. |
| `tagGroupId` | ID of the group the tag belongs to. |
| `tagId` | Unique identifier for the tag. |

Operations: list, load.

API path: `/tags`

#### TagGroup

| Field | Description |
| --- | --- |
| `defaultExternalTagValue` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | When `tagFilters` was last updated. |
| `isCommonFilter` | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | Name of the tag group. |
| `tagGroupId` | Unique identifier for the tag group. |
| `tagGroupType` | How tags in the group are applied. |

Operations: list, load.

API path: `/tag-groups`

#### Token

| Field | Description |
| --- | --- |
| `access_token` | Access token. |
| `client_id` | The client identifier. |
| `client_secret` | The client secret. |
| `expires_in` | Expiration date time. |
| `grant_type` | The grant type used for authentication. |
| `token_type` | Token type. |

Operations: create.

API path: `/oauth2/token`



## Entities


### Agent

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

Create an instance: `$agent = $client->Agent();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `string` |  |
| `agentState` | `mixed` |  |
| `agentStateId` | `mixed` | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `mixed` | Time of the latest agent state change. |
| `clientId` | `string` |  |
| `email` | `string` | Email of the agent. |
| `externalReference` | `array` | Agent information coming from the external integration. |
| `isBot` | `bool` | Whether the agent is a bot. |
| `lastLoginDateTime` | `mixed` | Last time the agent logged in. |
| `name` | `mixed` | Name of the agent. |
| `tags` | `array` | Tags associated to an agent. |
| `userId` | `mixed` |  |

#### Example: Load

```php
// load() returns the ENTITY — call data_get() for the Agent record (throws on error).
$agent = $client->Agent()->load(["id" => "agent_id"]);
```

#### Example: List

```php
// list() returns an array of Agent entities, one per record (throws on error).
$agent_list = $client->Agent()->list();
```

#### Example: Create

```php
$agent = $client->Agent()->create([
    "externalReference" => [], // array
]);
```


### Contact

The customer an interaction was with: read one by its id.

Create an instance: `$contact = $client->Contact();`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `string` |  |
| `contactId` | `string` |  |
| `contactName` | `mixed` | Name of the contact. |
| `emailAddress` | `mixed` | Email address of the contact. |
| `externalReference` | `mixed` | Reference for the contact in your own system. |
| `phoneNumber` | `mixed` | Phone number of the contact. |

#### Example: Load

```php
// load() returns the ENTITY — call data_get() for the Contact record (throws on error).
$contact = $client->Contact()->load(["id" => "contact_id"]);
```


### Event

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

Create an instance: `$event = $client->Event();`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Example: Create

```php
$event = $client->Event()->create([
]);
```


### EventWebhook

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

Create an instance: `$event_webhook = $client->EventWebhook();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `contactEmailAddress` | `mixed` | Developer contact address for webhook degradations. |
| `createDateTime` | `string` | When the webhook registration was created. |
| `eventWebhookId` | `string` | Unique identifier for the webhook. |
| `isEnabled` | `bool` | Whether EdgeTier should publish to this webhook. |
| `topics` | `array` | Which events are in the subscription. |
| `updateDateTime` | `string` | When the webhook registration was last updated. |
| `url` | `string` | HTTPS endpoint that will receive broadcast events. |

#### Example: List

```php
// list() returns an array of EventWebhook entities, one per record (throws on error).
$event_webhook_list = $client->EventWebhook()->list();
```

#### Example: Create

```php
$event_webhook = $client->EventWebhook()->create([
    "url" => "example_url", // string
]);
```


### EventWebhookSecret

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

Create an instance: `$event_webhook_secret = $client->EventWebhookSecret();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `create(data)` | Create a new entity with the given data. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `string` |  |
| `createDateTime` | `string` | When the secret was created. |
| `eventWebhookId` | `string` | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | `string` | Unique identifier for the secret. |
| `id` | `string` |  |
| `secretPreview` | `string` | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | `string` | When the secret was last updated. |

#### Example: List

```php
// list() returns an array of EventWebhookSecret entities, one per record (throws on error).
$event_webhook_secret_list = $client->EventWebhookSecret()->list(["event_webhook_id" => "example"]);
```

#### Example: Create

```php
$event_webhook_secret = $client->EventWebhookSecret()->create([
    "event_webhook_id" => "example_event_webhook_id", // string
]);
```


### Interaction

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

Create an instance: `$interaction = $client->Interaction();`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `string` | Agent that handled the interaction. |
| `blockedDateTime` | `string` | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` | `string` |  |
| `contactId` | `string` |  |
| `contentCleaned` | `string` |  |
| `contentPlain` | `string` |  |
| `endDateTime` | `string` | Time at which the interaction ended. |
| `enterQueueDateTime` | `string` | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | `string` | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | `string` | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | `string` | Time at which the agent/bot finished handling the interaction. |
| `interactionId` | `string` |  |
| `interactionMessages` | `array` | Messages sent on an interaction. |
| `interactionMetrics` | `mixed` | Metrics associated to an interaction. |
| `interactionState` | `string` |  |
| `interactionType` | `string` | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `array` | Values for interaction variables. |
| `languageIsoCode` | `string` | Language ISO code of the interaction. |
| `senderEmail` | `string` | Email address of the customer that submitted the interaction. |
| `senderName` | `string` | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `string` | Customer phone number |
| `senderReference` | `string` | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `string` | Time at which the interaction started. |
| `subject` | `string` | Email subject line or chat context. |
| `surveyedInteractionId` | `string` | For Survey interactions, parent interaction that started this survey. |
| `tags` | `array` | Tags associated to an interaction. |
| `url` | `string` | URL from the external source. |

#### Example: Load

```php
// load() returns the ENTITY — call data_get() for the Interaction record (throws on error).
$interaction = $client->Interaction()->load(["id" => "interaction_id"]);
```

#### Example: Create

```php
$interaction = $client->Interaction()->create([
    "externalReference" => "example_externalReference", // string
    "interactionType" => "example_interactionType", // string
    "startDateTime" => "example_startDateTime", // string
    "subject" => "example_subject", // string
    "url" => "example_url", // string
]);
```


### InteractionVariable

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

Create an instance: `$interaction_variable = $client->InteractionVariable();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `interactionVariable` | `string` | Name of the interaction variable to save. |
| `interactionVariableId` | `string` | Unique identifier for the interaction variable |

#### Example: List

```php
// list() returns an array of InteractionVariable entities, one per record (throws on error).
$interaction_variable_list = $client->InteractionVariable()->list();
```

#### Example: Create

```php
$interaction_variable = $client->InteractionVariable()->create([
    "interactionVariable" => "example_interactionVariable", // string
]);
```


### Recording

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

Create an instance: `$recording = $client->Recording();`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentChannel` | `int` | Channel number for agent audio in dual channel recordings. |
| `fileName` | `string` | Name of file on S3. |
| `languageLocale` | `string` | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | `bool` | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | `bool` | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | `string` | Region for transcription processing, e.g. |

#### Example: Create

```php
$recording = $client->Recording()->create([
    "interaction_id" => "example_interaction_id", // string
    "fileName" => "example_fileName", // string
    "preferDualChannel" => true, // bool
]);
```


### RecordingUrl

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

Create an instance: `$recording_url = $client->RecordingUrl();`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `expiryDateTime` | `string` | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `array` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `string` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `string` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `string` | Presigned POST URL for uploading the file to S3. |

#### Example: Create

```php
$recording_url = $client->RecordingUrl()->create([
    "interaction_id" => "example_interaction_id", // string
    "fileExtension" => "example_fileExtension", // string
]);
```


### Tag

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

Create an instance: `$tag = $client->Tag();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `tag` | `string` | Name of the tag. |
| `tagGroup` | `string` | Name of the group the tag belongs to. |
| `tagGroupId` | `string` | ID of the group the tag belongs to. |
| `tagId` | `string` | Unique identifier for the tag. |

#### Example: Load

```php
// load() returns the ENTITY — call data_get() for the Tag record (throws on error).
$tag = $client->Tag()->load(["id" => "tag_id"]);
```

#### Example: List

```php
// list() returns an array of Tag entities, one per record (throws on error).
$tag_list = $client->Tag()->list();
```


### TagGroup

A group of tags, such as Market or Brand: list them by type, or read one.

Create an instance: `$tag_group = $client->TagGroup();`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `defaultExternalTagValue` | `mixed` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `mixed` | When `tagFilters` was last updated. |
| `isCommonFilter` | `bool` | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `bool` | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `bool` | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `bool` | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `bool` | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `array` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `string` | Name of the tag group. |
| `tagGroupId` | `string` | Unique identifier for the tag group. |
| `tagGroupType` | `string` | How tags in the group are applied. |

#### Example: Load

```php
// load() returns the ENTITY — call data_get() for the TagGroup record (throws on error).
$tag_group = $client->TagGroup()->load(["id" => "tag_group_id"]);
```

#### Example: List

```php
// list() returns an array of TagGroup entities, one per record (throws on error).
$tag_group_list = $client->TagGroup()->list();
```


### Token

Exchanges an API client ID and secret for a bearer token.

Create an instance: `$token = $client->Token();`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `access_token` | `string` | Access token. |
| `client_id` | `string` | The client identifier. |
| `client_secret` | `string` | The client secret. |
| `expires_in` | `string` | Expiration date time. |
| `grant_type` | `string` | The grant type used for authentication. |
| `token_type` | `string` | Token type. |

#### Example: Create

```php
$token = $client->Token()->create([
    "client_id" => "example_client_id", // string
    "client_secret" => "example_client_secret", // string
    "grant_type" => "example_grant_type", // string
]);
```

## Features

This SDK ships 9 optional features.
Each is **inactive until you switch it on**, so an SDK you have not
configured behaves exactly as if none of them existed, with no measurable overhead.

Activate a feature by name in the `feature` client option:

| Feature | What it does |
|---|---|
| [`debug`](#debug) | Debug capture |
| [`idempotency`](#idempotency) | Idempotency |
| [`metrics`](#metrics) | Metrics |
| [`paging`](#paging) | Paging |
| [`ratelimit`](#ratelimit) | Rate limiting |
| [`retry`](#retry) | Retry |
| [`secrets`](#secrets) | Secrets |
| [`test`](#test) | Test transport |
| [`timeout`](#timeout) | Timeout |

> **Order matters for `ratelimit`, `retry`, `secrets`, `timeout`.** These wrap the
> transport, so each one wraps whatever is already installed: the order you
> activate them in IS the nesting order. Activating them as an ordered list
> rather than a map is what fixes that order.

### debug

Debug capture.

| Option | Default |
|---|---|
| `active` | `false` |
| `max` | `100` |
| `redact` | `['authorization', 'cookie', 'set-cookie', 'api-key', 'apikey', 'x-api-key', 'idempotency-key']` |
| `trace` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `onEntry` | function |

Set `feature.debug.active` to enable it, then override any of the options above.

### idempotency

Idempotency.

| Option | Default |
|---|---|
| `active` | `false` |
| `header` | `'Idempotency-Key'` |
| `methods` | `['POST', 'PUT', 'PATCH', 'DELETE']` |
| `ops` | `['create', 'update', 'remove']` |

| Option | Type |
|---|---|
| `keygen` | function |

Set `feature.idempotency.active` to enable it, then override any of the options above.

### metrics

Metrics.

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `sink` | function |

Set `feature.metrics.active` to enable it, then override any of the options above.

### paging

Paging.

| Option | Default |
|---|---|
| `active` | `false` |
| `afterVar` | `'after'` |
| `cursorParam` | `'cursor'` |
| `firstVar` | `'first'` |
| `limitParam` | `'limit'` |
| `next` | `'auto'` |
| `pageParam` | `'page'` |
| `startPage` | `1` |

| Option | Type |
|---|---|
| `limit` | number |
| `ops` | list |

Set `feature.paging.active` to enable it, then override any of the options above.

### ratelimit

Rate limiting.

| Option | Default |
|---|---|
| `active` | `false` |
| `rate` | `5` |

| Option | Type |
|---|---|
| `burst` | number |
| `now` | function |
| `sleep` | function |

Set `feature.ratelimit.active` to enable it, then override any of the options above.

`ratelimit` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### retry

Retry.

| Option | Default |
|---|---|
| `active` | `false` |
| `factor` | `2` |
| `maxDelay` | `2000` |
| `minDelay` | `50` |
| `retries` | `2` |
| `statuses` | `[408, 425, 429, 500, 502, 503, 504]` |

| Option | Type |
|---|---|
| `jitter` | boolean |
| `sleep` | function |

Set `feature.retry.active` to enable it, then override any of the options above.

`retry` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### secrets

Secrets.

| Option | Default |
|---|---|
| `active` | `false` |
| `cache` | `true` |
| `exchange` | `{active: false, clientid: '', clientsecret: '', grant: 'refresh_token', method: 'POST', path: 'auth/token', redirect: 'refuse', refresh: '', request: 'refresh_token', response: 'access_token', retries: 1, scope: '', statuses: [401], url: ''}` |
| `name` | `'apikey'` |
| `providers` | `[]` |

Set `feature.secrets.active` to enable it, then override any of the options above.

`secrets` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### test

Test transport.

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `binary` | map |
| `entity` | map |
| `net` | map |

Set `feature.test.active` to enable it, then override any of the options above.

### timeout

Timeout.

| Option | Default |
|---|---|
| `active` | `false` |
| `ms` | `30000` |

| Option | Type |
|---|---|
| `clearTimer` | function |
| `now` | function |
| `setTimer` | function |

Set `feature.timeout.active` to enable it, then override any of the options above.

`timeout` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.


## Advanced

> The sections above cover everyday use. The material below explains the
> SDK's internals — useful when extending it with custom features, but not
> needed for normal use.

### The operation pipeline

Every entity operation follows a six-stage pipeline. Each stage fires a
feature hook before executing:

```
PrePoint → PreSpec → PreRequest → PreResponse → PreResult → PreDone
```

- **PrePoint**: Resolves which API endpoint to call based on the operation name and entity configuration.
- **PreSpec**: Builds the HTTP spec — URL, method, headers, body — from the resolved point and the caller's parameters.
- **PreRequest**: Sends the HTTP request. Features can intercept here to replace the transport.
- **PreResponse**: Parses the raw HTTP response.
- **PreResult**: Extracts the business data from the parsed response.
- **PreDone**: Final stage before returning to the caller. Entity state (match, data) is updated here.

If any stage errors, the pipeline short-circuits and the error surfaces
to the caller — see [Error handling](#error-handling) for how that looks
in this language.

### Features and hooks

Features are the extension mechanism. A feature is a PHP class
with hook methods named after pipeline stages (e.g. `PrePoint`,
`PreSpec`). Each method receives the context.

The SDK ships with built-in features:

- **DebugFeature**: Debug capture
- **IdempotencyFeature**: Idempotency
- **MetricsFeature**: Metrics
- **PagingFeature**: Paging
- **RatelimitFeature**: Rate limiting
- **RetryFeature**: Retry
- **SecretsFeature**: Secrets
- **TestFeature**: Test transport
- **TimeoutFeature**: Timeout

Features are initialized in order. Hooks fire in the order features
were added, so later features can override earlier ones.

### Data as arrays

The PHP SDK uses plain PHP associative arrays throughout rather than typed
objects. This mirrors the dynamic nature of the API and keeps the
SDK flexible: code that works with the arrays needs no regeneration
when the API schema changes. The typed models in
`types/EdgetierTypes.php` follow the schema only when the
SDK is regenerated.

Use `Helpers::to_map()` to safely validate that a value is an array.

### Directory structure

```
php/
├── edgetier_sdk.php          -- Main SDK class
├── config.php                     -- Configuration
├── schema.php                     -- Generated option + entity specs
├── features.php                   -- Feature factory
├── core/                          -- Core types and context
├── entity/                        -- Entity implementations
├── feature/                       -- Feature implementations
├── utility/                       -- Utility functions and struct library
└── test/                          -- Test suites
```

The main class (`edgetier_sdk.php`) exports the SDK class
and test helper. Import entity or utility modules directly only
when needed.

### Entity state

Entity instances are stateful. After a successful `list`, the entity
stores the returned data and match criteria internally.

```php
$eventwebhook = $client->EventWebhook();
$eventwebhook->list();

// $eventwebhook->data_get() now returns the eventwebhook data from the last list
// $eventwebhook->match_get() returns the last match criteria
```

Call `make()` to create a fresh instance with the same configuration
but no stored state.

### Direct vs entity access

The entity interface handles URL construction, parameter placement,
and response parsing automatically. Use it for the operations each
entity declares.

`direct()` gives full control over the HTTP request. Use it for
non-standard endpoints, bulk operations, or any path not modelled as
an entity. `prepare()` builds the request without sending it — useful
for debugging or custom transport.


## Full Reference

See [REFERENCE.md](REFERENCE.md) for complete API reference
documentation including all method signatures, entity field schemas,
and detailed usage examples.
