

import Path from 'node:path'
import * as Fs from 'node:fs'
import { createHash } from 'node:crypto'

import { test, describe, afterEach } from 'node:test'
import assert from 'node:assert'
import { createLiveTransport } from '../../live-runner'
import { runLiveEntity } from '../../live-entity'


import { EdgetierSDK, BaseFeature, config, stdutil } from '../../..'

import {
  envOverride,
  fileContent,
  liveClientOptions,
  liveDelay,
  loadEnvLocal,
  makeCtrl,
  makeMatch,
  makeReqdata,
  makeStepData,
  makeValid,
  maybeSkipControl,
} from '../../utility'


loadEnvLocal(__dirname + '/../../../../.env.local')


describe('EventWebhookSecretEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.EventWebhookSecret()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.EventWebhookSecret().list({"event_webhook_id":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })

  test('create-route', async () => {
    const client = EdgetierSDK.test()
    const given: any = { event_webhook_id: "route101" }
    const dflt = EdgetierSDK.test(undefined, { params: given })
    for (const [ent, data] of [[client.EventWebhookSecret(given), {}], [client.EventWebhookSecret(), given], [dflt.EventWebhookSecret(), {}]] as any[]) {
      const explain: any = {}
      await ent.create({ ...data }, { explain })
      for (const val of Object.values(given)) {
        assert(String(explain.fetchdef?.url).includes(String(val)), String(explain.fetchdef?.url))
      }
    }
  })

  test('direct-route', async () => {
    const given = { event_webhook_id: "route101" }
    const fetchdef: any = await EdgetierSDK.test(undefined, { params: given })
      .prepare({ path: "/event-webhooks/{event_webhook_id}/secrets", method: 'GET' })
    for (const val of Object.values(given)) {
      assert(String(fetchdef?.url).includes(String(val)), String(fetchdef?.url ?? fetchdef))
    }
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create', 'list', 'remove']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'event_webhook_secret.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"clientId":{"a":true,"fo":"uuid","h":"Client Id","n":"clientId","r":false,"t":"`$STRING`","key$":"clientId","index$":0},"createDateTime":{"a":true,"fo":"date-time","h":"Create Date Time","n":"createDateTime","r":false,"sh":"When the secret was created.","t":"`$STRING`","key$":"createDateTime","index$":1},"eventWebhookId":{"a":true,"fo":"uuid","h":"Event Webhook Id","n":"eventWebhookId","r":false,"sh":"Identifier of the webhook the secret belongs to.","t":"`$STRING`","key$":"eventWebhookId","index$":2},"eventWebhookSecretId":{"a":true,"fo":"uuid","h":"Event Webhook Secret Id","n":"eventWebhookSecretId","r":false,"sh":"Unique identifier for the secret.","t":"`$STRING`","key$":"eventWebhookSecretId","index$":3},"id":{"a":true,"h":"Id","n":"id","r":false,"syn":true,"t":"`$STRING`","key$":"id","index$":4},"secretPreview":{"a":true,"h":"Secret Preview","n":"secretPreview","r":false,"sh":"Masked identifier for the secret: asterisks followed by its last six characters.","t":"`$STRING`","key$":"secretPreview","index$":5},"updateDateTime":{"a":true,"fo":"date-time","h":"Update Date Time","n":"updateDateTime","r":false,"sh":"When the secret was last updated.","t":"`$STRING`","key$":"updateDateTime","index$":6}},"id":{"field":"id","name":"id"},"name":"event_webhook_secret","op":{"create":{"input":"data","name":"create","points":[{"a":true,"co":{"id":"POST /event-webhooks/{event_webhook_id}/secrets","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"event_webhook_id","or":"event_webhook_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"POST","o":"/event-webhooks/{event_webhook_id}/secrets","q":{"exist":["event_webhook_id"]},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"event-webhooks"},{"var":"event_webhook_id"},{"lit":"secrets"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"create"},"list":{"input":"data","name":"list","points":[{"a":true,"co":{"id":"GET /event-webhooks/{event_webhook_id}/secrets","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"event_webhook_id","or":"event_webhook_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"GET","o":"/event-webhooks/{event_webhook_id}/secrets","q":{"exist":["event_webhook_id"]},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"event-webhooks"},{"var":"event_webhook_id"},{"lit":"secrets"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"list"},"remove":{"input":"data","name":"remove","points":[{"a":true,"co":{"id":"DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"event_webhook_id","or":"event_webhook_id","r":true,"t":"`$STRING`","index$":0},{"a":true,"k":"param","n":"id","or":"event_webhook_secret_id","r":true,"t":"`$STRING`","index$":1}]},"k":"http","m":"DELETE","o":"/event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}","q":{"exist":["event_webhook_id","id"]},"r":{"param":{"event_webhook_secret_id":"id"}},"s":[{"lit":"event-webhooks"},{"var":"event_webhook_id"},{"lit":"secrets"},{"var":"id"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"remove"}},"relations":{"ancestors":[["$.main.kit.entity.event_webhook"]]},"key$":"event_webhook_secret","fact":{"desc":{"cell":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","code":"`A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.`","codecell":"`A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.`","flat":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","inline":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","label":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","link":"A%20webhook's%20signing%20secrets:%20list%20them%20%28as%20previews,%20never%20their%20values%29,%20make%20one,%20whose%20value%20is%20shown%20only%20in%20that%20answer,%20or%20delete%20one.","raw":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","text":"A webhook's signing secrets: list them (as previews, never their values), make one, whose value is shown only in that answer, or delete one.","vendor":false}},"name__orig":"event_webhook_secret","Name":"EventWebhookSecret","name_":"event_webhook_secret","name-":"event-webhook-secret","NAME":"EVENT_WEBHOOK_SECRET","index$":4}, {"active":true,"entity":"event_webhook_secret","key$":"BasicEventWebhookSecretFlow","kind":"basic","name":"BasicEventWebhookSecretFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"event_webhook_secret_ref01"},"m":{"event_webhook_id":"event_webhook01"},"o":"create","s":[],"v":[],"index$":0},{"a":true,"d":{},"i":{},"m":{"event_webhook_id":"event_webhook01"},"o":"list","s":[],"v":[{"apply":"ItemExists","def":{"ref":"event_webhook_secret_ref01"}}],"index$":1},{"a":true,"d":{},"i":{"ref":"event_webhook_secret_ref01","suffix":"_rm0"},"m":{"event_webhook_id":"event_webhook01","id":"event_webhook_secret01"},"o":"remove","s":[],"v":[],"index$":2},{"a":true,"d":{},"i":{"suffix":"_rt0"},"m":{"event_webhook_id":"event_webhook01"},"o":"list","s":[],"v":[{"apply":"ItemNotExists","def":{"ref":"event_webhook_secret_ref01"}}],"index$":3}]}, 'EventWebhookSecret', {"POST /event-webhooks/{event_webhook_id}/secrets":{"protocol":"http","parameters":[{"name":"event_webhook_id","in":"path","description":"ID of the webhook to create a secret for.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]},"GET /event-webhooks/{event_webhook_id}/secrets":{"protocol":"http","parameters":[{"name":"event_webhook_id","in":"path","description":"ID of the webhook whose secrets to list.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]},"DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}":{"protocol":"http","parameters":[{"name":"event_webhook_id","in":"path","description":"ID of the webhook the secret belongs to.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0},{"name":"event_webhook_secret_id","in":"path","description":"ID of the secret to delete.","required":true,"schema":{"type":"string","format":"uuid"},"index$":1}]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"event_webhook_secret.create.0":"GET-only live run: needs POST /event-webhooks/{event_webhook_id}/secrets","event_webhook_secret.remove.2":"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}/secrets/{event_webhook_secret_id}","event_webhook_secret.list.3":"GET-only live run: checks a removal this run does not make"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const event_webhook_secret_ref01_ent = client.EventWebhookSecret()
    let event_webhook_secret_ref01_data = setup.data.new.event_webhook_secret['event_webhook_secret_ref01']
    event_webhook_secret_ref01_data['event_webhook_id'] = setup.idmap['event_webhook01']

    event_webhook_secret_ref01_data = (await event_webhook_secret_ref01_ent.create(event_webhook_secret_ref01_data)).data()
    assert(null != event_webhook_secret_ref01_data.id)


    // LIST
    const event_webhook_secret_ref01_match: any = {}
    event_webhook_secret_ref01_match['event_webhook_id'] = setup.idmap['event_webhook01']

    const event_webhook_secret_ref01_list = (await event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match)).map((e: any) => e.data())

    assert(!isempty(select(event_webhook_secret_ref01_list, { id: event_webhook_secret_ref01_data.id })))


    // REMOVE
    const event_webhook_secret_ref01_match_rm0: any = { id: event_webhook_secret_ref01_data.id }
    event_webhook_secret_ref01_match_rm0['event_webhook_id'] = setup.idmap['event_webhook_id'] ?? setup.idmap['event_webhook01']
    await event_webhook_secret_ref01_ent.remove(event_webhook_secret_ref01_match_rm0)
  

    // LIST
    const event_webhook_secret_ref01_match_rt0: any = {}
    event_webhook_secret_ref01_match_rt0['event_webhook_id'] = setup.idmap['event_webhook01']

    const event_webhook_secret_ref01_list_rt0 = (await event_webhook_secret_ref01_ent.list(event_webhook_secret_ref01_match_rt0)).map((e: any) => e.data())

    assert(isempty(select(event_webhook_secret_ref01_list_rt0, { id: event_webhook_secret_ref01_data.id })))


  })

  // <[SLOT:file]>
})



// main.kit.test.live.strict is true (the default is true): a live
// request that fails, or a live test missing an input it needs,
// fails the test.
// An account with no record for a test to read skips it either way.
const LIVE_STRICT = true

function basicSetup(extra?: any) {
  // TODO: fix test def options
  const options: any = {} // null

  // TODO: needs test utility to resolve path
  const entityDataFile =
    Path.resolve(__dirname, 
      '../../../../.sdk/test/entity/event_webhook_secret/EventWebhookSecretTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  options.entity = entityData.existing

  let client = EdgetierSDK.test(options, extra)
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['event_webhook_secret01','event_webhook_secret02','event_webhook_secret03','event_webhook01','event_webhook02','event_webhook03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_EVENT_WEBHOOK_SECRET_ENTID']
    idmap = rawIds && rawIds.trim() ? JSON.parse(rawIds) : {}
    if (!idmap || Array.isArray(idmap) || typeof idmap !== 'object') {
      throw new Error('Live ENTID must be a JSON object')
    }
    client = new EdgetierSDK(merge([
      // FIRST, so the generated fields below win: sdk-test-control.json's
      // test.client.options adds to the live client, it does not redirect it.
      liveClientOptions(),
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
    ]))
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
  }

  return setup
}
  
