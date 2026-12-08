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
(0, node_test_1.describe)('AgentEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.Agent();
        (0, node_assert_1.default)(null != ent);
    });
    class FailHook extends __1.BaseFeature {
        name = 'failhook';
        version = '0.0.1';
        active = true;
        unexpected = 0;
        init() { }
        PreSpec() { throw new Error('agent hook failed'); }
        PreUnexpected() { this.unexpected++; }
    }
    (0, node_test_1.test)('stream-error', async () => {
        const offline = { net: { offline: true } };
        await node_assert_1.default.rejects(async () => {
            for await (const _item of __1.EdgetierSDK.test(offline).Agent().stream('list')) { }
        }, /offline/);
        for await (const _item of __1.EdgetierSDK.test(offline).Agent()
            .stream('list', undefined, { ctrl: { throw: false } })) { }
        if (null != __1.config.feature?.rbac) {
            const denied = __1.EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } });
            await node_assert_1.default.rejects(async () => {
                for await (const _item of denied.Agent().stream('list')) { }
            }, (err) => 'rbac_denied' === err.code);
        }
    });
    (0, node_test_1.test)('stream-ctrl', async () => {
        const explain = {};
        const ctrl = { explain };
        for await (const _item of __1.EdgetierSDK.test().Agent().stream('list', undefined, { ctrl })) { }
        node_assert_1.default.deepStrictEqual(Object.keys(ctrl), ['explain']);
        (0, node_assert_1.default)(explain === ctrl.explain && 0 < Object.keys(explain).length);
    });
    (0, node_test_1.test)('unexpected', async () => {
        const hook = new FailHook();
        const client = new __1.EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] });
        await node_assert_1.default.rejects(client.Agent().list(), /hook failed/);
        (0, node_assert_1.default)(0 < hook.unexpected);
        const fired = hook.unexpected;
        node_assert_1.default.strictEqual(await client.Agent().list(undefined, { throw: false }), undefined);
        (0, node_assert_1.default)(fired < hook.unexpected);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.Agent().list({ "cursor": 1 }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['create', 'list', 'update', 'load']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'agent.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "agentId": { "a": true, "fo": "uuid", "h": "Agent Id", "n": "agentId", "op": { "list": { "req": true, "type": "`$STRING`" } }, "r": false, "t": "`$STRING`", "key$": "agentId", "index$": 0 }, "agentState": { "a": true, "h": "Agent State", "n": "agentState", "r": false, "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "agentState", "index$": 1 }, "agentStateId": { "a": true, "h": "Agent State Id", "n": "agentStateId", "r": false, "sh": "ID of the newly assigned agent state.", "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "agentStateId", "index$": 2 }, "agentStateUpdateDateTime": { "a": true, "fo": "date-time", "h": "Agent State Update Date Time", "n": "agentStateUpdateDateTime", "r": false, "sh": "Time of the latest agent state change.", "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "agentStateUpdateDateTime", "index$": 3 }, "clientId": { "a": true, "fo": "uuid", "h": "Client Id", "n": "clientId", "op": { "list": { "req": true, "type": "`$STRING`" } }, "r": false, "t": "`$STRING`", "key$": "clientId", "index$": 4 }, "email": { "a": true, "fo": "email", "h": "Email", "n": "email", "op": { "list": { "req": true, "type": "`$STRING`" } }, "r": false, "sh": "Email of the agent.", "t": "`$STRING`", "key$": "email", "index$": 5 }, "externalReference": { "a": true, "h": "External Reference", "n": "externalReference", "op": { "create": { "req": true, "type": "`$OBJECT`" }, "list": { "req": true, "type": "`$OBJECT`" } }, "r": false, "sh": "Agent information coming from the external integration.", "t": "`$OBJECT`", "key$": "externalReference", "index$": 6 }, "isBot": { "a": true, "h": "Is Bot", "n": "isBot", "r": false, "sh": "Whether the agent is a bot.", "t": "`$BOOLEAN`", "key$": "isBot", "index$": 7 }, "lastLoginDateTime": { "a": true, "fo": "date-time", "h": "Last Login Date Time", "n": "lastLoginDateTime", "r": false, "sh": "Last time the agent logged in.", "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "lastLoginDateTime", "index$": 8 }, "name": { "a": true, "h": "Name", "n": "name", "r": false, "sh": "Name of the agent.", "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "name", "index$": 9 }, "tags": { "a": true, "h": "Tags", "n": "tags", "r": false, "sh": "Tags associated to an agent.", "t": "`$ARRAY`", "key$": "tags", "index$": 10 }, "userId": { "a": true, "h": "User Id", "n": "userId", "r": false, "t": ["`$ONE`", ["`$STRING`", "`$NULL`"]], "key$": "userId", "index$": 11 } }, "id": { "field": "agentId", "name": "id" }, "name": "agent", "op": { "create": { "input": "data", "name": "create", "points": [{ "a": true, "bf": ["email", "externalReference", "name", "tags"], "co": { "id": "POST /agents", "source": "openapi3", "version": 2 }, "g": {}, "k": "http", "m": "POST", "o": "/agents", "q": {}, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "agents" }], "t": { "req": { "email": "`reqdata.email`", "externalReference": "`reqdata.external_reference`", "name": "`reqdata.name`", "tags": "`reqdata.tag`" }, "res": "`body`" }, "index$": 0 }], "key$": "create" }, "list": { "input": "data", "name": "list", "points": [{ "a": true, "co": { "id": "GET /agents", "source": "openapi3", "version": 2 }, "g": { "query": [{ "a": true, "explode": true, "k": "query", "n": "cursor", "or": "cursor", "r": false, "style": "form", "t": "`$STRING`", "index$": 0 }, { "a": true, "explode": true, "k": "query", "n": "email", "or": "email", "r": false, "style": "form", "t": "`$STRING`", "index$": 1 }, { "a": true, "explode": true, "k": "query", "n": "external_reference", "or": "external_reference", "r": false, "style": "form", "t": "`$STRING`", "index$": 2 }, { "a": true, "explode": true, "k": "query", "n": "interaction_end_date_time", "or": "interaction_end_date_time", "r": false, "style": "form", "t": "`$STRING`", "index$": 3 }, { "a": true, "explode": true, "k": "query", "n": "interaction_start_date_time", "or": "interaction_start_date_time", "r": false, "style": "form", "t": "`$STRING`", "index$": 4 }, { "a": true, "ex": 10, "explode": true, "k": "query", "n": "limit", "or": "limit", "r": false, "style": "form", "t": "`$INTEGER`", "index$": 5 }, { "a": true, "ex": "email.asc", "explode": true, "k": "query", "n": "order_by", "or": "order_by", "r": false, "style": "form", "t": "`$STRING`", "index$": 6 }] }, "k": "http", "m": "GET", "o": "/agents", "q": {}, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "agents" }], "t": { "req": "`reqdata`", "res": "`body.items`" }, "index$": 0 }], "key$": "list" }, "load": { "input": "data", "name": "load", "points": [{ "a": true, "co": { "id": "GET /agents/{agent_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "agent_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "GET", "o": "/agents/{agent_id}", "q": { "exist": ["id"] }, "r": { "param": { "agent_id": "id" } }, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "agents" }, { "var": "id" }], "t": { "req": "`reqdata`", "res": "`body`" }, "index$": 0 }], "key$": "load" }, "update": { "input": "data", "name": "update", "points": [{ "a": true, "bf": ["email", "externalReference", "name", "tags"], "co": { "id": "PATCH /agents/{agent_id}", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "id", "or": "agent_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "PATCH", "o": "/agents/{agent_id}", "q": { "exist": ["id"] }, "r": { "param": { "agent_id": "id" } }, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "agents" }, { "var": "id" }], "t": { "req": { "email": "`reqdata.email`", "externalReference": "`reqdata.external_reference`", "name": "`reqdata.name`", "tags": "`reqdata.tag`" }, "res": "`body`" }, "index$": 0 }], "key$": "update" } }, "relations": { "ancestors": [] }, "key$": "agent", "fact": { "desc": { "cell": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "code": "`A contact-centre agent: list agents by email or external reference, add one, read one, or change one.`", "codecell": "`A contact-centre agent: list agents by email or external reference, add one, read one, or change one.`", "flat": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "inline": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "label": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "link": "A%20contact-centre%20agent:%20list%20agents%20by%20email%20or%20external%20reference,%20add%20one,%20read%20one,%20or%20change%20one.", "raw": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "text": "A contact-centre agent: list agents by email or external reference, add one, read one, or change one.", "vendor": false } }, "name__orig": "agent", "Name": "Agent", "name_": "agent", "name-": "agent", "NAME": "AGENT", "index$": 0 }, { "active": true, "entity": "agent", "key$": "BasicAgentFlow", "kind": "basic", "name": "BasicAgentFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": { "ref": "agent_ref01" }, "m": {}, "o": "create", "s": [], "v": [], "index$": 0 }, { "a": true, "d": {}, "i": {}, "m": {}, "o": "list", "s": [], "v": [{ "apply": "ItemExists", "def": { "ref": "agent_ref01" } }], "index$": 1 }, { "a": true, "d": {}, "i": { "ref": "agent_ref01", "srcdatavar": "agent_ref01_data", "suffix": "_up0", "textfield": "agentState" }, "m": {}, "o": "update", "s": [{ "apply": "TextFieldMark", "def": { "mark": "Mark01-agent_ref01" } }], "v": [], "index$": 2 }, { "a": true, "d": {}, "i": { "ref": "agent_ref01", "srcdatavar": "agent_ref01_data", "suffix": "_dt0" }, "m": { "id": "agent01" }, "o": "load", "s": [], "v": [{ "apply": "TextFieldMark", "def": { "mark": "Mark01-agent_ref01" } }], "index$": 3, "route": "GET /agents/{agent_id}", "record": {} }] }, 'Agent', { "POST /agents": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PostAgentSchema", "type": "object", "properties": { "name": { "title": "Name", "description": "Name of the agent.", "type": "string", "key$": "name" }, "email": { "title": "Email", "description": "Email of the agent.", "minLength": 1, "type": "string", "key$": "email" }, "externalReference": { "title": "Externalreference", "description": "Agent information coming from the external integration.", "type": "object", "key$": "externalReference" }, "tags": { "title": "Tags", "description": "Tags associated to an agent.", "default": {}, "type": "object", "additionalProperties": { "type": "array", "items": { "type": "string" } }, "key$": "tags" } }, "required": ["externalReference"], "additionalProperties": false, "x-ref": "#/components/schemas/PostAgentSchema" } } }, "required": true }, "parameters": [] }, "GET /agents": { "protocol": "http", "parameters": [{ "name": "limit", "in": "query", "description": "Number of results to return in each page.", "required": false, "schema": { "type": "integer", "default": 10 }, "index$": 0 }, { "name": "cursor", "in": "query", "description": "Pagination cursor.", "required": false, "schema": { "type": "string", "minLength": 1 }, "index$": 1 }, { "name": "external_reference", "in": "query", "description": "External reference.", "required": false, "schema": { "type": "string" }, "index$": 2 }, { "name": "email", "in": "query", "description": "Agent email.", "required": false, "schema": { "type": "string", "minLength": 1 }, "index$": 3 }, { "name": "order_by", "in": "query", "description": "How to order the results.", "required": false, "schema": { "type": "string", "default": "email.asc" }, "index$": 4 }, { "name": "interaction_start_date_time", "in": "query", "description": "Filter agents that have been active after this date.", "required": false, "schema": { "type": "string", "format": "date-time" }, "index$": 5 }, { "name": "interaction_end_date_time", "in": "query", "description": "Filter agents that have been active before this date.", "required": false, "schema": { "type": "string", "format": "date-time" }, "index$": 6 }] }, "GET /agents/{agent_id}": { "protocol": "http", "parameters": [{ "name": "agent_id", "in": "path", "description": "ID of the agent to retrieve.", "required": true, "schema": { "type": "string", "format": "uuid" }, "index$": 0 }] }, "PATCH /agents/{agent_id}": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PatchAgentSchema", "type": "object", "properties": { "name": { "title": "Name", "description": "Name of the agent.", "type": "string", "key$": "name" }, "email": { "title": "Email", "description": "Email of the agent.", "minLength": 1, "type": "string", "key$": "email" }, "externalReference": { "title": "Externalreference", "description": "Agent information coming from the external integration.", "type": "object", "key$": "externalReference" }, "tags": { "title": "Tags", "description": "Tags associated to an agent.", "default": {}, "type": "object", "additionalProperties": { "type": "array", "items": { "type": "string" } }, "key$": "tags" } }, "additionalProperties": false, "x-ref": "#/components/schemas/PatchAgentSchema" } } }, "required": true }, "parameters": [{ "name": "agent_id", "in": "path", "description": "ID for the agent to update.", "required": true, "style": "simple", "explode": false, "schema": { "type": "string" }, "index$": 0 }] } }, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? { "agent.create.0": "GET-only live run: needs POST /agents", "agent.update.2": "GET-only live run: needs PATCH /agents/{agent_id}" } : {});
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        // CREATE
        const agent_ref01_ent = client.Agent();
        let agent_ref01_data = setup.data.new.agent['agent_ref01'];
        agent_ref01_data = (await agent_ref01_ent.create(agent_ref01_data)).data();
        (0, node_assert_1.default)(null != agent_ref01_data.agentId);
        // LIST
        const agent_ref01_match = {};
        const agent_ref01_list = (await agent_ref01_ent.list(agent_ref01_match)).map((e) => e.data());
        (0, node_assert_1.default)(!isempty(select(agent_ref01_list, { agentId: agent_ref01_data.agentId })));
        // UPDATE
        const agent_ref01_data_up0 = {};
        agent_ref01_data_up0.id = agent_ref01_data.agentId;
        const agent_ref01_markdef_up0 = { name: 'agentState', value: 'Mark01-agent_ref01_' + setup.now };
        agent_ref01_data_up0[agent_ref01_markdef_up0.name] = agent_ref01_markdef_up0.value;
        const agent_ref01_resdata_up0 = (await agent_ref01_ent.update(agent_ref01_data_up0)).data();
        (0, node_assert_1.default)(agent_ref01_resdata_up0.agentId === agent_ref01_data_up0.id);
        (0, node_assert_1.default)(agent_ref01_resdata_up0[agent_ref01_markdef_up0.name] === agent_ref01_markdef_up0.value);
        // LOAD
        const agent_ref01_match_dt0 = {};
        agent_ref01_match_dt0.id = agent_ref01_data.agentId;
        const agent_ref01_data_dt0 = (await agent_ref01_ent.load(agent_ref01_match_dt0)).data();
        (0, node_assert_1.default)(agent_ref01_data_dt0.agentId === agent_ref01_data.agentId);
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
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/agent/AgentTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    for (const rec of Object.values(entityData.existing?.["agent"] ?? {})) {
        if (null != rec?.id)
            rec.agentId = rec.id;
    }
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['agent01', 'agent02', 'agent03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_AGENT_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
        'EDGETIER_APIKEY': '',
    });
    idmap = env['EDGETIER_TEST_AGENT_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_AGENT_ENTID'];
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
//# sourceMappingURL=AgentEntity.test.js.map