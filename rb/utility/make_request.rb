# Edgetier SDK utility: make_request
require_relative '../core/response'
require_relative '../core/result'
require_relative 'binary'
require_relative 'transfer'
module EdgetierUtilities
  # @param ctx [EdgetierContext]
  # @return [Array(EdgetierResponse, nil), Array(nil, EdgetierError)]
  MakeRequest = ->(ctx) {
    # A PreRequest hook refuses the operation by placing its error here.
    return nil, ctx.out["request"] if ctx.out["request"].is_a?(EdgetierError)
    return ctx.out["request"], nil if ctx.out["request"]

    spec = ctx.spec
    utility = ctx.utility
    response = EdgetierResponse.new({})
    result = EdgetierResult.new({})
    ctx.result = result

    return nil, ctx.make_error("request_no_spec", "Expected context spec property to be defined.") unless spec

    fetchdef, err = utility.make_fetch_def.call(ctx)
    if err
      response.err = err
      ctx.response = response
      spec.step = "postrequest"
      return response, nil
    end

    # The transfer record can come to hold the bytes it read: never shown.
    ctx.ctrl.explain["fetchdef"] = fetchdef.reject { |k, _| k == "transfer" || k == "reopen" } if ctx.ctrl.explain

    # What the transport is handed, for the hooks after this step.
    ctx.out["fetchdef"] = fetchdef

    spec.step = "prerequest"
    url = fetchdef["url"] || ""
    signal = ctx.ctrl&.signal
    if EdgetierControl.cancelled?(signal)
      fetched, fetch_err = nil, true
    else
      fetched, fetch_err = utility.fetcher.call(ctx, url, fetchdef)
    end

    # The transport runs to its end: a request whose signal cancelled
    # meanwhile is cancelled, whatever the transport returned for it.
    if EdgetierControl.cancelled?(signal)
      response.err = ctx.make_error("request_aborted", "request aborted")
    elsif fetch_err
      response.err = fetch_err
    elsif fetched.nil?
      response = EdgetierResponse.new({ "err" => ctx.make_error("request_no_response", "response: undefined") })
    elsif fetched.is_a?(Hash)
      EdgetierUtilities.register_location(ctx, url, fetched)
      response = EdgetierResponse.new(fetched)
    else
      response.err = ctx.make_error("request_invalid_response", "response: invalid type")
    end

    # A source that failed while the transport read it says why; the
    # transport's own report names only itself.
    failure = spec.body.is_a?(EdgetierBodyPlan) ? spec.body.failure : nil
    response.err = failure if !failure.nil? && !response.err.nil?
    spec.body.release if spec.body.is_a?(EdgetierBodyPlan)

    spec.step = "postrequest"
    ctx.response = response
    return response, nil
  }
end
