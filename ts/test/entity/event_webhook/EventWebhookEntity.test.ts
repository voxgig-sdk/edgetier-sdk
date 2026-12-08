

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


describe('EventWebhookEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.EventWebhook()
    assert(null != ent)
  })


  class FailHook extends BaseFeature {
    name = 'failhook'
    version = '0.0.1'
    active = true
    unexpected = 0
    init() { }
    PreSpec() { throw new Error('event_webhook hook failed') }
    PreUnexpected() { this.unexpected++ }
  }

  test('stream-error', async () => {
    const offline = { net: { offline: true } }
    await assert.rejects(async () => {
      for await (const _item of EdgetierSDK.test(offline).EventWebhook().stream('list')) { }
    }, /offline/)

    for await (const _item of EdgetierSDK.test(offline).EventWebhook()
      .stream('list', undefined, { ctrl: { throw: false } })) { }

    if (null != (config as any).feature?.rbac) {
      const denied = EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } })
      await assert.rejects(async () => {
        for await (const _item of denied.EventWebhook().stream('list')) { }
      }, (err: any) => 'rbac_denied' === err.code)
    }
  })

  test('stream-ctrl', async () => {
    const explain: any = {}
    const ctrl: any = { explain }
    for await (const _item of EdgetierSDK.test().EventWebhook().stream('list', undefined, { ctrl })) { }
    assert.deepStrictEqual(Object.keys(ctrl), ['explain'])
    assert(explain === ctrl.explain && 0 < Object.keys(explain).length)
  })

  test('unexpected', async () => {
    const hook = new FailHook()
    const client = new EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] })
    await assert.rejects(client.EventWebhook().list(), /hook failed/)
    assert(0 < hook.unexpected)

    const fired = hook.unexpected
    assert.strictEqual(await client.EventWebhook().list(undefined, { throw: false }), undefined)
    assert(fired < hook.unexpected)
  })

  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.EventWebhook().list({"cursor":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create', 'list', 'update', 'remove']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'event_webhook.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"contactEmailAddress":{"a":true,"fo":"email","h":"Contact Email Address","n":"contactEmailAddress","r":false,"sh":"Developer contact address for webhook degradations.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"contactEmailAddress","index$":0},"createDateTime":{"a":true,"fo":"date-time","h":"Create Date Time","n":"createDateTime","r":false,"sh":"When the webhook registration was created.","t":"`$STRING`","key$":"createDateTime","index$":1},"eventWebhookId":{"a":true,"fo":"uuid","h":"Event Webhook Id","n":"eventWebhookId","r":false,"sh":"Unique identifier for the webhook.","t":"`$STRING`","key$":"eventWebhookId","index$":2},"isEnabled":{"a":true,"h":"Is Enabled","n":"isEnabled","r":false,"sh":"Whether EdgeTier should publish to this webhook.","t":"`$BOOLEAN`","key$":"isEnabled","index$":3},"topics":{"a":true,"h":"Topics","n":"topics","r":false,"sh":"Which events are in the subscription.","t":"`$ARRAY`","key$":"topics","index$":4},"updateDateTime":{"a":true,"fo":"date-time","h":"Update Date Time","n":"updateDateTime","r":false,"sh":"When the webhook registration was last updated.","t":"`$STRING`","key$":"updateDateTime","index$":5},"url":{"a":true,"fo":"uri","h":"Url","n":"url","op":{"list":{"req":false,"type":"`$STRING`"},"update":{"req":false,"type":"`$STRING`"}},"r":true,"sh":"HTTPS endpoint that will receive broadcast events.","t":"`$STRING`","key$":"url","index$":6}},"id":{"field":"eventWebhookId","name":"id"},"name":"event_webhook","op":{"create":{"input":"data","name":"create","points":[{"a":true,"bf":["contactEmailAddress","isEnabled","topics","url"],"co":{"id":"POST /event-webhooks","source":"openapi3","version":2},"g":{},"k":"http","m":"POST","o":"/event-webhooks","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"event-webhooks"}],"t":{"req":{"contactEmailAddress":"`reqdata.contact_email_address`","isEnabled":"`reqdata.is_enabled`","topics":"`reqdata.topic`","url":"`reqdata.url`"},"res":"`body`"},"index$":0}],"key$":"create"},"list":{"input":"data","name":"list","points":[{"a":true,"co":{"id":"GET /event-webhooks","source":"openapi3","version":2},"g":{"query":[{"a":true,"explode":true,"k":"query","n":"cursor","or":"cursor","r":false,"style":"form","t":"`$STRING`","index$":0},{"a":true,"ex":10,"explode":true,"k":"query","n":"limit","or":"limit","r":false,"style":"form","t":"`$INTEGER`","index$":1}]},"k":"http","m":"GET","o":"/event-webhooks","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"event-webhooks"}],"t":{"req":"`reqdata`","res":"`body.items`"},"index$":0}],"key$":"list"},"remove":{"input":"data","name":"remove","points":[{"a":true,"co":{"id":"DELETE /event-webhooks/{event_webhook_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"id","or":"event_webhook_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"DELETE","o":"/event-webhooks/{event_webhook_id}","q":{"exist":["id"]},"r":{"param":{"event_webhook_id":"id"}},"s":[{"lit":"event-webhooks"},{"var":"id"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"remove"},"update":{"input":"data","name":"update","points":[{"a":true,"bf":["contactEmailAddress","isEnabled","topics","url"],"co":{"id":"PATCH /event-webhooks/{event_webhook_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"id","or":"event_webhook_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"PATCH","o":"/event-webhooks/{event_webhook_id}","q":{"exist":["id"]},"r":{"param":{"event_webhook_id":"id"}},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"event-webhooks"},{"var":"id"}],"t":{"req":{"contactEmailAddress":"`reqdata.contact_email_address`","isEnabled":"`reqdata.is_enabled`","topics":"`reqdata.topic`","url":"`reqdata.url`"},"res":"`body`"},"index$":0}],"key$":"update"}},"relations":{"ancestors":[]},"key$":"event_webhook","fact":{"desc":{"cell":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","code":"`An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).`","codecell":"`An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).`","flat":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","inline":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","label":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","link":"An%20HTTPS%20endpoint%20EdgeTier%20posts%20events%20to,%20for%20the%20topics%20it%20subscribes%20to:%20list,%20add,%20change%20or%20delete%20one%20%28at%20most%20five%29.","raw":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","text":"An HTTPS endpoint EdgeTier posts events to, for the topics it subscribes to: list, add, change or delete one (at most five).","vendor":false}},"name__orig":"event_webhook","Name":"EventWebhook","name_":"event_webhook","name-":"event-webhook","NAME":"EVENT_WEBHOOK","index$":3}, {"active":true,"entity":"event_webhook","key$":"BasicEventWebhookFlow","kind":"basic","name":"BasicEventWebhookFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"event_webhook_ref01"},"m":{},"o":"create","s":[],"v":[],"index$":0},{"a":true,"d":{},"i":{},"m":{},"o":"list","s":[],"v":[{"apply":"ItemExists","def":{"ref":"event_webhook_ref01"}}],"index$":1},{"a":true,"d":{},"i":{"ref":"event_webhook_ref01","srcdatavar":"event_webhook_ref01_data","suffix":"_up0","textfield":"contactEmailAddress"},"m":{},"o":"update","s":[{"apply":"TextFieldMark","def":{"mark":"Mark01-event_webhook_ref01"}}],"v":[],"index$":2},{"a":true,"d":{},"i":{"ref":"event_webhook_ref01","suffix":"_rm0"},"m":{"id":"event_webhook01"},"o":"remove","s":[],"v":[],"index$":3},{"a":true,"d":{},"i":{"suffix":"_rt0"},"m":{},"o":"list","s":[],"v":[{"apply":"ItemNotExists","def":{"ref":"event_webhook_ref01"}}],"index$":4}]}, 'EventWebhook', {"POST /event-webhooks":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"PostEventWebhookSchema","type":"object","properties":{"url":{"title":"Url","description":"HTTPS endpoint that will receive broadcast events. Must not point to a private or otherwise internal address.","type":"string","format":"uri","maxLength":2048,"key$":"url"},"isEnabled":{"title":"Isenabled","description":"Whether EdgeTier should publish to this webhook. Set `false` to pause delivery without deleting the webhook.","type":"boolean","default":true,"key$":"isEnabled"},"contactEmailAddress":{"title":"Contactemailaddress","description":"Developer contact address for webhook degradations.","type":"string","format":"email","nullable":true,"default":null,"key$":"contactEmailAddress"},"topics":{"title":"Topics","description":"Which events are in the subscription. Use `\"*\"` to subscribe to everything. Each entry may contain only lowercase letters, underscores, periods and asterisks. See the Event Webhooks section for the available topics.","type":"array","minItems":1,"items":{"type":"string","pattern":"^[a-z_.*]+$"},"default":["*"],"example":["contact.*","interaction.created","interaction.updated"],"key$":"topics"}},"required":["url"],"additionalProperties":false,"x-ref":"#/components/schemas/PostEventWebhookSchema"}}},"required":true},"parameters":[]},"GET /event-webhooks":{"protocol":"http","parameters":[{"name":"limit","in":"query","description":"Number of results to return in each page.","required":false,"schema":{"type":"integer","default":10},"index$":0},{"name":"cursor","in":"query","description":"Pagination cursor.","required":false,"schema":{"type":"string","minLength":1},"index$":1}]},"DELETE /event-webhooks/{event_webhook_id}":{"protocol":"http","parameters":[{"name":"event_webhook_id","in":"path","description":"ID of the webhook to delete.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]},"PATCH /event-webhooks/{event_webhook_id}":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"PatchEventWebhookSchema","description":"Supply at least one field. Omitted fields are left unchanged.","type":"object","minProperties":1,"properties":{"url":{"title":"Url","description":"HTTPS endpoint that will receive broadcast events. Must not point to a private or otherwise internal address.","type":"string","format":"uri","maxLength":2048,"key$":"url"},"isEnabled":{"title":"Isenabled","description":"Whether EdgeTier should publish to this webhook. Set `false` to pause delivery without deleting the webhook.","type":"boolean","key$":"isEnabled"},"contactEmailAddress":{"title":"Contactemailaddress","description":"Developer contact address for webhook degradations.","type":"string","format":"email","nullable":true,"key$":"contactEmailAddress"},"topics":{"title":"Topics","description":"Which events are in the subscription. Use `\"*\"` to subscribe to everything. Each entry may contain only lowercase letters, underscores, periods and asterisks. See the Event Webhooks section for the available topics.","type":"array","minItems":1,"items":{"type":"string","pattern":"^[a-z_.*]+$"},"example":["contact.*","interaction.created","interaction.updated"],"key$":"topics"}},"additionalProperties":false,"x-ref":"#/components/schemas/PatchEventWebhookSchema"}}},"required":true},"parameters":[{"name":"event_webhook_id","in":"path","description":"ID of the webhook to update.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"event_webhook.create.0":"GET-only live run: needs POST /event-webhooks","event_webhook.update.2":"GET-only live run: needs PATCH /event-webhooks/{event_webhook_id}","event_webhook.remove.3":"GET-only live run: needs DELETE /event-webhooks/{event_webhook_id}","event_webhook.list.4":"GET-only live run: checks a removal this run does not make"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const event_webhook_ref01_ent = client.EventWebhook()
    let event_webhook_ref01_data = setup.data.new.event_webhook['event_webhook_ref01']

    event_webhook_ref01_data = (await event_webhook_ref01_ent.create(event_webhook_ref01_data)).data()
    assert(null != event_webhook_ref01_data.eventWebhookId)


    // LIST
    const event_webhook_ref01_match: any = {}

    const event_webhook_ref01_list = (await event_webhook_ref01_ent.list(event_webhook_ref01_match)).map((e: any) => e.data())

    assert(!isempty(select(event_webhook_ref01_list, { eventWebhookId: event_webhook_ref01_data.eventWebhookId })))


    // UPDATE
    const event_webhook_ref01_data_up0: any = {}
    event_webhook_ref01_data_up0.id = event_webhook_ref01_data.eventWebhookId

    const event_webhook_ref01_markdef_up0 = { name: 'contactEmailAddress', value: 'Mark01-event_webhook_ref01_' + setup.now }
    ;(event_webhook_ref01_data_up0 as any)[event_webhook_ref01_markdef_up0.name] = event_webhook_ref01_markdef_up0.value

    const event_webhook_ref01_resdata_up0 = (await event_webhook_ref01_ent.update(event_webhook_ref01_data_up0)).data()
    assert(event_webhook_ref01_resdata_up0.eventWebhookId === event_webhook_ref01_data_up0.id)

    assert((event_webhook_ref01_resdata_up0 as any)[event_webhook_ref01_markdef_up0.name] === event_webhook_ref01_markdef_up0.value)


    // REMOVE
    const event_webhook_ref01_match_rm0: any = { id: event_webhook_ref01_data.eventWebhookId }
    await event_webhook_ref01_ent.remove(event_webhook_ref01_match_rm0)
  

    // LIST
    const event_webhook_ref01_match_rt0: any = {}

    const event_webhook_ref01_list_rt0 = (await event_webhook_ref01_ent.list(event_webhook_ref01_match_rt0)).map((e: any) => e.data())

    assert(isempty(select(event_webhook_ref01_list_rt0, { eventWebhookId: event_webhook_ref01_data.eventWebhookId })))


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
      '../../../../.sdk/test/entity/event_webhook/EventWebhookTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  for (const rec of Object.values(entityData.existing?.["event_webhook"] ?? {}) as any[]) {
    if (null != rec?.id) rec.eventWebhookId = rec.id
  }

  options.entity = entityData.existing

  let client = EdgetierSDK.test(options, extra)
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['event_webhook01','event_webhook02','event_webhook03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_EVENT_WEBHOOK_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_EVENT_WEBHOOK_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_EVENT_WEBHOOK_ENTID']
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
  
