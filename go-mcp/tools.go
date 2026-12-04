package main

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"

	"github.com/google/jsonschema-go/jsonschema"
	"github.com/modelcontextprotocol/go-sdk/mcp"
	sdk "github.com/voxgig-sdk/edgetier-sdk/go"
)

// ListArgs is what an agent sends to edgetier_list.
type ListArgs struct {
	Entity string         `json:"entity" jsonschema:"one of: agent | event_webhook | event_webhook_secret | interaction_variable | tag | tag_group"`
	Query  map[string]any `json:"query,omitempty" jsonschema:"filter map; event_webhook_secret needs one naming the parent, and for the others omit it for the first page"`
}

// LoadArgs is what an agent sends to edgetier_load.
type LoadArgs struct {
	Entity string         `json:"entity" jsonschema:"one of: agent | contact | interaction | tag | tag_group"`
	Query  map[string]any `json:"query" jsonschema:"match map naming the record, such as {\"id\":\"example_id\"}"`
}

func registerTools(server *mcp.Server, client *sdk.EdgetierSDK) {
	mcp.AddTool(server, &mcp.Tool{
		Name:        "edgetier_list",
		Description: "List records from Edgetier. Args: entity, query (filter map; event_webhook_secret needs one naming the parent, and for the others omit it for the first page). Returns the first page of records under `items` as JSON.",
		Annotations: &mcp.ToolAnnotations{ReadOnlyHint: true},
		InputSchema: entitySchema[ListArgs]("agent", "event_webhook", "event_webhook_secret", "interaction_variable", "tag", "tag_group"),
	}, func(ctx context.Context, req *mcp.CallToolRequest, args ListArgs) (*mcp.CallToolResult, any, error) {
		return runOp(ctx, client, "list", args.Entity, args.Query)
	})
	mcp.AddTool(server, &mcp.Tool{
		Name:        "edgetier_load",
		Description: "Load one record from Edgetier. Args: entity, query (match map naming the record, such as {\"id\":\"example_id\"}). Returns the record as JSON.",
		Annotations: &mcp.ToolAnnotations{ReadOnlyHint: true},
		InputSchema: entitySchema[LoadArgs]("agent", "contact", "interaction", "tag", "tag_group"),
	}, func(ctx context.Context, req *mcp.CallToolRequest, args LoadArgs) (*mcp.CallToolResult, any, error) {
		return runOp(ctx, client, "load", args.Entity, args.Query)
	})
}

// entitySchema is the schema inferred from In, its entity limited to the
// entities the tool serves.
func entitySchema[In any](names ...string) *jsonschema.Schema {
	schema, err := jsonschema.For[In](nil)
	if err != nil {
		panic(err)
	}
	enum := make([]any, len(names))
	for i, name := range names {
		enum[i] = name
	}
	schema.Properties["entity"].Enum = enum
	return schema
}

func runOp(_ context.Context, client *sdk.EdgetierSDK, op string, entity string, input map[string]any) (*mcp.CallToolResult, any, error) {
	ent, err := entityFor(client, entity)
	if err != nil {
		return toolError(err.Error())
	}

	var result any
	switch op {
	case "list":
		result, err = ent.List(input, nil)
	case "load":
		result, err = ent.Load(input, nil)
	case "create":
		result, err = ent.Create(input, nil)
	case "update":
		result, err = ent.Update(input, nil)
	case "patch":
		result, err = ent.Patch(input, nil)
	case "remove":
		result, err = ent.Remove(input, nil)
	default:
		return toolError(fmt.Sprintf("unknown op %q", op))
	}
	if err != nil {
		return toolError(err.Error())
	}

	// SDK returns *Entity wrappers; unwrap each via .Data() to get a
	// plain map[string]any (or []any of maps for list) suitable for
	// JSON marshalling.
	data := extractData(result)
	// MCP requires structuredContent to be an object, so a list is wrapped.
	switch items := data.(type) {
	case []any:
		data = map[string]any{"items": items}
	case nil:
		if "list" == op {
			data = map[string]any{"items": []any{}}
		}
	}
	body, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return toolError(fmt.Sprintf("marshal: %v", err))
	}
	return &mcp.CallToolResult{
		Content: []mcp.Content{
			&mcp.TextContent{Text: string(body)},
		},
	}, data, nil
}

// entityFor dispatches on the lowercase entity name. The generator
// emits one `case "<name>":` per entity defined in the SDK model.
func entityFor(client *sdk.EdgetierSDK, name string) (sdk.EdgetierEntityBase, error) {
	switch strings.ToLower(name) {
	case "agent":
		return client.Agent(nil), nil
	case "contact":
		return client.Contact(nil), nil
	case "event":
		return client.Event(nil), nil
	case "event_webhook":
		return client.EventWebhook(nil), nil
	case "event_webhook_secret":
		return client.EventWebhookSecret(nil), nil
	case "interaction":
		return client.Interaction(nil), nil
	case "interaction_variable":
		return client.InteractionVariable(nil), nil
	case "recording":
		return client.Recording(nil), nil
	case "recording_url":
		return client.RecordingUrl(nil), nil
	case "tag":
		return client.Tag(nil), nil
	case "tag_group":
		return client.TagGroup(nil), nil
	case "token":
		return client.Token(nil), nil
	}
	return nil, fmt.Errorf("unknown entity %q", name)
}

func extractData(x any) any {
	switch v := x.(type) {
	case sdk.Entity:
		return extractData(v.Data())
	case []any:
		out := make([]any, len(v))
		for i, e := range v {
			out[i] = extractData(e)
		}
		return out
	case map[string]any:
		out := make(map[string]any, len(v))
		for k, vv := range v {
			out[k] = extractData(vv)
		}
		return out
	}
	return x
}

func toolError(msg string) (*mcp.CallToolResult, any, error) {
	return &mcp.CallToolResult{
		IsError: true,
		Content: []mcp.Content{
			&mcp.TextContent{Text: msg},
		},
	}, nil, nil
}

// hint is an MCP annotation that defaults to true unless stated.
func hint(b bool) *bool {
	return &b
}
