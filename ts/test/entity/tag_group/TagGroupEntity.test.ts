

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


describe('TagGroupEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.TagGroup()
    assert(null != ent)
  })


  class FailHook extends BaseFeature {
    name = 'failhook'
    version = '0.0.1'
    active = true
    unexpected = 0
    init() { }
    PreSpec() { throw new Error('tag_group hook failed') }
    PreUnexpected() { this.unexpected++ }
  }

  test('stream-error', async () => {
    const offline = { net: { offline: true } }
    await assert.rejects(async () => {
      for await (const _item of EdgetierSDK.test(offline).TagGroup().stream('list')) { }
    }, /offline/)

    for await (const _item of EdgetierSDK.test(offline).TagGroup()
      .stream('list', undefined, { ctrl: { throw: false } })) { }

    if (null != (config as any).feature?.rbac) {
      const denied = EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } })
      await assert.rejects(async () => {
        for await (const _item of denied.TagGroup().stream('list')) { }
      }, (err: any) => 'rbac_denied' === err.code)
    }
  })

  test('stream-ctrl', async () => {
    const explain: any = {}
    const ctrl: any = { explain }
    for await (const _item of EdgetierSDK.test().TagGroup().stream('list', undefined, { ctrl })) { }
    assert.deepStrictEqual(Object.keys(ctrl), ['explain'])
    assert(explain === ctrl.explain && 0 < Object.keys(explain).length)
  })

  test('unexpected', async () => {
    const hook = new FailHook()
    const client = new EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] })
    await assert.rejects(client.TagGroup().list(), /hook failed/)
    assert(0 < hook.unexpected)

    const fired = hook.unexpected
    assert.strictEqual(await client.TagGroup().list(undefined, { throw: false }), undefined)
    assert(fired < hook.unexpected)
  })

  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.TagGroup().list({"cursor":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['list', 'load']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'tag_group.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"defaultExternalTagValue":{"a":true,"h":"Default External Tag Value","n":"defaultExternalTagValue","r":false,"sh":"Value sent back to the interaction's source system for this tag group when the interaction has no tag from the group.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"defaultExternalTagValue","index$":0},"filtersLastUpdateDateTime":{"a":true,"fo":"date-time","h":"Filters Last Update Date Time","n":"filtersLastUpdateDateTime","r":false,"sh":"When `tagFilters` was last updated.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"filtersLastUpdateDateTime","index$":1},"isCommonFilter":{"a":true,"h":"Is Common Filter","n":"isCommonFilter","r":false,"sh":"Whether the tag group is shown in EdgeTier's filters by default.","t":"`$BOOLEAN`","key$":"isCommonFilter","index$":2},"isExternalEnabled":{"a":true,"h":"Is External Enabled","n":"isExternalEnabled","r":false,"sh":"Whether tags from this group are sent back to the interaction's source system.","t":"`$BOOLEAN`","key$":"isExternalEnabled","index$":3},"isTagGroupExternalForMessagesEnabled":{"a":true,"h":"Is Tag Group External For Messages Enabled","n":"isTagGroupExternalForMessagesEnabled","r":false,"sh":"Whether tags from this group are sent back to individual messages in the source system.","t":"`$BOOLEAN`","key$":"isTagGroupExternalForMessagesEnabled","index$":4},"isUnaryForAgents":{"a":true,"h":"Is Unary For Agents","n":"isUnaryForAgents","r":false,"sh":"Whether an agent can have at most one tag from this group.","t":"`$BOOLEAN`","key$":"isUnaryForAgents","index$":5},"isUnaryForInteractions":{"a":true,"h":"Is Unary For Interactions","n":"isUnaryForInteractions","r":false,"sh":"Whether an interaction can have at most one tag from this group.","t":"`$BOOLEAN`","key$":"isUnaryForInteractions","index$":6},"tagFilters":{"a":true,"h":"Tag Filters","n":"tagFilters","r":false,"sh":"For `PHRASE_SEARCH` tag groups, the group only tags interactions that already have at least one of these tags.","t":"`$ARRAY`","key$":"tagFilters","index$":7},"tagGroup":{"a":true,"h":"Tag Group","n":"tagGroup","r":false,"sh":"Name of the tag group.","t":"`$STRING`","key$":"tagGroup","index$":8},"tagGroupId":{"a":true,"fo":"uuid","h":"Tag Group Id","n":"tagGroupId","r":false,"sh":"Unique identifier for the tag group.","t":"`$STRING`","key$":"tagGroupId","index$":9},"tagGroupType":{"a":true,"h":"Tag Group Type","n":"tagGroupType","r":false,"sh":"How tags in the group are applied.","t":"`$STRING`","key$":"tagGroupType","index$":10}},"id":{"field":"tagGroupId","name":"id"},"name":"tag_group","op":{"list":{"input":"data","name":"list","points":[{"a":true,"co":{"id":"GET /tag-groups","source":"openapi3","version":2},"g":{"query":[{"a":true,"explode":true,"k":"query","n":"cursor","or":"cursor","r":false,"style":"form","t":"`$STRING`","index$":0},{"a":true,"ex":10,"explode":true,"k":"query","n":"limit","or":"limit","r":false,"style":"form","t":"`$INTEGER`","index$":1},{"a":true,"explode":true,"k":"query","n":"tag_group_type","or":"tag_group_type","r":false,"style":"form","t":"`$ARRAY`","index$":2}]},"k":"http","m":"GET","o":"/tag-groups","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"tag-groups"}],"t":{"req":"`reqdata`","res":"`body.items`"},"index$":0}],"key$":"list"},"load":{"input":"data","name":"load","points":[{"a":true,"co":{"id":"GET /tag-groups/{tag_group_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"id","or":"tag_group_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"GET","o":"/tag-groups/{tag_group_id}","q":{"exist":["id"]},"r":{"param":{"tag_group_id":"id"}},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"tag-groups"},{"var":"id"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"load"}},"relations":{"ancestors":[]},"key$":"tag_group","fact":{"desc":{"cell":"A group of tags, such as Market or Brand: list them by type, or read one.","code":"`A group of tags, such as Market or Brand: list them by type, or read one.`","codecell":"`A group of tags, such as Market or Brand: list them by type, or read one.`","flat":"A group of tags, such as Market or Brand: list them by type, or read one.","inline":"A group of tags, such as Market or Brand: list them by type, or read one.","label":"A group of tags, such as Market or Brand: list them by type, or read one.","link":"A%20group%20of%20tags,%20such%20as%20Market%20or%20Brand:%20list%20them%20by%20type,%20or%20read%20one.","raw":"A group of tags, such as Market or Brand: list them by type, or read one.","text":"A group of tags, such as Market or Brand: list them by type, or read one.","vendor":false}},"name__orig":"tag_group","Name":"TagGroup","name_":"tag_group","name-":"tag-group","NAME":"TAG_GROUP","index$":10}, {"active":true,"entity":"tag_group","key$":"BasicTagGroupFlow","kind":"basic","name":"BasicTagGroupFlow","param":{},"step":[{"a":true,"d":{},"i":{},"m":{},"o":"list","s":[],"v":[{"apply":"ItemExists","def":{"ref":"tag_group_ref01"}}],"index$":0},{"a":true,"d":{},"i":{"ref":"tag_group_ref01","srcdatavar":"tag_group_ref01_data","suffix":"_dt0"},"m":{"id":"tag_group01"},"o":"load","s":[],"v":[{"apply":"TextFieldMark","def":{"mark":"Mark01-tag_group_ref01"}}],"index$":1,"route":"GET /tag-groups/{tag_group_id}","record":{}}]}, 'TagGroup', {"GET /tag-groups":{"protocol":"http","parameters":[{"name":"limit","in":"query","description":"Number of results to return in each page, at most 1,000.","required":false,"schema":{"type":"integer","default":10,"minimum":1,"maximum":1000},"index$":0},{"name":"cursor","in":"query","description":"Pagination cursor.","required":false,"schema":{"type":"string","minLength":1},"index$":1},{"name":"tag_group_type","in":"query","description":"Only include tag groups of this type. May be repeated to include several types.","required":false,"style":"form","explode":true,"schema":{"type":"array","items":{"type":"string","enum":["EXTERNAL","PHRASE_SEARCH","AGENT","AUTOMATIC_TAG","AI_TAG"]}},"index$":2}]},"GET /tag-groups/{tag_group_id}":{"protocol":"http","parameters":[{"name":"tag_group_id","in":"path","description":"ID of the tag group to retrieve.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]}}, { strict: LIVE_STRICT, t })
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select

    let tag_group_ref01_data = Object.values(setup.data.existing.tag_group)[0] as any

    // LIST
    const tag_group_ref01_ent = client.TagGroup()
    const tag_group_ref01_match: any = {}

    const tag_group_ref01_list = (await tag_group_ref01_ent.list(tag_group_ref01_match)).map((e: any) => e.data())


    // LOAD
    const tag_group_ref01_match_dt0: any = {}
    tag_group_ref01_match_dt0.id = tag_group_ref01_data.tagGroupId
    const tag_group_ref01_data_dt0 = (await tag_group_ref01_ent.load(tag_group_ref01_match_dt0)).data()
    assert(tag_group_ref01_data_dt0.tagGroupId === tag_group_ref01_data.tagGroupId)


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
      '../../../../.sdk/test/entity/tag_group/TagGroupTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  for (const rec of Object.values(entityData.existing?.["tag_group"] ?? {}) as any[]) {
    if (null != rec?.id) rec.tagGroupId = rec.id
  }

  options.entity = entityData.existing

  let client = EdgetierSDK.test(options, extra)
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['tag_group01','tag_group02','tag_group03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_TAG_GROUP_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_TAG_GROUP_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_TAG_GROUP_ENTID']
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
  
