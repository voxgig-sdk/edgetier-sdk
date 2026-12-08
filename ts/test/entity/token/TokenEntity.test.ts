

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


describe('TokenEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.Token()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.Token().create({"client_id":1,"client_secret":"x","grant_type":"x"} as any),
      (err: any) => 'validate_failed' === err.code)
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'token.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"access_token":{"a":true,"h":"Access Token","n":"access_token","r":true,"sh":"Access token.","t":"`$STRING`","key$":"access_token","index$":0},"client_id":{"a":true,"h":"Client Id","n":"client_id","r":true,"sh":"The client identifier.","t":"`$STRING`","key$":"client_id","index$":1},"client_secret":{"a":true,"h":"Client Secret","n":"client_secret","r":true,"sh":"The client secret.","t":"`$STRING`","key$":"client_secret","index$":2},"expires_in":{"a":true,"h":"Expires In","n":"expires_in","r":true,"sh":"Expiration date time.","t":"`$STRING`","key$":"expires_in","index$":3},"grant_type":{"a":true,"h":"Grant Type","n":"grant_type","r":true,"sh":"The grant type used for authentication.","t":"`$STRING`","key$":"grant_type","index$":4},"token_type":{"a":true,"h":"Token Type","n":"token_type","r":true,"sh":"Token type.","t":"`$STRING`","key$":"token_type","index$":5}},"name":"token","op":{"create":{"input":"data","name":"create","points":[{"a":true,"bf":["client_id","client_secret","grant_type"],"co":{"id":"POST /oauth2/token","source":"openapi3","version":2},"g":{},"k":"http","m":"POST","o":"/oauth2/token","q":{},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"oauth2"},{"lit":"token"}],"t":{"req":"`reqdata`","res":"`body`"},"index$":0}],"key$":"create"}},"relations":{"ancestors":[]},"key$":"token","fact":{"desc":{"cell":"Exchanges an API client ID and secret for a bearer token.","code":"`Exchanges an API client ID and secret for a bearer token.`","codecell":"`Exchanges an API client ID and secret for a bearer token.`","flat":"Exchanges an API client ID and secret for a bearer token.","inline":"Exchanges an API client ID and secret for a bearer token.","label":"Exchanges an API client ID and secret for a bearer token.","link":"Exchanges%20an%20API%20client%20ID%20and%20secret%20for%20a%20bearer%20token.","raw":"Exchanges an API client ID and secret for a bearer token.","text":"Exchanges an API client ID and secret for a bearer token.","vendor":false}},"name__orig":"token","Name":"Token","name_":"token","name-":"token","NAME":"TOKEN","index$":11}, {"active":true,"entity":"token","key$":"BasicTokenFlow","kind":"basic","name":"BasicTokenFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"token_ref01"},"m":{},"o":"create","s":[],"v":[],"index$":0}]}, 'Token', {"POST /oauth2/token":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"TokenRequestSchema","required":["client_id","client_secret","grant_type"],"type":"object","properties":{"client_id":{"title":"Client ID","type":"string","description":"The client identifier.","key$":"client_id"},"client_secret":{"title":"Client Secret","type":"string","description":"The client secret.","key$":"client_secret"},"grant_type":{"title":"Grant Type","type":"string","enum":["client_credentials"],"description":"The grant type used for authentication.","key$":"grant_type"}},"x-ref":"#/components/schemas/TokenRequestSchema"}}},"required":true},"parameters":[]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"token.create.0":"GET-only live run: needs POST /oauth2/token"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const token_ref01_ent = client.Token()
    let token_ref01_data = setup.data.new.token['token_ref01']

    token_ref01_data = (await token_ref01_ent.create(token_ref01_data)).data()
    assert(null != token_ref01_data)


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
      '../../../../.sdk/test/entity/token/TokenTestData.json')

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
    ['token01','token02','token03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_TOKEN_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_TOKEN_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_TOKEN_ENTID']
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
  
