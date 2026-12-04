# EdgeTier API

EdgeTier analyses contact-centre conversations with AI: it tags chats, calls and emails, spots emerging issues as customers report them, and scores agent performance. Its API takes in interactions, agents, call recordings and events from a client&#39;s own systems, reads contacts and tags, and manages the webhooks EdgeTier posts its events to.

## Start here

This guide introduces the API, the client libraries, and the companion tools in this repository. Start with the API capabilities, choose a client for your application, and use the linked reference when you need exact request and response details.

The selected API surface contains 12 entities and 25 HTTP routes. There are 7 SDK targets and 2 companion tools.

An entity groups related API operations. An operation can have several routes with different inputs or authentication requirements. The SDK exposes the entity and its operations using the conventions of the selected language.

## What the API provides

### [Agent](docs/api/agent.html)

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

Results: Successful Response.

SDK operations: `create`, `list`, `load`, `update`.

Key fields to recognise:

- `agentStateId`: ID of the newly assigned agent state.
- `agentStateUpdateDateTime`: Time of the latest agent state change.
- `email`: Email of the agent.
- `externalReference`: Agent information coming from the external integration.
- `isBot`: Whether the agent is a bot.

### [Contact](docs/api/contact.html)

The customer an interaction was with: read one by its id.

Results: Successful Response.

SDK operations: `load`.

Key fields to recognise:

- `contactName`: Name of the contact.
- `emailAddress`: Email address of the contact.
- `externalReference`: Reference for the contact in your own system.
- `phoneNumber`: Phone number of the contact.

### [Event](docs/api/event.html)

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

Results: Successful Response.

SDK operations: `create`.

### [EventWebhook](docs/api/event_webhook.html)

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

Results: Successful Response; Deleted. The response has no body.

SDK operations: `create`, `list`, `remove`, `update`.

Key fields to recognise:

- `contactEmailAddress`: Developer contact address for webhook degradations.
- `createDateTime`: When the webhook registration was created.
- `eventWebhookId`: Unique identifier for the webhook.
- `isEnabled`: Whether EdgeTier should publish to this webhook. Set `false` to pause delivery without deleting the webhook.
- `topics`: Which events are in the subscription. Use `&quot;*&quot;` to subscribe to everything. Each entry may contain only lowercase letters, underscores, periods and asterisks. See the Event Webhooks section for the available topics.

### [EventWebhookSecret](docs/api/event_webhook_secret.html)

A webhook&#39;s signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

Results: Successful Response; Deleted. The response has no body.

SDK operations: `create`, `list`, `remove`.

Key fields to recognise:

- `createDateTime`: When the secret was created.
- `eventWebhookId`: Identifier of the webhook the secret belongs to.
- `eventWebhookSecretId`: Unique identifier for the secret.
- `secretPreview`: Masked identifier for the secret: asterisks followed by its last six characters. Use it to tell a webhook&#39;s secrets apart.
- `updateDateTime`: When the secret was last updated.

### [Interaction](docs/api/interaction.html)

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

Results: Successful Response.

SDK operations: `create`, `load`, `update`.

Key fields to recognise:

- `agentId`: Agent that handled the interaction.
- `blockedDateTime`: Time at which an interaction entered a blocked or snoozed state.
- `endDateTime`: Time at which the interaction ended.
- `enterQueueDateTime`: Time at which the interaction entered the queue.
- `exitQueueDateTime`: Time at which the interaction exited the queue, and was routed to an agent or abandoned.

### [InteractionVariable](docs/api/interaction_variable.html)

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

Results: Successful Response.

SDK operations: `create`, `list`.

Key fields to recognise:

- `interactionVariable`: Name of the interaction variable
- `interactionVariableId`: Unique identifier for the interaction variable

### [Recording](docs/api/recording.html)

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

Results: Successful Response.

SDK operations: `create`.

Key fields to recognise:

- `agentChannel`: Channel number for agent audio in dual channel recordings.
- `fileName`: Name of the recording file on S3.
- `languageLocale`: Optional language/locale.
- `postTranscriptionSpeakerCorrection`: Whether to apply post-transcription speaker correction, that is
- `preferDualChannel`: Try to transcribe as a dual channel call, if supported for the given language.

### [RecordingUrl](docs/api/recording_url.html)

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

Results: Successful Response.

SDK operations: `create`.

Key fields to recognise:

