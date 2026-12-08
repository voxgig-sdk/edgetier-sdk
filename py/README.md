# Edgetier Python SDK



The Python SDK for the Edgetier API — an entity-oriented client following Pythonic conventions.

The SDK exposes the API as capitalised, semantic **Entities** — for example `client.Agent()` — each
carrying a small, uniform set of operations (`list`, `load`, `create`, `update`, `remove`) instead of raw URL
paths and query strings. You work with named resources and verbs, which
keeps the cognitive load low.

> Other languages, the CLI, and MCP server live alongside this one — see
> the [top-level README](../README.md).


## Install
The package needs Python 3.10 or later.

This package is not yet published to PyPI. Install it from the GitHub
release tag (`py/vX.Y.Z`, see [Tags](https://github.com/voxgig-sdk/edgetier-sdk/tags)) or
from a source checkout:

```bash
pip install -e .
```


### On Windows

The Makefile's `clean` and `publish` recipes run Unix shell commands: on Windows, run
them from Git Bash or WSL. Its other recipes call the toolchain
directly and run from any shell, and each one names the command it runs.

## Set up with a coding agent

To add this SDK to a project with a coding agent, paste this prompt into
the agent in that project:

```text
Add the EdgeTier API SDK for Python to this project.
Install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. Its test client is `EdgetierSDK.test()`.
Write one test that builds the test client, which answers from an
in-memory mock with no network or credentials, calls one entity
operation and checks the result. Entity operations return the entity,
not plain data. Run the test until it passes.
Then show me how to build the live client with my API key.
```


## Tutorial: your first API call

This tutorial walks through creating a client, listing entities, and loading a specific record.

### 1. Create a client

```python
import os
from edgetier_sdk import EdgetierSDK

client = EdgetierSDK({
    "apikey": os.environ.get("EDGETIER_APIKEY"),
})
```

### 2. List agent records

`list()` returns a `list` of entities, one per record, and raises on
error; an entity's `data_get()` reads its record (a `dict`).

```python
try:
    agent_list = client.Agent().list()
    for agent in agent_list:
        print(agent.data_get())
except Exception as err:
    print(f"list failed: {err}")
```

### 3. Load an agent

`load()` returns the ENTITY — call data_get() for the record — and raises on error.

```python
try:
    agent = client.Agent().load({"id": "example_id"})
    print(agent.data_get())
except Exception as err:
    print(f"load failed: {err}")
```

### 4. Create and update

```python
# Create — returns the ENTITY (call data_get() for the record)
created = client.Agent().create({"externalReference": {}})

# Update — the created entity's record holds its id
client.Agent().update({"id": created.data_get()["agentId"], "email": "example_email", "externalReference": {}})

```


## Error handling

Entity operations raise on failure, so wrap them in `try` / `except`:

```python
try:
    eventwebhook_list = client.EventWebhook().list()
    print([item.data_get() for item in eventwebhook_list])
except Exception as err:
    print(f"list failed: {err}")
```

`direct()` does **not** raise — it returns the result envelope. Branch
on `ok`; on failure `status` holds the HTTP status (for error responses)
and `err` holds a transport error, so read both defensively:

```python
result = client.direct({
    "path": "/agents/{agent_id}",
    "method": "GET",
    "params": {"agent_id": "example_id"},
})

if not result["ok"]:
    print("request failed:", result.get("status"), result.get("err"))
```


## How-to guides

### Make a direct HTTP request

For endpoints not covered by entity methods:

```python
result = client.direct({
    "path": "/agents/{agent_id}",
    "method": "GET",
    "params": {"agent_id": "example"},
})

if result["ok"]:
    print(result["status"])  # 200
    print(result["data"])    # response body
else:
    # A non-2xx response carries status + data (the error body); a
    # transport-level failure carries err instead. Only one is present, so
    # read both with .get() rather than indexing a key that may be absent.
    print(result.get("status"), result.get("err"))
```

### Prepare a request without sending it

```python
# prepare() returns the fetch definition and raises on error.
fetchdef = client.prepare({
    "path": "/agents/{agent_id}",
    "method": "GET",
    "params": {"agent_id": "example"},
})

print(fetchdef["url"])
print(fetchdef["method"])
print(fetchdef["headers"])
```

### Use test mode

Create a mock client for unit testing — no server required:

```python
client = EdgetierSDK.test()

# Entity ops return the entity, and list one per record; they raise on error.
eventwebhook = client.EventWebhook().list()
# data_get() on an entity reads its mock response record
```

### Use a custom fetch function

Replace the HTTP transport with your own function:

```python
def mock_fetch(url, init):
    return {
        "status": 200,
        "statusText": "OK",
        "headers": {},
        "json": lambda: {"id": "mock01"},
    }, None

client = EdgetierSDK({
    "base": "http://localhost:8080",
    "system": {
        "fetch": mock_fetch,
    },
})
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
cd py && pytest test/
```


## Reference

### EdgetierSDK

```python
from edgetier_sdk import EdgetierSDK

client = EdgetierSDK(options)
```

Creates a new SDK client.

| Option | Type | Description |
| --- | --- | --- |
| `apikey` | `str` | API key for authentication. |
| `base` | `str` | Base URL of the API server. |
| `prefix` | `str` | URL path prefix prepended to all requests. |
| `suffix` | `str` | URL path suffix appended to all requests. |
| `headers` | `dict` | Headers sent with every request. |
| `params` | `dict` | Defaults for the path and query parameters an operation declares, keyed by the model's name or the API's: used where the call and the entity give none, and for the placeholders of a direct request's path. A parameter no operation declares is never sent. |
| `feature` | `dict` | Feature activation flags. |
| `extend` | `list` | Additional feature instances to load. |
| `system` | `dict` | System overrides, such as a custom fetch function. |
| `tls` | `dict` | Trust for the transport's TLS: `fingerprint`, the server certificate's SHA-256, bare or colon-paired, or `ca`, a PEM trusted as the authority. Verification stays on. |

### test

```python
client = EdgetierSDK.test(testopts, sdkopts)
```

Creates a test-mode client with mock transport. Both arguments may be `None`.

### EdgetierSDK methods

| Method | Signature | Description |
| --- | --- | --- |
| `options_map` | `() -> dict` | Deep copy of current SDK options. |
| `get_utility` | `() -> Utility` | Copy of the SDK utility object. |
| `prepare` | `(fetchargs) -> dict` | Build an HTTP request definition without sending. Raises on error. |
| `direct` | `(fetchargs) -> dict` | Build and send an HTTP request. Returns a result dict (branch on `ok`). |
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
| `list` | `(reqmatch, ctrl) -> list` | List entities matching the criteria, one per record. Raises on error. |
| `create` | `(reqdata, ctrl) -> any` | Create a new entity, and return it. Raises on error. |
| `update` | `(reqdata, ctrl) -> any` | Update an existing entity, and return it. Raises on error. |
| `remove` | `(reqmatch, ctrl) -> any` | Remove an entity, and return it marked as deleted. Raises on error. |
| `data_get` | `() -> dict` | Get entity data. |
| `data_set` | `(data)` | Set entity data. |
| `match_get` | `() -> dict` | Get entity match criteria. |
| `match_set` | `(match)` | Set entity match criteria. |
| `make` | `() -> Entity` | Create a new instance with the same options. |
| `get_name` | `() -> str` | Return the entity name. |

### Result shape

Entity operations return the entity, and `list` a `list` of entities, one
per record; an entity's `data_get()` reads its record (a `dict`). They raise
on error, so wrap calls in `try`/`except` to handle failures.

The `direct()` escape hatch never raises — it returns a result `dict`
you branch on via `result["ok"]`:

| Key | Type | Description |
| --- | --- | --- |
| `ok` | `bool` | `True` if the HTTP status is 2xx. |
| `status` | `int` | HTTP status code. |
| `headers` | `dict` | Response headers. |
| `data` | `any` | Parsed JSON response body. |
| `text` | `str` | Response body as received, before parsing. |

`text` is empty when the response has no body, and absent when the body is
bytes rather than text or the client is in test mode.
On error, `ok` is `False` and `err` contains the error value.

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

Create an instance: `agent = client.Agent()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `str` |  |
| `agentState` | `str \| None` |  |
| `agentStateId` | `str \| None` | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `str \| None` | Time of the latest agent state change. |
| `clientId` | `str` |  |
| `email` | `str` | Email of the agent. |
| `externalReference` | `dict` | Agent information coming from the external integration. |
| `isBot` | `bool` | Whether the agent is a bot. |
| `lastLoginDateTime` | `str \| None` | Last time the agent logged in. |
| `name` | `str \| None` | Name of the agent. |
| `tags` | `list` | Tags associated to an agent. |
| `userId` | `str \| None` |  |

#### Example: Load

```python
agent = client.Agent().load({"id": "agent_id"})
```

#### Example: List

```python
agent_list = client.Agent().list()
```

#### Example: Create

```python
agent = client.Agent().create({
    "externalReference": {},  # dict
})
```


### Contact

The customer an interaction was with: read one by its id.

Create an instance: `contact = client.Contact()`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `str` |  |
| `contactId` | `str` |  |
| `contactName` | `str \| None` | Name of the contact. |
| `emailAddress` | `str \| None` | Email address of the contact. |
| `externalReference` | `str \| None` | Reference for the contact in your own system. |
| `phoneNumber` | `str \| None` | Phone number of the contact. |

#### Example: Load

```python
contact = client.Contact().load({"id": "contact_id"})
```


### Event

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

Create an instance: `event = client.Event()`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Example: Create

```python
event = client.Event().create({
})
```


### EventWebhook

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

Create an instance: `event_webhook = client.EventWebhook()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `contactEmailAddress` | `str \| None` | Developer contact address for webhook degradations. |
| `createDateTime` | `str` | When the webhook registration was created. |
| `eventWebhookId` | `str` | Unique identifier for the webhook. |
| `isEnabled` | `bool` | Whether EdgeTier should publish to this webhook. |
| `topics` | `list` | Which events are in the subscription. |
| `updateDateTime` | `str` | When the webhook registration was last updated. |
| `url` | `str` | HTTPS endpoint that will receive broadcast events. |

#### Example: List

```python
event_webhook_list = client.EventWebhook().list()
```

#### Example: Create

```python
event_webhook = client.EventWebhook().create({
    "url": "example_url",  # str
})
```


### EventWebhookSecret

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

Create an instance: `event_webhook_secret = client.EventWebhookSecret()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `create(data)` | Create a new entity with the given data. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `str` |  |
| `createDateTime` | `str` | When the secret was created. |
| `eventWebhookId` | `str` | Identifier of the webhook the secret belongs to. |
| `eventWebhookSecretId` | `str` | Unique identifier for the secret. |
| `id` | `str` |  |
| `secretPreview` | `str` | Masked identifier for the secret: asterisks followed by its last six characters. |
| `updateDateTime` | `str` | When the secret was last updated. |

#### Example: List

```python
event_webhook_secret_list = client.EventWebhookSecret().list({"event_webhook_id": "example"})
```

#### Example: Create

```python
event_webhook_secret = client.EventWebhookSecret().create({
    "event_webhook_id": "example_event_webhook_id",  # str
})
```


### Interaction

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

Create an instance: `interaction = client.Interaction()`

#### Operations

| Method | Description |
| --- | --- |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `str` | Agent that handled the interaction. |
| `blockedDateTime` | `str` | Time at which an interaction entered a blocked or snoozed state. |
| `clientId` | `str` |  |
| `contactId` | `str` |  |
| `contentCleaned` | `str` |  |
| `contentPlain` | `str` |  |
| `endDateTime` | `str` | Time at which the interaction ended. |
| `enterQueueDateTime` | `str` | Time at which the interaction entered the queue. |
| `exitQueueDateTime` | `str` | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `externalReference` | `str` | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `handleDateTime` | `str` | Time at which the agent/bot finished handling the interaction. |
| `interactionId` | `str` |  |
| `interactionMessages` | `list` | Messages sent on an interaction. |
| `interactionMetrics` | `Any` | Metrics associated to an interaction. |
| `interactionState` | `str` |  |
| `interactionType` | `str` | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `list` | Values for interaction variables. |
| `languageIsoCode` | `str` | Language ISO code of the interaction. |
| `senderEmail` | `str` | Email address of the customer that submitted the interaction. |
| `senderName` | `str` | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `str` | Customer phone number |
| `senderReference` | `str` | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `str` | Time at which the interaction started. |
| `subject` | `str` | Email subject line or chat context. |
| `surveyedInteractionId` | `str` | For Survey interactions, parent interaction that started this survey. |
| `tags` | `dict` | Tags associated to an interaction. |
| `url` | `str` | URL from the external source. |

#### Example: Load

```python
interaction = client.Interaction().load({"id": "interaction_id"})
```

#### Example: Create

```python
interaction = client.Interaction().create({
    "externalReference": "example_externalReference",  # str
    "interactionType": "example_interactionType",  # str
    "startDateTime": "example_startDateTime",  # str
    "subject": "example_subject",  # str
    "url": "example_url",  # str
})
```


### InteractionVariable

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

Create an instance: `interaction_variable = client.InteractionVariable()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `interactionVariable` | `str` | Name of the interaction variable to save. |
| `interactionVariableId` | `str` | Unique identifier for the interaction variable |

#### Example: List

```python
interaction_variable_list = client.InteractionVariable().list()
```

#### Example: Create

```python
interaction_variable = client.InteractionVariable().create({
    "interactionVariable": "example_interactionVariable",  # str
})
```


### Recording

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

Create an instance: `recording = client.Recording()`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentChannel` | `int` | Channel number for agent audio in dual channel recordings. |
| `fileName` | `str` | Name of file on S3. |
| `languageLocale` | `str` | Optional language/locale. |
| `postTranscriptionSpeakerCorrection` | `bool` | Whether to apply post-transcription speaker correction, i.e. |
| `preferDualChannel` | `bool` | Try to transcribe as a dual channel call, if supported for the given language. |
| `region` | `str` | Region for transcription processing, e.g. |

#### Example: Create

```python
recording = client.Recording().create({
    "interaction_id": "example_interaction_id",  # str
    "fileName": "example_fileName",  # str
    "preferDualChannel": True,  # bool
})
```


### RecordingUrl

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

Create an instance: `recording_url = client.RecordingUrl()`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `expiryDateTime` | `str` | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `dict` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `str` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `str` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `str` | Presigned POST URL for uploading the file to S3. |

#### Example: Create

```python
recording_url = client.RecordingUrl().create({
    "interaction_id": "example_interaction_id",  # str
    "fileExtension": "example_fileExtension",  # str
})
```


### Tag

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

Create an instance: `tag = client.Tag()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `tag` | `str` | Name of the tag. |
| `tagGroup` | `str` | Name of the group the tag belongs to. |
| `tagGroupId` | `str` | ID of the group the tag belongs to. |
| `tagId` | `str` | Unique identifier for the tag. |

#### Example: Load

```python
tag = client.Tag().load({"id": "tag_id"})
```

#### Example: List

```python
tag_list = client.Tag().list()
```


### TagGroup

A group of tags, such as Market or Brand: list them by type, or read one.

Create an instance: `tag_group = client.TagGroup()`

#### Operations

| Method | Description |
| --- | --- |
| `list()` | List entities, optionally matching the given criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `defaultExternalTagValue` | `str \| None` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `str \| None` | When `tagFilters` was last updated. |
| `isCommonFilter` | `bool` | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `bool` | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `bool` | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `bool` | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `bool` | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `list` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `str` | Name of the tag group. |
| `tagGroupId` | `str` | Unique identifier for the tag group. |
| `tagGroupType` | `str` | How tags in the group are applied. |

#### Example: Load

```python
tag_group = client.TagGroup().load({"id": "tag_group_id"})
```

#### Example: List

```python
tag_group_list = client.TagGroup().list()
```


### Token

Exchanges an API client ID and secret for a bearer token.

Create an instance: `token = client.Token()`

#### Operations

| Method | Description |
| --- | --- |
| `create(data)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `access_token` | `str` | Access token. |
| `client_id` | `str` | The client identifier. |
| `client_secret` | `str` | The client secret. |
| `expires_in` | `str` | Expiration date time. |
| `grant_type` | `str` | The grant type used for authentication. |
| `token_type` | `str` | Token type. |

#### Example: Create

```python
token = client.Token().create({
    "client_id": "example_client_id",  # str
    "client_secret": "example_client_secret",  # str
    "grant_type": "example_grant_type",  # str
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

Features are the extension mechanism. A feature is a Python class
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

### Data as dicts

The Python SDK uses plain dicts throughout rather than typed
objects. This mirrors the dynamic nature of the API and keeps the
SDK flexible: code that works with the dicts needs no regeneration
when the API schema changes. The typed models in
`edgetier_sdk/edgetier_types.py` follow the schema only when the
SDK is regenerated.

Use `helpers.to_map()` to safely validate that a value is a dict.

### Module structure

```
py/
├── edgetier_sdk/          -- Main SDK package
│   ├── __init__.py        -- The SDK class
│   ├── config.py          -- Configuration
│   ├── schema.py          -- Generated option + entity specs
│   ├── features.py        -- Feature factory
│   ├── edgetier_types.py  -- Typed models (TypedDict)
│   ├── core/              -- Core types and context
│   ├── entity/            -- Entity implementations
│   ├── feature/           -- Feature implementations
│   └── utility/           -- Utility functions and struct library
└── test/                  -- Test suites
```

The main module is the package `edgetier_sdk`: its `__init__.py` exports the
SDK class. Import entity or utility modules directly only when needed.

### Entity state

Entity instances are stateful. After a successful `list`, the entity
stores the returned data and match criteria internally.

```python
eventwebhook = client.EventWebhook()
eventwebhook.list()

# eventwebhook.data_get() now returns the eventwebhook data from the last list
# eventwebhook.match_get() returns the last match criteria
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
