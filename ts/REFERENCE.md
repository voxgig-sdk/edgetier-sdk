# Edgetier TypeScript SDK Reference

Complete API reference for the Edgetier TypeScript SDK.


## EdgetierSDK

### Constructor

```ts
new EdgetierSDK(options?: object)
```

Create a new SDK client instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `options` | `object` | SDK configuration options. |
| `options.apikey` | `string` | API key for authentication. |
| `options.base` | `string` | Base URL of the API server. |
| `options.prefix` | `string` | URL path prefix prepended to all requests. |
| `options.suffix` | `string` | URL path suffix appended to all requests. |
| `options.headers` | `object` | Headers sent with every request. |
| `options.params` | `object` | Defaults for the path and query parameters an operation declares, keyed by the model's name or the API's: used where the call and the entity give none, and for the placeholders of a direct request's path. A parameter no operation declares is never sent. |
| `options.feature` | `object` | Feature activation flags. |
| `options.extend` | `Feature[]` | Additional feature instances to load. |
| `options.system` | `object` | System overrides, such as a custom fetch function. |
| `options.tls` | `object` | Trust for the transport's TLS: `fingerprint`, the server certificate's SHA-256, bare or colon-paired, or `ca`, a PEM trusted as the authority. Verification stays on. |


### Servers

The API declares these servers. Pass a name from the table as the `server`
option to send each request to that server's URL. A `base` option wins over
it, and with neither the client uses the first server.

| Name | URL |
| --- | --- |
| `rest_api` | `https://api.edgetier.com` |
| `mcp_server` | `https://mcp.edgetier.com/mcp` |


### Static Methods

#### `EdgetierSDK.test(testopts?, sdkopts?)`

Create a test client with mock features active.

```ts
const client = EdgetierSDK.test()
```

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `testopts` | `object` | Test feature options. |
| `sdkopts` | `object` | Additional SDK options merged with test defaults. |

**Returns:** `EdgetierSDK` instance in test mode.


### Instance Methods

#### `Agent(data?: object)`

Create a new `Agent` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `AgentEntity` instance.

#### `Contact(data?: object)`

Create a new `Contact` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `ContactEntity` instance.

#### `Event(data?: object)`

Create a new `Event` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `EventEntity` instance.

#### `EventWebhook(data?: object)`

Create a new `EventWebhook` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `EventWebhookEntity` instance.

#### `EventWebhookSecret(data?: object)`

Create a new `EventWebhookSecret` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `EventWebhookSecretEntity` instance.

#### `Interaction(data?: object)`

Create a new `Interaction` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `InteractionEntity` instance.

#### `InteractionVariable(data?: object)`

Create a new `InteractionVariable` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `InteractionVariableEntity` instance.

#### `Recording(data?: object)`

Create a new `Recording` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `RecordingEntity` instance.

#### `RecordingUrl(data?: object)`

Create a new `RecordingUrl` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `RecordingUrlEntity` instance.

#### `Tag(data?: object)`

Create a new `Tag` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `TagEntity` instance.

#### `TagGroup(data?: object)`

Create a new `TagGroup` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `TagGroupEntity` instance.

#### `Token(data?: object)`

Create a new `Token` entity instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `data` | `object` | Entity option `active`; any other member starts the entity's match, such as a parent path parameter. |

**Returns:** `TokenEntity` instance.

#### `options()`

Return a deep copy of the current SDK options.

**Returns:** `object`

#### `utility()`

Return a copy of the SDK utility object.

**Returns:** `object`

#### `direct(fetchargs?: object)`

Make a direct HTTP request to any API endpoint.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `fetchargs.path` | `string` | URL path with optional `{param}` placeholders. |
| `fetchargs.method` | `string` | HTTP method (default: `GET`). |
| `fetchargs.params` | `object` | Path parameter values for `{param}` substitution. |
| `fetchargs.query` | `object` | Query string parameters. |
| `fetchargs.headers` | `object` | Request headers (merged with defaults). |
| `fetchargs.body` | `any` | Request body (objects are JSON-serialized). |
| `fetchargs.ctrl` | `object` | Control options (e.g. `{ explain: true }`). |
| `fetchargs.ctrl.signal` | `AbortSignal` | Aborts the request in flight: `ok` is then `false` and `err.code` is `request_aborted`. |

