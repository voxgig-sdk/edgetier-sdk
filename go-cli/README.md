# edgetier-cli

boru-driven command-line client **and** interactive REPL for the Edgetier
SDK. Each command line is parsed as a single [boru](https://github.com/boru-lang/boru)
expression and evaluated against the live API; run it with no arguments to drop
into a REPL. Built on `github.com/boru-lang/boru/eng/go` and
the sibling Go SDK at `../go`.

## Examples

```sh
# 1. Build a native binary (-> dist/<os>-<arch>/edgetier-cli)
make build

# 2. See usage (words, entities, env vars)
./edgetier-cli --help

# 3. Provide credentials once, via the environment
export EDGETIER_APIKEY=apikey_xxx

# 4. Each command line is ONE boru expression, run against the API:
./edgetier-cli list agent
./edgetier-cli load '{id:"example_id"}' agent
./edgetier-cli update '{id:"example",email:"example"}' agent
./edgetier-cli list event_webhook

# 5. Override the API base URL for a single call
EDGETIER_BASE=https://api.example.com ./edgetier-cli list agent

# 6. No arguments -> interactive REPL
./edgetier-cli
edgetier> list agent
edgetier> /quit
```

> The rest of this guide follows the [Diátaxis](https://diataxis.fr) framework:
> a hands-on **Tutorial**, task-focused **How-to guides**, a factual
> **Reference**, and background **Explanation**.

## Tutorial: your first query in under a minute

1. **Build the binary.** From this `go-cli/` directory:

   ```sh
   make build          # -> dist/<os>-<arch>/edgetier-cli
   ```

2. **Set your API key** (read from the environment):

   ```sh
   export EDGETIER_APIKEY=apikey_xxx
   ```

3. **Run a query.** Evaluate an boru expression against the API (or run with no
   arguments to open the REPL):

   ```sh
   ./dist/*/edgetier-cli list agent
   ```

4. **Go interactive.** Run the binary with no arguments to open the REPL, then
   type `/help` for the word and entity lists and `/quit` to leave.

That is the whole loop: *build → set key → evaluate boru expressions*.

## How-to guides

### List the records of an entity

```sh
./edgetier-cli list agent
```

`list <entity>` returns the first page of records. `<entity>` is a bareword —
it is auto-quoted as an boru atom, so no quotes are needed.

### Load a single record

```sh
./edgetier-cli load '{id:"example_id"}' agent
```

The query is a **match map** naming the record (`{id:"example_id"}`). Quote the map so your shell passes it through intact.

### Update a record

```sh
./edgetier-cli update '{id:"example",email:"example"}' agent
```

The match map carries both the selector and the new field values; the updated
record is printed back.

### Authenticate and choose an environment

Configuration is read from the environment — nothing is written to disk:

```sh
export EDGETIER_APIKEY=apikey_xxx             # API key
export EDGETIER_BASE=https://api.example.com  # optional: override the API base URL
./edgetier-cli list agent
```

Both are injectable by a secrets vault, so the key never has to be typed inline.

### Explore interactively with the REPL

Run with no arguments to open a REPL (prompt `edgetier>`). Each line is
evaluated as its own boru expression:

```text
$ ./edgetier-cli
edgetier> list agent
edgetier> /help
edgetier> /quit
```

### Cross-compile release binaries

```sh
make build       # native binary for this machine
make build-all   # linux/darwin/windows x amd64/arm64, under dist/<os>-<arch>/
```

### Discover the available entities

`/help` in the REPL lists the entities a word runs on, as [Entities](#entities)
below does — this SDK exposes 12 entities.

### Install with go install

Once this module's release tag is on its repository, Go builds and installs the
binary without a clone:

```sh
go install github.com/voxgig-sdk/edgetier-sdk/go-cli@latest   # -> $(go env GOPATH)/bin/go-cli
```

The binary takes the module's last path element as its name, `go-cli`.

## Reference

### Words

The CLI registers these boru words, each bound to the SDK:

| Word     | Signatures                                    | Returns                        |
|----------|-----------------------------------------------|--------------------------------|
| `list`   | `list <entity>` · `list <query> <entity>`     | First page of records          |
| `load`   | `load <entity>` · `load <query> <entity>`     | A single record                |
| `update` | `update <query> <entity>`                     | Update a record, return it     |

- `<entity>` is a bareword, auto-quoted as an boru atom (e.g. `agent`).
- `<query>` is either a **Map** naming the record, or a **Scalar**, which is
  always wrapped as `{id:<value>}`.

### Environment variables

| Variable | Purpose |
|----------|---------|
| `EDGETIER_APIKEY` | API key sent with every request. |
| `EDGETIER_BASE` | Optional override of the API base URL. |

Unset variables fall back to the SDK's built-in defaults.

### CLI flags

- `--help` / `-h` — print usage (words, entities, env vars) and exit.

### REPL commands

Meta-commands use the `/` prefix (everything else on a line is evaluated as boru):

- `/quit` / `/q` / `/exit` — exit the REPL
- `/help` / `/h` / `/?`     — show the word list, entity list and meta commands

### Exit codes

| Code | Meaning |
|------|---------|
| `0` | Success (also the normal REPL exit). |
| `1` | Parse error, word-registration error, or an API/evaluation error. |

### Build targets

| Target | Result |
|--------|--------|
| `make build` | Native binary at `dist/<os>-<arch>/edgetier-cli`. |
| `make build-all` | linux/darwin/windows x amd64/arm64, each under its own `dist/<os>-<arch>/`. |
| `make clean` | Remove `dist/` and any stray binaries. |

### Entities

The entities a word runs on, each with its words:

| Entity | Words |
|--------|-------|
| `agent` | `list`, `load`, `update` |
| `contact` | `load` |
| `event_webhook` | `list`, `update` |
| `event_webhook_secret` | `list` |
| `interaction` | `load`, `update` |
| `interaction_variable` | `list` |
| `tag` | `list`, `load` |
| `tag_group` | `list`, `load` |

The SDK's other entities, `event`, `recording`, `recording_url` and `token`, have no list, load or update.

## Explanation

### Why boru?

The whole command line is one [boru](https://github.com/boru-lang/boru) expression,
not a fixed `verb --flag` grammar. That means the same binary works one-shot
(`./edgetier-cli <expr>`) and interactively (the REPL), and expressions compose the
same way in both. `list` / `load` / `update` are ordinary boru *words* bound to
the SDK — adding SDK operations is adding words, not re-parsing flags.

### How it is wired

`main.go` builds the SDK client (configured from the environment), creates an
boru registry, and `words.go` registers `list` / `load` / `update` as native
words that dispatch on the entity atom and call the sibling Go SDK at `../go`.
Results are unwrapped from their `Entity` wrappers to plain data before being
printed.

### How the SDK is resolved

`go.mod` requires `github.com/voxgig-sdk/edgetier-sdk/go` at `v0.0.2`, the SDK's own release
tag, with no `replace`, so `go install` and the Go module proxy can resolve it.
`make build` first writes a `go.work`, which git ignores, that replaces the SDK
with the sibling Go SDK at `../go`, so a local build reads the SDK
checkout instead of the release. The release tag of this module is cut
only once the SDK's own `v0.0.2` tag is on the repository.

### Output format

Each result value is printed as its boru string form (a JSON-like rendering of
the record or list of records). One-shot mode prints to stdout; errors go to
stderr with a non-zero exit code.

## Generated by

sdkgen `go-cli` target. See the target source under `.sdk/src/cmp/go-cli/` in
this repo, or upstream at
`github.com/voxgig/sdkgen/project/.sdk/src/cmp/go-cli/`.
