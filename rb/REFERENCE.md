# Edgetier Ruby SDK Reference

Complete API reference for the Edgetier Ruby SDK.


## EdgetierSDK

### Constructor

```ruby
require_relative 'Edgetier_sdk'

client = EdgetierSDK.new(options)
```

Create a new SDK client instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `options` | `Hash` | SDK configuration options. |
| `options["apikey"]` | `String` | API key for authentication. |
| `options["base"]` | `String` | Base URL of the API server. |
| `options["prefix"]` | `String` | URL path prefix prepended to all requests. |
| `options["suffix"]` | `String` | URL path suffix appended to all requests. |
| `options["headers"]` | `Hash` | Headers sent with every request. |
| `options["params"]` | `Hash` | Defaults for the path and query parameters an operation declares, keyed by the model's name or the API's: used where the call and the entity give none, and for the placeholders of a direct request's path. A parameter no operation declares is never sent. |
| `options["feature"]` | `Hash` | Feature activation flags. |
| `options["extend"]` | `Array` | Additional feature instances to load. |
| `options["system"]` | `Hash` | System overrides, such as a custom fetch function. |
| `options["tls"]` | `Hash` | Trust for the transport's TLS: `fingerprint`, the server certificate's SHA-256, bare or colon-paired, or `ca`, a PEM trusted as the authority. Verification stays on. |


### Servers

The API declares these servers. Pass a name from the table as the `server`
option to send each request to that server's URL. A `base` option wins over
it, and with neither the client uses the first server.

| Name | URL |
| --- | --- |
| `rest_api` | `https://api.edgetier.com` |
| `mcp_server` | `https://mcp.edgetier.com/mcp` |


### Static Methods

#### `EdgetierSDK.test(testopts = nil, sdkopts = nil)`

Create a test client with mock features active. Both arguments may be `nil`.

```ruby
client = EdgetierSDK.test
```


### Instance Methods

#### `Agent(data = nil)`

Create a new `Agent` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Contact(data = nil)`

Create a new `Contact` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Event(data = nil)`

Create a new `Event` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `EventWebhook(data = nil)`

Create a new `EventWebhook` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `EventWebhookSecret(data = nil)`

Create a new `EventWebhookSecret` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Interaction(data = nil)`

Create a new `Interaction` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `InteractionVariable(data = nil)`

Create a new `InteractionVariable` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Recording(data = nil)`

Create a new `Recording` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `RecordingUrl(data = nil)`

Create a new `RecordingUrl` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Tag(data = nil)`

Create a new `Tag` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `TagGroup(data = nil)`

Create a new `TagGroup` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Token(data = nil)`

Create a new `Token` entity instance. Pass `nil` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `options_map -> Hash`

Return a deep copy of the current SDK options.

#### `get_utility -> Utility`

Return a copy of the SDK utility object.

#### `direct(fetchargs = {}) -> Hash`

Make a direct HTTP request to any API endpoint. Returns a result hash
(`{ "ok" => ..., "status" => ..., "data" => ..., "text" => ..., "err" => ... }`); it
does not raise — inspect `result["ok"]`.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `fetchargs["path"]` | `String` | URL path with optional `{param}` placeholders. |
| `fetchargs["method"]` | `String` | HTTP method (default: `"GET"`). |
| `fetchargs["params"]` | `Hash` | Path parameter values for `{param}` substitution. |
| `fetchargs["query"]` | `Hash` | Query string parameters. |
| `fetchargs["headers"]` | `Hash` | Request headers (merged with defaults). |
| `fetchargs["body"]` | `any` | Request body (hashes are JSON-serialized). |
| `fetchargs["ctrl"]` | `Hash` | Control options (e.g. `{ "explain" => true }`). |

**Returns:** `Hash`

#### `prepare(fetchargs = {}) -> Hash`

Prepare a fetch definition without sending the request. Accepts the
same parameters as `direct()`. Raises on error.

**Returns:** `Hash` (the fetch definition; raises on error)


---

## AgentEntity

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

