# Edgetier SDK exists test

require "minitest/autorun"
require_relative "../Edgetier_sdk"

class ExistsTest < Minitest::Test
  def test_create_test_sdk
    testsdk = EdgetierSDK.test(nil, nil)
    assert !testsdk.nil?
  end
end