**Returns:** `Promise<{ ok, status, headers, data, text }>`. On a failure
`ok` is `false` and `err` holds the error.

#### `prepare(fetchargs?: object)`

Prepare a fetch definition without sending the request. Accepts the
same parameters as `direct()`.

**Returns:** `Promise<{ url, method, headers, body } | Error>`

#### `tester(testopts?, sdkopts?)`

Alias for `EdgetierSDK.test()`.

**Returns:** `EdgetierSDK` instance in test mode.

#### Cancelling a call

Every entity operation takes an optional `ctrl` object after its match or
data, and an `AbortSignal` in `ctrl.signal` cancels the request in flight.
The operation then rejects with an error whose `code` is
`request_aborted` and whose `cause` is the signal's reason. A request
whose signal has already aborted is not sent. `stream()` takes the signal
as `callopts.signal`, and ends when it aborts.


---

## AgentEntity

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

```ts
const agent = client.Agent()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentId` | `string` | No |  |
| `agentState` | `string \| null` | No |  |
| `agentStateId` | `string \| null` | No | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `string \| null` | No | Time of the latest agent state change. |
| `clientId` | `string` | No |  |
| `email` | `string` | No | Email of the agent. |
| `externalReference` | `Record<string, any>` | No | Agent information coming from the external integration. |
| `isBot` | `boolean` | No | Whether the agent is a bot. |
| `lastLoginDateTime` | `string \| null` | No | Last time the agent logged in. |
| `name` | `string \| null` | No | Name of the agent. |
| `tags` | `any[]` | No | Tags associated to an agent. |
| `userId` | `string \| null` | No |  |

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

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.Agent().list()
```

#### `load(match: object, ctrl?: object)`

Load a single entity matching the given criteria. Resolves to the entity, whose record `data()` reads.

```ts
const result = await client.Agent().load({ id: 'agent_id' })
```

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.Agent().create({
  externalReference: {},
})
```

#### `update(data: object, ctrl?: object)`

Update an existing entity. The data must include the entity `id`. Resolves to the updated entity.

```ts
const result = await client.Agent().update({
  id: 'agent_id',
  // Fields to update
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `AgentEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## ContactEntity

The customer an interaction was with: read one by its id.

```ts
const contact = client.Contact()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `clientId` | `string` | No |  |
| `contactId` | `string` | No |  |
| `contactName` | `string \| null` | No | Name of the contact. |
| `emailAddress` | `string \| null` | No | Email address of the contact. |
| `externalReference` | `string \| null` | No | Reference for the contact in your own system. |
| `phoneNumber` | `string \| null` | No | Phone number of the contact. |

### Operations

#### `load(match: object, ctrl?: object)`

Load a single entity matching the given criteria. Resolves to the entity, whose record `data()` reads.

```ts
const result = await client.Contact().load({ id: 'contact_id' })
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `ContactEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## EventEntity

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

```ts
const event = client.Event()
```

### Operations

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.Event().create({
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `EventEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## EventWebhookEntity

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