```ruby
agent = client.Agent
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentId` | `String` | No |  |
| `agentState` | `Object` | No |  |
| `agentStateId` | `Object` | No | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `Object` | No | Time of the latest agent state change. |
| `clientId` | `String` | No |  |
| `email` | `String` | No | Email of the agent. |
| `externalReference` | `Hash` | No | Agent information coming from the external integration. |
| `isBot` | `Boolean` | No | Whether the agent is a bot. |
| `lastLoginDateTime` | `Object` | No | Last time the agent logged in. |
| `name` | `Object` | No | Name of the agent. |
| `tags` | `Array` | No | Tags associated to an agent. |
| `userId` | `Object` | No |  |

### Field Usage by Operation

| Field | load | list | create | update |
| --- | --- | --- | --- | --- |
| `agentId` | - | Yes | - | - |
| `agentState` | - | - | - | - |
| `agentStateId` | - | - | - | - |
| `agentStateUpdateDateTime` | - | - | - | - |
| `clientId` | - | Yes | - | - |
| `email` | - | Yes | - | - |
| `externalReference` | - | Yes | Yes | - |
| `isBot` | - | - | - | - |
| `lastLoginDateTime` | - | - | - | - |
| `name` | - | - | - | - |
| `tags` | - | - | - | - |
| `userId` | - | - | - | - |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria (call with no argument to list all). Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.Agent.list
results.each { |item| puts item.data_get }
```

#### `load(reqmatch, ctrl = nil) -> result`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get` reads, and raises on error.

