# Changelog

All notable changes to the generated Edgetier SDK are documented here.
This project follows [Keep a Changelog](https://keepachangelog.com) and
[Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.0.2]

### Changed

- A client is created with or without its token. 0.0.1 refused, with the
  error code `auth_required`, a client made without `apikey`, unless it
  passed `auth: null`, switched on the `secrets` feature, or ran in test
  mode. So `new EdgetierSDK()` builds the client that calls `Token` create,
  the one call that needs no token, and the README shows it that way again.
  A call that needs a token and is sent without one is refused by the API,
  not by the client. `auth: null` still sends no credential.
- The client's `binary` builder, which makes the file sources a binary
  field or a raw body takes, is made for each client, and its type changed
  in four SDKs. In TypeScript its type is `BinarySources`. In PHP `binary()`
  returns an `EdgetierBinaryMaker`, where it returned an `EdgetierBinary`,
  and in Ruby `binary` returns one too, where it returned the
  `EdgetierBinary` module. In Python `binary` is an attribute of each
  client, where it was one of the class, so `EdgetierSDK.binary` raises
  `AttributeError`; the module that defines it is
  `edgetier_sdk.core.binary_source`, where it was `edgetier_sdk.core.binary`.
  The `bytes` method takes what it took, and the Go and Lua SDKs keep the
  builder they had. EdgeTier's API declares no file, so no documented call
  uses the builder.
- An entity's `data()`, given a record that holds a binary source, refuses
  it with `binary_source_refused` and keeps the record it had. Go's `Data()`
  panics with that error. 0.0.1 refused such a source when the request was
  made.
- Regenerated on `@voxgig/sdkgen` 4.63.1, from 4.61.0, with
  `@voxgig/apidef` 8.38.1, `@voxgig/docgen` 0.30.11 and `@voxgig/model`
  12.0.3, from the scaffold of `@voxgig/create-sdkgen` 0.35.3.
- The Go SDK is tagged `go/v0.0.2`, and the CLI and the MCP server require
  it at that version. `go get github.com/voxgig-sdk/edgetier-sdk/go@latest`
  resolved `v0.0.1` until this release, which refuses a client made without
  a token.

### Added

- The client's `binary` builder has `stream` and `path` beside `bytes`.
  Those two need the `binary` feature, which this SDK does not generate, so
  building one is refused with `binary_feature_inactive`.
- A request control takes a `progress` callback, and a response carries a
  body `stream`, each in the SDK's own form. They belong to file transfer,
  which no call of this API makes.
- The `test` feature takes a `binary` option, the bytes its mock holds, and
  each SDK's README lists it among the test options.
- Each SDK has a test that builds a client without a token, outside test
  mode, and sends a request that carries no credential. It prints
  `keyless: sent 1 request, no credential`.

## [0.0.1]

- Initial generated release of the Edgetier SDK (TypeScript, Python, PHP,
  Go, Ruby, and Lua, plus CLI and MCP surfaces), generated from the upstream
  OpenAPI specification by @voxgig/sdkgen.
