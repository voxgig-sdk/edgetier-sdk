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
(0, node_test_1.describe)('RecordingUrlEntity', async () => {
    // Per-test live pacing. Delay is read from sdk-test-control.json's
    // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
    (0, node_test_1.afterEach)((0, utility_1.liveDelay)('EDGETIER_TEST_LIVE'));
    (0, node_test_1.test)('instance', async () => {
        const testsdk = __1.EdgetierSDK.test();
        const ent = testsdk.RecordingUrl();
        (0, node_assert_1.default)(null != ent);
    });
    (0, node_test_1.test)('validate', async (t) => {
        if (null == __1.config.feature?.validate) {
            t.skip('feature not present in this SDK: validate');
            return;
        }
        const client = __1.EdgetierSDK.test(undefined, { feature: { validate: { active: true } } });
        await node_assert_1.default.rejects(client.RecordingUrl().create({ "interaction_id": 1, "fileExtension": "x" }), (err) => 'validate_failed' === err.code);
    });
    (0, node_test_1.test)('create-route', async () => {
        const client = __1.EdgetierSDK.test();
        const given = { interaction_id: "route101" };
        const dflt = __1.EdgetierSDK.test(undefined, { params: given });
        for (const [ent, data] of [[client.RecordingUrl(given), {}], [client.RecordingUrl(), given], [dflt.RecordingUrl(), {}]]) {
            const explain = {};
            await ent.create({ ...data }, { explain });
            for (const val of Object.values(given)) {
                (0, node_assert_1.default)(String(explain.fetchdef?.url).includes(String(val)), String(explain.fetchdef?.url));
            }
        }
    });
    (0, node_test_1.test)('direct-route', async () => {
        const given = { interaction_id: "route101" };
        const fetchdef = await __1.EdgetierSDK.test(undefined, { params: given })
            .prepare({ path: "/interactions/{interaction_id}/recordings/urls", method: 'GET' });
        for (const val of Object.values(given)) {
            (0, node_assert_1.default)(String(fetchdef?.url).includes(String(val)), String(fetchdef?.url ?? fetchdef));
        }
    });
    (0, node_test_1.test)('basic', async (t) => {
        const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE;
        for (const op of ['create']) {
            if (!live && (0, utility_1.maybeSkipControl)(t, 'entityOp', 'recording_url.' + op, live))
                return;
        }
        const setup = basicSetup();
        if (setup.live) {
            return (0, live_entity_1.runLiveEntity)(setup, { "active": true, "alias": { "field": {} }, "fields": { "expiryDateTime": { "a": true, "fo": "date-time", "h": "Expiry Date Time", "n": "expiryDateTime", "r": false, "sh": "ISO 8601 datetime when the presigned URL expires.", "t": "`$STRING`", "key$": "expiryDateTime", "index$": 0 }, "fields": { "a": true, "h": "Fields", "n": "fields", "r": false, "sh": "Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields.", "t": "`$OBJECT`", "key$": "fields", "index$": 1 }, "fileExtension": { "a": true, "h": "File Extension", "n": "fileExtension", "r": true, "sh": "File extension of the file to be uploaded (e.g., 'mp3', 'wav').", "t": "`$STRING`", "key$": "fileExtension", "index$": 2 }, "fileName": { "a": true, "h": "File Name", "n": "fileName", "r": false, "sh": "The file name to use when uploading (format: {interaction_id}.{file_extension}).", "t": "`$STRING`", "key$": "fileName", "index$": 3 }, "url": { "a": true, "h": "Url", "n": "url", "r": false, "sh": "Presigned POST URL for uploading the file to S3.", "t": "`$STRING`", "key$": "url", "index$": 4 } }, "name": "recording_url", "op": { "create": { "input": "data", "name": "create", "points": [{ "a": true, "bf": ["fileExtension"], "co": { "id": "POST /interactions/{interaction_id}/recordings/urls", "source": "openapi3", "version": 2 }, "g": { "params": [{ "a": true, "k": "param", "n": "interaction_id", "or": "interaction_id", "r": true, "t": "`$STRING`", "index$": 0 }] }, "k": "http", "m": "POST", "o": "/interactions/{interaction_id}/recordings/urls", "q": { "exist": ["interaction_id"] }, "r": {}, "rs": { "kind": "json", "media": "application/json" }, "s": [{ "lit": "interactions" }, { "var": "interaction_id" }, { "lit": "recordings" }, { "lit": "urls" }], "t": { "req": { "fileExtension": "`reqdata.file_extension`" }, "res": "`body`" }, "index$": 0 }], "key$": "create" } }, "relations": { "ancestors": [["$.main.kit.entity.interaction"]] }, "key$": "recording_url", "fact": { "desc": { "cell": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "code": "`A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.`", "codecell": "`A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.`", "flat": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "inline": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "label": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "link": "A%20pre-signed%20upload%20for%20one%20call%20recording:%20the%20address,%20the%20form%20fields%20to%20send%20with%20the%20file,%20and%20the%20file%20name%20to%20attach%20afterwards.", "raw": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "text": "A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.", "vendor": false } }, "name__orig": "recording_url", "Name": "RecordingUrl", "name_": "recording_url", "name-": "recording-url", "NAME": "RECORDING_URL", "index$": 8 }, { "active": true, "entity": "recording_url", "key$": "BasicRecordingUrlFlow", "kind": "basic", "name": "BasicRecordingUrlFlow", "param": {}, "step": [{ "a": true, "d": {}, "i": { "ref": "recording_url_ref01" }, "m": { "interaction_id": "interaction01" }, "o": "create", "s": [], "v": [], "index$": 0 }] }, 'RecordingUrl', { "POST /interactions/{interaction_id}/recordings/urls": { "protocol": "http", "requestBody": { "content": { "application/json": { "schema": { "title": "PostInteractionRecordingUrlSchema", "type": "object", "required": ["fileExtension"], "properties": { "fileExtension": { "title": "FileExtension", "type": "string", "description": "File extension of the file to be uploaded (e.g., 'mp3', 'wav').", "key$": "fileExtension" } }, "additionalProperties": false, "x-ref": "#/components/schemas/PostInteractionRecordingUrlSchema" } } }, "required": true }, "parameters": [{ "name": "interaction_id", "in": "path", "description": "ID of the interaction to add a recording to. Returned from POST /interactions.", "required": true, "style": "simple", "explode": false, "schema": { "type": "string" }, "index$": 0 }] } }, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? { "recording_url.create.0": "GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls" } : {});
        }
        const client = setup.client;
        const struct = setup.struct;
        const isempty = struct.isempty;
        const select = struct.select;
        // CREATE
        const recording_url_ref01_ent = client.RecordingUrl();
        let recording_url_ref01_data = setup.data.new.recording_url['recording_url_ref01'];
        recording_url_ref01_data['interaction_id'] = setup.idmap['interaction01'];
        recording_url_ref01_data = (await recording_url_ref01_ent.create(recording_url_ref01_data)).data();
        (0, node_assert_1.default)(null != recording_url_ref01_data);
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
    const entityDataFile = node_path_1.default.resolve(__dirname, '../../../../.sdk/test/entity/recording_url/RecordingUrlTestData.json');
    // TODO: file ready util needed?
    const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8');
    // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
    const entityData = JSON.parse(entityDataSource);
    options.entity = entityData.existing;
    let client = __1.EdgetierSDK.test(options, extra);
    const struct = client.utility().struct;
    const merge = struct.merge;
    const transform = struct.transform;
    let idmap = transform(['recording_url01', 'recording_url02', 'recording_url03', 'interaction01', 'interaction02', 'interaction03'], {
        '`$PACK`': ['', {
                '`$KEY`': '`$COPY`',
                '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
            }]
    });
    const env = (0, utility_1.envOverride)({
        'EDGETIER_TEST_RECORDING_URL_ENTID': idmap,
        'EDGETIER_TEST_LIVE': 'FALSE',
        'EDGETIER_TEST_EXPLAIN': 'FALSE',
        'EDGETIER_APIKEY': '',
    });
    idmap = env['EDGETIER_TEST_RECORDING_URL_ENTID'];
    const live = 'TRUE' === env.EDGETIER_TEST_LIVE;
    const transport = (0, live_runner_1.createLiveTransport)();
    if (live) {
        const rawIds = process.env['EDGETIER_TEST_RECORDING_URL_ENTID'];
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
//# sourceMappingURL=RecordingUrlEntity.test.js.map