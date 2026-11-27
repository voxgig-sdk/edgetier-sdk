
import { test, describe } from 'node:test'
import { equal } from 'node:assert'


import { EdgetierSDK } from '..'


describe('exists', async () => {

  test('test-mode', () => {
    const testsdk = EdgetierSDK.test()
    equal(testsdk instanceof EdgetierSDK, true,
      'EdgetierSDK.test() must return a client synchronously')
  })

})
