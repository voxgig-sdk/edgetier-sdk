# Edgetier Ruby SDK



The Ruby SDK for the Edgetier API — an entity-oriented client using idiomatic Ruby conventions.

The SDK exposes the API as capitalised, semantic **Entities** — for example `client.Agent` — with named operations (`list`/`load`/`create`/`update`/`remove`) instead of raw URL paths and query strings. Working with resources and verbs keeps call sites self-describing and reduces cognitive load.

> Other languages, the CLI, and MCP server live alongside this one — see
> the [top-level README](../README.md).


## Install
This package is not yet published to RubyGems. Install it from the
GitHub release tag (`rb/vX.Y.Z`, see [Tags](https://github.com/voxgig-sdk/edgetier-sdk/tags)), or
from a clone:

```bash
git clone https://github.com/voxgig-sdk/edgetier-sdk
```

Then add it to your `Gemfile` by path, and run `bundle install`:

```ruby
gem "voxgig-sdk-edgetier-sdk", path: "./edgetier-sdk/rb"
```


## Tutorial: your first API call

This tutorial walks through creating a client, listing entities, and loading a specific record.

### 1. Create a client

```ruby
require_relative "Edgetier_sdk"

client = EdgetierSDK.new
```

### 2. List agent records

```ruby
begin
  # list returns an Array of Agent entities, one per record; data_get reads the record.
  agents = client.Agent.list
  agents.each do |item|
    record = item.data_get
    puts "#{record["agentId"]} #{record["agentId"]}"
  end
rescue => err
  warn "list failed: #{err}"
end
```

### 3. Load an agent

```ruby
begin
  # load returns the ENTITY — call data_get for the Agent record (raises on error).
  agent = client.Agent.load({ "id" => "example_id" })
  puts agent.data_get
rescue => err
  warn "load failed: #{err}"
end
```

### 4. Create and update

```ruby
# create returns the ENTITY — call data_get for the created Agent record.
created = client.Agent.create({ "externalReference" => {} })

# Update — index the record via data_get (created.data_get["agentId"]).
client.Agent.update({ "id" => created.data_get["agentId"], "email" => "example_email", "externalReference" => {} })

```


## Error handling

Entity operations raise on failure, so rescue them:

```ruby
begin
  eventwebhooks = client.EventWebhook.list()
rescue => err
  warn "list failed: #{err}"
end
```

`direct` does **not** raise — it returns the result hash. Branch on
`ok`; on failure `status` holds the HTTP status (for error responses) and
`err` holds a transport error, so read both defensively:

```ruby
result = client.direct({
  "path" => "/agents/{agent_id}",
  "method" => "GET",
  "params" => { "agent_id" => "example_id" },
})

warn "request failed: #{result["err"] || "HTTP #{result["status"]}"}" unless result["ok"]
```


## How-to guides

### Make a direct HTTP request

For endpoints not covered by entity methods:

```ruby
result = client.direct({
  "path" => "/agents/{agent_id}",
  "method" => "GET",
  "params" => { "agent_id" => "example" },
})

if result["ok"]
  puts result["status"]  # 200
  puts result["data"]    # response body
else
  # On an HTTP error status there is no err (only a transport failure sets
  # it), so fall back to the status code.
  warn(result["err"] || "HTTP #{result["status"]}")
end
```

### Prepare a request without sending it

```ruby
begin
  fetchdef = client.prepare({
    "path" => "/agents/{agent_id}",
    "method" => "GET",
    "params" => { "agent_id" => "example" },
  })
  puts fetchdef["url"]
  puts fetchdef["method"]
  puts fetchdef["headers"]
rescue => err
  warn "prepare failed: #{err}"
end
```

### Use test mode

Create a mock client for unit testing — no server required:

```ruby
client = EdgetierSDK.test

# list returns an Array of EventWebhook entities, one per mock record (raises on
# error); data_get reads each record.
eventwebhooks = client.EventWebhook.list()
eventwebhooks.each { |item| puts item.data_get }
```

### Use a custom fetch function

Replace the HTTP transport with your own function:

```ruby
mock_fetch = ->(url, init) {
  return {
    "status" => 200,
    "statusText" => "OK",
    "headers" => {},
    "json" => ->() { { "id" => "mock01" } },
  }, nil
}

client = EdgetierSDK.new({
  "base" => "http://localhost:8080",
  "system" => {
    "fetch" => mock_fetch,
  },
})
```

### Run live tests

Create a `.env.local` file at the project root:

```
EDGETIER_TEST_LIVE=TRUE
```

Each entity's tests also read `EDGETIER_TEST_<ENTITY>_ENTID`, with the
entity's name in capitals: a JSON object of the ids of existing records, for
the tests that do not create their own.

Then run:

```bash
cd rb && ruby -Itest -e "Dir['test/*_test.rb'].each { |f| require_relative f }"
```


## Reference

### EdgetierSDK

```ruby
require_relative "Edgetier_sdk"
client = EdgetierSDK.new(options)
```

Creates a new SDK client.

| Option | Type | Description |
| --- | --- | --- |
| `base` | `String` | Base URL of the API server. |
| `prefix` | `String` | URL path prefix prepended to all requests. |
| `suffix` | `String` | URL path suffix appended to all requests. |
| `headers` | `Hash` | Headers sent with every request. |
| `feature` | `Hash` | Feature activation flags. |
| `extend` | `Array` | Additional feature instances to load. |
| `system` | `Hash` | System overrides, such as a custom fetch function. |

### test

```ruby
client = EdgetierSDK.test(testopts, sdkopts)
```

Creates a test-mode client with mock transport. Both arguments may be `nil`.

### EdgetierSDK methods

| Method | Signature | Description |
| --- | --- | --- |
| `options_map` | `() -> Hash` | Deep copy of current SDK options. |
| `get_utility` | `() -> Utility` | Copy of the SDK utility object. |
| `prepare` | `(fetchargs) -> Hash` | Build an HTTP request definition without sending. Raises on error. |
| `direct` | `(fetchargs) -> Hash` | Build and send an HTTP request. Returns a result hash (`result["ok"]`); does not raise. |
| `Agent` | `(data) -> AgentEntity` | Create an Agent entity instance. |
| `Contact` | `(data) -> ContactEntity` | Create a Contact entity instance. |
| `Event` | `(data) -> EventEntity` | Create an Event entity instance. |
| `EventWebhook` | `(data) -> EventWebhookEntity` | Create an EventWebhook entity instance. |
| `EventWebhookSecret` | `(data) -> EventWebhookSecretEntity` | Create an EventWebhookSecret entity instance. |
| `Interaction` | `(data) -> InteractionEntity` | Create an Interaction entity instance. |
| `InteractionVariable` | `(data) -> InteractionVariableEntity` | Create an InteractionVariable entity instance. |
| `Recording` | `(data) -> RecordingEntity` | Create a Recording entity instance. |
| `RecordingUrl` | `(data) -> RecordingUrlEntity` | Create a RecordingUrl entity instance. |
| `Tag` | `(data) -> TagEntity` | Create a Tag entity instance. |
| `TagGroup` | `(data) -> TagGroupEntity` | Create a TagGroup entity instance. |
| `Token` | `(data) -> TokenEntity` | Create a Token entity instance. |

### Entity interface

Each entity has only the operations its model declares; see its section below.

| Method | Signature | Description |
| --- | --- | --- |
| `load` | `(reqmatch, ctrl) -> any` | Load a single entity by match criteria, and return it. Raises on error. |
| `list` | `(reqmatch = nil, ctrl) -> Array` | List entities matching the criteria, one per record. Raises on error. |
| `create` | `(reqdata, ctrl) -> any` | Create a new entity, and return it. Raises on error. |
| `update` | `(reqdata, ctrl) -> any` | Update an existing entity, and return it. Raises on error. |
| `remove` | `(reqmatch, ctrl) -> any` | Remove an entity, and return it marked as deleted. Raises on error. |
| `data_get` | `() -> Hash` | Get entity data. |
| `data_set` | `(data)` | Set entity data. |
| `match_get` | `() -> Hash` | Get entity match criteria. |
| `match_set` | `(match)` | Set entity match criteria. |
| `make` | `() -> Entity` | Create a new instance with the same options. |
| `get_name` | `() -> String` | Return the entity name. |

### Result shape

Entity operations return the entity, and `list` an `Array` of entities, one
per record; an entity's `data_get` reads its record. On failure they raise a
`EdgetierError` (a `StandardError` subclass), so wrap calls in
`begin`/`rescue` where you need to handle errors.

The `direct` escape hatch is the exception: it never raises and instead
returns a result `Hash` with these keys:

| Key | Type | Description |
| --- | --- | --- |
| `ok` | `Boolean` | `true` if the HTTP status is 2xx. |
| `status` | `Integer` | HTTP status code. |
| `headers` | `Hash` | Response headers. |
| `data` | `any` | Parsed JSON response body. |
| `err` | `Error` | Present when `ok` is `false`. |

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

Create an instance: `agent = client.Agent`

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
| `agentId` | `String` |  |
| `agentState` | `Object` |  |
| `agentStateId` | `Object` | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `Object` | Time of the latest agent state change. |
| `clientId` | `String` |  |
| `email` | `String` | Email of the agent. |
| `externalReference` | `Hash` | Agent information coming from the external integration. |
| `isBot` | `Boolean` | Whether the agent is a bot. |
| `lastLoginDateTime` | `Object` | Last time the agent logged in. |
| `name` | `Object` | Name of the agent. |
| `tags` | `Array` | Tags associated to an agent. |
| `userId` | `Object` |  |

#### Example: Load

```ruby
# load returns the ENTITY — call data_get for the Agent record (raises on error).
agent = client.Agent.load({ "id" => "agent_id" })
```

#### Example: List

```ruby
# list returns an Array of Agent entities, one per record (raises on error).
agents = client.Agent.list
agents.each { |item| puts item.data_get }
```

#### Example: Create

```ruby
agent = client.Agent.create({
  "externalReference" => {}, # Hash
})
```


### Contact

Create an instance: `contact = client.Contact`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `String` |  |
| `contactId` | `String` |  |
| `contactName` | `Object` | Name of the contact. |
| `emailAddress` | `Object` | Email address of the contact. |
| `externalReference` | `Object` | Reference for the contact in your own system. |
| `phoneNumber` | `Object` | Phone number of the contact. |

#### Example: Load

```ruby
# load returns the ENTITY — call data_get for the Contact record (raises on error).
contact = client.Contact.load({ "id" => "contact_id" })
```


### Event

Create an instance: `event = client.Event`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Example: Create

```ruby
event = client.Event.create({
})
```


### EventWebhook

Create an instance: `event_webhook = client.EventWebhook`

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
| `contactEmailAddress` | `Object` | Developer contact address for webhook degradations. |
| `createDateTime` | `String` | When the webhook registration was created. |
| `eventWebhookId` | `String` | Unique identifier for the webhook. |
| `isEnabled` | `Boolean` | Whether EdgeTier should publish to this webhook. |
| `topics` | `Array` | Which events are in the subscription. |
| `updateDateTime` | `String` | When the webhook registration was last updated. |
| `url` | `String` | HTTPS endpoint that will receive broadcast events. |

#### Example: List

```ruby
# list returns an Array of EventWebhook entities, one per record (raises on error).
event_webhooks = client.EventWebhook.list
event_webhooks.each { |item| puts item.data_get }
```

#### Example: Create

```ruby
event_webhook = client.EventWebhook.create({
  "url" => "example_url", # String
})
```


### EventWebhookSecret

Create an instance: `event_webhook_secret = client.EventWebhookSecret`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `create(data)` | Create a new entity with the given data. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `String` |  |
| `createDateTime` | `String` | When the secret was created. |
| `eventWebhookId` | `String` | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | `String` | Unique identifier for the secret. |
| `id` | `String` |  |
| `secretPreview` | `String` | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | `String` | When the secret was last updated. |

#### Example: List

```ruby
# list returns an Array of EventWebhookSecret entities, one per record (raises on error).
event_webhook_secrets = client.EventWebhookSecret.list({ "event_webhook_id" => "example" })
event_webhook_secrets.each { |item| puts item.data_get }
```

#### Example: Create

```ruby
event_webhook_secret = client.EventWebhookSecret.create({
  "event_webhook_id" => "example_event_webhook_id", # String
})
```


### Interaction

Create an instance: `interaction = client.Interaction`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `String` | Agent that handled the interaction. |
| `blockedDateTime` | `String` | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` | `String` |  |
| `contactId` | `String` |  |
| `contentCleaned` | `String` |  |
| `contentPlain` | `String` |  |
| `endDateTime` | `String` | Time at which the interaction ended. |
| `enterQueueDateTime` | `String` | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | `String` | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | `String` | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | `String` | Time at which the agent/bot finished handling the interaction. |
| `interactionId` | `String` |  |
| `interactionMessages` | `Array` | Messages sent on an interaction. |
| `interactionMetrics` | `Object` | Metrics associated to an interaction. |
| `interactionState` | `String` |  |
| `interactionType` | `String` | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `Array` | Values for interaction variables. |
| `languageIsoCode` | `String` | Language ISO code of the interaction. |
| `senderEmail` | `String` | Email address of the customer that submitted the interaction. |
| `senderName` | `String` | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `String` | Customer phone number |
| `senderReference` | `String` | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `String` | Time at which the interaction started. |
| `subject` | `String` | Email subject line or chat context. |
| `surveyedInteractionId` | `String` | For Survey interactions, parent interaction that started this survey. |
| `tags` | `Hash` | Tags associated to an interaction. |
| `url` | `String` | URL from the external source. |

#### Example: Load

```ruby
# load returns the ENTITY — call data_get for the Interaction record (raises on error).
interaction = client.Interaction.load({ "id" => "interaction_id" })
```

#### Example: Create

```ruby
interaction = client.Interaction.create({
  "externalReference" => "example_externalReference", # String
  "interactionType" => "example_interactionType", # String
  "startDateTime" => "example_startDateTime", # String
  "subject" => "example_subject", # String
  "url" => "example_url", # String
})
```


### InteractionVariable

Create an instance: `interaction_variable = client.InteractionVariable`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `interactionVariable` | `String` | Name of the interaction variable to save. |
| `interactionVariableId` | `String` | Unique identifier for the interaction variable |

#### Example: List

```ruby
# list returns an Array of InteractionVariable entities, one per record (raises on error).
interaction_variables = client.InteractionVariable.list
interaction_variables.each { |item| puts item.data_get }
```

#### Example: Create

```ruby
interaction_variable = client.InteractionVariable.create({
  "interactionVariable" => "example_interactionVariable", # String
})
```


### Recording

Create an instance: `recording = client.Recording`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentChannel` | `Integer` | Channel number for agent audio in dual channel recordings. |
| `fileName` | `String` | Name of file on S3. |
| `languageLocale` | `String` | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | `Boolean` | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | `Boolean` | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | `String` | Region for transcription processing, e.g. |

#### Example: Create

```ruby
recording = client.Recording.create({
  "interaction_id" => "example_interaction_id", # String
  "fileName" => "example_fileName", # String
  "preferDualChannel" => true, # Boolean
})
```


### RecordingUrl

Create an instance: `recording_url = client.RecordingUrl`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `expiryDateTime` | `String` | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `Hash` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `String` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `String` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `String` | Presigned POST URL for uploading the file to S3. |

#### Example: Create

```ruby
recording_url = client.RecordingUrl.create({
  "interaction_id" => "example_interaction_id", # String
  "fileExtension" => "example_fileExtension", # String
})
```


### Tag

Create an instance: `tag = client.Tag`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `tag` | `String` | Name of the tag. |
| `tagGroup` | `String` | Name of the group the tag belongs to. |
| `tagGroupId` | `String` | ID of the group the tag belongs to. |
| `tagId` | `String` | Unique identifier for the tag. |

#### Example: Load

```ruby
# load returns the ENTITY — call data_get for the Tag record (raises on error).
tag = client.Tag.load({ "id" => "tag_id" })
```

#### Example: List

```ruby
# list returns an Array of Tag entities, one per record (raises on error).
tags = client.Tag.list
tags.each { |item| puts item.data_get }
```


### TagGroup

Create an instance: `tag_group = client.TagGroup`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `defaultExternalTagValue` | `Object` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `Object` | When `tagFilters` was last updated. |
| `isCommonFilter` | `Boolean` | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `Boolean` | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `Boolean` | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `Boolean` | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `Boolean` | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `Array` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `String` | Name of the tag group. |
| `tagGroupId` | `String` | Unique identifier for the tag group. |
| `tagGroupType` | `String` | How tags in the group are applied. |

#### Example: Load

```ruby
# load returns the ENTITY — call data_get for the TagGroup record (raises on error).
tag_group = client.TagGroup.load({ "id" => "tag_group_id" })
```

#### Example: List

```ruby
# list returns an Array of TagGroup entities, one per record (raises on error).
tag_groups = client.TagGroup.list
tag_groups.each { |item| puts item.data_get }
```


### Token

Create an instance: `token = client.Token`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `access_token` | `String` | Access token. |
| `client_id` | `String` | The client identifier. |
| `client_secret` | `String` | The client secret. |
| `expires_in` | `String` | Expiration date time. |
| `grant_type` | `String` | The grant type used for authentication. |
| `token_type` | `String` | Token type. |

#### Example: Create

```ruby
token = client.Token.create({
  "client_id" => "example_client_id", # String
  "client_secret" => "example_client_secret", # String
  "grant_type" => "example_grant_type", # String
})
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

Set `feature.debug.active` to enable it, then override any of the options above.

### idempotency

Idempotency.

| Option | Default |
|---|---|
| `active` | `false` |
| `header` | `'Idempotency-Key'` |
| `methods` | `['POST', 'PUT', 'PATCH', 'DELETE']` |
| `ops` | `['create', 'update', 'remove']` |

Set `feature.idempotency.active` to enable it, then override any of the options above.

### metrics

Metrics.

| Option | Default |
|---|---|
| `active` | `false` |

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
| `pageParam` | `'page'` |
| `startPage` | `1` |

Set `feature.paging.active` to enable it, then override any of the options above.

### ratelimit

Rate limiting.

| Option | Default |
|---|---|
| `active` | `false` |
| `burst` | `5` |
| `rate` | `5` |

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
| `exchange` | `{active: false, method: 'POST', path: 'auth/token', redirect: 'refuse', refresh: '', request: 'refresh_token', response: 'access_token', retries: 1, statuses: [401]}` |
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

Set `feature.test.active` to enable it, then override any of the options above.

### timeout

Timeout.

| Option | Default |
|---|---|
| `active` | `false` |
| `ms` | `30000` |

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

Features are the extension mechanism. A feature is a Ruby class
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

### Data as hashes

The Ruby SDK uses plain Ruby hashes throughout rather than typed
objects. This mirrors the dynamic nature of the API and keeps the
SDK flexible: code that works with the hashes needs no regeneration
when the API schema changes. The typed models in
`Edgetier_types.rb` follow the schema only when the SDK is
regenerated.

Use `Helpers.to_map()` to safely validate that a value is a hash.

### Module structure

```
rb/
├── Edgetier_sdk.rb       -- Main SDK module
├── config.rb                  -- Configuration
├── schema.rb                  -- Generated option + entity specs
├── features.rb                -- Feature factory
├── core/                      -- Core types and context
├── entity/                    -- Entity implementations
├── feature/                   -- Feature implementations
├── utility/                   -- Utility functions and struct library
└── test/                      -- Test suites
```

The main module (`Edgetier_sdk`) exports the SDK class
and test helper. Import entity or utility modules directly only
when needed.

### Entity state

Entity instances are stateful. After a successful `list`, the entity
stores the returned data and match criteria internally.

```ruby
eventwebhook = client.EventWebhook
eventwebhook.list()

# eventwebhook.data_get now returns the eventwebhook data from the last list
# eventwebhook.match_get returns the last match criteria
```

Call `make` to create a fresh instance with the same configuration
but no stored state.

### Direct vs entity access

The entity interface handles URL construction, parameter placement,
and response parsing automatically. Use it for the operations each
entity declares.

`direct` gives full control over the HTTP request. Use it for
non-standard endpoints, bulk operations, or any path not modelled as
an entity. `prepare` builds the request without sending it — useful
for debugging or custom transport.


## Full Reference

See [REFERENCE.md](REFERENCE.md) for complete API reference
documentation including all method signatures, entity field schemas,
and detailed usage examples.
