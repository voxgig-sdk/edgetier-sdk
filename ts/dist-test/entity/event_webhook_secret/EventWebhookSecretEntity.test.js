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
(0, node_test_1.describe)('EventWebhookSecretEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.EventWebhookSecret();
        (0, node_assert_1.default)(null != ent);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.EventWebhookSecret().list({ "event_webhook_id": 1 }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['list']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'event_webhook_secret.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "clientId": { "a": true, "fo": "uuid", "h": "Client Id", "n": "clientId", "r": false, "t": "`$STRING`", "key$": "clientId", "index$": 0 }, "createDateTime": { "a": true, "fo": "date-time", "h": "Create Date Time", "n": "createDateTime", "r": false, "sh": "When the secret was created.", "t": "`$STRING`", "key$": "createDateTime", "index$": 1 }, "eventWebhookId": { "a": true, "fo": "uuid", "h": "Event Webhook Id", "n": "eventWebhookId", "r": false, "sh": "Identifier of the webhook the secret belongs to.", "t": "`$STRING`", "key$": "eventWebhookId", "index$": 2 }, "eventWebhookSecretId": { "a": true, "fo": "uuid", "h": "Event Webhook Secret Id", "n": "eventWebhookSecretId", "r": false, "sh": "Unique identifier for the secret.", "t": "`$STRING`", "key$": "eventWebhookSecretId", "index$": 3 }, "secretPreview": { "a": true, "h": "Secret Preview", "n": "secretPreview", "r": false, "sh": "Masked identifier for the secret: asterisks followed by its last six characters.", "t": "`$STRING`", "key$": "secretPreview", "index$": 4 }, "updateDateTime": { "a": true, "fo": "date-time", "h": "Update Date Time", "n": "updateDateTime", "r": false, "sh": "When the secret was last updated.", "t": "`$STRING`", "key$": "updateDateTime", "index$": 5 } }, "name": "event_webhook_secret", "op": { "list": { "input": "data", "name": "list", "points": [{ "a": true, "co": { "id": "GET /event-webhooks/{event_webhook_id}/secrets", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "event_webhook_id", "or": "event_webhook_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "GET", "o": "/event-webhooks/{event_webhook_id}/secrets", "q": { "exist": ["event_webhook_id"] }, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "event-webhooks" }, { "var": "event_webhook_id" }, { "lit": "secrets" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "list" } }, "relations": { "ancestors": [["$.main.kit.entity.event_webhook"]] }, "fact": { "desc": { "cell": "", "code": "", "codecell": "", "flat": "", "inline": "", "label": "", "link": "", "raw": "", "text": "", "vendor": true } }, "key$": "event_webhook_secret", "name__orig": "event_webhook_secret", "Name": "EventWebhookSecret", "name_": "event_webhook_secret", "name-": "event-webhook-secret", "NAME": "EVENT_WEBHOOK_SECRET", "index$": 4 }, { "active": true, "entity": "event_webhook_secret", "key$": "BasicEventWebhookSecretFlow", "kind": "basic", "name": "BasicEventWebhookSecretFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": {}, "m": { "event_webhook_id": "event_webhook01" }, "o": "list", "s": [], "v": [{ "apply": "ItemExists", "def": { "ref": "event_webhook_secret_ref01" } }], "index$": 0 }] }, 'EventWebhookSecret', { "GET /event-webhooks/{event_webhook_id}/secrets": { "protocol": "http", "parameters": [{ "name": "event_webhook_id", "in": "path", "description": "ID of the webhook whose secrets to list.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }] } }, { strict: LIVE_STRICT, t });
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        let event_webhook_secret_ref01_data = Object.values(setup.data.existing.event_webhook_secret)[0];
        // LIST
        const event_webhook_secret_ref01_ent = client.EventWebhookSecret();
        const event_webhook_secret_ref01_match = {};
        event_webhook_secret_ref01_match['event_webhook_id'] = setup.idmap['event_webhook01'];
        const event_webhook_secret_ref01_list = (await event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match)).map((e) => e.data());
    });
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
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/event_webhook_secret/EventWebhookSecretTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['event_webhook_secret01', 'event_webhook_secret02', 'event_webhook_secret03', 'event_webhook01', 'event_webhook02', 'event_webhook03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
    });
    idmap = env['EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID'];
        idmap = rawIds && rawIds.trim() ? JSON.parse(rawIds) : {};
        if (!idmap || Array.isArray(idmap) || typeof idmap !== 'object') {
            throw new Error('Live ENTID must be a JSON object');
        }
        client = new __1.EdgetierSDK(merge([
            // FIRST, so the generated fields below win: sdk-test-control.json's
            // test.client.options adds to the live client, it does not redirect it.
            (0, utility_1.liveClientOptions)(),
            {},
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
//# sourceMappingURL=EventWebhookSecretEntity.test.js.map