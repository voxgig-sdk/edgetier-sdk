-- Edgetier SDK exists test

local sdk = require("edgetier_sdk")

describe("EdgetierSDK", function()
  it("should create test SDK", function()
    local testsdk = sdk.test(nil, nil)
    assert.is_not_nil(testsdk)
  end)
end)
