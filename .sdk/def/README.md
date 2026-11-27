# API Definition

`edgetier-openapi.json` is EdgeTier's published OpenAPI definition for the EdgeTier REST
API, vendored byte for byte.

| | |
|---|---|
| Source | https://edgetier.github.io/watchtower-api-docs/edgetier_openapi.json (the API reference at https://edgetier.github.io/watchtower-api-docs/ renders it; EdgeTier's API page links it) |
| Fetched | 2026-11-27T18:53:18Z (`last-modified: Fri, 20 Nov 2026 09:47:58 GMT`) |
| Size | 125468 bytes |
| sha256 | `1079656670811ea96a328569009efb7a2ee49fdde4abc4b69cabbc8834316af3` |
| Version | `info.version` 0.2, OpenAPI 3.0.3: 18 paths, 25 operations, 31 named schemas |
| Terms | The definition declares no `license` and no `termsOfService`. EdgeTier's SaaS terms of service (https://www.edgetier.com/legal-page/saas-terms-of-service/) bind clients under an order form; the website disclaimer covers testimonials only. Neither addresses the API documentation or API clients. |

The base URL is the definition's own `servers[0]`, `https://api.edgetier.com`. Its second
server entry is EdgeTier's MCP server, `https://mcp.edgetier.com/mcp`, which is not part of
the REST API.