- `expiryDateTime`: ISO 8601 datetime when the presigned URL expires.
- `fields`: Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields.
- `fileExtension`: File extension of the file to be uploaded (for example, &#39;mp3&#39;, &#39;wav&#39;).
- `fileName`: The file name to use when uploading (format: &#123;`interaction_id`&#125;.&#123;`file_extension`&#125;).
- `url`: Presigned POST URL for uploading the file to S3.

### [Tag](docs/api/tag.html)

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

Results: Successful Response.

SDK operations: `list`, `load`.

Key fields to recognise:

- `tag`: Name of the tag.
- `tagGroup`: Name of the group the tag belongs to.
- `tagGroupId`: ID of the group the tag belongs to.
- `tagId`: Unique identifier for the tag.

### [TagGroup](docs/api/tag_group.html)

A group of tags, such as Market or Brand: list them by type, or read one.

Results: Successful Response.

SDK operations: `list`, `load`.

Key fields to recognise:

- `defaultExternalTagValue`: Value sent back to the interaction&#39;s source system for this tag group when the interaction has no tag from the group. `null` if there is no default.
- `filtersLastUpdateDateTime`: When `tagFilters` was last updated. `null` if it has never been updated.
- `isCommonFilter`: Whether the tag group is shown in EdgeTier&#39;s filters by default.
- `isExternalEnabled`: Whether tags from this group are sent back to the interaction&#39;s source system. Only `AGENT` and `PHRASE_SEARCH` tag groups can enable this.
- `isTagGroupExternalForMessagesEnabled`: Whether tags from this group are sent back to individual messages in the source system.

### [Token](docs/api/token.html)

Exchanges an API client ID and secret for a bearer token.

Results: Successful Response.

SDK operations: `create`.

Key fields to recognise:

- `access_token`: Access token.
- `client_id`: The client identifier.
- `client_secret`: The client secret.
- `expires_in`: Expiration date time.
- `grant_type`: The grant type used for authentication.

### Route map

Use this map to locate a capability. Consult the entity reference before supplying request data; routes for the same operation can require different fields.

| Entity | SDK operation | HTTP route | Authentication |
| --- | --- | --- | --- |
| [Agent](docs/api/agent.html) | `create` | `POST /agents` | See reference |
| [Agent](docs/api/agent.html) | `list` | `GET /agents` | See reference |
| [Agent](docs/api/agent.html) | `load` | `GET /agents/{agent_id}` | See reference |
| [Agent](docs/api/agent.html) | `update` | `PATCH /agents/{agent_id}` | See reference |
| [Contact](docs/api/contact.html) | `load` | `GET /contacts/{contact_id}` | See reference |
| [Event](docs/api/event.html) | `create` | `POST /events` | See reference |
| [EventWebhook](docs/api/event_webhook.html) | `create` | `POST /event-webhooks` | See reference |
| [EventWebhook](docs/api/event_webhook.html) | `list` | `GET /event-webhooks` | See reference |
| [EventWebhook](docs/api/event_webhook.html) | `remove` | `DELETE /event-webhooks/{event_webhook_id}` | See reference |
| [EventWebhook](docs/api/event_webhook.html) | `update` | `PATCH /event-webhooks/{event_webhook_id}` | See reference |
| [EventWebhookSecret](docs/api/event_webhook_secret.html) | `create` | `POST /event-webhooks/{event_webhook_id}/secrets` | See reference |
| [EventWebhookSecret](docs/api/event_webhook_secret.html) | `list` | `GET /event-webhooks/{event_webhook_id}/secrets` | See reference |
| [EventWebhookSecret](docs/api/event_webhook_secret.html) | `remove` | `DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}` | See reference |
| [Interaction](docs/api/interaction.html) | `create` | `POST /interactions` | See reference |
| [Interaction](docs/api/interaction.html) | `load` | `GET /interactions/{interaction_id}` | See reference |
| [Interaction](docs/api/interaction.html) | `update` | `PATCH /interactions/{interaction_id}` | See reference |
| [InteractionVariable](docs/api/interaction_variable.html) | `create` | `POST /interactions/variables` | See reference |
| [InteractionVariable](docs/api/interaction_variable.html) | `list` | `GET /interactions/variables` | See reference |
| [Recording](docs/api/recording.html) | `create` | `POST /interactions/{interaction_id}/recordings` | See reference |
| [RecordingUrl](docs/api/recording_url.html) | `create` | `POST /interactions/{interaction_id}/recordings/urls` | See reference |
| [Tag](docs/api/tag.html) | `list` | `GET /tags` | See reference |
| [Tag](docs/api/tag.html) | `load` | `GET /tags/{tag_id}` | See reference |
| [TagGroup](docs/api/tag_group.html) | `list` | `GET /tag-groups` | See reference |
| [TagGroup](docs/api/tag_group.html) | `load` | `GET /tag-groups/{tag_group_id}` | See reference |
| [Token](docs/api/token.html) | `create` | `POST /oauth2/token` | See reference |

## Connect to the API

- REST API: `https://api.edgetier.com`
- MCP Server: `https://mcp.edgetier.com/mcp`

The default credential is sent in the `Authorization` header with the `Bearer` prefix.

Check authentication for the route you plan to call. A route that declares no authentication can be used without credentials; this does not change the requirements of other routes. Keep credentials in environment variables or a configured secret provider, and keep them out of source control and logs.

## Make a first request

1. Choose the API server and an operation that matches your task.
2. Check the operation’s required input and authentication. Use values valid for your account and environment.
3. Send one request and inspect the returned data before adding retries, concurrency, or a larger batch.

For an SDK call, install or build the chosen client, create a client instance with its documented configuration, and call the required entity operation. Language references describe the argument shape, asynchronous behaviour, and returned values.

## Choose an SDK

Choose the language already used by your application or service. The clients represent the same API model, while package setup, naming, and return types follow each language. Check the selected client’s reference and tests before integrating it into an existing application.

| Client | Repository directory | Distribution |
| --- | --- | --- |
| [Go](docs/sdks/go.html) | `go/` | Build from source |
| [Lua](docs/sdks/lua.html) | `lua/` | Build from source |
| [PHP](docs/sdks/php.html) | `php/` | Build from source |
| [Postman collections](docs/sdks/postman.html) | `postman/` | Build from source |
| [Python](docs/sdks/py.html) | `py/` | Build from source |
| [Ruby](docs/sdks/rb.html) | `rb/` | Build from source |
| [TypeScript](docs/sdks/ts.html) | `ts/` | Build from source |

Build-from-source entries are not marked as published in the project model. Follow the build instructions in that target’s README, then consume the resulting package using your language’s local dependency mechanism. Published entries give the installation command recorded for that client.

## Companion tools

These targets provide another way to use the API. Their available commands or tools can cover a smaller set of operations than the client libraries.

### [Go CLI](docs/tools/go-cli.html)

Use the command-line interface for shell-based tasks and scripts.

Repository directory: `go-cli/`. Not published. Build from the go-cli directory.


### [Go MCP server](docs/tools/go-mcp.html)

Use the MCP server to expose supported API operations to an MCP client.

Repository directory: `go-mcp/`. Not published. Build from the go-mcp directory.

- `edgetier_list`: List records for an entity. Supported entities: `agent`, `event_webhook`, `event_webhook_secret`, `interaction_variable`, `tag`, `tag_group`.
- `edgetier_load`: Load one record for an entity. Supported entities: `agent`, `contact`, `interaction`, `tag`, `tag_group`.

## Operational features

Features supply behaviour around API calls, such as request handling, diagnostics, or local testing. Inclusion in this project does not mean a feature is enabled at runtime. Check the selected SDK’s supported features and configuration defaults, then enable the behaviour your application needs.

- [`debug`](docs/features/debug.html): Request/response capture ring buffer for debugging
- [`idempotency`](docs/features/idempotency.html): Idempotency keys for safe retries of mutating operations
- [`metrics`](docs/features/metrics.html): Statistics capture: per-operation counters and latency
- [`paging`](docs/features/paging.html): Pagination signals for list operations
- [`ratelimit`](docs/features/ratelimit.html): Client-side rate limiting via a token bucket
- [`retry`](docs/features/retry.html): Automatic retry of transient failures with exponential backoff
- [`secrets`](docs/features/secrets.html): Secret access: resolve the API credential through a provider chain, and exchange a refresh token or client credentials for short-lived access tokens
- [`test`](docs/features/test.html): In-memory mock transport for testing without a live server
- [`timeout`](docs/features/timeout.html): Per-request timeout with transport abort

Start with the default client configuration. Add request limits and diagnostics as needed, test error paths, and review retry behaviour before using operations that change data. A retry can repeat an operation unless the API provides a suitable guarantee.

## Continue with the documentation

- Follow the [first-call guide](docs/guides/first-call.html) for the setup sequence.
- Read the [authentication guide](docs/guides/authentication.html) before using protected routes.
- Use the [API reference](docs/api/index.html) for request schemas, response formats, and status codes.
- Check the chosen SDK or companion tool reference for its configuration and supported operations.