```ruby
result = client.Agent.load({ "id" => "agent_id" })
```

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.Agent.create({
  "externalReference" => {}, # Hash
})
```

#### `update(reqdata, ctrl = nil) -> result`

Update an existing entity. The data must include the entity `id`. Returns the updated entity and raises on error.

```ruby
result = client.Agent.update({
  "id" => "agent_id",
  # Fields to update
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `AgentEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## ContactEntity

The customer an interaction was with: read one by its id.

```ruby
contact = client.Contact
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `clientId` | `String` | No |  |
| `contactId` | `String` | No |  |
| `contactName` | `Object` | No | Name of the contact. |
| `emailAddress` | `Object` | No | Email address of the contact. |
| `externalReference` | `Object` | No | Reference for the contact in your own system. |
| `phoneNumber` | `Object` | No | Phone number of the contact. |

### Operations

#### `load(reqmatch, ctrl = nil) -> result`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get` reads, and raises on error.

```ruby
result = client.Contact.load({ "id" => "contact_id" })
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `ContactEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## EventEntity

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

```ruby
event = client.Event
```

### Operations

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.Event.create({
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `EventEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## EventWebhookEntity

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

```ruby
event_webhook = client.EventWebhook
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `contactEmailAddress` | `Object` | No | Developer contact address for webhook degradations. |
| `createDateTime` | `String` | No | When the webhook registration was created. |
| `eventWebhookId` | `String` | No | Unique identifier for the webhook. |
| `isEnabled` | `Boolean` | No | Whether EdgeTier should publish to this webhook. |
| `topics` | `Array` | No | Which events are in the subscription. |
| `updateDateTime` | `String` | No | When the webhook registration was last updated. |
| `url` | `String` | Yes | HTTPS endpoint that will receive broadcast events. |

### Field Usage by Operation

| Field | list | create | update | remove |
| --- | --- | --- | --- | --- |
| `contactEmailAddress` | - | - | - | - |
| `createDateTime` | - | - | - | - |
| `eventWebhookId` | - | - | - | - |
| `isEnabled` | - | - | - | - |
| `topics` | - | - | - | - |
| `updateDateTime` | - | - | - | - |
| `url` | Yes | - | Yes | - |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria (call with no argument to list all). Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.EventWebhook.list
results.each { |item| puts item.data_get }
```

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.EventWebhook.create({
  "url" => "example_url", # String
})
```

#### `update(reqdata, ctrl = nil) -> result`

Update an existing entity. Returns the updated entity and raises on error.

```ruby
result = client.EventWebhook.update({
  "id" => "id",
  # Fields to update
})
```

#### `remove(reqmatch, ctrl = nil) -> result`

Remove the entity matching the given criteria. Returns the entity, marked as deleted, and raises on error.

```ruby
result = client.EventWebhook.remove({ "id" => "id" })
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `EventWebhookEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## EventWebhookSecretEntity

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

```ruby
event_webhook_secret = client.EventWebhookSecret
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `clientId` | `String` | No |  |
| `createDateTime` | `String` | No | When the secret was created. |
| `eventWebhookId` | `String` | No | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | `String` | No | Unique identifier for the secret. |
| `id` | `String` | No |  |
| `secretPreview` | `String` | No | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | `String` | No | When the secret was last updated. |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria. The match must include `event_webhook_id`. Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.EventWebhookSecret.list({ "event_webhook_id" => "example" })
results.each { |item| puts item.data_get }
```

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.EventWebhookSecret.create({
  "event_webhook_id" => "example_event_webhook_id", # String
})
```

#### `remove(reqmatch, ctrl = nil) -> result`

Remove the entity matching the given criteria. Returns the entity, marked as deleted, and raises on error.

```ruby
result = client.EventWebhookSecret.remove({ "id" => "event_webhook_secret_id", "event_webhook_id" => "event_webhook_id" })
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `EventWebhookSecretEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## InteractionEntity

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

```ruby
interaction = client.Interaction
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentId` | `String` | No | Agent that handled the interaction. |
| `blockedDateTime` | `String` | No | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` | `String` | No |  |
| `contactId` | `String` | No |  |
| `contentCleaned` | `String` | No |  |
| `contentPlain` | `String` | No |  |
| `endDateTime` | `String` | No | Time at which the interaction ended. |
| `enterQueueDateTime` | `String` | No | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | `String` | No | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | `String` | No | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | `String` | No | Time at which the agent/bot finished handling the interaction. |
| `interactionId` | `String` | No |  |
| `interactionMessages` | `Array` | No | Messages sent on an interaction. |
| `interactionMetrics` | `Object` | No | Metrics associated to an interaction. |
| `interactionState` | `String` | No |  |
| `interactionType` | `String` | No | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `Array` | No | Values for interaction variables. |
| `languageIsoCode` | `String` | No | Language ISO code of the interaction. |
| `senderEmail` | `String` | No | Email address of the customer that submitted the interaction. |
| `senderName` | `String` | No | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `String` | No | Customer phone number |
| `senderReference` | `String` | No | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `String` | No | Time at which the interaction started. |
| `subject` | `String` | No | Email subject line or chat context. |
| `surveyedInteractionId` | `String` | No | For Survey interactions, parent interaction that started this survey. |
| `tags` | `Hash` | No | Tags associated to an interaction. |
| `url` | `String` | No | URL from the external source. |

### Field Usage by Operation

| Field | load | create | update |
| --- | --- | --- | --- |
| `agentId` | - | - | - |
| `blockedDateTime` | - | - | - |
| `clientId` | - | - | - |
| `contactId` | - | - | - |
| `contentCleaned` | - | - | - |
| `contentPlain` | - | - | - |
| `endDateTime` | - | - | - |
| `enterQueueDateTime` | - | - | - |
| `exitQueueDateTime` | - | - | - |
| `externalReference` | - | Yes | - |
| `handleDateTime` | - | - | - |
| `interactionId` | - | - | - |
| `interactionMessages` | - | - | - |
| `interactionMetrics` | - | - | - |
| `interactionState` | - | - | - |
| `interactionType` | - | Yes | - |
| `interactionVariableValues` | - | - | - |
| `languageIsoCode` | - | - | - |
| `senderEmail` | - | - | - |
| `senderName` | - | - | - |
| `senderPhoneNumber` | - | - | - |
| `senderReference` | - | - | - |
| `startDateTime` | - | Yes | - |
| `subject` | - | Yes | - |
| `surveyedInteractionId` | - | - | - |
| `tags` | - | - | - |
| `url` | - | Yes | - |

### Operations

#### `load(reqmatch, ctrl = nil) -> result`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get` reads, and raises on error.

```ruby
result = client.Interaction.load({ "id" => "interaction_id" })
```

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.Interaction.create({
  "externalReference" => "example_externalReference", # String
  "interactionType" => "example_interactionType", # String
  "startDateTime" => "example_startDateTime", # String
  "subject" => "example_subject", # String
  "url" => "example_url", # String
})
```

#### `update(reqdata, ctrl = nil) -> result`

Update an existing entity. The data must include the entity `id`. Returns the updated entity and raises on error.

```ruby
result = client.Interaction.update({
  "id" => "interaction_id",
  # Fields to update
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `InteractionEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## InteractionVariableEntity

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

```ruby
interaction_variable = client.InteractionVariable
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `interactionVariable` | `String` | Yes | Name of the interaction variable to save. |
| `interactionVariableId` | `String` | Yes | Unique identifier for the interaction variable |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria (call with no argument to list all). Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.InteractionVariable.list
results.each { |item| puts item.data_get }
```

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.InteractionVariable.create({
  "interactionVariable" => "example_interactionVariable", # String
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `InteractionVariableEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## RecordingEntity

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

```ruby
recording = client.Recording
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentChannel` | `Integer` | No | Channel number for agent audio in dual channel recordings. |
| `fileName` | `String` | Yes | Name of file on S3. |
| `languageLocale` | `String` | No | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | `Boolean` | No | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | `Boolean` | Yes | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | `String` | No | Region for transcription processing, e.g. |

### Operations

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.Recording.create({
  "interaction_id" => "example_interaction_id", # String
  "fileName" => "example_fileName", # String
  "preferDualChannel" => true, # Boolean
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `RecordingEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## RecordingUrlEntity

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

```ruby
recording_url = client.RecordingUrl
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `expiryDateTime` | `String` | No | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `Hash` | No | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `String` | Yes | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `String` | No | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `String` | No | Presigned POST URL for uploading the file to S3. |

### Operations

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.RecordingUrl.create({
  "interaction_id" => "example_interaction_id", # String
  "fileExtension" => "example_fileExtension", # String
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `RecordingUrlEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## TagEntity

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

```ruby
tag = client.Tag
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tag` | `String` | No | Name of the tag. |
| `tagGroup` | `String` | No | Name of the group the tag belongs to. |
| `tagGroupId` | `String` | No | ID of the group the tag belongs to. |
| `tagId` | `String` | No | Unique identifier for the tag. |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria (call with no argument to list all). Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.Tag.list
results.each { |item| puts item.data_get }
```

#### `load(reqmatch, ctrl = nil) -> result`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get` reads, and raises on error.

```ruby
result = client.Tag.load({ "id" => "tag_id" })
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `TagEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## TagGroupEntity

A group of tags, such as Market or Brand: list them by type, or read one.

```ruby
tag_group = client.TagGroup
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `defaultExternalTagValue` | `Object` | No | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `Object` | No | When `tagFilters` was last updated. |
| `isCommonFilter` | `Boolean` | No | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `Boolean` | No | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `Boolean` | No | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `Boolean` | No | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `Boolean` | No | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `Array` | No | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `String` | No | Name of the tag group. |
| `tagGroupId` | `String` | No | Unique identifier for the tag group. |
| `tagGroupType` | `String` | No | How tags in the group are applied. |

### Operations

#### `list(reqmatch = nil, ctrl = nil) -> Array`

List entities matching the given criteria (call with no argument to list all). Returns an array of entities, one per record; `data_get` reads each record. Raises on error.

```ruby
results = client.TagGroup.list
results.each { |item| puts item.data_get }
```

#### `load(reqmatch, ctrl = nil) -> result`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get` reads, and raises on error.

```ruby
result = client.TagGroup.load({ "id" => "tag_group_id" })
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `TagGroupEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## TokenEntity

Exchanges an API client ID and secret for a bearer token.

```ruby
token = client.Token
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `access_token` | `String` | Yes | Access token. |
| `client_id` | `String` | Yes | The client identifier. |
| `client_secret` | `String` | Yes | The client secret. |
| `expires_in` | `String` | Yes | Expiration date time. |
| `grant_type` | `String` | Yes | The grant type used for authentication. |
| `token_type` | `String` | Yes | Token type. |

### Operations

#### `create(reqdata, ctrl = nil) -> result`

Create a new entity with the given data. Returns the created entity and raises on error.

```ruby
result = client.Token.create({
  "client_id" => "example_client_id", # String
  "client_secret" => "example_client_secret", # String
  "grant_type" => "example_grant_type", # String
})
```

### Common Methods

#### `data_get -> Hash`

Get the entity data. Returns a copy of the current data.

#### `data_set(data)`

Set the entity data.

#### `match_get -> Hash`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make -> Entity`

Create a new `TokenEntity` instance with the same client and
options.

#### `get_name -> String`

Return the entity name.


---

## Client options

A client takes these options when it is created. Where you leave one out, it
starts from the default shown: the SDK's own configuration where it sets one,
else the option schema's.
A dotted name is a key inside a block, so `allow.method` is the
`method` key of `allow`.
A credential's default is never printed.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `allow.method` | string | `'GET,PUT,POST,PATCH,DELETE,OPTIONS'` | The HTTP methods the client may send, comma-separated. |
| `allow.op` | string | `'create,update,patch,load,list,remove,command,direct,graphql'` | The operations the client may call, comma-separated, each an operation key such as `load` or `<entity>.<op>`. |
| `apikey` | string | none | The API key the client authenticates with. |
| `auth` | map | `{basic: false, in: '', name: '', prefix: 'Bearer', scheme: ''}` | How the client sends its credential, set key by key in the `auth.*` rows. Null sends no credential, so a client that calls only endpoints needing none is created without one. |
| `auth.basic` | boolean | `false` | Whether the API key is sent as an HTTP Basic credential. |
| `auth.in` | string | `''` | Where the credential is sent: `header`, `query` or `cookie`. Empty is the header. |
| `auth.name` | string | `''` | The header, query parameter or cookie that carries the credential. Empty is the name the API declares. |
| `auth.prefix` | string | `'Bearer'` | The scheme word sent before the credential, such as `Bearer`. Empty sends the credential alone. |
| `base` | string | `'https://api.edgetier.com'` | The base URL every request path is joined to. |
| `clean.active` | boolean | `true` | Whether the client masks credentials in everything it emits. |
| `clean.hint` | string | `'0'` | How many trailing characters of a masked value stay visible. |
| `clean.keys` | string | `'key,secret,token,refresh,password,passwd,authorization,cookie,credential,signature'` | Field names whose values are masked, comma-separated, matched by containment ignoring case, `-` and `_`. |
| `clean.mask` | string | `'[redacted]'` | The text that replaces a masked value. |
| `clean.min` | string | `'4'` | The length of the shortest value the client registers for masking. |
| `clean.values` | string | `''` | Further values to mask wherever they appear, comma-separated. |
| `entity` | map | none | Settings per entity, keyed by entity name. |
| `extend` | any | none | Feature instances to add to the client, beside those its options switch on. |
| `feature` | map | none | Settings per feature, keyed by feature name. Each feature lists its own options. |
| `headers` | map | `{content-type: 'application/json'}` | Headers sent with every request, keyed by header name. |
| `maxBuffer` | number \| nil | none | The most bytes a response body read into memory may hold. Unset, the client allows 16 MiB. |
| `params` | map | none | Default values for path and query parameters, keyed by parameter name. A value given on the call or the entity wins, and an operation never receives a parameter it does not declare. |
| `prefix` | string | `''` | A path added before every request path. |
| `server` | string \| map \| nil | none | The name of a declared server, or values for the variables in the base URL keyed by variable name. A non-empty `base` wins. |
| `suffix` | string | `''` | A path added after every request path. |
| `system.fetch` | any | none | A transport function the client sends every request through, in place of its own. |
| `test.active` | boolean | `false` | Whether the client is in test mode. |
| `test.entity` | map | none | Test-mode settings, keyed by entity name. |
| `tls.ca` | string | `''` | A PEM certificate authority, trusted in place of the system's. |
| `tls.fingerprint` | string | `''` | The SHA-256 fingerprint of the one server certificate to trust. |
| `utility` | map | none | Utilities to use in place of the client's own, keyed by utility name. |


---

## Features

| Feature | Version | Description |
| --- | --- | --- |
| `debug` | 0.0.1 | Debug capture |
| `idempotency` | 0.0.1 | Idempotency |
| `metrics` | 0.0.1 | Metrics |
| `paging` | 0.0.1 | Paging |
| `ratelimit` | 0.0.1 | Rate limiting |
| `retry` | 0.0.1 | Retry |
| `secrets` | 0.1.0 | Secrets |
| `test` | 0.0.1 | Test transport |
| `timeout` | 0.0.1 | Timeout |


Features are activated via the `feature` option:

```ruby
client = EdgetierSDK.new({
  "feature" => {
    "debug" => { "active" => true },
    "idempotency" => { "active" => true },
    "metrics" => { "active" => true },
    "paging" => { "active" => true },
    "ratelimit" => { "active" => true },
    "retry" => { "active" => true },
    "secrets" => { "active" => true },
    "test" => { "active" => true },
    "timeout" => { "active" => true },
  },
})
```


### Configuring features

Each feature is inactive until switched on, and an SDK with no feature
configured does no feature work at all.
Every option below keeps its default unless you name it.

The array form of `feature` is significant: several features wrap the
transport, and the order you list them in is the order they nest.

#### Ordering

`ratelimit`, `retry`, `secrets`, `timeout` wrap the transport. Each
wraps whatever is already installed, so **activation order is nesting order**:
a feature activated later sits OUTSIDE one activated earlier, and sees the call
first.

That decides behaviour, not just sequence: a feature that short-circuits the
call stops every feature nested inside it from
ever seeing that call.

`debug`, `idempotency`, `metrics`, `paging` attach to pipeline hooks
rather than the transport, so their order does not affect what they observe.

#### `debug`

Debug capture.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.debug.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `idempotency`

Idempotency.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `header` | `'Idempotency-Key'` |
| `methods` | `['POST', 'PUT', 'PATCH', 'DELETE']` |
| `ops` | `['create', 'update', 'remove']` |

| Option | Type |
|---|---|
| `keygen` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.idempotency.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `metrics`

Metrics.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `sink` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.metrics.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `paging`

Paging.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.paging.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `ratelimit`

Rate limiting.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `rate` | `5` |

| Option | Type |
|---|---|
| `burst` | number |
| `now` | function |
| `sleep` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.ratelimit.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

#### `retry`

Retry.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.retry.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

#### `secrets`

Secrets.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `cache` | `true` |
| `exchange` | `{active: false, clientid: '', clientsecret: '', grant: 'refresh_token', method: 'POST', path: 'auth/token', redirect: 'refuse', refresh: '', request: 'refresh_token', response: 'access_token', retries: 1, scope: '', statuses: [401], url: ''}` |
| `name` | `'apikey'` |
| `providers` | `[]` |

**Usage**

Set `feature.secrets.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Also attaches to pipeline hooks.
- Inactive by default: leaving it out costs nothing at runtime.

#### `test`

Test transport.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `entity` | map |
| `net` | map |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.test.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Installs the BASE transport that the wrapping features wrap, so it must be
  activated before them.
- Also attaches to pipeline hooks.
- Inactive by default: leaving it out costs nothing at runtime.

#### `timeout`

Timeout.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `ms` | `30000` |

| Option | Type |
|---|---|
| `clearTimer` | function |
| `now` | function |
| `setTimer` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.timeout.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

