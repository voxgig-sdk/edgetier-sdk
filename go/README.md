# Edgetier Go SDK



The Go SDK for the Edgetier API — an entity-oriented client using standard Go conventions. No generics required; data flows as `map[string]any`.

It exposes the API as capitalised, semantic **Entities** — e.g. `client.Agent(nil)` — each with the same small set of operations (`List`, `Load`, `Create`, `Update`, `Remove`) instead of raw URL paths and query strings. You call meaning, not endpoints, which keeps the cognitive load low.

> Other languages, the CLI, and MCP server live alongside this one — see
> the [top-level README](../README.md).


## Install
```bash
go get github.com/voxgig-sdk/edgetier-sdk/go@latest
```

The Go module proxy resolves the version from the `go/vX.Y.Z` GitHub
release tag — see [Tags](https://github.com/voxgig-sdk/edgetier-sdk/tags) for the available versions.

To vendor from a local checkout instead, clone this repo alongside your
project and add a `replace` directive pointing at the checked-out
`go/` directory:

```bash
go mod edit -replace github.com/voxgig-sdk/edgetier-sdk/go=../edgetier-sdk/go
```


### On Windows

The Makefile's `publish` recipe runs Unix shell commands: on Windows, run
it from Git Bash or WSL. Its other recipes call the toolchain
directly and run from any shell, and each one names the command it runs.

## Set up with a coding agent

To add this SDK to a project with a coding agent, paste this prompt into
the agent in that project:

```text
Add the EdgeTier API SDK for Go to this project.
Install it with `go get github.com/voxgig-sdk/edgetier-sdk/go@latest`. Its test client is `sdk.Test()`.
Write one test that builds the test client, which answers from an
in-memory mock with no network or credentials, calls one entity
operation and checks the result. Entity operations return the entity,
not plain data. Run the test until it passes.
Then show me how to build the live client with my API key.
```


## Tutorial: your first API call

This tutorial walks through creating a client, listing entities, and loading a specific record.

### Quickstart

A complete program: create a client, then call the entity operations.
Each operation returns `(value, error)` — the value is the entity, and for
`List` a `[]any` of entities, one per record (there is no `{ok, data}`
wrapper), so check `err` and read a record through the entity's
`Data()`.

```go
package main

import (
    "fmt"
    "os"
    sdk "github.com/voxgig-sdk/edgetier-sdk/go"
)

func main() {
    client, err := sdk.NewEdgetierSDK(map[string]any{
        "apikey": os.Getenv("EDGETIER_APIKEY"),
    })
    if err != nil {
        panic(err)
    }

    // List agent records — the value is a []any of entities, one per record.
    agentList, err := client.Agent(nil).List(nil, nil)
    if err != nil {
        panic(err)
    }
    for _, item := range agentList.([]any) {
        fmt.Println(item.(sdk.Entity).Data())
    }

    // Load a single agent — the value is the entity; Data() reads its record.
    agent, err := client.Agent(nil).Load(map[string]any{"id": "example_id"}, nil)
    if err != nil {
        panic(err)
    }
    fmt.Println(agent.(sdk.Entity).Data())

    // Create a agent.
    created, err := client.Agent(nil).Create(map[string]any{"externalReference": map[string]any{}}, nil)
    if err != nil {
        panic(err)
    }
    fmt.Println(created.(sdk.Entity).Data())

    // Update a agent.
    updated, err := client.Agent(nil).Update(map[string]any{"id": "example_id", "email": "example_email", "externalReference": map[string]any{}}, nil)
    if err != nil {
        panic(err)
    }
    fmt.Println(updated.(sdk.Entity).Data())
}
```


## Error handling

Every entity operation returns `(value, error)`. Check `err` before
using the value — there is no exception to catch:

```go
eventwebhookList, err := client.EventWebhook(nil).List(nil, nil)
if err != nil {
    // handle err
    return
}
_ = eventwebhookList
```

`Direct` follows the same `(value, error)` convention:

```go
result, err := client.Direct(map[string]any{
    "path":   "/agents/{agent_id}",
    "method": "GET",
    "params": map[string]any{"agent_id": "example_id"},
})
if err != nil {
    // handle err
}
_ = result
```


## How-to guides

### Make a direct HTTP request

For endpoints not covered by entity methods:

```go
result, err := client.Direct(map[string]any{
    "path":   "/agents/{agent_id}",
    "method": "GET",
    "params": map[string]any{"agent_id": "example"},
})
if err != nil {
    panic(err)
}

if result["ok"] == true {
    fmt.Println(result["status"]) // 200
    fmt.Println(result["data"])   // response body
}
```

### Prepare a request without sending it

```go
fetchdef, err := client.Prepare(map[string]any{
    "path":   "/agents/{agent_id}",
    "method": "GET",
    "params": map[string]any{"agent_id": "example"},
})
if err != nil {
    panic(err)
}

fmt.Println(fetchdef["url"])
fmt.Println(fetchdef["method"])
fmt.Println(fetchdef["headers"])
```

### Use test mode

Create a mock client for unit testing — no server required:

```go
client := sdk.Test()

eventWebhookList, err := client.EventWebhook(nil).List(
    nil, nil,
)
if err != nil {
    panic(err)
}
// A []any of entities, one per mock record.
for _, item := range eventWebhookList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```

### Use a custom fetch function

Replace the HTTP transport with your own function:

```go
mockFetch := func(url string, init map[string]any) (map[string]any, error) {
    return map[string]any{
        "status":     200,
        "statusText": "OK",
        "headers":    map[string]any{},
        "json": (func() any)(func() any {
            return map[string]any{"id": "mock01"}
        }),
    }, nil
}

client, err := sdk.NewEdgetierSDK(map[string]any{
    "base": "http://localhost:8080",
    "system": map[string]any{
        "fetch": (func(string, map[string]any) (map[string]any, error))(mockFetch),
    },
})
if err != nil {
    panic(err)
}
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
cd go && go test ./test/...
```


## Reference

### NewEdgetierSDK

```go
func NewEdgetierSDK(options map[string]any) (*EdgetierSDK, error)
```

Creates a new SDK client.

| Option | Type | Description |
| --- | --- | --- |
| `"apikey"` | `string` | API key for authentication. |
| `"base"` | `string` | Base URL of the API server. |
| `"prefix"` | `string` | URL path prefix prepended to all requests. |
| `"suffix"` | `string` | URL path suffix appended to all requests. |
| `"headers"` | `map[string]any` | Headers sent with every request. |
| `"params"` | `map[string]any` | Defaults for the path and query parameters an operation declares, keyed by the model's name or the API's: used where the call and the entity give none, and for the placeholders of a direct request's path. A parameter no operation declares is never sent. |
| `"feature"` | `map[string]any` | Feature activation flags. |
| `"extend"` | `[]any` | Additional feature instances to load. |
| `"system"` | `map[string]any` | System overrides, such as a custom fetch function. |
| `"tls"` | `map[string]any` | Trust for the transport's TLS: `fingerprint`, the server certificate's SHA-256, bare or colon-paired, or `ca`, a PEM trusted as the authority. Verification stays on. |

### TestSDK

```go
func TestSDK(testopts map[string]any, sdkopts map[string]any) *EdgetierSDK
```

Creates a test-mode client with mock transport. Both arguments may be `nil`.

### EdgetierSDK methods

| Method | Signature | Description |
| --- | --- | --- |
| `OptionsMap` | `() map[string]any` | Deep copy of current SDK options. |
| `GetUtility` | `() *Utility` | Copy of the SDK utility object. |
| `Prepare` | `(fetchargs map[string]any) (map[string]any, error)` | Build an HTTP request definition without sending. |
| `Direct` | `(fetchargs map[string]any) (map[string]any, error)` | Build and send an HTTP request. |
| `Agent` | `(data map[string]any) EdgetierEntityBase` | Create an Agent entity instance. |
| `Contact` | `(data map[string]any) EdgetierEntityBase` | Create a Contact entity instance. |
| `Event` | `(data map[string]any) EdgetierEntityBase` | Create an Event entity instance. |
| `EventWebhook` | `(data map[string]any) EdgetierEntityBase` | Create an EventWebhook entity instance. |
| `EventWebhookSecret` | `(data map[string]any) EdgetierEntityBase` | Create an EventWebhookSecret entity instance. |
| `Interaction` | `(data map[string]any) EdgetierEntityBase` | Create an Interaction entity instance. |
| `InteractionVariable` | `(data map[string]any) EdgetierEntityBase` | Create an InteractionVariable entity instance. |
| `Recording` | `(data map[string]any) EdgetierEntityBase` | Create a Recording entity instance. |
| `RecordingUrl` | `(data map[string]any) EdgetierEntityBase` | Create a RecordingUrl entity instance. |
| `Tag` | `(data map[string]any) EdgetierEntityBase` | Create a Tag entity instance. |
| `TagGroup` | `(data map[string]any) EdgetierEntityBase` | Create a TagGroup entity instance. |
| `Token` | `(data map[string]any) EdgetierEntityBase` | Create a Token entity instance. |

### Entity interface (EdgetierEntityBase)

All entities implement the `EdgetierEntityBase` interface.

| Method | Signature | Description |
| --- | --- | --- |
| `Load` | `(reqmatch, ctrl map[string]any) (any, error)` | Load a single entity by match criteria, and return it. |
| `List` | `(reqmatch, ctrl map[string]any) (any, error)` | List entities matching the criteria, one per record. |
| `Create` | `(reqdata, ctrl map[string]any) (any, error)` | Create a new entity, and return it. |
| `Update` | `(reqdata, ctrl map[string]any) (any, error)` | Update an existing entity, and return it. |
| `Remove` | `(reqmatch, ctrl map[string]any) (any, error)` | Remove an entity, and return it marked as deleted. |
| `Data` | `(args ...any) any` | Get or set entity data. |
| `Match` | `(args ...any) any` | Get or set entity match criteria. |
| `Make` | `() Entity` | Create a new instance with the same options. |
| `GetName` | `() string` | Return the entity name. |

### Result shape

Entity operations return `(value, error)`. The `value` is the entity
itself — there is no wrapper:

| Operation | `value` |
| --- | --- |
| `Load` / `Create` / `Update` / `Remove` | the entity, whose `Data()` reads its record (`map[string]any`) |
| `List` | a `[]any` of entities, one per record |

Check `err` first, then use the value directly (or the typed
`...Typed` variants, which return the entity's model struct and a typed
slice):

    agent, err := client.Agent(nil).List(nil, nil)
    if err != nil { /* handle */ }
    // agent is a []any of entities, one per record

Only `Direct()` returns a response envelope — a `map[string]any` with
`"ok"`, `"status"`, `"headers"`, `"data"`, and `"text"` keys. `"text"` is the
response body as received, before parsing: empty when the response has no
body, and absent when the body is bytes rather than text or the client is in
test mode.

### Entities

#### Agent

| Field | Description |
| --- | --- |
| `"agentId"` |  |
| `"agentState"` |  |
| `"agentStateId"` | ID of the newly assigned agent state. |
| `"agentStateUpdateDateTime"` | Time of the latest agent state change. |
| `"clientId"` |  |
| `"email"` | Email of the agent. |
| `"externalReference"` | Agent information coming from the external integration. |
| `"isBot"` | Whether the agent is a bot. |
| `"lastLoginDateTime"` | Last time the agent logged in. |
| `"name"` | Name of the agent. |
| `"tags"` | Tags associated to an agent. |
| `"userId"` |  |

Operations: List, Load, Create, Update.

API path: `/agents`

#### Contact

| Field | Description |
| --- | --- |
| `"clientId"` |  |
| `"contactId"` |  |
| `"contactName"` | Name of the contact. |
| `"emailAddress"` | Email address of the contact. |
| `"externalReference"` | Reference for the contact in your own system. |
| `"phoneNumber"` | Phone number of the contact. |

Operations: Load.

API path: `/contacts/{contact_id}`

#### Event


Operations: Create.

API path: `/events`

#### EventWebhook

| Field | Description |
| --- | --- |
| `"contactEmailAddress"` | Developer contact address for webhook degradations. |
| `"createDateTime"` | When the webhook registration was created. |
| `"eventWebhookId"` | Unique identifier for the webhook. |
| `"isEnabled"` | Whether EdgeTier should publish to this webhook. |
| `"topics"` | Which events are in the subscription. |
| `"updateDateTime"` | When the webhook registration was last updated. |
| `"url"` | HTTPS endpoint that will receive broadcast events. |

Operations: List, Create, Update, Remove.

API path: `/event-webhooks`

#### EventWebhookSecret

| Field | Description |
| --- | --- |
| `"clientId"` |  |
| `"createDateTime"` | When the secret was created. |
| `"eventWebhookId"` | Identifier of the webhook the secret belongs to. |
| `"eventWebhookSecretId"` | Unique identifier for the secret. |
| `"id"` |  |
| `"secretPreview"` | Masked identifier for the secret: asterisks followed by its last six characters. |
| `"updateDateTime"` | When the secret was last updated. |

Operations: List, Create, Remove.

API path: `/event-webhooks/{event_webhook_id}/secrets`

#### Interaction

| Field | Description |
| --- | --- |
| `"agentId"` | Agent that handled the interaction. |
| `"blockedDateTime"` | Time at which an interaction entered a blocked or snoozed state. |
| `"clientId"` |  |
| `"contactId"` |  |
| `"contentCleaned"` |  |
| `"contentPlain"` |  |
| `"endDateTime"` | Time at which the interaction ended. |
| `"enterQueueDateTime"` | Time at which the interaction entered the queue. |
| `"exitQueueDateTime"` | Time at which the interaction exited the queue, and was routed to an agent or abandoned. |
| `"externalReference"` | JSON object containing enough information to match the interaction with the external system it is coming from. |
| `"handleDateTime"` | Time at which the agent/bot finished handling the interaction. |
| `"interactionId"` |  |
| `"interactionMessages"` | Messages sent on an interaction. |
| `"interactionMetrics"` | Metrics associated to an interaction. |
| `"interactionState"` |  |
| `"interactionType"` | Whether the interaction is a call, chat email... |
| `"interactionVariableValues"` | Values for interaction variables. |
| `"languageIsoCode"` | Language ISO code of the interaction. |
| `"senderEmail"` | Email address of the customer that submitted the interaction. |
| `"senderName"` | Name of the customer that submitted the interaction. |
| `"senderPhoneNumber"` | Customer phone number |
| `"senderReference"` | Identifier of the customer that submitted the interaction. |
| `"startDateTime"` | Time at which the interaction started. |
| `"subject"` | Email subject line or chat context. |
| `"surveyedInteractionId"` | For Survey interactions, parent interaction that started this survey. |
| `"tags"` | Tags associated to an interaction. |
| `"url"` | URL from the external source. |

Operations: Load, Create, Update.

API path: `/interactions/{interaction_id}`

#### InteractionVariable

| Field | Description |
| --- | --- |
| `"interactionVariable"` | Name of the interaction variable to save. |
| `"interactionVariableId"` | Unique identifier for the interaction variable |

Operations: List, Create.

API path: `/interactions/variables`

#### Recording

| Field | Description |
| --- | --- |
| `"agentChannel"` | Channel number for agent audio in dual channel recordings. |
| `"fileName"` | Name of file on S3. |
| `"languageLocale"` | Optional language/locale. |
| `"postTranscriptionSpeakerCorrection"` | Whether to apply post-transcription speaker correction, i.e. |
| `"preferDualChannel"` | Try to transcribe as a dual channel call, if supported for the given language. |
| `"region"` | Region for transcription processing, e.g. |

Operations: Create.

API path: `/interactions/{interaction_id}/recordings`

#### RecordingUrl

| Field | Description |
| --- | --- |
| `"expiryDateTime"` | ISO 8601 datetime when the presigned URL expires. |
| `"fields"` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `"fileExtension"` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `"fileName"` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `"url"` | Presigned POST URL for uploading the file to S3. |

Operations: Create.

API path: `/interactions/{interaction_id}/recordings/urls`

#### Tag

| Field | Description |
| --- | --- |
| `"tag"` | Name of the tag. |
| `"tagGroup"` | Name of the group the tag belongs to. |
| `"tagGroupId"` | ID of the group the tag belongs to. |
| `"tagId"` | Unique identifier for the tag. |

Operations: List, Load.

API path: `/tags`

#### TagGroup

| Field | Description |
| --- | --- |
| `"defaultExternalTagValue"` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `"filtersLastUpdateDateTime"` | When `tagFilters` was last updated. |
| `"isCommonFilter"` | Whether the tag group is shown in EdgeTier's filters by default. |
| `"isExternalEnabled"` | Whether tags from this group are sent back to the interaction's source system. |
| `"isTagGroupExternalForMessagesEnabled"` | Whether tags from this group are sent back to individual messages in the source system. |
| `"isUnaryForAgents"` | Whether an agent can have at most one tag from this group. |
| `"isUnaryForInteractions"` | Whether an interaction can have at most one tag from this group. |
| `"tagFilters"` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `"tagGroup"` | Name of the tag group. |
| `"tagGroupId"` | Unique identifier for the tag group. |
| `"tagGroupType"` | How tags in the group are applied. |

Operations: List, Load.

API path: `/tag-groups`

#### Token

| Field | Description |
| --- | --- |
| `"access_token"` | Access token. |
| `"client_id"` | The client identifier. |
| `"client_secret"` | The client secret. |
| `"expires_in"` | Expiration date time. |
| `"grant_type"` | The grant type used for authentication. |
| `"token_type"` | Token type. |

Operations: Create.

API path: `/oauth2/token`



## Entities


### Agent

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

Create an instance: `agent := client.Agent(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Load(match, ctrl)` | Load a single entity by match criteria. |
| `Create(data, ctrl)` | Create a new entity with the given data. |
| `Update(data, ctrl)` | Update an existing entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `agentId` | `string` |  |
| `agentState` | `any` |  |
| `agentStateId` | `any` | ID of the newly assigned agent state. |
| `agentStateUpdateDateTime` | `any` | Time of the latest agent state change. |
| `clientId` | `string` |  |
| `email` | `string` | Email of the agent. |
| `externalReference` | `map[string]any` | Agent information coming from the external integration. |
| `isBot` | `bool` | Whether the agent is a bot. |
| `lastLoginDateTime` | `any` | Last time the agent logged in. |
| `name` | `any` | Name of the agent. |
| `tags` | `[]any` | Tags associated to an agent. |
| `userId` | `any` |  |

#### Example: Load

```go
agent, err := client.Agent(nil).Load(map[string]any{"id": "agent_id"}, nil)
if err != nil {
    panic(err)
}
fmt.Println(agent.(sdk.Entity).Data()) // the loaded entity's record
```

#### Example: List

```go
agentList, err := client.Agent(nil).List(nil, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range agentList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```

#### Example: Create

```go
result, err := client.Agent(nil).Create(map[string]any{
    "externalReference": map[string]any{},
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### Contact

The customer an interaction was with: read one by its id.

Create an instance: `contact := client.Contact(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Load(match, ctrl)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `clientId` | `string` |  |
| `contactId` | `string` |  |
| `contactName` | `any` | Name of the contact. |
| `emailAddress` | `any` | Email address of the contact. |
| `externalReference` | `any` | Reference for the contact in your own system. |
| `phoneNumber` | `any` | Phone number of the contact. |

#### Example: Load

```go
contact, err := client.Contact(nil).Load(map[string]any{"id": "contact_id"}, nil)
if err != nil {
    panic(err)
}
fmt.Println(contact.(sdk.Entity).Data()) // the loaded entity's record
```


### Event

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

Create an instance: `event := client.Event(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Create(data, ctrl)` | Create a new entity with the given data. |

#### Example: Create

```go
result, err := client.Event(nil).Create(map[string]any{
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### EventWebhook

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

Create an instance: `eventWebhook := client.EventWebhook(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Create(data, ctrl)` | Create a new entity with the given data. |
| `Update(data, ctrl)` | Update an existing entity. |
| `Remove(match, ctrl)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `contactEmailAddress` | `any` | Developer contact address for webhook degradations. |
| `createDateTime` | `string` | When the webhook registration was created. |
| `eventWebhookId` | `string` | Unique identifier for the webhook. |
| `isEnabled` | `bool` | Whether EdgeTier should publish to this webhook. |
| `topics` | `[]any` | Which events are in the subscription. |
| `updateDateTime` | `string` | When the webhook registration was last updated. |
| `url` | `string` | HTTPS endpoint that will receive broadcast events. |

#### Example: List

```go
eventWebhookList, err := client.EventWebhook(nil).List(nil, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range eventWebhookList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```

#### Example: Create

```go
result, err := client.EventWebhook(nil).Create(map[string]any{
    "url": "example_url",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### EventWebhookSecret

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

Create an instance: `eventWebhookSecret := client.EventWebhookSecret(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Create(data, ctrl)` | Create a new entity with the given data. |
| `Remove(match, ctrl)` | Remove the matching entity. |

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

```go
eventWebhookSecretList, err := client.EventWebhookSecret(nil).List(map[string]any{"event_webhook_id": "example"}, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range eventWebhookSecretList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```

#### Example: Create

```go
result, err := client.EventWebhookSecret(nil).Create(map[string]any{
    "event_webhook_id": "example_event_webhook_id",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### Interaction

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

Create an instance: `interaction := client.Interaction(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Load(match, ctrl)` | Load a single entity by match criteria. |
| `Create(data, ctrl)` | Create a new entity with the given data. |
| `Update(data, ctrl)` | Update an existing entity. |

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
| `interactionMessages` | `[]any` | Messages sent on an interaction. |
| `interactionMetrics` | `any` | Metrics associated to an interaction. |
| `interactionState` | `string` |  |
| `interactionType` | `string` | Whether the interaction is a call, chat email... |
| `interactionVariableValues` | `[]any` | Values for interaction variables. |
| `languageIsoCode` | `string` | Language ISO code of the interaction. |
| `senderEmail` | `string` | Email address of the customer that submitted the interaction. |
| `senderName` | `string` | Name of the customer that submitted the interaction. |
| `senderPhoneNumber` | `string` | Customer phone number |
| `senderReference` | `string` | Identifier of the customer that submitted the interaction. |
| `startDateTime` | `string` | Time at which the interaction started. |
| `subject` | `string` | Email subject line or chat context. |
| `surveyedInteractionId` | `string` | For Survey interactions, parent interaction that started this survey. |
| `tags` | `map[string]any` | Tags associated to an interaction. |
| `url` | `string` | URL from the external source. |

#### Example: Load

```go
interaction, err := client.Interaction(nil).Load(map[string]any{"id": "interaction_id"}, nil)
if err != nil {
    panic(err)
}
fmt.Println(interaction.(sdk.Entity).Data()) // the loaded entity's record
```

#### Example: Create

```go
result, err := client.Interaction(nil).Create(map[string]any{
    "externalReference": "example_externalReference",
    "interactionType": "example_interactionType",
    "startDateTime": "example_startDateTime",
    "subject": "example_subject",
    "url": "example_url",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### InteractionVariable

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

Create an instance: `interactionVariable := client.InteractionVariable(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Create(data, ctrl)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `interactionVariable` | `string` | Name of the interaction variable to save. |
| `interactionVariableId` | `string` | Unique identifier for the interaction variable |

#### Example: List

```go
interactionVariableList, err := client.InteractionVariable(nil).List(nil, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range interactionVariableList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```

#### Example: Create

```go
result, err := client.InteractionVariable(nil).Create(map[string]any{
    "interactionVariable": "example_interactionVariable",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### Recording

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

Create an instance: `recording := client.Recording(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Create(data, ctrl)` | Create a new entity with the given data. |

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

```go
result, err := client.Recording(nil).Create(map[string]any{
    "interaction_id": "example_interaction_id",
    "fileName": "example_fileName",
    "preferDualChannel": true,
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### RecordingUrl

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

Create an instance: `recordingUrl := client.RecordingUrl(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Create(data, ctrl)` | Create a new entity with the given data. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `expiryDateTime` | `string` | ISO 8601 datetime when the presigned URL expires. |
| `fields` | `map[string]any` | Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields. |
| `fileExtension` | `string` | File extension of the file to be uploaded (e.g., 'mp3', 'wav'). |
| `fileName` | `string` | The file name to use when uploading (format: {interaction_id}.{file_extension}). |
| `url` | `string` | Presigned POST URL for uploading the file to S3. |

#### Example: Create

```go
result, err := client.RecordingUrl(nil).Create(map[string]any{
    "interaction_id": "example_interaction_id",
    "fileExtension": "example_fileExtension",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
```


### Tag

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

Create an instance: `tag := client.Tag(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Load(match, ctrl)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `tag` | `string` | Name of the tag. |
| `tagGroup` | `string` | Name of the group the tag belongs to. |
| `tagGroupId` | `string` | ID of the group the tag belongs to. |
| `tagId` | `string` | Unique identifier for the tag. |

#### Example: Load

```go
tag, err := client.Tag(nil).Load(map[string]any{"id": "tag_id"}, nil)
if err != nil {
    panic(err)
}
fmt.Println(tag.(sdk.Entity).Data()) // the loaded entity's record
```

#### Example: List

```go
tagList, err := client.Tag(nil).List(nil, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range tagList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```


### TagGroup

A group of tags, such as Market or Brand: list them by type, or read one.

Create an instance: `tagGroup := client.TagGroup(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `List(match, ctrl)` | List entities matching the criteria. |
| `Load(match, ctrl)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `defaultExternalTagValue` | `any` | Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group. |
| `filtersLastUpdateDateTime` | `any` | When `tagFilters` was last updated. |
| `isCommonFilter` | `bool` | Whether the tag group is shown in EdgeTier's filters by default. |
| `isExternalEnabled` | `bool` | Whether tags from this group are sent back to the interaction's source system. |
| `isTagGroupExternalForMessagesEnabled` | `bool` | Whether tags from this group are sent back to individual messages in the source system. |
| `isUnaryForAgents` | `bool` | Whether an agent can have at most one tag from this group. |
| `isUnaryForInteractions` | `bool` | Whether an interaction can have at most one tag from this group. |
| `tagFilters` | `[]any` | For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags. |
| `tagGroup` | `string` | Name of the tag group. |
| `tagGroupId` | `string` | Unique identifier for the tag group. |
| `tagGroupType` | `string` | How tags in the group are applied. |

#### Example: Load

```go
tagGroup, err := client.TagGroup(nil).Load(map[string]any{"id": "tag_group_id"}, nil)
if err != nil {
    panic(err)
}
fmt.Println(tagGroup.(sdk.Entity).Data()) // the loaded entity's record
```

#### Example: List

```go
tagGroupList, err := client.TagGroup(nil).List(nil, nil)
if err != nil {
    panic(err)
}
// A []any of entities, one per record.
for _, item := range tagGroupList.([]any) {
    fmt.Println(item.(sdk.Entity).Data())
}
```


### Token

Exchanges an API client ID and secret for a bearer token.

Create an instance: `token := client.Token(nil)`

#### Operations

| Method | Description |
| --- | --- |
| `Create(data, ctrl)` | Create a new entity with the given data. |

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

```go
result, err := client.Token(nil).Create(map[string]any{
    "client_id": "example_client_id",
    "client_secret": "example_client_secret",
    "grant_type": "example_grant_type",
}, nil)
if err != nil {
    panic(err)
}
fmt.Println(result.(sdk.Entity).Data()) // the created entity's record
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

Features are the extension mechanism. A feature implements the
`Feature` interface and provides hooks — functions keyed by pipeline
stage names.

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

### Data as maps

The Go SDK uses `map[string]any` throughout rather than typed structs.
This mirrors the dynamic nature of the API and keeps the SDK
flexible: code that works with the maps needs no regeneration when the
API schema changes. The typed models in `entity/types.go` follow the
schema only when the SDK is regenerated.

An operation returns the entity, and its `Data()` returns the record. Use
`core.ToMapAny()` to safely cast that record, or data nested in it, to
`map[string]any`: it returns `nil` for anything else, an entity included.

### Package structure

```
github.com/voxgig-sdk/edgetier-sdk/go/
├── edgetier.go        # Root package — type aliases and constructors
├── core/               # SDK core — client, types, pipeline
├── entity/             # Entity implementations
├── feature/            # Feature implementations
├── utility/            # Utility functions and struct library
└── test/               # Test suites
```

The root package (`github.com/voxgig-sdk/edgetier-sdk/go`) re-exports everything needed
for normal use. Import sub-packages only when you need specific types
like `core.ToMapAny`.

### Entity state

Entity instances are stateful. After a successful `List`, the entity
stores the returned data and match criteria internally.

```go
eventwebhook := client.EventWebhook(nil)
eventwebhook.List(nil, nil)

// eventwebhook.Data() now returns the eventwebhook data from the last list
// eventwebhook.Match() returns the last match criteria
```

Call `Make()` to create a fresh instance with the same configuration
but no stored state.

### Direct vs entity access

The entity interface handles URL construction, parameter placement,
and response parsing automatically. Use it for the operations each
entity declares.

`Direct()` gives full control over the HTTP request. Use it for
non-standard endpoints, bulk operations, or any path not modelled as
an entity. `Prepare()` builds the request without sending it — useful
for debugging or custom transport.


## Full Reference

See [REFERENCE.md](REFERENCE.md) for complete API reference
documentation including all method signatures, entity field schemas,
and detailed usage examples.
