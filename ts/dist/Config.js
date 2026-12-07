"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FEATURE_PLUGINS = exports.config = void 0;
const DebugFeature_1 = require("./feature/debug/DebugFeature");
const IdempotencyFeature_1 = require("./feature/idempotency/IdempotencyFeature");
const MetricsFeature_1 = require("./feature/metrics/MetricsFeature");
const PagingFeature_1 = require("./feature/paging/PagingFeature");
const RatelimitFeature_1 = require("./feature/ratelimit/RatelimitFeature");
const RetryFeature_1 = require("./feature/retry/RetryFeature");
const SecretsFeature_1 = require("./feature/secrets/SecretsFeature");
const TestFeature_1 = require("./feature/test/TestFeature");
const TimeoutFeature_1 = require("./feature/timeout/TimeoutFeature");
const FEATURE_CLASS = {
    debug: DebugFeature_1.DebugFeature,
    idempotency: IdempotencyFeature_1.IdempotencyFeature,
    metrics: MetricsFeature_1.MetricsFeature,
    paging: PagingFeature_1.PagingFeature,
    ratelimit: RatelimitFeature_1.RatelimitFeature,
    retry: RetryFeature_1.RetryFeature,
    secrets: SecretsFeature_1.SecretsFeature,
    test: TestFeature_1.TestFeature,
    timeout: TimeoutFeature_1.TimeoutFeature,
};
const FEATURE_PLUGINS = {};
exports.FEATURE_PLUGINS = FEATURE_PLUGINS;
class Config {
    makeFeature(fn) {
        const fc = FEATURE_CLASS[fn];
        const fi = new fc();
        return fi;
    }
    // False for a feature added at runtime via options.extend (station's
    // adopt path) - the constructor uses this to skip makeFeature for names
    // no generated class backs.
    hasFeature(fn) {
        return null != FEATURE_CLASS[fn];
    }
    main = {
        name: 'Edgetier',
        slug: "edgetier",
        version: "0.0.1",
        target: "ts",
    };
    feature = {
        debug: {
            "options": {
                "active": false,
                "max": 100,
                "redact": [
                    "authorization",
                    "cookie",
                    "set-cookie",
                    "api-key",
                    "apikey",
                    "x-api-key",
                    "idempotency-key"
                ],
                "trace": false
            },
            "optspec": {
                "now": "`$FUNCTION`",
                "onEntry": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "none"
        },
        idempotency: {
            "options": {
                "active": false,
                "header": "Idempotency-Key",
                "methods": [
                    "POST",
                    "PUT",
                    "PATCH",
                    "DELETE"
                ],
                "ops": [
                    "create",
                    "update",
                    "remove"
                ]
            },
            "optspec": {
                "keygen": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "none"
        },
        metrics: {
            "options": {
                "active": false
            },
            "optspec": {
                "now": "`$FUNCTION`",
                "sink": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "none"
        },
        paging: {
            "options": {
                "active": false,
                "afterVar": "after",
                "cursorParam": "cursor",
                "firstVar": "first",
                "limitParam": "limit",
                "next": "auto",
                "pageParam": "page",
                "startPage": 1
            },
            "optspec": {
                "limit": "`$NUMBER`",
                "ops": "`$LIST`"
            },
            "strict": true,
            "transport": "none"
        },
        ratelimit: {
            "options": {
                "active": false,
                "rate": 5
            },
            "optspec": {
                "burst": "`$NUMBER`",
                "now": "`$FUNCTION`",
                "sleep": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "wrap"
        },
        retry: {
            "options": {
                "active": false,
                "factor": 2,
                "maxDelay": 2000,
                "minDelay": 50,
                "retries": 2,
                "statuses": [
                    408,
                    425,
                    429,
                    500,
                    502,
                    503,
                    504
                ]
            },
            "optspec": {
                "jitter": "`$BOOLEAN`",
                "sleep": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "wrap"
        },
        secrets: {
            "options": {
                "active": false,
                "cache": true,
                "exchange": {
                    "active": false,
                    "clientid": "",
                    "clientsecret": "",
                    "grant": "refresh_token",
                    "method": "POST",
                    "path": "auth/token",
                    "redirect": "refuse",
                    "refresh": "",
                    "request": "refresh_token",
                    "response": "access_token",
                    "retries": 1,
                    "scope": "",
                    "statuses": [
                        401
                    ],
                    "url": ""
                },
                "name": "apikey",
                "providers": []
            },
            "optspec": {
                "exchange": {
                    "`$OPEN`": true,
                    "url": [
                        "`$NOF`",
                        {
                            "min": 1
                        },
                        [
                            "`$EXACT`",
                            ""
                        ],
                        [
                            "`$LIKE`",
                            "^[Hh][Tt][Tt][Pp][Ss]?://[^/?#]"
                        ],
                        "`$NIL`"
                    ]
                }
            },
            "strict": true,
            "transport": "wrap"
        },
        test: {
            "options": {
                "active": false
            },
            "optspec": {
                "entity": "`$MAP`",
                "net": "`$MAP`"
            },
            "strict": true,
            "transport": "base"
        },
        timeout: {
            "options": {
                "active": false,
                "ms": 30000
            },
            "optspec": {
                "clearTimer": "`$FUNCTION`",
                "now": "`$FUNCTION`",
                "setTimer": "`$FUNCTION`"
            },
            "strict": true,
            "transport": "wrap"
        },
    };
    options = {
        base: "https://api.edgetier.com",
        auth: {
            prefix: 'Bearer',
        },
        headers: {
            "content-type": "application/json"
        },
        entity: {
            agent: {},
            contact: {},
            event: {},
            event_webhook: {},
            event_webhook_secret: {},
            interaction: {},
            interaction_variable: {},
            recording: {},
            recording_url: {},
            tag: {},
            tag_group: {},
            token: {},
        }
    };
    entity = {
        "agent": {
            "fields": [
                {
                    "name": "agentId",
                    "title": "Agent Id",
                    "type": "`$STRING`",
                    "op": {
                        "list": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "format": "uuid"
                },
                {
                    "name": "agentState",
                    "title": "Agent State",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ]
                },
                {
                    "name": "agentStateId",
                    "title": "Agent State Id",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "ID of the newly assigned agent state."
                },
                {
                    "name": "agentStateUpdateDateTime",
                    "title": "Agent State Update Date Time",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Time of the latest agent state change.",
                    "format": "date-time"
                },
                {
                    "name": "clientId",
                    "title": "Client Id",
                    "type": "`$STRING`",
                    "op": {
                        "list": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "format": "uuid"
                },
                {
                    "name": "email",
                    "title": "Email",
                    "type": "`$STRING`",
                    "op": {
                        "list": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "Email of the agent.",
                    "format": "email"
                },
                {
                    "name": "externalReference",
                    "title": "External Reference",
                    "type": "`$OBJECT`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$OBJECT`"
                        },
                        "list": {
                            "req": true,
                            "type": "`$OBJECT`"
                        }
                    },
                    "short": "Agent information coming from the external integration."
                },
                {
                    "name": "isBot",
                    "title": "Is Bot",
                    "type": "`$BOOLEAN`",
                    "short": "Whether the agent is a bot."
                },
                {
                    "name": "lastLoginDateTime",
                    "title": "Last Login Date Time",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Last time the agent logged in.",
                    "format": "date-time"
                },
                {
                    "name": "name",
                    "title": "Name",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Name of the agent."
                },
                {
                    "name": "tags",
                    "title": "Tags",
                    "type": "`$ARRAY`",
                    "short": "Tags associated to an agent."
                },
                {
                    "name": "userId",
                    "title": "User Id",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ]
                }
            ],
            "id": {
                "field": "agentId",
                "name": "id"
            },
            "name": "agent",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/agents",
                            "segments": [
                                {
                                    "lit": "agents"
                                }
                            ],
                            "parts": [
                                "agents"
                            ],
                            "rename": {},
                            "transform": {
                                "req": {
                                    "email": "`reqdata.email`",
                                    "externalReference": "`reqdata.external_reference`",
                                    "name": "`reqdata.name`",
                                    "tags": "`reqdata.tag`"
                                },
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "agentId"
                            }
                        }
                    ]
                },
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/agents",
                            "segments": [
                                {
                                    "lit": "agents"
                                }
                            ],
                            "parts": [
                                "agents"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body.items`"
                            },
                            "args": {
                                "query": [
                                    {
                                        "name": "cursor",
                                        "orig": "cursor",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "email",
                                        "orig": "email",
                                        "type": "`$STRING`",
                                        "kind": "query",
                                        "field": true
                                    },
                                    {
                                        "name": "external_reference",
                                        "orig": "external_reference",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "interaction_end_date_time",
                                        "orig": "interaction_end_date_time",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "interaction_start_date_time",
                                        "orig": "interaction_start_date_time",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "limit",
                                        "orig": "limit",
                                        "type": "`$INTEGER`",
                                        "kind": "query",
                                        "example": 10
                                    },
                                    {
                                        "name": "order_by",
                                        "orig": "order_by",
                                        "type": "`$STRING`",
                                        "kind": "query",
                                        "example": "email.asc"
                                    }
                                ]
                            },
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "agentId"
                            }
                        }
                    ]
                },
                "load": {
                    "input": "data",
                    "name": "load",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/agents/{agent_id}",
                            "segments": [
                                {
                                    "lit": "agents"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "agents",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "agent_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "agent_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "agentId"
                            }
                        }
                    ]
                },
                "update": {
                    "input": "data",
                    "name": "update",
                    "points": [
                        {
                            "kind": "http",
                            "method": "PATCH",
                            "orig": "/agents/{agent_id}",
                            "segments": [
                                {
                                    "lit": "agents"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "agents",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "agent_id": "id"
                                }
                            },
                            "transform": {
                                "req": {
                                    "email": "`reqdata.email`",
                                    "externalReference": "`reqdata.external_reference`",
                                    "name": "`reqdata.name`",
                                    "tags": "`reqdata.tag`"
                                },
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "agent_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "agentId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "contact": {
            "fields": [
                {
                    "name": "clientId",
                    "title": "Client Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "contactId",
                    "title": "Contact Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "contactName",
                    "title": "Contact Name",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Name of the contact."
                },
                {
                    "name": "emailAddress",
                    "title": "Email Address",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Email address of the contact."
                },
                {
                    "name": "externalReference",
                    "title": "External Reference",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Reference for the contact in your own system."
                },
                {
                    "name": "phoneNumber",
                    "title": "Phone Number",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Phone number of the contact."
                }
            ],
            "id": {
                "field": "contactId",
                "name": "id"
            },
            "name": "contact",
            "op": {
                "load": {
                    "input": "data",
                    "name": "load",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/contacts/{contact_id}",
                            "segments": [
                                {
                                    "lit": "contacts"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "contacts",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "contact_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "contact_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "contactId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "event": {
            "fields": [],
            "name": "event",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/events",
                            "segments": [
                                {
                                    "lit": "events"
                                }
                            ],
                            "parts": [
                                "events"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "event_webhook": {
            "fields": [
                {
                    "name": "contactEmailAddress",
                    "title": "Contact Email Address",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Developer contact address for webhook degradations.",
                    "format": "email"
                },
                {
                    "name": "createDateTime",
                    "title": "Create Date Time",
                    "type": "`$STRING`",
                    "short": "When the webhook registration was created.",
                    "format": "date-time"
                },
                {
                    "name": "eventWebhookId",
                    "title": "Event Webhook Id",
                    "type": "`$STRING`",
                    "short": "Unique identifier for the webhook.",
                    "format": "uuid"
                },
                {
                    "name": "isEnabled",
                    "title": "Is Enabled",
                    "type": "`$BOOLEAN`",
                    "short": "Whether EdgeTier should publish to this webhook."
                },
                {
                    "name": "topics",
                    "title": "Topics",
                    "type": "`$ARRAY`",
                    "short": "Which events are in the subscription."
                },
                {
                    "name": "updateDateTime",
                    "title": "Update Date Time",
                    "type": "`$STRING`",
                    "short": "When the webhook registration was last updated.",
                    "format": "date-time"
                },
                {
                    "name": "url",
                    "title": "Url",
                    "type": "`$STRING`",
                    "req": true,
                    "op": {
                        "list": {
                            "type": "`$STRING`"
                        },
                        "update": {
                            "type": "`$STRING`"
                        }
                    },
                    "short": "HTTPS endpoint that will receive broadcast events.",
                    "format": "uri"
                }
            ],
            "id": {
                "field": "eventWebhookId",
                "name": "id"
            },
            "name": "event_webhook",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/event-webhooks",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                }
                            ],
                            "parts": [
                                "event-webhooks"
                            ],
                            "rename": {},
                            "transform": {
                                "req": {
                                    "contactEmailAddress": "`reqdata.contact_email_address`",
                                    "isEnabled": "`reqdata.is_enabled`",
                                    "topics": "`reqdata.topic`",
                                    "url": "`reqdata.url`"
                                },
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "eventWebhookId"
                            }
                        }
                    ]
                },
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/event-webhooks",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                }
                            ],
                            "parts": [
                                "event-webhooks"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body.items`"
                            },
                            "args": {
                                "query": [
                                    {
                                        "name": "cursor",
                                        "orig": "cursor",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "limit",
                                        "orig": "limit",
                                        "type": "`$INTEGER`",
                                        "kind": "query",
                                        "example": 10
                                    }
                                ]
                            },
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "eventWebhookId"
                            }
                        }
                    ]
                },
                "remove": {
                    "input": "data",
                    "name": "remove",
                    "points": [
                        {
                            "kind": "http",
                            "method": "DELETE",
                            "orig": "/event-webhooks/{event_webhook_id}",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "event-webhooks",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "event_webhook_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "event_webhook_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "alias": {
                                "id": "eventWebhookId"
                            }
                        }
                    ]
                },
                "update": {
                    "input": "data",
                    "name": "update",
                    "points": [
                        {
                            "kind": "http",
                            "method": "PATCH",
                            "orig": "/event-webhooks/{event_webhook_id}",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "event-webhooks",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "event_webhook_id": "id"
                                }
                            },
                            "transform": {
                                "req": {
                                    "contactEmailAddress": "`reqdata.contact_email_address`",
                                    "isEnabled": "`reqdata.is_enabled`",
                                    "topics": "`reqdata.topic`",
                                    "url": "`reqdata.url`"
                                },
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "event_webhook_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "eventWebhookId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "event_webhook_secret": {
            "fields": [
                {
                    "name": "clientId",
                    "title": "Client Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "createDateTime",
                    "title": "Create Date Time",
                    "type": "`$STRING`",
                    "short": "When the secret was created.",
                    "format": "date-time"
                },
                {
                    "name": "eventWebhookId",
                    "title": "Event Webhook Id",
                    "type": "`$STRING`",
                    "short": "Identifier of the webhook the secret belongs to.",
                    "format": "uuid"
                },
                {
                    "name": "eventWebhookSecretId",
                    "title": "Event Webhook Secret Id",
                    "type": "`$STRING`",
                    "short": "Unique identifier for the secret.",
                    "format": "uuid"
                },
                {
                    "name": "id",
                    "title": "Id",
                    "type": "`$STRING`"
                },
                {
                    "name": "secretPreview",
                    "title": "Secret Preview",
                    "type": "`$STRING`",
                    "short": "Masked identifier for the secret: asterisks followed by its last six characters."
                },
                {
                    "name": "updateDateTime",
                    "title": "Update Date Time",
                    "type": "`$STRING`",
                    "short": "When the secret was last updated.",
                    "format": "date-time"
                }
            ],
            "id": {
                "field": "id",
                "name": "id"
            },
            "name": "event_webhook_secret",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/event-webhooks/{event_webhook_id}/secrets",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                },
                                {
                                    "var": "event_webhook_id"
                                },
                                {
                                    "lit": "secrets"
                                }
                            ],
                            "parts": [
                                "event-webhooks",
                                "{event_webhook_id}",
                                "secrets"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "event_webhook_id",
                                        "orig": "event_webhook_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "event_webhook_id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                },
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/event-webhooks/{event_webhook_id}/secrets",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                },
                                {
                                    "var": "event_webhook_id"
                                },
                                {
                                    "lit": "secrets"
                                }
                            ],
                            "parts": [
                                "event-webhooks",
                                "{event_webhook_id}",
                                "secrets"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "event_webhook_id",
                                        "orig": "event_webhook_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "event_webhook_id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                },
                "remove": {
                    "input": "data",
                    "name": "remove",
                    "points": [
                        {
                            "kind": "http",
                            "method": "DELETE",
                            "orig": "/event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}",
                            "segments": [
                                {
                                    "lit": "event-webhooks"
                                },
                                {
                                    "var": "event_webhook_id"
                                },
                                {
                                    "lit": "secrets"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "event-webhooks",
                                "{event_webhook_id}",
                                "secrets",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "event_webhook_secret_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "event_webhook_id",
                                        "orig": "event_webhook_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    },
                                    {
                                        "name": "id",
                                        "orig": "event_webhook_secret_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "event_webhook_id",
                                    "id"
                                ]
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": [
                    [
                        "$.main.kit.entity.event_webhook"
                    ]
                ]
            }
        },
        "interaction": {
            "fields": [
                {
                    "name": "agentId",
                    "title": "Agent Id",
                    "type": "`$STRING`",
                    "short": "Agent that handled the interaction.",
                    "format": "uuid"
                },
                {
                    "name": "blockedDateTime",
                    "title": "Blocked Date Time",
                    "type": "`$STRING`",
                    "short": "Time at which an interaction entered a blocked or snoozed state.",
                    "format": "date-time"
                },
                {
                    "name": "clientId",
                    "title": "Client Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "contactId",
                    "title": "Contact Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "contentCleaned",
                    "title": "Content Cleaned",
                    "type": "`$STRING`"
                },
                {
                    "name": "contentPlain",
                    "title": "Content Plain",
                    "type": "`$STRING`"
                },
                {
                    "name": "endDateTime",
                    "title": "End Date Time",
                    "type": "`$STRING`",
                    "short": "Time at which the interaction ended.",
                    "format": "date-time"
                },
                {
                    "name": "enterQueueDateTime",
                    "title": "Enter Queue Date Time",
                    "type": "`$STRING`",
                    "short": "Time at which the interaction entered the queue.",
                    "format": "date-time"
                },
                {
                    "name": "exitQueueDateTime",
                    "title": "Exit Queue Date Time",
                    "type": "`$STRING`",
                    "short": "Time at which the interaction exited the queue, and was routed to an agent or abandoned.",
                    "format": "date-time"
                },
                {
                    "name": "externalReference",
                    "title": "External Reference",
                    "type": "`$STRING`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "JSON object containing enough information to match the interaction with the external system it is coming from."
                },
                {
                    "name": "handleDateTime",
                    "title": "Handle Date Time",
                    "type": "`$STRING`",
                    "short": "Time at which the agent/bot finished handling the interaction.",
                    "format": "date-time"
                },
                {
                    "name": "interactionId",
                    "title": "Interaction Id",
                    "type": "`$STRING`",
                    "format": "uuid"
                },
                {
                    "name": "interactionMessages",
                    "title": "Interaction Messages",
                    "type": "`$ARRAY`",
                    "short": "Messages sent on an interaction."
                },
                {
                    "name": "interactionMetrics",
                    "title": "Interaction Metrics",
                    "type": "`$ANY`",
                    "short": "Metrics associated to an interaction."
                },
                {
                    "name": "interactionState",
                    "title": "Interaction State",
                    "type": "`$STRING`"
                },
                {
                    "name": "interactionType",
                    "title": "Interaction Type",
                    "type": "`$STRING`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "Whether the interaction is a call, chat email..."
                },
                {
                    "name": "interactionVariableValues",
                    "title": "Interaction Variable Values",
                    "type": "`$ARRAY`",
                    "short": "Values for interaction variables."
                },
                {
                    "name": "languageIsoCode",
                    "title": "Language Iso Code",
                    "type": "`$STRING`",
                    "short": "Language ISO code of the interaction."
                },
                {
                    "name": "senderEmail",
                    "title": "Sender Email",
                    "type": "`$STRING`",
                    "short": "Email address of the customer that submitted the interaction."
                },
                {
                    "name": "senderName",
                    "title": "Sender Name",
                    "type": "`$STRING`",
                    "short": "Name of the customer that submitted the interaction."
                },
                {
                    "name": "senderPhoneNumber",
                    "title": "Sender Phone Number",
                    "type": "`$STRING`",
                    "short": "Customer phone number"
                },
                {
                    "name": "senderReference",
                    "title": "Sender Reference",
                    "type": "`$STRING`",
                    "short": "Identifier of the customer that submitted the interaction."
                },
                {
                    "name": "startDateTime",
                    "title": "Start Date Time",
                    "type": "`$STRING`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "Time at which the interaction started.",
                    "format": "date-time"
                },
                {
                    "name": "subject",
                    "title": "Subject",
                    "type": "`$STRING`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "Email subject line or chat context."
                },
                {
                    "name": "surveyedInteractionId",
                    "title": "Surveyed Interaction Id",
                    "type": "`$STRING`",
                    "short": "For Survey interactions, parent interaction that started this survey.",
                    "format": "uuid"
                },
                {
                    "name": "tags",
                    "title": "Tags",
                    "type": "`$OBJECT`",
                    "short": "Tags associated to an interaction."
                },
                {
                    "name": "url",
                    "title": "Url",
                    "type": "`$STRING`",
                    "op": {
                        "create": {
                            "req": true,
                            "type": "`$STRING`"
                        }
                    },
                    "short": "URL from the external source."
                }
            ],
            "id": {
                "field": "interactionId",
                "name": "id"
            },
            "name": "interaction",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/interactions",
                            "segments": [
                                {
                                    "lit": "interactions"
                                }
                            ],
                            "parts": [
                                "interactions"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "interactionId"
                            }
                        }
                    ]
                },
                "load": {
                    "input": "data",
                    "name": "load",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/interactions/{interaction_id}",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "interaction_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "interaction_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "interactionId"
                            }
                        }
                    ]
                },
                "update": {
                    "input": "data",
                    "name": "update",
                    "points": [
                        {
                            "kind": "http",
                            "method": "PATCH",
                            "orig": "/interactions/{interaction_id}",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "interaction_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "interaction_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "interactionId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "interaction_variable": {
            "fields": [
                {
                    "name": "interactionVariable",
                    "title": "Interaction Variable",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Name of the interaction variable to save."
                },
                {
                    "name": "interactionVariableId",
                    "title": "Interaction Variable Id",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Unique identifier for the interaction variable",
                    "format": "uuid"
                }
            ],
            "name": "interaction_variable",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/interactions/variables",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "lit": "variables"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "variables"
                            ],
                            "rename": {},
                            "transform": {
                                "req": {
                                    "interactionVariable": "`reqdata.interaction_variable`"
                                },
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                },
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/interactions/variables",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "lit": "variables"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "variables"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body.items`"
                            },
                            "args": {
                                "query": [
                                    {
                                        "name": "interaction_variable",
                                        "orig": "interaction_variable",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    }
                                ]
                            },
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "recording": {
            "fields": [
                {
                    "name": "agentChannel",
                    "title": "Agent Channel",
                    "type": "`$INTEGER`",
                    "short": "Channel number for agent audio in dual channel recordings."
                },
                {
                    "name": "fileName",
                    "title": "File Name",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Name of file on S3."
                },
                {
                    "name": "languageLocale",
                    "title": "Language Locale",
                    "type": "`$STRING`",
                    "short": "Optional language/locale."
                },
                {
                    "name": "postTranscriptionSpeakerCorrection",
                    "title": "Post Transcription Speaker Correction",
                    "type": "`$BOOLEAN`",
                    "short": "Whether to apply post-transcription speaker correction, i.e."
                },
                {
                    "name": "preferDualChannel",
                    "title": "Prefer Dual Channel",
                    "type": "`$BOOLEAN`",
                    "req": true,
                    "short": "Try to transcribe as a dual channel call, if supported for the given language."
                },
                {
                    "name": "region",
                    "title": "Region",
                    "type": "`$STRING`",
                    "short": "Region for transcription processing, e.g."
                }
            ],
            "name": "recording",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/interactions/{interaction_id}/recordings",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "var": "interaction_id"
                                },
                                {
                                    "lit": "recordings"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "{interaction_id}",
                                "recordings"
                            ],
                            "rename": {},
                            "transform": {
                                "req": {
                                    "agentChannel": "`reqdata.agent_channel`",
                                    "fileName": "`reqdata.file_name`",
                                    "languageLocale": "`reqdata.language_locale`",
                                    "postTranscriptionSpeakerCorrection": "`reqdata.post_transcription_speaker_correction`",
                                    "preferDualChannel": "`reqdata.prefer_dual_channel`",
                                    "region": "`reqdata.region`"
                                },
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "interaction_id",
                                        "orig": "interaction_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "interaction_id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": [
                    [
                        "$.main.kit.entity.interaction"
                    ]
                ]
            }
        },
        "recording_url": {
            "fields": [
                {
                    "name": "expiryDateTime",
                    "title": "Expiry Date Time",
                    "type": "`$STRING`",
                    "short": "ISO 8601 datetime when the presigned URL expires.",
                    "format": "date-time"
                },
                {
                    "name": "fields",
                    "title": "Fields",
                    "type": "`$OBJECT`",
                    "short": "Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields."
                },
                {
                    "name": "fileExtension",
                    "title": "File Extension",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "File extension of the file to be uploaded (e.g., 'mp3', 'wav')."
                },
                {
                    "name": "fileName",
                    "title": "File Name",
                    "type": "`$STRING`",
                    "short": "The file name to use when uploading (format: {interaction_id}.{file_extension})."
                },
                {
                    "name": "url",
                    "title": "Url",
                    "type": "`$STRING`",
                    "short": "Presigned POST URL for uploading the file to S3."
                }
            ],
            "name": "recording_url",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/interactions/{interaction_id}/recordings/urls",
                            "segments": [
                                {
                                    "lit": "interactions"
                                },
                                {
                                    "var": "interaction_id"
                                },
                                {
                                    "lit": "recordings"
                                },
                                {
                                    "lit": "urls"
                                }
                            ],
                            "parts": [
                                "interactions",
                                "{interaction_id}",
                                "recordings",
                                "urls"
                            ],
                            "rename": {},
                            "transform": {
                                "req": {
                                    "fileExtension": "`reqdata.file_extension`"
                                },
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "interaction_id",
                                        "orig": "interaction_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "interaction_id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": [
                    [
                        "$.main.kit.entity.interaction"
                    ]
                ]
            }
        },
        "tag": {
            "fields": [
                {
                    "name": "tag",
                    "title": "Tag",
                    "type": "`$STRING`",
                    "short": "Name of the tag."
                },
                {
                    "name": "tagGroup",
                    "title": "Tag Group",
                    "type": "`$STRING`",
                    "short": "Name of the group the tag belongs to."
                },
                {
                    "name": "tagGroupId",
                    "title": "Tag Group Id",
                    "type": "`$STRING`",
                    "short": "ID of the group the tag belongs to.",
                    "format": "uuid"
                },
                {
                    "name": "tagId",
                    "title": "Tag Id",
                    "type": "`$STRING`",
                    "short": "Unique identifier for the tag.",
                    "format": "uuid"
                }
            ],
            "id": {
                "field": "tagId",
                "name": "id"
            },
            "name": "tag",
            "op": {
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/tags",
                            "segments": [
                                {
                                    "lit": "tags"
                                }
                            ],
                            "parts": [
                                "tags"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body.items`"
                            },
                            "args": {
                                "query": [
                                    {
                                        "name": "cursor",
                                        "orig": "cursor",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "limit",
                                        "orig": "limit",
                                        "type": "`$INTEGER`",
                                        "kind": "query",
                                        "example": 10
                                    },
                                    {
                                        "name": "tag_group_id",
                                        "orig": "tag_group_id",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "tag_group_type",
                                        "orig": "tag_group_type",
                                        "type": "`$ARRAY`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "tag_id",
                                        "orig": "tag_id",
                                        "type": "`$ARRAY`",
                                        "kind": "query"
                                    }
                                ]
                            },
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "tagId"
                            }
                        }
                    ]
                },
                "load": {
                    "input": "data",
                    "name": "load",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/tags/{tag_id}",
                            "segments": [
                                {
                                    "lit": "tags"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "tags",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "tag_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "tag_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "tagId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "tag_group": {
            "fields": [
                {
                    "name": "defaultExternalTagValue",
                    "title": "Default External Tag Value",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group."
                },
                {
                    "name": "filtersLastUpdateDateTime",
                    "title": "Filters Last Update Date Time",
                    "type": [
                        "`$ONE`",
                        [
                            "`$STRING`",
                            "`$NULL`"
                        ]
                    ],
                    "short": "When `tagFilters` was last updated.",
                    "format": "date-time"
                },
                {
                    "name": "isCommonFilter",
                    "title": "Is Common Filter",
                    "type": "`$BOOLEAN`",
                    "short": "Whether the tag group is shown in EdgeTier's filters by default."
                },
                {
                    "name": "isExternalEnabled",
                    "title": "Is External Enabled",
                    "type": "`$BOOLEAN`",
                    "short": "Whether tags from this group are sent back to the interaction's source system."
                },
                {
                    "name": "isTagGroupExternalForMessagesEnabled",
                    "title": "Is Tag Group External For Messages Enabled",
                    "type": "`$BOOLEAN`",
                    "short": "Whether tags from this group are sent back to individual messages in the source system."
                },
                {
                    "name": "isUnaryForAgents",
                    "title": "Is Unary For Agents",
                    "type": "`$BOOLEAN`",
                    "short": "Whether an agent can have at most one tag from this group."
                },
                {
                    "name": "isUnaryForInteractions",
                    "title": "Is Unary For Interactions",
                    "type": "`$BOOLEAN`",
                    "short": "Whether an interaction can have at most one tag from this group."
                },
                {
                    "name": "tagFilters",
                    "title": "Tag Filters",
                    "type": "`$ARRAY`",
                    "short": "For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags."
                },
                {
                    "name": "tagGroup",
                    "title": "Tag Group",
                    "type": "`$STRING`",
                    "short": "Name of the tag group."
                },
                {
                    "name": "tagGroupId",
                    "title": "Tag Group Id",
                    "type": "`$STRING`",
                    "short": "Unique identifier for the tag group.",
                    "format": "uuid"
                },
                {
                    "name": "tagGroupType",
                    "title": "Tag Group Type",
                    "type": "`$STRING`",
                    "short": "How tags in the group are applied."
                }
            ],
            "id": {
                "field": "tagGroupId",
                "name": "id"
            },
            "name": "tag_group",
            "op": {
                "list": {
                    "input": "data",
                    "name": "list",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/tag-groups",
                            "segments": [
                                {
                                    "lit": "tag-groups"
                                }
                            ],
                            "parts": [
                                "tag-groups"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body.items`"
                            },
                            "args": {
                                "query": [
                                    {
                                        "name": "cursor",
                                        "orig": "cursor",
                                        "type": "`$STRING`",
                                        "kind": "query"
                                    },
                                    {
                                        "name": "limit",
                                        "orig": "limit",
                                        "type": "`$INTEGER`",
                                        "kind": "query",
                                        "example": 10
                                    },
                                    {
                                        "name": "tag_group_type",
                                        "orig": "tag_group_type",
                                        "type": "`$ARRAY`",
                                        "kind": "query"
                                    }
                                ]
                            },
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "tagGroupId"
                            }
                        }
                    ]
                },
                "load": {
                    "input": "data",
                    "name": "load",
                    "points": [
                        {
                            "kind": "http",
                            "method": "GET",
                            "orig": "/tag-groups/{tag_group_id}",
                            "segments": [
                                {
                                    "lit": "tag-groups"
                                },
                                {
                                    "var": "id"
                                }
                            ],
                            "parts": [
                                "tag-groups",
                                "{id}"
                            ],
                            "rename": {
                                "param": {
                                    "tag_group_id": "id"
                                }
                            },
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {
                                "params": [
                                    {
                                        "name": "id",
                                        "orig": "tag_group_id",
                                        "type": "`$STRING`",
                                        "kind": "param",
                                        "reqd": true
                                    }
                                ]
                            },
                            "select": {
                                "exist": [
                                    "id"
                                ]
                            },
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            },
                            "alias": {
                                "id": "tagGroupId"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        },
        "token": {
            "fields": [
                {
                    "name": "access_token",
                    "title": "Access Token",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Access token."
                },
                {
                    "name": "client_id",
                    "title": "Client Id",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "The client identifier."
                },
                {
                    "name": "client_secret",
                    "title": "Client Secret",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "The client secret."
                },
                {
                    "name": "expires_in",
                    "title": "Expires In",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Expiration date time."
                },
                {
                    "name": "grant_type",
                    "title": "Grant Type",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "The grant type used for authentication."
                },
                {
                    "name": "token_type",
                    "title": "Token Type",
                    "type": "`$STRING`",
                    "req": true,
                    "short": "Token type."
                }
            ],
            "name": "token",
            "op": {
                "create": {
                    "input": "data",
                    "name": "create",
                    "points": [
                        {
                            "kind": "http",
                            "method": "POST",
                            "orig": "/oauth2/token",
                            "segments": [
                                {
                                    "lit": "oauth2"
                                },
                                {
                                    "lit": "token"
                                }
                            ],
                            "parts": [
                                "oauth2",
                                "token"
                            ],
                            "rename": {},
                            "transform": {
                                "req": "`reqdata`",
                                "res": "`body`"
                            },
                            "args": {},
                            "select": {},
                            "response": {
                                "kind": "json",
                                "media": "application/json"
                            }
                        }
                    ]
                }
            },
            "relations": {
                "ancestors": []
            }
        }
    };
    servers = [
        {
            "name": "rest_api",
            "url": "https://api.edgetier.com"
        },
        {
            "name": "mcp_server",
            "url": "https://mcp.edgetier.com/mcp"
        }
    ];
    credential = ["apikey"];
    schemes = [
        {
            "name": "bearer",
            "kind": "key",
            "credential": [
                "apikey"
            ],
            "auth": {
                "prefix": "Bearer"
            }
        }
    ];
}
const config = new Config();
exports.config = config;
//# sourceMappingURL=Config.js.map