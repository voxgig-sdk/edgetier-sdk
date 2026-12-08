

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


describe('RecordingEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when EDGETIER_TEST_LIVE=TRUE.
  afterEach(liveDelay('EDGETIER_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = EdgetierSDK.test()
    const ent = testsdk.Recording()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = EdgetierSDK.test(undefined, { feature: { validate: { active: true } } })
    await assert.rejects(client.Recording().create({"interaction_id":1,"fileName":"x","preferDualChannel":true} as any),
      (err: any) => 'validate_failed' === err.code)
  })

  test('create-route', async () => {
    const client = EdgetierSDK.test()
    const given: any = { interaction_id: "route101" }
    const dflt = EdgetierSDK.test(undefined, { params: given })
    for (const [ent, data] of [[client.Recording(given), {}], [client.Recording(), given], [dflt.Recording(), {}]] as any[]) {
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
      .prepare({ path: "/interactions/{interaction_id}/recordings", method: 'GET' })
    for (const val of Object.values(given)) {
      assert(String(fetchdef?.url).includes(String(val)), String(fetchdef?.url ?? fetchdef))
    }
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.EDGETIER_TEST_LIVE
    for (const op of ['create']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'recording.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, {"active":true,"alias":{"field":{}},"fields":{"agentChannel":{"a":true,"h":"Agent Channel","n":"agentChannel","r":false,"sh":"Channel number for agent audio in dual channel recordings.","t":"`$INTEGER`","key$":"agentChannel","index$":0},"fileName":{"a":true,"h":"File Name","n":"fileName","r":true,"sh":"Name of file on S3.","t":"`$STRING`","key$":"fileName","index$":1},"languageLocale":{"a":true,"h":"Language Locale","n":"languageLocale","r":false,"sh":"Optional language/locale.","t":"`$STRING`","key$":"languageLocale","index$":2},"postTranscriptionSpeakerCorrection":{"a":true,"h":"Post Transcription Speaker Correction","n":"postTranscriptionSpeakerCorrection","r":false,"sh":"Whether to apply post-transcription speaker correction, i.e.","t":"`$BOOLEAN`","key$":"postTranscriptionSpeakerCorrection","index$":3},"preferDualChannel":{"a":true,"h":"Prefer Dual Channel","n":"preferDualChannel","r":true,"sh":"Try to transcribe as a dual channel call, if supported for the given language.","t":"`$BOOLEAN`","key$":"preferDualChannel","index$":4},"region":{"a":true,"h":"Region","n":"region","r":false,"sh":"Region for transcription processing, e.g.","t":"`$STRING`","key$":"region","index$":5}},"name":"recording","op":{"create":{"input":"data","name":"create","points":[{"a":true,"bf":["agentChannel","fileName","languageLocale","postTranscriptionSpeakerCorrection","preferDualChannel","region"],"co":{"id":"POST /interactions/{interaction_id}/recordings","source":"openapi3","version":2},"g":{"params":[{"a":true,"k":"param","n":"interaction_id","or":"interaction_id","r":true,"t":"`$STRING`","index$":0}]},"k":"http","m":"POST","o":"/interactions/{interaction_id}/recordings","q":{"exist":["interaction_id"]},"r":{},"rs":{"kind":"json","media":"application/json"},"s":[{"lit":"interactions"},{"var":"interaction_id"},{"lit":"recordings"}],"t":{"req":{"agentChannel":"`reqdata.agent_channel`","fileName":"`reqdata.file_name`","languageLocale":"`reqdata.language_locale`","postTranscriptionSpeakerCorrection":"`reqdata.post_transcription_speaker_correction`","preferDualChannel":"`reqdata.prefer_dual_channel`","region":"`reqdata.region`"},"res":"`body`"},"index$":0}],"key$":"create"}},"relations":{"ancestors":[["$.main.kit.entity.interaction"]]},"key$":"recording","fact":{"desc":{"cell":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","code":"`A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.`","codecell":"`A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.`","flat":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","inline":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","label":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","link":"A%20call%20recording%20uploaded%20to%20the%20pre-signed%20address:%20attach%20it%20to%20its%20interaction,%20which%20starts%20the%20transcription.","raw":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","text":"A call recording uploaded to the pre-signed address: attach it to its interaction, which starts the transcription.","vendor":false}},"name__orig":"recording","Name":"Recording","name_":"recording","name-":"recording","NAME":"RECORDING","index$":7}, {"active":true,"entity":"recording","key$":"BasicRecordingFlow","kind":"basic","name":"BasicRecordingFlow","param":{},"step":[{"a":true,"d":{},"i":{"ref":"recording_ref01"},"m":{"interaction_id":"interaction01"},"o":"create","s":[],"v":[],"index$":0}]}, 'Recording', {"POST /interactions/{interaction_id}/recordings":{"protocol":"http","requestBody":{"content":{"application/json":{"schema":{"title":"PostInteractionRecordingSchema","type":"object","required":["fileName","preferDualChannel"],"properties":{"fileName":{"title":"FileName","type":"string","minLength":1,"description":"Name of file on S3. Returned from POST /interactions/{interaction_id}/recordings/urls","key$":"fileName"},"languageLocale":{"title":"LanguageLocale","type":"string","minLength":1,"description":"Optional language/locale. If not provided, the language of the interaction will be used. This can be used for more accurate language e.g. 'en-GB' rather than just 'en'.","key$":"languageLocale"},"region":{"title":"Region","type":"string","description":"Region for transcription processing, e.g. \"eu\", \"us\".","key$":"region"},"preferDualChannel":{"title":"PreferDualChannel","type":"boolean","description":"Try to transcribe as a dual channel call, if supported for the given language.","key$":"preferDualChannel"},"agentChannel":{"title":"AgentChannel","type":"integer","description":"Channel number for agent audio in dual channel recordings.","key$":"agentChannel"},"postTranscriptionSpeakerCorrection":{"title":"PostTranscriptionSpeakerCorrection","type":"boolean","description":"Whether to apply post-transcription speaker correction, i.e. detect who is speaking using an LLM.","key$":"postTranscriptionSpeakerCorrection"}},"additionalProperties":false,"x-ref":"#/components/schemas/PostInteractionRecordingSchema"}}},"required":true},"parameters":[{"name":"interaction_id","in":"path","description":"The ID of the interaction to add a recording to.","required":true,"style":"simple","explode":false,"schema":{"type":"string"},"index$":0}]}}, { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"recording.create.0":"GET-only live run: needs POST /interactions/{interaction_id}/recordings"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const recording_ref01_ent = client.Recording()
    let recording_ref01_data = setup.data.new.recording['recording_ref01']
    recording_ref01_data['interaction_id'] = setup.idmap['interaction01']

    recording_ref01_data = (await recording_ref01_ent.create(recording_ref01_data)).data()
    assert(null != recording_ref01_data)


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
      '../../../../.sdk/test/entity/recording/RecordingTestData.json')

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
    ['recording01','recording02','recording03','interaction01','interaction02','interaction03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'EDGETIER_TEST_RECORDING_ENTID': idmap,
    'EDGETIER_TEST_LIVE': 'FALSE',
    'EDGETIER_TEST_EXPLAIN': 'FALSE',
    'EDGETIER_APIKEY': '',
  })

  idmap = env['EDGETIER_TEST_RECORDING_ENTID']

  const live = 'TRUE' === env.EDGETIER_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['EDGETIER_TEST_RECORDING_ENTID']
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
  
