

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


describe('RecordingUrlEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.RecordingUrl()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.RecordingUrl().create({"interaction_id":1,"fileExtension":"x"} as any),
      (err: any) => 'validate_failed' === err.code)
  })

  test('create-route', async () => {
    const client = EdgetierSDK.test()
    const given: any = { interaction_id: "route101" }
    const dflt = EdgetierSDK.test(undefined, { params: given })
    for (const [ent, data] of [[client.RecordingUrl(given), {}], [client.RecordingUrl(), given], [dflt.RecordingUrl(), {}]] as any[]) {
      const explain: any = {}
      await ent.create({ ...data }, { explain })
      for (const val of Object.values(given)) {
        assert(String(explain.fetchdef?.url).includes(String(val)), String(explain.fetchdef?.url))
      }
    }
  })

  test('direct-route', async () => {
    const given = { interaction_id: "route101" }
    const fetchdef: any = await EdgetierSDK.test(undefined, { params: given })
      .prepare({ path: "/interactions/{interaction_id}/recordings/urls", method: 'GET' })
    for (const val of Object.values(given)) {
      assert(String(fetchdef?.url).includes(String(val)), String(fetchdef?.url ?? fetchdef))
    }
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'recording_url.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"expiryDateTime":{"a":true,"fo":"date-time","h":"Expiry Date Time","n":"expiryDateTime","r":false,"sh":"ISO 8601 datetime when the presigned URL expires.","t":"`$STRING`","key$":"expiryDateTime","index$":0},"fields":{"a":true,"h":"Fields","n":"fields","r":false,"sh":"Contains AWS S3 presigned POST fields including Content-Type, key, policy, and AWS signature fields.","t":"`$OBJECT`","key$":"fields","index$":1},"fileExtension":{"a":true,"h":"File Extension","n":"fileExtension","r":true,"sh":"File extension of the file to be uploaded (e.g., 'mp3', 'wav').","t":"`$STRING`","key$":"fileExtension","index$":2},"fileName":{"a":true,"h":"File Name","n":"fileName","r":false,"sh":"The file name to use when uploading (format: {interaction_id}.{file_extension}).","t":"`$STRING`","key$":"fileName","index$":3},"url":{"a":true,"h":"Url","n":"url","r":false,"sh":"Presigned POST URL for uploading the file to S3.","t":"`$STRING`","key$":"url","index$":4}},"name":"recording_url","op":{"create":{"input":"data","name":"create","points":[{"a":true,"bf":["fileExtension"],"co":{"id":"POST /interactions/{interaction_id}/recordings/urls","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"interaction_id","or":"interaction_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"POST","o":"/interactions/{interaction_id}/recordings/urls","q":{"exist":["interaction_id"]},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"interactions"},{"var":"interaction_id"},{"lit":"recordings"},{"lit":"urls"}],"t":{"req":{"fileExtension":"`reqdata.file_extension`"},"res":"`body`"},"index$":0}],"key$":"create"}},"relations":{"ancestors":[["$.main.kit.entity.interaction"]]},"key$":"recording_url","fact":{"desc":{"cell":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","code":"`A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.`","codecell":"`A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.`","flat":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","inline":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","label":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","link":"A%20pre-signed%20upload%20for%20one%20call%20recording:%20the%20address,%20the%20form%20fields%20to%20send%20with%20the%20file,%20and%20the%20file%20name%20to%20attach%20afterwards.","raw":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","text":"A pre-signed upload for one call recording: the address, the form fields to send with the file, and the file name to attach afterwards.","vendor":false}},"name__orig":"recording_url","Name":"RecordingUrl","name_":"recording_url","name-":"recording-url","NAME":"RECORDING_URL","index$":8}, {"active":true,"entity":"recording_url","key$":"BasicRecordingUrlFlow","kind":"basic","name":"BasicRecordingUrlFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"recording_url_ref01"},"m":{"interaction_id":"interaction01"},"o":"create","s":[],"v":[],"index$":0}]}, 'RecordingUrl', {"POST /interactions/{interaction_id}/recordings/urls":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"PostInteractionRecordingUrlSchema","type":"object","required":["fileExtension"],"properties":{"fileExtension":{"title":"FileExtension","type":"string","description":"File extension of the file to be uploaded (e.g., 'mp3', 'wav').","key$":"fileExtension"}},"additionalProperties":false,"x-ref":"#/components/schemas/PostInteractionRecordingUrlSchema"}}},"required":true},"parameters":[{"name":"interaction_id","in":"path","description":"ID of the interaction to add a recording to. Returned from POST /interactions.","required":true,"style":"simple","explode":false,"schema":{"type":"string"},"index$":0}]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"recording_url.create.0":"GET-only live run: needs POST /interactions/{interaction_id}/recordings/urls"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const recording_url_ref01_ent = client.RecordingUrl()
    let recording_url_ref01_data = setup.data.new.recording_url['recording_url_ref01']
    recording_url_ref01_data['interaction_id'] = setup.idmap['interaction01']

    recording_url_ref01_data = (await recording_url_ref01_ent.create(recording_url_ref01_data)).data()
    assert(null != recording_url_ref01_data)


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
      '../../../../.sdk/test/entity/recording_url/RecordingUrlTestData.json')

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
    ['recording_url01','recording_url02','recording_url03','interaction01','interaction02','interaction03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_RECORDING_URL_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_RECORDING_URL_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_RECORDING_URL_ENTID']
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
  
