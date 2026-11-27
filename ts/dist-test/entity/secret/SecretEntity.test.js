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
(0, node_test_1.describe)('SecretEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.Secret();
        (0, node_assert_1.default)(null != ent);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.Secret().create({ "event_webhook_id": 1 }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['create', 'remove']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'secret.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "id": { "a": true, "h": "Id", "n": "id", "r": false, "syn": true, "t": "`$STRING`", "key$": "id", "index$": 0 } }, "id": { "field": "id", "name": "id" }, "name": "secret", "op": { "create": { "input": "data", "name": "create", "points": [{ "a": true, "co": { "id": "POST /event-webhooks/{event_webhook_id}/secrets", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "event_webhook_id", "or": "event_webhook_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "POST", "o": "/event-webhooks/{event_webhook_id}/secrets", "q": { "exist": ["event_webhook_id"] }, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "event-webhooks" }, { "var": "event_webhook_id" }, { "lit": "secrets" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "create" }, "remove": { "input": "data", "name": "remove", "points": [{ "a": true, "co": { "id": "DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "event_webhook_id", "or": "event_webhook_id", "r": true, "t": "`$STRING`", "index$": 0 }, { "a": true, "k": "param", "n": "id", "or": "event_webhook_secret_id", "r": true, "t": "`$STRING`", "index$": 1 }] }, "k": "http", "m": "DELETE", "o": "/event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}", "q": { "exist": ["event_webhook_id", "id"] }, "r": { "param": { "event_webhook_secret_id": "id" } }, "s": [{ "lit": "event-webhooks" }, { "var": "event_webhook_id" }, { "lit": "secrets" }, { "var": "id" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "remove" } }, "relations": { "ancestors": [["$.main.kit.entity.event_webhook"]] }, "fact": { "desc": { "cell": "", "code": "", "codecell": "", "flat": "", "inline": "", "label": "", "link": "", "raw": "", "text": "", "vendor": true } }, "key$": "secret", "name__orig": "secret", "Name": "Secret", "name_": "secret", "name-": "secret", "NAME": "SECRET", "index$": 7 }, { "active": true, "entity": "secret", "key$": "BasicSecretFlow", "kind": "basic", "name": "BasicSecretFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": { "ref": "secret_ref01" }, "m": { "event_webhook_id": "event_webhook01" }, "o": "create", "s": [], "v": [], "index$": 0 }, { "a": true, "d": {}, "i": { "ref": "secret_ref01", "suffix": "_rm0" }, "m": { "event_webhook_id": "event_webhook01", "id": "secret01" }, "o": "remove", "s": [], "v": [], "index$": 1 }] }, 'Secret', { "POST /event-webhooks/{event_webhook_id}/secrets": { "protocol": "http", "parameters": [{ "name": "event_webhook_id", "in": "path", "description": "ID of the webhook to create a secret for.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }] }, "DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}": { "protocol": "http", "parameters": [{ "name": "event_webhook_id", "in": "path", "description": "ID of the webhook the secret belongs to.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }, { "name": "event_webhook_secret_id", "in": "path", "description": "ID of the secret to delete.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 1 }] } }, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? { "secret.create.0": "GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets", "secret.remove.1": "GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}" } : {});
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        // CREATE
        const secret_ref01_ent = client.Secret();
        let secret_ref01_data = setup.data.new.secret['secret_ref01'];
        secret_ref01_data['event_webhook_id'] = setup.idmap['event_webhook01'];
        secret_ref01_data = (await secret_ref01_ent.create(secret_ref01_data)).data();
        (0, node_assert_1.default)(null != secret_ref01_data.id);
        // REMOVE
        const secret_ref01_match_rm0 = { id: secret_ref01_data.id };
        secret_ref01_match_rm0['event_webhook_id'] = setup.idmap['event_webhook_id'] ?? setup.idmap['event_webhook01'];
        await secret_ref01_ent.remove(secret_ref01_match_rm0);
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
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/secret/SecretTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['secret01', 'secret02', 'secret03', 'event_webhook01', 'event_webhook02', 'event_webhook03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_SECRET_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
    });
    idmap = env['EDGETIER_TEST_SECRET_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_SECRET_ENTID'];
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
//# sourceMappingURL=SecretEntity.test.js.map