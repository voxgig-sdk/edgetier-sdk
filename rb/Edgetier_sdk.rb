# Edgetier SDK

require_relative 'utility/struct/voxgig_struct'
require_relative 'core/utility_type'
require_relative 'core/spec'
require_relative 'core/helpers'

# Load utility registration
require_relative 'utility/register'
require_relative 'utility/binary'

# Load config and features
require_relative 'config'
require_relative 'feature/base_feature'
require_relative 'features'

# Load typed models (Struct value objects).
require_relative 'Edgetier_types'


class EdgetierSDK
  attr_accessor :mode, :features, :options

  def initialize(options = {})
    @mode = "live"
    @features = []
    @options = nil

    utility = EdgetierUtility.new
    @_utility = utility

    config = EdgetierConfig.shared_config

    @_rootctx = utility.make_context.call({
      "client" => self,
      "utility" => utility,
      "config" => config,
      "options" => options || {},
      "shared" => {},
    }, nil)

    @options = utility.make_options.call(@_rootctx)

    if EdgetierStruct.getpath(@options, "feature.test.active") == true
      @mode = "test"
    end

    @_rootctx.options = @options

    # Add features in the resolved order (make_options puts an explicit array
    # order first, else defaults to test-first). Ordering matters: the `test`
    # feature installs the base mock transport and the features whose model
    # declares `transport: 'wrap'` wrap whatever is current, so `test`
    # must be added before them to sit at the base of the chain.
    feature_opts = EdgetierHelpers.to_map(EdgetierStruct.getprop(@options, "feature"))
    active = lambda do |fname|
      fopts = feature_opts && EdgetierHelpers.to_map(feature_opts[fname])
      !fopts.nil? && fopts["active"] == true
    end
    extend_val = EdgetierStruct.getprop(@options, "extend")
    extend_list = (extend_val.is_a?(Array) ? extend_val : []).select { |f| f.respond_to?(:get_name) }
    placed = []
    if feature_opts
      featureorder = EdgetierStruct.getpath(@options, "__derived__.featureorder")
      if featureorder.is_a?(Array)
        featureorder.each do |fname|
          next unless active.call(fname)
          gen = EdgetierFeatures.make_feature(fname)
          # An active name with no generated class is legal when an
          # extend-supplied instance carries that name (station's adopt
          # path): the instance takes the slot the order gives its name.
          carried = gen.get_name == fname ? nil : extend_list.find { |f| f.get_name == fname }
          if carried
            placed << carried
            utility.feature_add.call(@_rootctx, carried)
          else
            utility.feature_add.call(@_rootctx, gen)
          end
        end
      end
    end

    # An extend feature is active by its option, else by its own flag.
    ext_active = lambda do |f|
      fopts = feature_opts && EdgetierHelpers.to_map(feature_opts[f.get_name])
      next fopts["active"] == true if fopts && !fopts["active"].nil?
      f.respond_to?(:get_active) && f.get_active == true
    end
    extend_list.each do |f|
      next if placed.any? { |p| p.equal?(f) } || !ext_active.call(f)
      utility.feature_add.call(@_rootctx, f)
    end

    # A signer wraps the base transport wherever it sits in the order: it
    # inits after the last base feature and before every wrapping one.
    role = ->(f) {
      name = f.respond_to?(:get_name) ? f.get_name : nil
      name.nil? ? nil : EdgetierStruct.getpath(config, ["feature", name, "transport"])
    }
    rest = @features.reject { |f| role.(f) == "sign" }
    last = rest.rindex { |f| role.(f) == "base" }
    at = last.nil? ? 0 : last + 1
    signers = @features.select { |f| role.(f) == "sign" }
    (rest[0...at] + signers + rest[at..]).each do |f|
      utility.feature_init.call(@_rootctx, f)
    end

    utility.feature_hook.call(@_rootctx, "PostConstruct")
  end

  def options_map
    out = EdgetierStruct.clone(@options)
    out.is_a?(Hash) ? out : {}
  end

  def get_utility
    EdgetierUtility.copy(@_utility)
  end

  def get_root_ctx
    @_rootctx
  end

  # The active binary feature, set by its init; nil without it.
  attr_accessor :_binary

  # Builds the file sources a binary field or a raw body takes.
  def binary
    @binary ||= EdgetierBinaryMaker.new(self)
  end

  # The options and the root context both hold the credential, so the
  # client's printed form is its name alone; `options_map` is the
  # documented way to read them back.
  def to_s
    "Edgetier " + EdgetierStruct.jsonify({ "name" => "Edgetier" })
  end

  def inspect
    to_s
  end

  def prepare(fetchargs = {})
    utility = @_utility
    fetchargs ||= {}

    ctrl = EdgetierHelpers.to_map(EdgetierStruct.getprop(fetchargs, "ctrl")) || {}

    ctx = utility.make_context.call({
      "opname" => "prepare",
      "ctrl" => ctrl,
    }, @_rootctx)

    opts = @options
    path = EdgetierStruct.getprop(fetchargs, "path") || ""
    path = "" unless path.is_a?(String)
    method_val = EdgetierStruct.getprop(fetchargs, "method") || "GET"
    method_val = "GET" unless method_val.is_a?(String) && "" != method_val
    method_val = method_val.upcase
    allow_method = EdgetierStruct.getpath(opts, "allow.method")
    unless EdgetierUtilities.allowed(allow_method, method_val)
      raise ctx.make_error("spec_method_allow",
        "Method \"#{method_val}\" not allowed by SDK option allow.method value: \"#{allow_method}\"")
    end
    params = EdgetierUtilities.direct_params(ctx, path,
      EdgetierHelpers.to_map(EdgetierStruct.getprop(fetchargs, "params")))
    query = EdgetierHelpers.to_map(EdgetierStruct.getprop(fetchargs, "query")) || {}
    headers = utility.prepare_headers.call(ctx)

    base = EdgetierStruct.getprop(opts, "base") || ""
    base = "" unless base.is_a?(String)
    prefix = EdgetierStruct.getprop(opts, "prefix") || ""
    prefix = "" unless prefix.is_a?(String)
    suffix = EdgetierStruct.getprop(opts, "suffix") || ""
    suffix = "" unless suffix.is_a?(String)

    ctx.spec = EdgetierSpec.new({
      "base" => base, "prefix" => prefix, "suffix" => suffix,
      "path" => path, "method" => method_val,
      "params" => params, "query" => query, "headers" => headers,
      "body" => EdgetierStruct.getprop(fetchargs, "body"),
      "step" => "start",
    })

    # Merge user-provided headers.
    uh = EdgetierStruct.getprop(fetchargs, "headers")
    if uh.is_a?(Hash)
      uh.each { |k, v| ctx.spec.headers[k] = v }
    end

    # A raw request has no point to declare its response type, so it asks
    # for the JSON it reads: an API that negotiates on Accept otherwise
    # answers in its own default format. A caller's own accept wins.
    unless ctx.spec.headers.keys.any? { |k| k.to_s.downcase == "accept" }
      ctx.spec.headers["accept"] = "application/json"
    end

    _, err = utility.prepare_auth.call(ctx)
    raise err if err

    # make_fetch_def returns a (fetchdef, err) tuple; destructure it and
    # return just the fetchdef Hash (raising on error) so callers — including
    # direct(), which indexes fetchdef["url"] — receive a Hash, mirroring the
    # ts/py prepare().
    fetchdef, fd_err = utility.make_fetch_def.call(ctx)
    raise fd_err if fd_err

    fetchdef
  end

  # Raw endpoint access is operator-controllable, like every entity op.
  # Blocking it means denying BOTH the 'direct' and 'graphql' tokens, since
  # either one reaches the same endpoint.
  def direct(fetchargs = {})
    return op_denied("direct") unless op_allowed?("direct")

    raw_request(fetchargs)
  end

  # Is this raw-access op permitted by the SDK's allow.op option?
  def op_allowed?(op)
    EdgetierUtilities.allowed(EdgetierStruct.getpath(@options, "allow.op"), op)
  end

  def op_denied(op)
    allow_op = EdgetierStruct.getpath(@options, "allow.op")
    {
      "ok" => false,
      "err" => EdgetierError.new(
        "EdgetierSDK: #{op}: operation not allowed by" \
        " SDK option allow.op value: \"#{allow_op}\"",
        code: "#{op}_allow"),
    }
  end

  # Ungated request path shared by direct and graphql, each of which checks
  # its own allow.op token first. Separate, rather than a flag on fetchargs:
  # a caller-supplied marker would let anyone opt straight back out of the
  # gate by passing it.
  def raw_request(fetchargs = {})
    utility = @_utility

    # direct() is the raw-HTTP escape hatch: it always returns a result hash
    # ({ "ok" => ..., ... }) and never raises. prepare() raises on error, so
    # trap that and surface it in the hash.
    begin
      fetchdef = prepare(fetchargs)
    rescue EdgetierError => err
      return { "ok" => false, "err" => err }
    end

    fetchargs ||= {}
    ctrl = EdgetierHelpers.to_map(EdgetierStruct.getprop(fetchargs, "ctrl")) || {}

    ctx = utility.make_context.call({
      "opname" => "direct",
      "ctrl" => ctrl,
    }, @_rootctx)

    url = fetchdef["url"] || ""
    fetched, fetch_err = utility.fetcher.call(ctx, url, fetchdef)

    return { "ok" => false, "err" => utility.clean.call(ctx, fetch_err) } if fetch_err

    if fetched.nil?
      return {
        "ok" => false,
        "err" => ctx.make_error("direct_no_response", "response: undefined"),
      }
    end

    if fetched.is_a?(Hash)
      status = EdgetierHelpers.to_int(EdgetierStruct.getprop(fetched, "status"))
      headers = EdgetierStruct.getprop(fetched, "headers") || {}

      # No-body responses (204, 304) and explicit zero content-length must
      # skip JSON parsing — calling json() on an empty body errors.
      content_length = headers.is_a?(Hash) ? headers["content-length"] : nil
      no_body = status == 204 || status == 304 || content_length.to_s == "0"

      json_data = nil
      body_err = nil
      unless no_body
        jf = EdgetierStruct.getprop(fetched, "json")
        if jf.is_a?(Proc)
          begin
            json_data = jf.call
          rescue StandardError
            # Non-JSON body — leave data nil, keep status/headers.
            json_data = nil
          end
        end
        if true == EdgetierStruct.getprop(fetched, "unreadable")
          failed = status >= 200 && status < 300 ? nil : ctx.make_error("request_status",
            "request: #{status}: #{EdgetierStruct.getprop(fetched, 'statusText')}")
          body_err = EdgetierUtilities::UnreadableBody.call(ctx, status, headers,
            EdgetierStruct.getprop(fetched, "body"), fetchdef["headers"], failed)
        end
      end

      out = {
        "ok" => body_err.nil? && status >= 200 && status < 300,
        "status" => status,
        "headers" => headers,
        "data" => json_data,
      }
      # Bytes are not text: decoding them would invent characters.
      text = no_body ? "" : EdgetierStruct.getprop(fetched, "body")
      if text.is_a?(String) &&
          !EdgetierUtilities.binary_response?(nil, EdgetierUtilities.header_value(headers, "content-type"))
        out["text"] = text
      end
      out["err"] = utility.clean.call(ctx, body_err) unless body_err.nil?
      return out
    end

    return {
      "ok" => false,
      "err" => ctx.make_error("direct_invalid", "invalid response type"),
    }
  end

  # Raw GraphQL access: the pressure valve that makes the generated surface's
  # deliberate omissions (per-call selection sets, typed filter builders,
  # batching, subscriptions) livable — the whole schema stays reachable.
  #
  # Thin wrapper over the same prepare/fetch path direct uses, with the one
  # thing raw direct cannot do for GraphQL: a GraphQL failure rides HTTP 200
  # as a top-level `errors` array, so status alone would report a failed
  # query as ok.
  #
  # NOTE: like direct, this bypasses the feature pipeline: no feature
  # hook runs on this path.
  def graphql(query, variables = nil, ctrl = nil)
    return op_denied("graphql") unless op_allowed?("graphql")

    res = raw_request({
      "method" => "POST",
      "headers" => { "content-type" => "application/json" },
      "body" => { "query" => query, "variables" => variables || {} },
      "ctrl" => ctrl || {},
    })

    # Errors are read BEFORE any status check: a GraphQL parse or validation
    # failure comes back as HTTP 400 carrying the standard { errors: [...] }
    # body, and the raw path represents a non-2xx as ok:false with no err —
    # so returning early on status would discard the server's own
    # diagnostics, which are the only useful part of that response.
    errors = EdgetierStruct.getpath(res, "data.errors")

    if errors.is_a?(Array) && !errors.empty?
      first = errors[0].is_a?(Hash) ? errors[0] : {}
      msg = first["message"]
      msg = "graphql error" if msg.nil? || msg.to_s.empty?
      res["ok"] = false
      res["err"] = EdgetierError.new(
        "EdgetierSDK: graphql: #{msg}", code: "graphql_error")
      res["graphql"] = errors
    end

    res
  end


  # Canonical facade: client.Agent.list / client.Agent.load({ "id" => ... })
  def Agent(data = nil)
    require_relative 'entity/agent_entity'
    Edgetier::AgentEntity.new(self, data)
  end


  # Canonical facade: client.Contact.list / client.Contact.load({ "id" => ... })
  def Contact(data = nil)
    require_relative 'entity/contact_entity'
    Edgetier::ContactEntity.new(self, data)
  end


  # Canonical facade: client.Event.list / client.Event.load({ "id" => ... })
  def Event(data = nil)
    require_relative 'entity/event_entity'
    Edgetier::EventEntity.new(self, data)
  end


  # Canonical facade: client.EventWebhook.list / client.EventWebhook.load({ "id" => ... })
  def EventWebhook(data = nil)
    require_relative 'entity/event_webhook_entity'
    Edgetier::EventWebhookEntity.new(self, data)
  end


  # Canonical facade: client.EventWebhookSecret.list / client.EventWebhookSecret.load({ "id" => ... })
  def EventWebhookSecret(data = nil)
    require_relative 'entity/event_webhook_secret_entity'
    Edgetier::EventWebhookSecretEntity.new(self, data)
  end


  # Canonical facade: client.Interaction.list / client.Interaction.load({ "id" => ... })
  def Interaction(data = nil)
    require_relative 'entity/interaction_entity'
    Edgetier::InteractionEntity.new(self, data)
  end


  # Canonical facade: client.InteractionVariable.list / client.InteractionVariable.load({ "id" => ... })
  def InteractionVariable(data = nil)
    require_relative 'entity/interaction_variable_entity'
    Edgetier::InteractionVariableEntity.new(self, data)
  end


  # Canonical facade: client.Recording.list / client.Recording.load({ "id" => ... })
  def Recording(data = nil)
    require_relative 'entity/recording_entity'
    Edgetier::RecordingEntity.new(self, data)
  end


  # Canonical facade: client.RecordingUrl.list / client.RecordingUrl.load({ "id" => ... })
  def RecordingUrl(data = nil)
    require_relative 'entity/recording_url_entity'
    Edgetier::RecordingUrlEntity.new(self, data)
  end


  # Canonical facade: client.Tag.list / client.Tag.load({ "id" => ... })
  def Tag(data = nil)
    require_relative 'entity/tag_entity'
    Edgetier::TagEntity.new(self, data)
  end


  # Canonical facade: client.TagGroup.list / client.TagGroup.load({ "id" => ... })
  def TagGroup(data = nil)
    require_relative 'entity/tag_group_entity'
    Edgetier::TagGroupEntity.new(self, data)
  end


  # Canonical facade: client.Token.list / client.Token.load({ "id" => ... })
  def Token(data = nil)
    require_relative 'entity/token_entity'
    Edgetier::TokenEntity.new(self, data)
  end



  def self.test(testopts = nil, sdkopts = nil)
    sdkopts = sdkopts || {}
    sdkopts = EdgetierStruct.clone(sdkopts)
    sdkopts = {} unless sdkopts.is_a?(Hash)

    testopts = testopts || {}
    testopts = EdgetierStruct.clone(testopts)
    testopts = {} unless testopts.is_a?(Hash)
    testopts["active"] = true

    EdgetierStruct.setpath(sdkopts, "feature.test", testopts)

    sdk = EdgetierSDK.new(sdkopts)
    sdk.mode = "test"
    sdk
  end
end
