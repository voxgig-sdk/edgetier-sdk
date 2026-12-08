"use strict";
// A client built with no credential, outside test mode, as this SDK's config
// describes it: created, with its one request carrying none, unless the
// project requires the credential, when construction is refused.
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = require("node:assert");
const __1 = require("..");
// A base of its own, so the client takes the first scheme, not a server's.
const BASE = 'https://keyless.example.test';
(0, node_test_1.test)('construction: keyless', async (t) => {
    const cfg = __1.config;
    const scheme = (cfg.schemes ?? [])[0];
    const credential = scheme?.credential ?? cfg.credential ?? [];
    const auth = scheme?.auth ?? cfg.options?.auth ?? {};
    if ('hmac' === scheme?.kind) {
        return t.skip('keyless: skipped, the first scheme signs, which the hmac feature does');
    }
    if (['apikey', 'secret'].some((name) => 'string' === typeof cfg.options?.[name] && '' !== cfg.options[name])) {
        return t.skip("keyless: skipped, this SDK's config sets a credential");
    }
    const sent = [];
    const fetch = async (url, init) => {
        const headers = {};
        for (const [name, value] of Object.entries(init?.headers ?? {})) {
            headers[name.toLowerCase()] = String(value);
        }
        sent.push({ url: String(url), headers });
        return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const options = { base: BASE, system: { fetch } };
    if (0 < credential.length) {
        (0, node_assert_1.throws)(() => new __1.EdgetierSDK(options), (err) => {
            (0, node_assert_1.strictEqual)(err.code, 'auth_required', err.message);
            for (const name of credential) {
                (0, node_assert_1.ok)(err.message.includes(name), name + ': ' + err.message);
            }
            (0, node_assert_1.ok)(err.message.includes('auth: null'), err.message);
            return true;
        });
        (0, node_assert_1.strictEqual)(sent.length, 0);
        console.log('keyless: refused without ' + credential.join(', '));
        return;
    }
    const res = await new __1.EdgetierSDK(options).direct({ path: '/keyless', method: 'GET' });
    (0, node_assert_1.ok)(res.ok, 'the request failed: ' + res.err?.message);
    (0, node_assert_1.strictEqual)(sent.length, 1, 'one request');
    const seen = JSON.stringify(sent[0]);
    const name = String(auth.name ?? '').toLowerCase();
    const where = auth.in ?? 'header';
    for (const header of ['authorization', 'cookie', 'header' === where ? name : '']) {
        (0, node_assert_1.strictEqual)(sent[0].headers[header], undefined, header + ' was sent: ' + seen);
    }
    (0, node_assert_1.ok)(!Object.values(sent[0].headers).some((v) => /^(basic|bearer)\b/i.test(v)), 'a credential header was sent: ' + seen);
    if ('query' === where && '' !== name) {
        (0, node_assert_1.ok)(!new URL(sent[0].url).searchParams.has(auth.name), 'the credential parameter was sent: ' + seen);
    }
    console.log('keyless: sent 1 request, no credential');
});
//# sourceMappingURL=construction.test.js.map