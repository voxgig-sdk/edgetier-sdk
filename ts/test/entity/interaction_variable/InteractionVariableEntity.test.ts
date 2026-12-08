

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


describe('InteractionVariableEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.InteractionVariable()
    assert(null != ent)
  })


  class FailHook extends BaseFeature {
    name = 'failhook'
    version = '0.0.1'
    active = true
    unexpected = 0
    init() { }
    PreSpec() { throw new Error('interaction_variable hook failed') }
    PreUnexpected() { this.unexpected++ }
  }

  test('stream-error', async () => {
    const offline = { net: { offline: true } }
    await assert.rejects(async () => {
      for await (const _item of EdgetierSDK.test(offline).InteractionVariable().stream('list')) { }
    }, /offline/)

    for await (const _item of EdgetierSDK.test(offline).InteractionVariable()
      .stream('list', undefined, { ctrl: { throw: false } })) { }

    if (null != (config as any).feature?.rbac) {
      const denied = EdgetierSDK.test(undefined, { feature: { rbac: { active: true, deny: true } } })
      await assert.rejects(async () => {
        for await (const _item of denied.InteractionVariable().stream('list')) { }
      }, (err: any) => 'rbac_denied' === err.code)
    }
  })

  test('stream-ctrl', async () => {
    const explain: any = {}
    const ctrl: any = { explain }
    for await (const _item of EdgetierSDK.test().InteractionVariable().stream('list', undefined, { ctrl })) { }
    assert.deepStrictEqual(Object.keys(ctrl), ['explain'])
    assert(explain === ctrl.explain && 0 < Object.keys(explain).length)
  })

  test('unexpected', async () => {
    const hook = new FailHook()
    const client = new EdgetierSDK({ feature: { test: { active: true } }, extend: [hook] })
    await assert.rejects(client.InteractionVariable().list(), /hook failed/)
    assert(0 < hook.unexpected)

    const fired = hook.unexpected
    assert.strictEqual(await client.InteractionVariable().list(undefined, { throw: false }), undefined)
    assert(fired < hook.unexpected)
  })

  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.InteractionVariable().list({"interaction_variable":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create', 'list']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'interaction_variable.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"interactionVariable":{"a":true,"h":"Interaction Variable","n":"interactionVariable","r":true,"sh":"Name of the interaction variable to save.","t":"`$STRING`","key$":"interactionVariable","index$":0},"interactionVariableId":{"a":true,"fo":"uuid","h":"Interaction Variable Id","n":"interactionVariableId","r":true,"sh":"Unique identifier for the interaction variable","t":"`$STRING`","key$":"interactionVariableId","index$":1}},"name":"interaction_variable","op":{"create":{"input":"data","name":"create","points":[{"a":true,"bf":["interactionVariable"],"co":{"id":"POST /interactions/variables","source":"openapi3","version":2},"g":{},"k":"http","m":"POST","o":"/interactions/variables","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"interactions"},{"lit":"variables"}],"t":{"req":{"interactionVariable":"`reqdata.interaction_variable`"},"res":"`body`"},"index$":0}],"key$":"create"},"list":{"input":"data","name":"list","points":[{"a":true,"co":{"id":"GET /interactions/variables","source":"openapi3","version":2},"g":{"query":[{"a":true,"explode":true,"k":"query","n":"interaction_variable","or":"interaction_variable","r":false,"style":"form","t":"`$STRING`","index$":0}]},"k":"http","m":"GET","o":"/interactions/variables","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"interactions"},{"lit":"variables"}],"t":{"req":"`reqdata`","res":"`body.items`"},"index$":0}],"key$":"list"}},"relations":{"ancestors":[]},"key$":"interaction_variable","fact":{"desc":{"cell":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","code":"`A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.`","codecell":"`A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.`","flat":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","inline":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","label":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","link":"A%20named%20value%20kept%20per%20interaction,%20such%20as%20a%20booking%20or%20account%20id,%20too%20varied%20to%20be%20a%20tag:%20list%20them%20by%20name%20or%20add%20one.","raw":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","text":"A named value kept per interaction, such as a booking or account id, too varied to be a tag: list them by name or add one.","vendor":false}},"name__orig":"interaction_variable","Name":"InteractionVariable","name_":"interaction_variable","name-":"interaction-variable","NAME":"INTERACTION_VARIABLE","index$":6}, {"active":true,"entity":"interaction_variable","key$":"BasicInteractionVariableFlow","kind":"basic","name":"BasicInteractionVariableFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"interaction_variable_ref01"},"m":{},"o":"create","s":[],"v":[],"index$":0},{"a":true,"d":{},"i":{},"m":{},"o":"list","s":[],"v":[{"apply":"ItemExists","def":{"ref":"interaction_variable_ref01"}}],"index$":1}]}, 'InteractionVariable', {"POST /interactions/variables":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"PostInteractionVariableSchema","type":"object","properties":{"interactionVariable":{"title":"Interactionvariable","description":"Name of the interaction variable to save.","minLength":1,"type":"string","key$":"interactionVariable"}},"required":["interactionVariable"],"additionalProperties":false,"x-ref":"#/components/schemas/PostInteractionVariableSchema"}}},"required":true},"parameters":[]},"GET /interactions/variables":{"protocol":"http","parameters":[{"name":"interaction_variable","in":"query","description":"Interaction variable to search.","required":false,"schema":{"type":"string"},"index$":0}]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"interaction_variable.create.0":"GET-only live run: needs POST /interactions/variables"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const interaction_variable_ref01_ent = client.InteractionVariable()
    let interaction_variable_ref01_data = setup.data.new.interaction_variable['interaction_variable_ref01']

    interaction_variable_ref01_data = (await interaction_variable_ref01_ent.create(interaction_variable_ref01_data)).data()
    assert(null != interaction_variable_ref01_data)


    // LIST
    const interaction_variable_ref01_match: any = {}

    const interaction_variable_ref01_list = (await interaction_variable_ref01_ent.list(interaction_variable_ref01_match)).map((e: any) => e.data())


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
      '../../../../.sdk/test/entity/interaction_variable/InteractionVariableTestData.json')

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
    ['interaction_variable01','interaction_variable02','interaction_variable03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_INTERACTION_VARIABLE_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_INTERACTION_VARIABLE_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_INTERACTION_VARIABLE_ENTID']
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
  
