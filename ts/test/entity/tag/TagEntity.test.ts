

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


describe('TagEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.Tag()
    assert(null != ent)
  })


  class FailHook extends BaseFeature {
    name = 'failhook'
    version = '0.0.1'
    active = true
    unexpected = 0
    init() { }
    PreSpec() { throw new Error('tag hook failed') }
    PreUnexpected() { this.unexpected++ }
  }

  test('stream-error', async () => {
    const offline = { net: { offline: true } }
    await assert.rejects(async () => {
      for await (const _item of EdgetierSDK.test(offline).Tag().stream('list')) { }
    }, /offline/)

    for await (const _item of EdgetierSDK.test(offline).Tag()
      .stream('list', undefined, { ctrl: { throw: false } })) { }

    if (null != (config as any).feature?.rbac) {
      const denied = EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } })
      await assert.rejects(async () => {
        for await (const _item of denied.Tag().stream('list')) { }
      }, (err: any) => 'rbac_denied' === err.code)
    }
  })

  test('stream-ctrl', async () => {
    const explain: any = {}
    const ctrl: any = { explain }
    for await (const _item of EdgetierSDK.test().Tag().stream('list', undefined, { ctrl })) { }
    assert.deepStrictEqual(Object.keys(ctrl), ['explain'])
    assert(explain === ctrl.explain && 0 < Object.keys(explain).length)
  })

  test('unexpected', async () => {
    const hook = new FailHook()
    const client = new EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] })
    await assert.rejects(client.Tag().list(), /hook failed/)
    assert(0 < hook.unexpected)

    const fired = hook.unexpected
    assert.strictEqual(await client.Tag().list(undefined, { throw: false }), undefined)
    assert(fired < hook.unexpected)
  })

  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.Tag().list({"cursor":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['list', 'load']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'tag.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"tag":{"a":true,"h":"Tag","n":"tag","r":false,"sh":"Name of the tag.","t":"`$STRING`","key$":"tag","index$":0},"tagGroup":{"a":true,"h":"Tag Group","n":"tagGroup","r":false,"sh":"Name of the group the tag belongs to.","t":"`$STRING`","key$":"tagGroup","index$":1},"tagGroupId":{"a":true,"fo":"uuid","h":"Tag Group Id","n":"tagGroupId","r":false,"sh":"ID of the group the tag belongs to.","t":"`$STRING`","key$":"tagGroupId","index$":2},"tagId":{"a":true,"fo":"uuid","h":"Tag Id","n":"tagId","r":false,"sh":"Unique identifier for the tag.","t":"`$STRING`","key$":"tagId","index$":3}},"id":{"field":"tagId","name":"id"},"name":"tag","op":{"list":{"input":"data","name":"list","points":[{"a":true,"co":{"id":"GET /tags","source":"openapi3","version":2},"g":{"query":[{"a":true,"explode":true,"k":"query","n":"cursor","or":"cursor","r":false,"style":"form","t":"`$STRING`","index$":0},{"a":true,"ex":10,"explode":true,"k":"query","n":"limit","or":"limit","r":false,"style":"form","t":"`$INTEGER`","index$":1},{"a":true,"explode":true,"k":"query","n":"tag_group_id","or":"tag_group_id","r":false,"style":"form","t":"`$STRING`","index$":2},{"a":true,"explode":true,"k":"query","n":"tag_group_type","or":"tag_group_type","r":false,"style":"form","t":"`$ARRAY`","index$":3},{"a":true,"explode":true,"k":"query","n":"tag_id","or":"tag_id","r":false,"style":"form","t":"`$ARRAY`","index$":4}]},"k":"http","m":"GET","o":"/tags","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"tags"}],"t":{"req":"`reqdata`","res":"`body.items`"},"index$":0}],"key$":"list"},"load":{"input":"data","name":"load","points":[{"a":true,"co":{"id":"GET /tags/{tag_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"id","or":"tag_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"GET","o":"/tags/{tag_id}","q":{"exist":["id"]},"r":{"param":{"tag_id":"id"}},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"tags"},{"var":"id"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"load"}},"relations":{"ancestors":[]},"key$":"tag","fact":{"desc":{"cell":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","code":"`A label in a tag group, applied to interactions and agents: list them by group or type, or read one.`","codecell":"`A label in a tag group, applied to interactions and agents: list them by group or type, or read one.`","flat":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","inline":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","label":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","link":"A%20label%20in%20a%20tag%20group,%20applied%20to%20interactions%20and%20agents:%20list%20them%20by%20group%20or%20type,%20or%20read%20one.","raw":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","text":"A label in a tag group, applied to interactions and agents: list them by group or type, or read one.","vendor":false}},"name__orig":"tag","Name":"Tag","name_":"tag","name-":"tag","NAME":"TAG","index$":9}, {"active":true,"entity":"tag","key$":"BasicTagFlow","kind":"basic","name":"BasicTagFlow","param":{},"step":[{"a":true,"d":{},"i":{},"m":{},"o":"list","s":[],"v":[{"apply":"ItemExists","def":{"ref":"tag_ref01"}}],"index$":0},{"a":true,"d":{},"i":{"ref":"tag_ref01","srcdatavar":"tag_ref01_data","suffix":"_dt0"},"m":{"id":"tag01"},"o":"load","s":[],"v":[{"apply":"TextFieldMark","def":{"mark":"Mark01-tag_ref01"}}],"index$":1,"route":"GET /tags/{tag_id}","record":{}}]}, 'Tag', {"GET /tags":{"protocol":"http","parameters":[{"name":"limit","in":"query","description":"Number of results to return in each page, at most 1,000.","required":false,"schema":{"type":"integer","default":10,"minimum":1,"maximum":1000},"index$":0},{"name":"cursor","in":"query","description":"Pagination cursor.","required":false,"schema":{"type":"string","minLength":1},"index$":1},{"name":"tag_group_id","in":"query","description":"Only include tags in this tag group.","required":false,"schema":{"type":"string","format":"uuid"},"index$":2},{"name":"tag_id","in":"query","description":"Only include these tags. May be repeated to include several tags.","required":false,"style":"form","explode":true,"schema":{"type":"array","items":{"type":"string","format":"uuid"}},"index$":3},{"name":"tag_group_type","in":"query","description":"Only include tag groups of this type. May be repeated to include several types.","required":false,"style":"form","explode":true,"schema":{"type":"array","items":{"type":"string","enum":["EXTERNAL","PHRASE_SEARCH","AGENT","AUTOMATIC_TAG","AI_TAG"]}},"index$":4}]},"GET /tags/{tag_id}":{"protocol":"http","parameters":[{"name":"tag_id","in":"path","description":"ID of the tag to retrieve.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]}}, { strict: LIVE_STRICT, t })
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select

    let tag_ref01_data = Object.values(setup.data.existing.tag)[0] as any

    // LIST
    const tag_ref01_ent = client.Tag()
    const tag_ref01_match: any = {}

    const tag_ref01_list = (await tag_ref01_ent.list(tag_ref01_match)).map((e: any) => e.data())


    // LOAD
    const tag_ref01_match_dt0: any = {}
    tag_ref01_match_dt0.id = tag_ref01_data.tagId
    const tag_ref01_data_dt0 = (await tag_ref01_ent.load(tag_ref01_match_dt0)).data()
    assert(tag_ref01_data_dt0.tagId === tag_ref01_data.tagId)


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
      '../../../../.sdk/test/entity/tag/TagTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  for (const rec of Object.values(entityData.existing?.["tag"] ?? {}) as any[]) {
    if (null != rec?.id) rec.tagId = rec.id
  }

  options.entity = entityData.existing

  let client = EdgetierSDK.test(options, extra)
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['tag01','tag02','tag03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_TAG_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_TAG_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_TAG_ENTID']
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
  
