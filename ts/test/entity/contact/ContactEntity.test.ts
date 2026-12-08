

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


describe('ContactEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.Contact()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.Contact().load({"id":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['load']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'contact.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"clientId":{"a":true,"fo":"uuid","h":"Client Id","n":"clientId","r":false,"t":"`$STRING`","key$":"clientId","index$":0},"contactId":{"a":true,"fo":"uuid","h":"Contact Id","n":"contactId","r":false,"t":"`$STRING`","key$":"contactId","index$":1},"contactName":{"a":true,"h":"Contact Name","n":"contactName","r":false,"sh":"Name of the contact.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"contactName","index$":2},"emailAddress":{"a":true,"h":"Email Address","n":"emailAddress","r":false,"sh":"Email address of the contact.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"emailAddress","index$":3},"externalReference":{"a":true,"h":"External Reference","n":"externalReference","r":false,"sh":"Reference for the contact in your own system.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"externalReference","index$":4},"phoneNumber":{"a":true,"h":"Phone Number","n":"phoneNumber","r":false,"sh":"Phone number of the contact.","t":["`$ONE`",["`$STRING`","`$NULL`"]],"key$":"phoneNumber","index$":5}},"id":{"field":"contactId","name":"id"},"name":"contact","op":{"load":{"input":"data","name":"load","points":[{"a":true,"co":{"id":"GET /contacts/{contact_id}","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"id","or":"contact_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"GET","o":"/contacts/{contact_id}","q":{"exist":["id"]},"r":{"param":{"contact_id":"id"}},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"contacts"},{"var":"id"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"load"}},"relations":{"ancestors":[]},"key$":"contact","fact":{"desc":{"cell":"The customer an interaction was with: read one by its id.","code":"`The customer an interaction was with: read one by its id.`","codecell":"`The customer an interaction was with: read one by its id.`","flat":"The customer an interaction was with: read one by its id.","inline":"The customer an interaction was with: read one by its id.","label":"The customer an interaction was with: read one by its id.","link":"The%20customer%20an%20interaction%20was%20with:%20read%20one%20by%20its%20id.","raw":"The customer an interaction was with: read one by its id.","text":"The customer an interaction was with: read one by its id.","vendor":false}},"name__orig":"contact","Name":"Contact","name_":"contact","name-":"contact","NAME":"CONTACT","index$":1}, {"active":true,"entity":"contact","key$":"BasicContactFlow","kind":"basic","name":"BasicContactFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"contact_ref01","srcdatavar":"contact_ref01_data","suffix":"_dt0"},"m":{"id":"contact01"},"o":"load","s":[],"v":[{"apply":"TextFieldMark","def":{"mark":"Mark01-contact_ref01"}}],"index$":0,"route":"GET /contacts/{contact_id}","record":{}}]}, 'Contact', {"GET /contacts/{contact_id}":{"protocol":"http","parameters":[{"name":"contact_id","in":"path","description":"ID of the contact to retrieve.","required":true,"schema":{"type":"string","format":"uuid"},"index$":0}]}}, { strict: LIVE_STRICT, t })
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select

    let contact_ref01_data = Object.values(setup.data.existing.contact)[0] as any

    // LOAD
    const contact_ref01_ent = client.Contact()
    const contact_ref01_match_dt0: any = {}
    contact_ref01_match_dt0.id = contact_ref01_data.contactId
    const contact_ref01_data_dt0 = (await contact_ref01_ent.load(contact_ref01_match_dt0)).data()
    assert(contact_ref01_data_dt0.contactId === contact_ref01_data.contactId)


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
      '../../../../.sdk/test/entity/contact/ContactTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  for (const rec of Object.values(entityData.existing?.["contact"] ?? {}) as any[]) {
    if (null != rec?.id) rec.contactId = rec.id
  }

  options.entity = entityData.existing

  let client = EdgetierSDK.test(options, extra)
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['contact01','contact02','contact03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_CONTACT_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_CONTACT_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_CONTACT_ENTID']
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
  