```ts
const event_webhook = client.EventWebhook()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `contactEmailAddress` | `string \| null` | No | Developer contact address for webhook degradations. |
| `createDateTime` | `string` | No | When the webhook registration was created. |
| `eventWebhookId` | `string` | No | Unique identifier for the webhook. |
| `isEnabled` | `boolean` | No | Whether EdgeTier should publish to this webhook. |
| `topics` | `any[]` | No | Which events are in the subscription. |
| `updateDateTime` | `string` | No | When the webhook registration was last updated. |
| `url` | `string` | Yes | HTTPS endpoint that will receive broadcast events. |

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

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.EventWebhook().list()
```

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.EventWebhook().create({
  url: 'example_url',
})
```

#### `update(data: object, ctrl?: object)`

Update an existing entity. Resolves to the updated entity.

```ts
const result = await client.EventWebhook().update({
  id: 'id',
  // Fields to update
})
```

#### `remove(match: object, ctrl?: object)`

Remove the entity matching the given criteria. Resolves to the entity, marked as deleted.

```ts
const result = await client.EventWebhook().remove({ id: 'id' })
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `EventWebhookEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## EventWebhookSecretEntity

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

```ts
const event_webhook_secret = client.EventWebhookSecret()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `clientId` | `string` | No |  |
| `createDateTime` | `string` | No | When the secret was created. |
| `eventWebhookId` | `string` | No | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | `string` | No | Unique identifier for the secret. |
| `id` | `string` | No |  |
| `secretPreview` | `string` | No | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | `string` | No | When the secret was last updated. |

### Operations

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.EventWebhookSecret().list({ event_webhook_id: "example" })
```

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.EventWebhookSecret().create({
  event_webhook_id: 'example_event_webhook_id',
})
```

#### `remove(match: object, ctrl?: object)`

Remove the entity matching the given criteria. Resolves to the entity, marked as deleted.

```ts
const result = await client.EventWebhookSecret().remove({ id: 'event_webhook_secret_id', event_webhook_id: 'event_webhook_id' })
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `EventWebhookSecretEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## InteractionEntity

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

```ts
const interaction = client.Interaction()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentId` | `string` | No | Agent that handled the interaction. |
| `blockedDateTime` | `string` | No | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` | `string` | No |  |
| `contactId` | `string` | No |  |
| `contentCleaned` | `string` | No |  |
| `contentPlain` | `string` | No |  |
| `endDateTime` | `string` | No | Time at which the interaction ended. |
| `enterQueueDateTime` | `string` | No | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | `string` | No | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | `string` | No | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | `string` | No | Time at which the agent/bot finished handling the interaction. |
| `interactionId` | `string` | No |  |
| `interactionMessages` | `any[]` | No | Messages sent on an interaction. |
| `interactionMetrics` | `any` | No | Metrics associated to an interaction. |
| `interactionState` | `string` | No |  |
| `interactionType` | `string` | No | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `any[]` | No | Values for interaction variables. |
| `languageIsoCode` | `string` | No | Language ISO code of the interaction. |
| `senderEmail` | `string` | No | Email address of the customer that submitted the interaction. |
| `senderName` | `string` | No | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `string` | No | Customer phone number |
| `senderReference` | `string` | No | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `string` | No | Time at which the interaction started. |
| `subject` | `string` | No | Email subject line or chat context. |
| `surveyedInteractionId` | `string` | No | For Survey interactions, parent interaction that started this survey. |
| `tags` | `Record<string, any>` | No | Tags associated to an interaction. |
| `url` | `string` | No | URL from the external source. |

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

#### `load(match: object, ctrl?: object)`

Load a single entity matching the given criteria. Resolves to the entity, whose record `data()` reads.

```ts
const result = await client.Interaction().load({ id: 'interaction_id' })
```

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.Interaction().create({
  externalReference: 'example_externalReference',
  interactionType: 'example_interactionType',
  startDateTime: 'example_startDateTime',
  subject: 'example_subject',
  url: 'example_url',
})
```

#### `update(data: object, ctrl?: object)`

Update an existing entity. The data must include the entity `id`. Resolves to the updated entity.

```ts
const result = await client.Interaction().update({
  id: 'interaction_id',
  // Fields to update
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `InteractionEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## InteractionVariableEntity

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

