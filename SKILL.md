---
name: edgetier-sdk
description: "Call the EdgeTier API through its generated SDK in Go, Lua, PHP, Python, Ruby, TypeScript: build a client, test offline with the mock client, and use its entities (Agent, Contact, Event, EventWebhook, EventWebhookSecret, Interaction, InteractionVariable, Recording, RecordingUrl, Tag, TagGroup, Token). Use when writing or changing code that calls this API."
---

# Edgetier SDK

EdgeTier analyses contact-centre conversations with AI: it tags chats, calls and emails, spots emerging issues as customers report them, and scores agent performance. Its API takes in interactions, agents, call recordings and events from a client's own systems, reads contacts and tags, and manages the webhooks EdgeTier posts its events to.

## Set up

- Go (`go/`): install it with `go get github.com/voxgig-sdk/edgetier-sdk/go@latest`. The test client is `sdk.Test()`.
- Lua (`lua/`): install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. The test client is `sdk.test()`.
- PHP (`php/`): install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. The test client is `EdgetierSDK::test()`.
- Python (`py/`): install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. The test client is `EdgetierSDK.test()`.
- Ruby (`rb/`): install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. The test client is `EdgetierSDK.test`.
- TypeScript (`ts/`): install it from the release tag at https://github.com/voxgig-sdk/edgetier-sdk/tags. The test client is `EdgetierSDK.test()`.

## Rules

- Every entity operation returns the entity, not plain data: `list`
  returns one entity per record, and the record is read through the
  entity's data accessor.
- The test client answers from an in-memory mock, with no network and no
  credentials, so a first test needs neither.
- The client's direct method sends a request to a route no entity
  covers, and its prepare method builds the request without sending it.

## Entities

### Agent

A contact-centre agent: list agents by email or external reference, add one, read one, or change one.

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/agents` |
| `load` | GET | `/agents/{agent_id}` |
| `create` | POST | `/agents` |
| `update` | PATCH | `/agents/{agent_id}` |

### Contact

The customer an interaction was with: read one by its id.

| Operation | Method | Route |
| --- | --- | --- |
| `load` | GET | `/contacts/{contact_id}` |

### Event

One event from your own system, in your own format, for EdgeTier to map to an interaction. The Event Feed must be enabled for the account.

| Operation | Method | Route |
| --- | --- | --- |
| `create` | POST | `/events` |

### EventWebhook

An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/event-webhooks` |
| `create` | POST | `/event-webhooks` |
| `update` | PATCH | `/event-webhooks/{event_webhook_id}` |
| `remove` | DELETE | `/event-webhooks/{event_webhook_id}` |

### EventWebhookSecret

A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/event-webhooks/{event_webhook_id}/secrets` |
| `create` | POST | `/event-webhooks/{event_webhook_id}/secrets` |
| `remove` | DELETE | `/event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}` |

### Interaction

One conversation with a customer (a chat, email, call, survey, messaging or social media exchange) with its messages, tags, variables and agent: store one, read one, or change one.

| Operation | Method | Route |
| --- | --- | --- |
| `load` | GET | `/interactions/{interaction_id}` |
| `create` | POST | `/interactions` |
| `update` | PATCH | `/interactions/{interaction_id}` |

### InteractionVariable

A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/interactions/variables` |
| `create` | POST | `/interactions/variables` |

### Recording

A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.

| Operation | Method | Route |
| --- | --- | --- |
| `create` | POST | `/interactions/{interaction_id}/recordings` |

### RecordingUrl

A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.

| Operation | Method | Route |
| --- | --- | --- |
| `create` | POST | `/interactions/{interaction_id}/recordings/urls` |

### Tag

A label in a tag group, applied to interactions and agents: list them by group or type, or read one.

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/tags` |
| `load` | GET | `/tags/{tag_id}` |

### TagGroup

A group of tags, such as Market or Brand: list them by type, or read one.

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/tag-groups` |
| `load` | GET | `/tag-groups/{tag_group_id}` |

### Token

Exchanges an API client ID and secret for a bearer token.

| Operation | Method | Route |
| --- | --- | --- |
| `create` | POST | `/oauth2/token` |

## Reference

Each language directory holds its own README.md, REFERENCE.md and SKILL.md.
