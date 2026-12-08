"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const Fs = __importStar(require("node:fs"));
const node_test_1 = require("node:test");
const node_assert_1 = __importDefault(require("node:assert"));
const live_runner_1 = require("../../live-runner");
const live_entity_1 = require("../../live-entity");
const __1 = require("../../..");
const utility_1 = require("../../utility");
(0, utility_1.loadEnvLocal)(__dirname + '/../../../../.env.local');
(0, node_test_1.describe)('EventWebhookEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.EventWebhook();
        (0, node_assert_1.default)(null != ent);
    });
    class FailHook extends __1.BaseFeature {
        name = 'failhook';
        version = '0.0.1';
        active = true;
        unexpected = 0;
        init() { }
        PreSpec() { throw new Error('event_webhook hook failed'); }
        PreUnexpected() { this.unexpected++; }
    }
    (0, node_test_1.test)('stream-error', async () => {
        const offline = { net: { offline: true } };
        await node_assert_1.default.rejects(async () => {
            for await (const _item of __1.EdgetierSDK.test(offline).EventWebhook().stream('list')) { }
        }, /offline/);
        for await (const _item of __1.EdgetierSDK.test(offline).EventWebhook()
            .stream('list', undefined, { ctrl: { throw: false } })) { }
        if (null != __1.config.feature?.rbac) {
            const denied = __1.EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } });
            await node_assert_1.default.rejects(async () => {
                for await (const _item of denied.EventWebhook().stream('list')) { }
            }, (err) => 'rbac_denied' === err.code);
        }
    });
    (0, node_test_1.test)('stream-ctrl', async () => {
        const explain = {};
        const ctrl = { explain };
        for await (const _item of __1.EdgetierSDK.test().EventWebhook().stream('list', undefined, { ctrl })) { }
        node_assert_1.default.deepStrictEqual(Object.keys(ctrl), ['explain']);
        (0, node_assert_1.default)(explain === ctrl.explain && 0 < Object.keys(explain).length);
    });
    (0, node_test_1.test)('unexpected', async () => {
        const hook = new FailHook();
        const client = new __1.EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] });
        await node_assert_1.default.rejects(client.EventWebhook().list(), /hook failed/);
        (0, node_assert_1.default)(0 < hook.unexpected);
        const fired = hook.unexpected;
        node_assert_1.default.strictEqual(await client.EventWebhook().list(undefined, { throw: false }), undefined);
        (0, node_assert_1.default)(fired < hook.unexpected);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.EventWebhook().list({ "cursor": 1 }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['create', 'list', 'update', 'remove']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'event_webhook.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "contactEmailAddress": { "a": true, "fo": "email", "h": "Contact Email Address", "n": "contactEmailAddress", "r": false, "sh": "Developer contact address for webhook degradations.", "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "contactEmailAddress", "index$": 0 }, "createDateTime": { "a": true, "fo": "date-time", "h": "Create Date Time", "n": "createDateTime", "r": false, "sh": "When the webhook registration was created.", "t": "`$STRING`", "key$": "createDateTime", "index$": 1 }, "eventWebhookId": { "a": true, "fo": "uuid", "h": "Event Webhook Id", "n": "eventWebhookId", "r": false, "sh": "Unique identifier for the webhook.", "t": "`$STRING`", "key$": "eventWebhookId", "index$": 2 }, "isEnabled": { "a": true, "h": "Is Enabled", "n": "isEnabled", "r": false, "sh": "Whether EdgeTier should publish to this webhook.", "t": "`$BOOLEAN`", "key$": "isEnabled", "index$": 3 }, "topics": { "a": true, "h": "Topics", "n": "topics", "r": false, "sh": "Which events are in the subscription.", "t": "`$ARRAY`", "key$": "topics", "index$": 4 }, "updateDateTime": { "a": true, "fo": "date-time", "h": "Update Date Time", "n": "updateDateTime", "r": false, "sh": "When the webhook registration was last updated.", "t": "`$STRING`", "key$": "updateDateTime", "index$": 5 }, "url": { "a": true, "fo": "uri", "h": "Url", "n": "url", "op": { "list": { "req": false, "type": "`$STRING`" }, "update": { "req": false, "type": "`$STRING`" } }, "r": true, "sh": "HTTPS endpoint that will receive broadcast events.", "t": "`$STRING`", "key$": "url", "index$": 6 } }, "id": { "field": "eventWebhookId", "name": "id" }, "name": "event_webhook", "op": { "create": { "input": "data", "name": "create", "points": [{ "a": true, "bf": ["contactEmailAddress", "isEnabled", "topics", "url"], "co": { "id": "POST /event-webhooks", "source": "openapi3", "version": 2 }, "g": {}, "k": "http", "m": "POST", "o": "/event-webhooks", "q": {}, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "event-webhooks" }], "t": { "req": { "contactEmailAddress": "`reqdata.contact_email_address`", "isEnabled": "`reqdata.is_enabled`", "topics": "`reqdata.topic`", "url": "`reqdata.url`" }, "res": "`body`" }, "index$": 0 }], "key$": "create" }, "list": { "input": "data", "name": "list", "points": [{ "a": true, "co": { "id": "GET /event-webhooks", "source": "openapi3", "version": 2 }, "g": { "query": [{ "a": true, "explode": true, "k": "query", "n": "cursor", "or": "cursor", "r": false, "style": "form", "t": "`$STRING`", "index$": 0 }, { "a": true, "ex": 10, "explode": true, "k": "query", "n": "limit", "or": "limit", "r": false, "style": "form", "t": "`$INTEGER`", "index$": 1 }] }, "k": "http", "m": "GET", "o": "/event-webhooks", "q": {}, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "event-webhooks" }], "t": { "req": "`reqdata`", "res": "`body.items`" }, "index$": 0 }], "key$": "list" }, "remove": { "input": "data", "name": "remove", "points": [{ "a": true, "co": { "id": "DELETE /event-webhooks/{event_webhook_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "event_webhook_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "DELETE", "o": "/event-webhooks/{event_webhook_id}", "q": { "exist": ["id"] }, "r": { "param": { "event_webhook_id": "id" } }, "s": [{ "lit": "event-webhooks" }, { "var": "id" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "remove" }, "update": { "input": "data", "name": "update", "points": [{ "a": true, "bf": ["contactEmailAddress", "isEnabled", "topics", "url"], "co": { "id": "PATCH /event-webhooks/{event_webhook_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "event_webhook_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "PATCH", "o": "/event-webhooks/{event_webhook_id}", "q": { "exist": ["id"] }, "r": { "param": { "event_webhook_id": "id" } }, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "event-webhooks" }, { "var": "id" }], "t": { "req": { "contactEmailAddress": "`reqdata.contact_email_address`", "isEnabled": "`reqdata.is_enabled`", "topics": "`reqdata.topic`", "url": "`reqdata.url`" }, "res": "`body`" }, "index$": 0 }], "key$": "update" } }, "relations": { "ancestors": [] }, "key$": "event_webhook", "fact": { "desc": { "cell": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "code": "`An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).`", "codecell": "`An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).`", "flat": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "inline": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "label": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "link": "An%20HTTPS%20endpoint%20EdgeTier%20posts%20events%20to,%20for%20the%20topics%20it%20subscribes%20to:%20list,%20add,%20change%20or%20delete%20one%20%28at%20most%20five%29.", "raw": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "text": "An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).", "vendor": false } }, "name__orig": "event_webhook", "Name": "EventWebhook", "name_": "event_webhook", "name-": "event-webhook", "NAME": "EVENT_WEBHOOK", "index$": 3 }, { "active": true, "entity": "event_webhook", "key$": "BasicEventWebhookFlow", "kind": "basic", "name": "BasicEventWebhookFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": { "ref": "event_webhook_ref01" }, "m": {}, "o": "create", "s": [], "v": [], "index$": 0 }, { "a": true, "d": {}, "i": {}, "m": {}, "o": "list", "s": [], "v": [{ "apply": "ItemExists", "def": { "ref": "event_webhook_ref01" } }], "index$": 1 }, { "a": true, "d": {}, "i": { "ref": "event_webhook_ref01", "srcdatavar": "event_webhook_ref01_data", "suffix": "_up0", "textfield": "contactEmailAddress" }, "m": {}, "o": "update", "s": [{ "apply": "TextFieldMark", "def": { "mark": "Mark01-event_webhook_ref01" } }], "v": [], "index$": 2 }, { "a": true, "d": {}, "i": { "ref": "event_webhook_ref01", "suffix": "_rm0" }, "m": { "id": "event_webhook01" }, "o": "remove", "s": [], "v": [], "index$": 3 }, { "a": true, "d": {}, "i": { "suffix": "_rt0" }, "m": {}, "o": "list", "s": [], "v": [{ "apply": "ItemNotExists", "def": { "ref": "event_webhook_ref01" } }], "index$": 4 }] }, 'EventWebhook', { "POST /event-webhooks": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PostEventWebhookSchema", "type": "object", "properties": { "url": { "title": "Url", "description": "HTTPS endpoint that will receive broadcast events. Must not point to a private or otherwise internal address.", "type": "string", "format": "uri", "maxLength": 2048, "key$": "url" }, "isEnabled": { "title": "Isenabled", "description": "Whether EdgeTier should publish to this webhook. Set `false` to pause delivery without deleting the webhook.", "type": "boolean", "default": true, "key$": "isEnabled" }, "contactEmailAddress": { "title": "Contactemailaddress", "description": "Developer contact address for webhook degradations.", "type": "string", "format": "email", "nullable": true, "default": null, "key$": "contactEmailAddress" }, "topics": { "title": "Topics", "description": "Which events are in the subscription. Use `\"*\"` to subscribe to everything. Each entry may contain only lowercase letters, underscores, periods and asterisks. See the Event Webhooks section for the available topics.", "type": "array", "minItems": 1, "items": { "type": "string", "pattern": "^[a-z_.*]+$" }, "default": ["*"], "example": ["contact.*", "interaction.created", "interaction.updated"], "key$": "topics" } }, "required": ["url"], "additionalProperties": false, "x-ref": "#/components/schemas/PostEventWebhookSchema" } } }, "required": true }, "parameters": [] }, "GET /event-webhooks": { "protocol": "http", "parameters": [{ "name": "limit", "in": "query", "description": "Number of results to return in each page.", "required": false, "schema": { "type": "integer", "default": 10 }, "index$": 0 }, { "name": "cursor", "in": "query", "description": "Pagination cursor.", "required": false, "schema": { "type": "string", "minLength": 1 }, "index$": 1 }] }, "DELETE /event-webhooks/{event_webhook_id}": { "protocol": "http", "parameters": [{ "name": "event_webhook_id", "in": "path", "description": "ID of the webhook to delete.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }] }, "PATCH /event-webhooks/{event_webhook_id}": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PatchEventWebhookSchema", "description": "Supply at least one field. Omitted fields are left unchanged.", "type": "object", "minProperties": 1, "properties": { "url": { "title": "Url", "description": "HTTPS endpoint that will receive broadcast events. Must not point to a private or otherwise internal address.", "type": "string", "format": "uri", "maxLength": 2048, "key$": "url" }, "isEnabled": { "title": "Isenabled", "description": "Whether EdgeTier should publish to this webhook. Set `false` to pause delivery without deleting the webhook.", "type": "boolean", "key$": "isEnabled" }, "contactEmailAddress": { "title": "Contactemailaddress", "description": "Developer contact address for webhook degradations.", "type": "string", "format": "email", "nullable": true, "key$": "contactEmailAddress" }, "topics": { "title": "Topics", "description": "Which events are in the subscription. Use `\"*\"` to subscribe to everything. Each entry may contain only lowercase letters, underscores, periods and asterisks. See the Event Webhooks section for the available topics.", "type": "array", "minItems": 1, "items": { "type": "string", "pattern": "^[a-z_.*]+$" }, "example": ["contact.*", "interaction.created", "interaction.updated"], "key$": "topics" } }, "additionalProperties": false, "x-ref": "#/components/schemas/PatchEventWebhookSchema" } } }, "required": true }, "parameters": [{ "name": "event_webhook_id", "in": "path", "description": "ID of the webhook to update.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }] } }, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? { "event_webhook.create.0": "GET-only live run: needs POST /event-webhooks", "event_webhook.update.2": "GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}", "event_webhook.remove.3": "GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}", "event_webhook.list.4": "GET-only live run: checks a removal this run does not make" } : {});
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        // CREATE
        const event_webhook_ref01_ent = client.EventWebhook();
        let event_webhook_ref01_data = setup.data.new.event_webhook['event_webhook_ref01'];
        event_webhook_ref01_data = (await event_webhook_ref01_ent.create(event_webhook_ref01_data)).data();
        (0, node_assert_1.default)(null != event_webhook_ref01_data.eventWebhookId);
        // LIST
        const event_webhook_ref01_match = {};
        const event_webhook_ref01_list = (await event_webhook_ref01_ent.list(event_webhook_ref01_match)).map((e) => e.data());
        (0, node_assert_1.default)(!isempty(select(event_webhook_ref01_list, { eventWebhookId: event_webhook_ref01_data.eventWebhookId })));
        // UPDATE
        const event_webhook_ref01_data_up0 = {};
        event_webhook_ref01_data_up0.id = event_webhook_ref01_data.eventWebhookId;
        const event_webhook_ref01_markdef_up0 = { name: 'contactEmailAddress', value: 'Mark01-event_webhook_ref01_' + setup.now };
        event_webhook_ref01_data_up0[event_webhook_ref01_markdef_up0.name] = event_webhook_ref01_markdef_up0.value;
        const event_webhook_ref01_resdata_up0 = (await event_webhook_ref01_ent.update(event_webhook_ref01_data_up0)).data();
        (0, node_assert_1.default)(event_webhook_ref01_resdata_up0.eventWebhookId === event_webhook_ref01_data_up0.id);
        (0, node_assert_1.default)(event_webhook_ref01_resdata_up0[event_webhook_ref01_markdef_up0.name] === event_webhook_ref01_markdef_up0.value);
        // REMOVE
        const event_webhook_ref01_match_rm0 = { id: event_webhook_ref01_data.eventWebhookId };
        await event_webhook_ref01_ent.remove(event_webhook_ref01_match_rm0);
        // LIST
        const event_webhook_ref01_match_rt0 = {};
        const event_webhook_ref01_list_rt0 = (await event_webhook_ref01_ent.list(event_webhook_ref01_match_rt0)).map((e) => e.data());
        (0, node_assert_1.default)(isempty(select(event_webhook_ref01_list_rt0, { eventWebhookId: event_webhook_ref01_data.eventWebhookId })));
    });
    // <[SLOT:file]>
});
// main.kit.test.live.strict is true (the default is true): a live
// request that fails, or a live test missing an input it needs,
// fails the test.
// An account with no record for a test to read skips it either way.
const LIVE_STRICT = true;
function basicSetup(extra) {
    // TODO: fix test def options
    const options = {}; // null
    // TODO: needs test utility to resolve path
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/event_webhook/EventWebhookTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    for (const rec of Object.values(entityData.existing?.["event_webhook"] ?? {})) {
        if (null != rec?.id)
            rec.eventWebhookId = rec.id;
    }
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['event_webhook01', 'event_webhook02', 'event_webhook03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_EVENT_WEBHOOK_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
        'EDGETIER_APIKEY': '',
    });
    idmap = env['EDGETIER_TEST_EVENT_WEBHOOK_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_EVENT_WEBHOOK_ENTID'];
        idmap = rawIds && rawIds.trim() ? JSON.parse(rawIds) : {};
        if (!idmap || Array.isArray(idmap) || typeof idmap !== 'object') {
            throw new Error('Live ENTID must be a JSON object');
        }
        client = new __1.EdgetierSDK(merge([
            // FIRST, so the generated fields below win: sdk-test-control.json's
            // test.client.options adds to the live client, it does not redirect it.
            (0, utility_1.liveClientOptions)(),
            {
                apikey: env.EDGETIER_APIKEY,
            },
            // 'extra || {}', not a bare 'extra': struct.merge returns UNDEFINED when the
            // last entry is undefined, and basicSetup is normally called with no
            // argument at all - so a bare 'extra' silently discarded the apikey
            // and server values above and handed the SDK undefined. Harmless
            // while there was nothing in that object; not harmless now.
            extra || {},
            { system: { fetch: transport.fetch } }
        ]));
    }
    const setup = {
        idmap,
        env,
        options,
        client,
        struct,
        data: entityData,
        explain: 'TRUE' === env.EDGETIER_TEST_EXPLAIN,
        live,
        transport,
        now: Date.now(),
    };
    return setup;
}
//# sourceMappingURL=EventWebhookEntity.test.js.map