```ts
const interaction_variable = client.InteractionVariable()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `interactionVariable` | `string` | Yes | Name of the interaction variable to save. |
| `interactionVariableId` | `string` | Yes | Unique identifier for the interaction variable |

### Operations

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.InteractionVariable().list()
```

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.InteractionVariable().create({
  interactionVariable: 'example_interactionVariable',
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `InteractionVariableEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## RecordingEntity

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

```ts
const recording = client.Recording()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `agentChannel` | `number` | No | Channel number for agent audio in dual channel recordings. |
| `fileName` | `string` | Yes | Name of file on S3. |
| `languageLocale` | `string` | No | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | `boolean` | No | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | `boolean` | Yes | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | `string` | No | Region for transcription processing, e.g. |

### Operations

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.Recording().create({
  interaction_id: 'example_interaction_id',
  fileName: 'example_fileName',
  preferDualChannel: true,
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `RecordingEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## RecordingUrlEntity

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

```ts
const recording_url = client.RecordingUrl()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `expiryDateTime` | `string` | No | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `Record<string, any>` | No | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `string` | Yes | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `string` | No | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `string` | No | Presigned POST URL for uploading the file to S3. |

### Operations

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.RecordingUrl().create({
  interaction_id: 'example_interaction_id',
  fileExtension: 'example_fileExtension',
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `RecordingUrlEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## TagEntity

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

```ts
const tag = client.Tag()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `tag` | `string` | No | Name of the tag. |
| `tagGroup` | `string` | No | Name of the group the tag belongs to. |
| `tagGroupId` | `string` | No | ID of the group the tag belongs to. |
| `tagId` | `string` | No | Unique identifier for the tag. |

### Operations

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.Tag().list()
```

#### `load(match: object, ctrl?: object)`

Load a single entity matching the given criteria. Resolves to the entity, whose record `data()` reads.

```ts
const result = await client.Tag().load({ id: 'tag_id' })
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `TagEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## TagGroupEntity

A group of tags, such as Market or Brand: list them by type, or read one.

```ts
const tag_group = client.TagGroup()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `defaultExternalTagValue` | `string \| null` | No | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `string \| null` | No | When `tagFilters` was last updated. |
| `isCommonFilter` | `boolean` | No | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `boolean` | No | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `boolean` | No | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `boolean` | No | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `boolean` | No | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `any[]` | No | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `string` | No | Name of the tag group. |
| `tagGroupId` | `string` | No | Unique identifier for the tag group. |
| `tagGroupType` | `string` | No | How tags in the group are applied. |

### Operations

#### `list(match: object, ctrl?: object)`

List entities matching the given criteria. Resolves to an array of entities, one per record.

```ts
const results = await client.TagGroup().list()
```

#### `load(match: object, ctrl?: object)`

Load a single entity matching the given criteria. Resolves to the entity, whose record `data()` reads.

```ts
const result = await client.TagGroup().load({ id: 'tag_group_id' })
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `TagGroupEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


---

## TokenEntity

Exchanges an API client ID and secret for a bearer token.

```ts
const token = client.Token()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `access_token` | `string` | Yes | Access token. |
| `client_id` | `string` | Yes | The client identifier. |
| `client_secret` | `string` | Yes | The client secret. |
| `expires_in` | `string` | Yes | Expiration date time. |
| `grant_type` | `string` | Yes | The grant type used for authentication. |
| `token_type` | `string` | Yes | Token type. |

### Operations

#### `create(data: object, ctrl?: object)`

Create a new entity with the given data. Resolves to the created entity.

```ts
const result = await client.Token().create({
  client_id: 'example_client_id',
  client_secret: 'example_client_secret',
  grant_type: 'example_grant_type',
})
```

### Common Methods

#### `data(data?: object)`

Get or set the entity data. When called with data, sets the entity's
internal data and returns the current data. When called without
arguments, returns a copy of the current data.

#### `match(match?: object)`

Get or set the entity match criteria. Works the same as `data()`.

#### `make()`

Create a new `TokenEntity` instance with the same client and
options.

#### `client()`

Return the parent `EdgetierSDK` instance.

#### `entopts()`

Return a copy of the entity options.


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

```ts
const client = new EdgetierSDK({
  feature: {
    debug: { active: true },
    idempotency: { active: true },
    metrics: { active: true },
    paging: { active: true },
    ratelimit: { active: true },
    retry: { active: true },
    secrets: { active: true },
    test: { active: true },
    timeout: { active: true },
  }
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

