package core

import (
	"sync"
)

// MakeConfig builds a fresh, fully materialised config map. Every call
// rebuilds the whole structure, so prefer SharedConfig unless you need a
// private copy you intend to mutate.
func MakeConfig() map[string]any {
	return map[string]any{
		"main": map[string]any{
			"name": "Edgetier",
			"slug": "edgetier",
			"version": "0.0.1",
			"target": "go",
		},
		"feature": map[string]any{
			"debug": map[string]any{
				"options": map[string]any{
					"active": false,
					"max": 100,
					"redact": []any{
						"authorization",
						"cookie",
						"set-cookie",
						"api-key",
						"apikey",
						"x-api-key",
						"idempotency-key",
					},
					"trace": false,
				},
				"optspec": map[string]any{
					"now": "`$FUNCTION`",
					"onEntry": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "none",
			},
			"idempotency": map[string]any{
				"options": map[string]any{
					"active": false,
					"header": "Idempotency-Key",
					"methods": []any{
						"POST",
						"PUT",
						"PATCH",
						"DELETE",
					},
					"ops": []any{
						"create",
						"update",
						"remove",
					},
				},
				"optspec": map[string]any{
					"keygen": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "none",
			},
			"metrics": map[string]any{
				"options": map[string]any{
					"active": false,
				},
				"optspec": map[string]any{
					"now": "`$FUNCTION`",
					"sink": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "none",
			},
			"paging": map[string]any{
				"options": map[string]any{
					"active": false,
					"afterVar": "after",
					"cursorParam": "cursor",
					"firstVar": "first",
					"limitParam": "limit",
					"next": "auto",
					"pageParam": "page",
					"startPage": 1,
				},
				"optspec": map[string]any{
					"limit": "`$NUMBER`",
					"ops": "`$LIST`",
				},
				"strict": true,
				"transport": "none",
			},
			"ratelimit": map[string]any{
				"options": map[string]any{
					"active": false,
					"rate": 5,
				},
				"optspec": map[string]any{
					"burst": "`$NUMBER`",
					"now": "`$FUNCTION`",
					"sleep": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "wrap",
			},
			"retry": map[string]any{
				"options": map[string]any{
					"active": false,
					"factor": 2,
					"maxDelay": 2000,
					"minDelay": 50,
					"retries": 2,
					"statuses": []any{
						408,
						425,
						429,
						500,
						502,
						503,
						504,
					},
				},
				"optspec": map[string]any{
					"jitter": "`$BOOLEAN`",
					"sleep": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "wrap",
			},
			"secrets": map[string]any{
				"options": map[string]any{
					"active": false,
					"cache": true,
					"exchange": map[string]any{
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
						"statuses": []any{
							401,
						},
						"url": "",
					},
					"name": "apikey",
					"providers": []any{},
				},
				"optspec": map[string]any{
					"exchange": map[string]any{
						"`$OPEN`": true,
						"url": []any{
							"`$NOF`",
							map[string]any{
								"min": 1,
							},
							[]any{
								"`$EXACT`",
								"",
							},
							[]any{
								"`$LIKE`",
								"^[Hh][Tt][Tt][Pp][Ss]?://[^/?#]",
							},
							"`$NIL`",
						},
					},
				},
				"strict": true,
				"transport": "wrap",
			},
			"test": map[string]any{
				"options": map[string]any{
					"active": false,
				},
				"optspec": map[string]any{
					"entity": "`$MAP`",
					"net": "`$MAP`",
				},
				"strict": true,
				"transport": "base",
			},
			"timeout": map[string]any{
				"options": map[string]any{
					"active": false,
					"ms": 30000,
				},
				"optspec": map[string]any{
					"clearTimer": "`$FUNCTION`",
					"now": "`$FUNCTION`",
					"setTimer": "`$FUNCTION`",
				},
				"strict": true,
				"transport": "wrap",
			},
		},
		"options": map[string]any{
			"base": "https://api.edgetier.com",
			"auth": map[string]any{
				"prefix": "Bearer",
			},
			"headers": map[string]any{
				"content-type": "application/json",
			},
			"entity": map[string]any{
				"agent": map[string]any{},
				"contact": map[string]any{},
				"event": map[string]any{},
				"event_webhook": map[string]any{},
				"event_webhook_secret": map[string]any{},
				"interaction": map[string]any{},
				"interaction_variable": map[string]any{},
				"recording": map[string]any{},
				"recording_url": map[string]any{},
				"tag": map[string]any{},
				"tag_group": map[string]any{},
				"token": map[string]any{},
			},
		},
		"entity": map[string]any{
			"agent": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "agentId",
						"title": "Agent Id",
						"type": "`$STRING`",
						"op": map[string]any{
							"list": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"format": "uuid",
					},
					map[string]any{
						"name": "agentState",
						"title": "Agent State",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
					},
					map[string]any{
						"name": "agentStateId",
						"title": "Agent State Id",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "ID of the newly assigned agent state.",
					},
					map[string]any{
						"name": "agentStateUpdateDateTime",
						"title": "Agent State Update Date Time",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Time of the latest agent state change.",
						"format": "date-time",
					},
					map[string]any{
						"name": "clientId",
						"title": "Client Id",
						"type": "`$STRING`",
						"op": map[string]any{
							"list": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"format": "uuid",
					},
					map[string]any{
						"name": "email",
						"title": "Email",
						"type": "`$STRING`",
						"op": map[string]any{
							"list": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "Email of the agent.",
						"format": "email",
					},
					map[string]any{
						"name": "externalReference",
						"title": "External Reference",
						"type": "`$OBJECT`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$OBJECT`",
							},
							"list": map[string]any{
								"req": true,
								"type": "`$OBJECT`",
							},
						},
						"short": "Agent information coming from the external integration.",
					},
					map[string]any{
						"name": "isBot",
						"title": "Is Bot",
						"type": "`$BOOLEAN`",
						"short": "Whether the agent is a bot.",
					},
					map[string]any{
						"name": "lastLoginDateTime",
						"title": "Last Login Date Time",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Last time the agent logged in.",
						"format": "date-time",
					},
					map[string]any{
						"name": "name",
						"title": "Name",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Name of the agent.",
					},
					map[string]any{
						"name": "tags",
						"title": "Tags",
						"type": "`$ARRAY`",
						"short": "Tags associated to an agent.",
					},
					map[string]any{
						"name": "userId",
						"title": "User Id",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
					},
				},
				"id": map[string]any{
					"field": "agentId",
					"name": "id",
				},
				"name": "agent",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/agents",
								"segments": []any{
									map[string]any{
										"lit": "agents",
									},
								},
								"parts": []any{
									"agents",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": map[string]any{
										"email": "`reqdata.email`",
										"externalReference": "`reqdata.external_reference`",
										"name": "`reqdata.name`",
										"tags": "`reqdata.tag`",
									},
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "agentId",
								},
							},
						},
					},
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/agents",
								"segments": []any{
									map[string]any{
										"lit": "agents",
									},
								},
								"parts": []any{
									"agents",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body.items`",
								},
								"args": map[string]any{
									"query": []any{
										map[string]any{
											"name": "cursor",
											"orig": "cursor",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "email",
											"orig": "email",
											"type": "`$STRING`",
											"kind": "query",
											"field": true,
										},
										map[string]any{
											"name": "external_reference",
											"orig": "external_reference",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "interaction_end_date_time",
											"orig": "interaction_end_date_time",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "interaction_start_date_time",
											"orig": "interaction_start_date_time",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "limit",
											"orig": "limit",
											"type": "`$INTEGER`",
											"kind": "query",
											"example": 10,
										},
										map[string]any{
											"name": "order_by",
											"orig": "order_by",
											"type": "`$STRING`",
											"kind": "query",
											"example": "email.asc",
										},
									},
								},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "agentId",
								},
							},
						},
					},
					"load": map[string]any{
						"input": "data",
						"name": "load",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/agents/{agent_id}",
								"segments": []any{
									map[string]any{
										"lit": "agents",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"agents",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"agent_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "agent_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "agentId",
								},
							},
						},
					},
					"update": map[string]any{
						"input": "data",
						"name": "update",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "PATCH",
								"orig": "/agents/{agent_id}",
								"segments": []any{
									map[string]any{
										"lit": "agents",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"agents",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"agent_id": "id",
									},
								},
								"transform": map[string]any{
									"req": map[string]any{
										"email": "`reqdata.email`",
										"externalReference": "`reqdata.external_reference`",
										"name": "`reqdata.name`",
										"tags": "`reqdata.tag`",
									},
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "agent_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "agentId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"contact": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "clientId",
						"title": "Client Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "contactId",
						"title": "Contact Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "contactName",
						"title": "Contact Name",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Name of the contact.",
					},
					map[string]any{
						"name": "emailAddress",
						"title": "Email Address",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Email address of the contact.",
					},
					map[string]any{
						"name": "externalReference",
						"title": "External Reference",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Reference for the contact in your own system.",
					},
					map[string]any{
						"name": "phoneNumber",
						"title": "Phone Number",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Phone number of the contact.",
					},
				},
				"id": map[string]any{
					"field": "contactId",
					"name": "id",
				},
				"name": "contact",
				"op": map[string]any{
					"load": map[string]any{
						"input": "data",
						"name": "load",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/contacts/{contact_id}",
								"segments": []any{
									map[string]any{
										"lit": "contacts",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"contacts",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"contact_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "contact_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "contactId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"event": map[string]any{
				"fields": []any{},
				"name": "event",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/events",
								"segments": []any{
									map[string]any{
										"lit": "events",
									},
								},
								"parts": []any{
									"events",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"event_webhook": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "contactEmailAddress",
						"title": "Contact Email Address",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Developer contact address for webhook degradations.",
						"format": "email",
					},
					map[string]any{
						"name": "createDateTime",
						"title": "Create Date Time",
						"type": "`$STRING`",
						"short": "When the webhook registration was created.",
						"format": "date-time",
					},
					map[string]any{
						"name": "eventWebhookId",
						"title": "Event Webhook Id",
						"type": "`$STRING`",
						"short": "Unique identifier for the webhook.",
						"format": "uuid",
					},
					map[string]any{
						"name": "isEnabled",
						"title": "Is Enabled",
						"type": "`$BOOLEAN`",
						"short": "Whether EdgeTier should publish to this webhook.",
					},
					map[string]any{
						"name": "topics",
						"title": "Topics",
						"type": "`$ARRAY`",
						"short": "Which events are in the subscription.",
					},
					map[string]any{
						"name": "updateDateTime",
						"title": "Update Date Time",
						"type": "`$STRING`",
						"short": "When the webhook registration was last updated.",
						"format": "date-time",
					},
					map[string]any{
						"name": "url",
						"title": "Url",
						"type": "`$STRING`",
						"req": true,
						"op": map[string]any{
							"list": map[string]any{
								"type": "`$STRING`",
							},
							"update": map[string]any{
								"type": "`$STRING`",
							},
						},
						"short": "HTTPS endpoint that will receive broadcast events.",
						"format": "uri",
					},
				},
				"id": map[string]any{
					"field": "eventWebhookId",
					"name": "id",
				},
				"name": "event_webhook",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/event-webhooks",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
								},
								"parts": []any{
									"event-webhooks",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": map[string]any{
										"contactEmailAddress": "`reqdata.contact_email_address`",
										"isEnabled": "`reqdata.is_enabled`",
										"topics": "`reqdata.topic`",
										"url": "`reqdata.url`",
									},
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "eventWebhookId",
								},
							},
						},
					},
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/event-webhooks",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
								},
								"parts": []any{
									"event-webhooks",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body.items`",
								},
								"args": map[string]any{
									"query": []any{
										map[string]any{
											"name": "cursor",
											"orig": "cursor",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "limit",
											"orig": "limit",
											"type": "`$INTEGER`",
											"kind": "query",
											"example": 10,
										},
									},
								},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "eventWebhookId",
								},
							},
						},
					},
					"remove": map[string]any{
						"input": "data",
						"name": "remove",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "DELETE",
								"orig": "/event-webhooks/{event_webhook_id}",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"event-webhooks",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"event_webhook_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "event_webhook_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"alias": map[string]any{
									"id": "eventWebhookId",
								},
							},
						},
					},
					"update": map[string]any{
						"input": "data",
						"name": "update",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "PATCH",
								"orig": "/event-webhooks/{event_webhook_id}",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"event-webhooks",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"event_webhook_id": "id",
									},
								},
								"transform": map[string]any{
									"req": map[string]any{
										"contactEmailAddress": "`reqdata.contact_email_address`",
										"isEnabled": "`reqdata.is_enabled`",
										"topics": "`reqdata.topic`",
										"url": "`reqdata.url`",
									},
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "event_webhook_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "eventWebhookId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"event_webhook_secret": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "clientId",
						"title": "Client Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "createDateTime",
						"title": "Create Date Time",
						"type": "`$STRING`",
						"short": "When the secret was created.",
						"format": "date-time",
					},
					map[string]any{
						"name": "eventWebhookId",
						"title": "Event Webhook Id",
						"type": "`$STRING`",
						"short": "Identifier of the webhook the secret belongs to.",
						"format": "uuid",
					},
					map[string]any{
						"name": "eventWebhookSecretId",
						"title": "Event Webhook Secret Id",
						"type": "`$STRING`",
						"short": "Unique identifier for the secret.",
						"format": "uuid",
					},
					map[string]any{
						"name": "id",
						"title": "Id",
						"type": "`$STRING`",
					},
					map[string]any{
						"name": "secretPreview",
						"title": "Secret Preview",
						"type": "`$STRING`",
						"short": "Masked identifier for the secret: asterisks followed by its last six characters.",
					},
					map[string]any{
						"name": "updateDateTime",
						"title": "Update Date Time",
						"type": "`$STRING`",
						"short": "When the secret was last updated.",
						"format": "date-time",
					},
				},
				"id": map[string]any{
					"field": "id",
					"name": "id",
				},
				"name": "event_webhook_secret",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/event-webhooks/{event_webhook_id}/secrets",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
									map[string]any{
										"var": "event_webhook_id",
									},
									map[string]any{
										"lit": "secrets",
									},
								},
								"parts": []any{
									"event-webhooks",
									"{event_webhook_id}",
									"secrets",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "event_webhook_id",
											"orig": "event_webhook_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"event_webhook_id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/event-webhooks/{event_webhook_id}/secrets",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
									map[string]any{
										"var": "event_webhook_id",
									},
									map[string]any{
										"lit": "secrets",
									},
								},
								"parts": []any{
									"event-webhooks",
									"{event_webhook_id}",
									"secrets",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "event_webhook_id",
											"orig": "event_webhook_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"event_webhook_id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
					"remove": map[string]any{
						"input": "data",
						"name": "remove",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "DELETE",
								"orig": "/event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}",
								"segments": []any{
									map[string]any{
										"lit": "event-webhooks",
									},
									map[string]any{
										"var": "event_webhook_id",
									},
									map[string]any{
										"lit": "secrets",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"event-webhooks",
									"{event_webhook_id}",
									"secrets",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"event_webhook_secret_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "event_webhook_id",
											"orig": "event_webhook_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
										map[string]any{
											"name": "id",
											"orig": "event_webhook_secret_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"event_webhook_id",
										"id",
									},
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{
						[]any{
							"$.main.kit.entity.event_webhook",
						},
					},
				},
			},
			"interaction": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "agentId",
						"title": "Agent Id",
						"type": "`$STRING`",
						"short": "Agent that handled the interaction.",
						"format": "uuid",
					},
					map[string]any{
						"name": "blockedDateTime",
						"title": "Blocked Date Time",
						"type": "`$STRING`",
						"short": "Time at which an interaction entered a blocked or snoozed state.",
						"format": "date-time",
					},
					map[string]any{
						"name": "clientId",
						"title": "Client Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "contactId",
						"title": "Contact Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "contentCleaned",
						"title": "Content Cleaned",
						"type": "`$STRING`",
					},
					map[string]any{
						"name": "contentPlain",
						"title": "Content Plain",
						"type": "`$STRING`",
					},
					map[string]any{
						"name": "endDateTime",
						"title": "End Date Time",
						"type": "`$STRING`",
						"short": "Time at which the interaction ended.",
						"format": "date-time",
					},
					map[string]any{
						"name": "enterQueueDateTime",
						"title": "Enter Queue Date Time",
						"type": "`$STRING`",
						"short": "Time at which the interaction entered the queue.",
						"format": "date-time",
					},
					map[string]any{
						"name": "exitQueueDateTime",
						"title": "Exit Queue Date Time",
						"type": "`$STRING`",
						"short": "Time at which the interaction exited the queue, and was routed to an agent or abandoned.",
						"format": "date-time",
					},
					map[string]any{
						"name": "externalReference",
						"title": "External Reference",
						"type": "`$STRING`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "JSON object containing enough information to match the interaction with the external system it is coming from.",
					},
					map[string]any{
						"name": "handleDateTime",
						"title": "Handle Date Time",
						"type": "`$STRING`",
						"short": "Time at which the agent/bot finished handling the interaction.",
						"format": "date-time",
					},
					map[string]any{
						"name": "interactionId",
						"title": "Interaction Id",
						"type": "`$STRING`",
						"format": "uuid",
					},
					map[string]any{
						"name": "interactionMessages",
						"title": "Interaction Messages",
						"type": "`$ARRAY`",
						"short": "Messages sent on an interaction.",
					},
					map[string]any{
						"name": "interactionMetrics",
						"title": "Interaction Metrics",
						"type": "`$ANY`",
						"short": "Metrics associated to an interaction.",
					},
					map[string]any{
						"name": "interactionState",
						"title": "Interaction State",
						"type": "`$STRING`",
					},
					map[string]any{
						"name": "interactionType",
						"title": "Interaction Type",
						"type": "`$STRING`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "Whether the interaction is a call, chat email...",
					},
					map[string]any{
						"name": "interactionVariableValues",
						"title": "Interaction Variable Values",
						"type": "`$ARRAY`",
						"short": "Values for interaction variables.",
					},
					map[string]any{
						"name": "languageIsoCode",
						"title": "Language Iso Code",
						"type": "`$STRING`",
						"short": "Language ISO code of the interaction.",
					},
					map[string]any{
						"name": "senderEmail",
						"title": "Sender Email",
						"type": "`$STRING`",
						"short": "Email address of the customer that submitted the interaction.",
					},
					map[string]any{
						"name": "senderName",
						"title": "Sender Name",
						"type": "`$STRING`",
						"short": "Name of the customer that submitted the interaction.",
					},
					map[string]any{
						"name": "senderPhoneNumber",
						"title": "Sender Phone Number",
						"type": "`$STRING`",
						"short": "Customer phone number",
					},
					map[string]any{
						"name": "senderReference",
						"title": "Sender Reference",
						"type": "`$STRING`",
						"short": "Identifier of the customer that submitted the interaction.",
					},
					map[string]any{
						"name": "startDateTime",
						"title": "Start Date Time",
						"type": "`$STRING`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "Time at which the interaction started.",
						"format": "date-time",
					},
					map[string]any{
						"name": "subject",
						"title": "Subject",
						"type": "`$STRING`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "Email subject line or chat context.",
					},
					map[string]any{
						"name": "surveyedInteractionId",
						"title": "Surveyed Interaction Id",
						"type": "`$STRING`",
						"short": "For Survey interactions, parent interaction that started this survey.",
						"format": "uuid",
					},
					map[string]any{
						"name": "tags",
						"title": "Tags",
						"type": "`$OBJECT`",
						"short": "Tags associated to an interaction.",
					},
					map[string]any{
						"name": "url",
						"title": "Url",
						"type": "`$STRING`",
						"op": map[string]any{
							"create": map[string]any{
								"req": true,
								"type": "`$STRING`",
							},
						},
						"short": "URL from the external source.",
					},
				},
				"id": map[string]any{
					"field": "interactionId",
					"name": "id",
				},
				"name": "interaction",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/interactions",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
								},
								"parts": []any{
									"interactions",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "interactionId",
								},
							},
						},
					},
					"load": map[string]any{
						"input": "data",
						"name": "load",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/interactions/{interaction_id}",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"interactions",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"interaction_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "interaction_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "interactionId",
								},
							},
						},
					},
					"update": map[string]any{
						"input": "data",
						"name": "update",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "PATCH",
								"orig": "/interactions/{interaction_id}",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"interactions",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"interaction_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "interaction_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "interactionId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"interaction_variable": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "interactionVariable",
						"title": "Interaction Variable",
						"type": "`$STRING`",
						"req": true,
						"short": "Name of the interaction variable to save.",
					},
					map[string]any{
						"name": "interactionVariableId",
						"title": "Interaction Variable Id",
						"type": "`$STRING`",
						"req": true,
						"short": "Unique identifier for the interaction variable",
						"format": "uuid",
					},
				},
				"name": "interaction_variable",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/interactions/variables",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"lit": "variables",
									},
								},
								"parts": []any{
									"interactions",
									"variables",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": map[string]any{
										"interactionVariable": "`reqdata.interaction_variable`",
									},
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/interactions/variables",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"lit": "variables",
									},
								},
								"parts": []any{
									"interactions",
									"variables",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body.items`",
								},
								"args": map[string]any{
									"query": []any{
										map[string]any{
											"name": "interaction_variable",
											"orig": "interaction_variable",
											"type": "`$STRING`",
											"kind": "query",
										},
									},
								},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"recording": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "agentChannel",
						"title": "Agent Channel",
						"type": "`$INTEGER`",
						"short": "Channel number for agent audio in dual channel recordings.",
					},
					map[string]any{
						"name": "fileName",
						"title": "File Name",
						"type": "`$STRING`",
						"req": true,
						"short": "Name of file on S3.",
					},
					map[string]any{
						"name": "languageLocale",
						"title": "Language Locale",
						"type": "`$STRING`",
						"short": "Optional language/locale.",
					},
					map[string]any{
						"name": "postTranscriptionSpeakerCorrection",
						"title": "Post Transcription Speaker Correction",
						"type": "`$BOOLEAN`",
						"short": "Whether to apply post-transcription speaker correction, i.e.",
					},
					map[string]any{
						"name": "preferDualChannel",
						"title": "Prefer Dual Channel",
						"type": "`$BOOLEAN`",
						"req": true,
						"short": "Try to transcribe as a dual channel call, if supported for the given language.",
					},
					map[string]any{
						"name": "region",
						"title": "Region",
						"type": "`$STRING`",
						"short": "Region for transcription processing, e.g.",
					},
				},
				"name": "recording",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/interactions/{interaction_id}/recordings",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"var": "interaction_id",
									},
									map[string]any{
										"lit": "recordings",
									},
								},
								"parts": []any{
									"interactions",
									"{interaction_id}",
									"recordings",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": map[string]any{
										"agentChannel": "`reqdata.agent_channel`",
										"fileName": "`reqdata.file_name`",
										"languageLocale": "`reqdata.language_locale`",
										"postTranscriptionSpeakerCorrection": "`reqdata.post_transcription_speaker_correction`",
										"preferDualChannel": "`reqdata.prefer_dual_channel`",
										"region": "`reqdata.region`",
									},
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "interaction_id",
											"orig": "interaction_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"interaction_id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{
						[]any{
							"$.main.kit.entity.interaction",
						},
					},
				},
			},
			"recording_url": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "expiryDateTime",
						"title": "Expiry Date Time",
						"type": "`$STRING`",
						"short": "ISO 8601 datetime when the presigned URL expires.",
						"format": "date-time",
					},
					map[string]any{
						"name": "fields",
						"title": "Fields",
						"type": "`$OBJECT`",
						"short": "Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields.",
					},
					map[string]any{
						"name": "fileExtension",
						"title": "File Extension",
						"type": "`$STRING`",
						"req": true,
						"short": "File extension of the file to be uploaded (e.g., 'mp3', 'wav').",
					},
					map[string]any{
						"name": "fileName",
						"title": "File Name",
						"type": "`$STRING`",
						"short": "The file name to use when uploading (format: {interaction_id}.{file_extension}).",
					},
					map[string]any{
						"name": "url",
						"title": "Url",
						"type": "`$STRING`",
						"short": "Presigned POST URL for uploading the file to S3.",
					},
				},
				"name": "recording_url",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/interactions/{interaction_id}/recordings/urls",
								"segments": []any{
									map[string]any{
										"lit": "interactions",
									},
									map[string]any{
										"var": "interaction_id",
									},
									map[string]any{
										"lit": "recordings",
									},
									map[string]any{
										"lit": "urls",
									},
								},
								"parts": []any{
									"interactions",
									"{interaction_id}",
									"recordings",
									"urls",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": map[string]any{
										"fileExtension": "`reqdata.file_extension`",
									},
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "interaction_id",
											"orig": "interaction_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"interaction_id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{
						[]any{
							"$.main.kit.entity.interaction",
						},
					},
				},
			},
			"tag": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "tag",
						"title": "Tag",
						"type": "`$STRING`",
						"short": "Name of the tag.",
					},
					map[string]any{
						"name": "tagGroup",
						"title": "Tag Group",
						"type": "`$STRING`",
						"short": "Name of the group the tag belongs to.",
					},
					map[string]any{
						"name": "tagGroupId",
						"title": "Tag Group Id",
						"type": "`$STRING`",
						"short": "ID of the group the tag belongs to.",
						"format": "uuid",
					},
					map[string]any{
						"name": "tagId",
						"title": "Tag Id",
						"type": "`$STRING`",
						"short": "Unique identifier for the tag.",
						"format": "uuid",
					},
				},
				"id": map[string]any{
					"field": "tagId",
					"name": "id",
				},
				"name": "tag",
				"op": map[string]any{
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/tags",
								"segments": []any{
									map[string]any{
										"lit": "tags",
									},
								},
								"parts": []any{
									"tags",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body.items`",
								},
								"args": map[string]any{
									"query": []any{
										map[string]any{
											"name": "cursor",
											"orig": "cursor",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "limit",
											"orig": "limit",
											"type": "`$INTEGER`",
											"kind": "query",
											"example": 10,
										},
										map[string]any{
											"name": "tag_group_id",
											"orig": "tag_group_id",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "tag_group_type",
											"orig": "tag_group_type",
											"type": "`$ARRAY`",
											"kind": "query",
										},
										map[string]any{
											"name": "tag_id",
											"orig": "tag_id",
											"type": "`$ARRAY`",
											"kind": "query",
										},
									},
								},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "tagId",
								},
							},
						},
					},
					"load": map[string]any{
						"input": "data",
						"name": "load",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/tags/{tag_id}",
								"segments": []any{
									map[string]any{
										"lit": "tags",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"tags",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"tag_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "tag_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "tagId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"tag_group": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "defaultExternalTagValue",
						"title": "Default External Tag Value",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group.",
					},
					map[string]any{
						"name": "filtersLastUpdateDateTime",
						"title": "Filters Last Update Date Time",
						"type": []any{
							"`$ONE`",
							[]any{
								"`$STRING`",
								"`$NULL`",
							},
						},
						"short": "When `tagFilters` was last updated.",
						"format": "date-time",
					},
					map[string]any{
						"name": "isCommonFilter",
						"title": "Is Common Filter",
						"type": "`$BOOLEAN`",
						"short": "Whether the tag group is shown in EdgeTier's filters by default.",
					},
					map[string]any{
						"name": "isExternalEnabled",
						"title": "Is External Enabled",
						"type": "`$BOOLEAN`",
						"short": "Whether tags from this group are sent back to the interaction's source system.",
					},
					map[string]any{
						"name": "isTagGroupExternalForMessagesEnabled",
						"title": "Is Tag Group External For Messages Enabled",
						"type": "`$BOOLEAN`",
						"short": "Whether tags from this group are sent back to individual messages in the source system.",
					},
					map[string]any{
						"name": "isUnaryForAgents",
						"title": "Is Unary For Agents",
						"type": "`$BOOLEAN`",
						"short": "Whether an agent can have at most one tag from this group.",
					},
					map[string]any{
						"name": "isUnaryForInteractions",
						"title": "Is Unary For Interactions",
						"type": "`$BOOLEAN`",
						"short": "Whether an interaction can have at most one tag from this group.",
					},
					map[string]any{
						"name": "tagFilters",
						"title": "Tag Filters",
						"type": "`$ARRAY`",
						"short": "For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags.",
					},
					map[string]any{
						"name": "tagGroup",
						"title": "Tag Group",
						"type": "`$STRING`",
						"short": "Name of the tag group.",
					},
					map[string]any{
						"name": "tagGroupId",
						"title": "Tag Group Id",
						"type": "`$STRING`",
						"short": "Unique identifier for the tag group.",
						"format": "uuid",
					},
					map[string]any{
						"name": "tagGroupType",
						"title": "Tag Group Type",
						"type": "`$STRING`",
						"short": "How tags in the group are applied.",
					},
				},
				"id": map[string]any{
					"field": "tagGroupId",
					"name": "id",
				},
				"name": "tag_group",
				"op": map[string]any{
					"list": map[string]any{
						"input": "data",
						"name": "list",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/tag-groups",
								"segments": []any{
									map[string]any{
										"lit": "tag-groups",
									},
								},
								"parts": []any{
									"tag-groups",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body.items`",
								},
								"args": map[string]any{
									"query": []any{
										map[string]any{
											"name": "cursor",
											"orig": "cursor",
											"type": "`$STRING`",
											"kind": "query",
										},
										map[string]any{
											"name": "limit",
											"orig": "limit",
											"type": "`$INTEGER`",
											"kind": "query",
											"example": 10,
										},
										map[string]any{
											"name": "tag_group_type",
											"orig": "tag_group_type",
											"type": "`$ARRAY`",
											"kind": "query",
										},
									},
								},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "tagGroupId",
								},
							},
						},
					},
					"load": map[string]any{
						"input": "data",
						"name": "load",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "GET",
								"orig": "/tag-groups/{tag_group_id}",
								"segments": []any{
									map[string]any{
										"lit": "tag-groups",
									},
									map[string]any{
										"var": "id",
									},
								},
								"parts": []any{
									"tag-groups",
									"{id}",
								},
								"rename": map[string]any{
									"param": map[string]any{
										"tag_group_id": "id",
									},
								},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{
									"params": []any{
										map[string]any{
											"name": "id",
											"orig": "tag_group_id",
											"type": "`$STRING`",
											"kind": "param",
											"reqd": true,
										},
									},
								},
								"select": map[string]any{
									"exist": []any{
										"id",
									},
								},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
								"alias": map[string]any{
									"id": "tagGroupId",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
			"token": map[string]any{
				"fields": []any{
					map[string]any{
						"name": "access_token",
						"title": "Access Token",
						"type": "`$STRING`",
						"req": true,
						"short": "Access token.",
					},
					map[string]any{
						"name": "client_id",
						"title": "Client Id",
						"type": "`$STRING`",
						"req": true,
						"short": "The client identifier.",
					},
					map[string]any{
						"name": "client_secret",
						"title": "Client Secret",
						"type": "`$STRING`",
						"req": true,
						"short": "The client secret.",
					},
					map[string]any{
						"name": "expires_in",
						"title": "Expires In",
						"type": "`$STRING`",
						"req": true,
						"short": "Expiration date time.",
					},
					map[string]any{
						"name": "grant_type",
						"title": "Grant Type",
						"type": "`$STRING`",
						"req": true,
						"short": "The grant type used for authentication.",
					},
					map[string]any{
						"name": "token_type",
						"title": "Token Type",
						"type": "`$STRING`",
						"req": true,
						"short": "Token type.",
					},
				},
				"name": "token",
				"op": map[string]any{
					"create": map[string]any{
						"input": "data",
						"name": "create",
						"points": []any{
							map[string]any{
								"kind": "http",
								"method": "POST",
								"orig": "/oauth2/token",
								"segments": []any{
									map[string]any{
										"lit": "oauth2",
									},
									map[string]any{
										"lit": "token",
									},
								},
								"parts": []any{
									"oauth2",
									"token",
								},
								"rename": map[string]any{},
								"transform": map[string]any{
									"req": "`reqdata`",
									"res": "`body`",
								},
								"args": map[string]any{},
								"select": map[string]any{},
								"response": map[string]any{
									"kind": "json",
									"media": "application/json",
								},
							},
						},
					},
				},
				"relations": map[string]any{
					"ancestors": []any{},
				},
			},
		},
		"servers": []any{
			map[string]any{
				"name": "rest_api",
				"url": "https://api.edgetier.com",
			},
			map[string]any{
				"name": "mcp_server",
				"url": "https://mcp.edgetier.com/mcp",
			},
		},
		"credential": []any{
			"apikey",
		},
		"schemes": []any{
			map[string]any{
				"name": "bearer",
				"kind": "key",
				"credential": []any{
					"apikey",
				},
				"auth": map[string]any{
					"prefix": "Bearer",
				},
			},
		},
	}
}

// The plugin definitions the model selected per feature, as []any so a
// feature package can consume them without core naming its types. Empty
// when no active feature declares active plugin groups for this target.
var featurePlugins = map[string][]any{
}

// FeaturePlugins is the definitions list for one feature's chain.
func FeaturePlugins(name string) []any {
	return featurePlugins[name]
}

var (
	sharedConfigOnce sync.Once
	sharedConfigVal  map[string]any
)

// SharedConfig returns the process-wide config, built once on first use.
// The SDK reads the config on every request and never writes to it, so one
// instance is shared by every client rather than rebuilt per client.
//
// The returned map is shared: treat it as read-only. Callers that need to
// mutate should use MakeConfig, which always returns a fresh copy.
func SharedConfig() map[string]any {
	sharedConfigOnce.Do(func() {
		sharedConfigVal = MakeConfig()
	})
	return sharedConfigVal
}

func makeFeature(name string) Feature {
	switch name {
	case "debug":
		if NewDebugFeatureFunc != nil {
			return NewDebugFeatureFunc()
		}
	case "idempotency":
		if NewIdempotencyFeatureFunc != nil {
			return NewIdempotencyFeatureFunc()
		}
	case "metrics":
		if NewMetricsFeatureFunc != nil {
			return NewMetricsFeatureFunc()
		}
	case "paging":
		if NewPagingFeatureFunc != nil {
			return NewPagingFeatureFunc()
		}
	case "ratelimit":
		if NewRatelimitFeatureFunc != nil {
			return NewRatelimitFeatureFunc()
		}
	case "retry":
		if NewRetryFeatureFunc != nil {
			return NewRetryFeatureFunc()
		}
	case "secrets":
		if NewSecretsFeatureFunc != nil {
			return NewSecretsFeatureFunc()
		}
	case "test":
		if NewTestFeatureFunc != nil {
			return NewTestFeatureFunc()
		}
	case "timeout":
		if NewTimeoutFeatureFunc != nil {
			return NewTimeoutFeatureFunc()
		}
	default:
		if NewBaseFeatureFunc != nil {
			return NewBaseFeatureFunc()
		}
	}
	return nil
}
