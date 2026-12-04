# Edgetier SDK utility registration
require_relative '../core/utility_type'
require_relative 'clean'
require_relative 'done'
require_relative 'make_error'
require_relative 'feature_add'
require_relative 'feature_hook'
require_relative 'feature_init'
require_relative 'fetcher'
require_relative 'make_fetch_def'
require_relative 'make_context'
require_relative 'make_options'
require_relative 'make_request'
require_relative 'make_response'
require_relative 'make_result'
require_relative 'make_point'
require_relative 'make_spec'
require_relative 'make_url'
require_relative 'param'
require_relative 'prepare_auth'
require_relative 'prepare_body'
require_relative 'prepare_headers'
require_relative 'prepare_method'
require_relative 'prepare_params'
require_relative 'prepare_path'
require_relative 'prepare_query'
require_relative 'graphql'
require_relative 'result_basic'
require_relative 'result_body'
require_relative 'result_headers'
require_relative 'transform_request'
require_relative 'transform_response'
require_relative 'codec/index'

EdgetierUtility.registrar = ->(u) {
  u.clean = EdgetierUtilities::Clean
  u.clean_add = EdgetierUtilities::CleanAdd
  u.clean_secret = EdgetierUtilities::CleanSecret
  u.clean_explain = EdgetierUtilities::CleanExplain
  u.done = EdgetierUtilities::Done
  u.make_error = EdgetierUtilities::MakeError
  u.feature_add = EdgetierUtilities::FeatureAdd
  u.feature_hook = EdgetierUtilities::FeatureHook
  u.feature_init = EdgetierUtilities::FeatureInit
  u.fetcher = EdgetierUtilities::Fetcher
  u.make_fetch_def = EdgetierUtilities::MakeFetchDef
  u.make_context = EdgetierUtilities::MakeContext
  u.make_options = EdgetierUtilities::MakeOptions
  u.make_request = EdgetierUtilities::MakeRequest
  u.make_response = EdgetierUtilities::MakeResponse
  u.make_result = EdgetierUtilities::MakeResult
  u.make_point = EdgetierUtilities::MakePoint
  u.make_spec = EdgetierUtilities::MakeSpec
  u.make_url = EdgetierUtilities::MakeUrl
  u.param = EdgetierUtilities::Param
  u.prepare_auth = EdgetierUtilities::PrepareAuth
  u.prepare_body = EdgetierUtilities::PrepareBody
  u.prepare_headers = EdgetierUtilities::PrepareHeaders
  u.prepare_method = EdgetierUtilities::PrepareMethod
  u.prepare_params = EdgetierUtilities::PrepareParams
  u.prepare_path = EdgetierUtilities::PreparePath
  u.prepare_query = EdgetierUtilities::PrepareQuery
  u.graphql_body = EdgetierUtilities::GraphqlBody
  u.graphql_errors = EdgetierUtilities::GraphqlErrors
  u.result_basic = EdgetierUtilities::ResultBasic
  u.result_body = EdgetierUtilities::ResultBody
  u.result_headers = EdgetierUtilities::ResultHeaders
  u.transform_request = EdgetierUtilities::TransformRequest
  u.transform_response = EdgetierUtilities::TransformResponse
  # The body codecs this SDK was generated with; see codec/index.
  u.codec = EdgetierUtilities::CODEC
  u.multipart_boundary = EdgetierUtilities::CODEC["multipart_boundary"]
}
