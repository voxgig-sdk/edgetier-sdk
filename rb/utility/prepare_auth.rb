# Edgetier SDK utility: prepare_auth
require_relative 'struct/voxgig_struct'
require_relative 'param'
module EdgetierUtilities
  HEADER_AUTH = "authorization"
  OPTION_APIKEY = "apikey"
  NOT_FOUND = "__NOTFOUND__"

  # @param ctx [EdgetierContext]
  # @return [Array(EdgetierSpec, nil), Array(nil, EdgetierError)]
  PrepareAuth = ->(ctx) {
    spec = ctx.spec
    return nil, ctx.make_error("auth_no_spec", "Expected context spec property to be defined.") unless spec

    headers = spec.headers
    options = ctx.client.options_map

    # A call passing the credential header as an argument its operation
    # declares sends that value, under the declared or the run-time name.
    own_name = EdgetierStruct.getpath(options, "auth.name")
    named = [HEADER_AUTH]
    named << own_name.downcase if own_name.is_a?(String)
    own = EdgetierUtilities.call_args(ctx, "header")
      .select { |a| !a[2].nil? && named.include?(a[1].downcase) }
    unless own.empty?
      # A redirect to another origin drops what the registry knows.
      own.each { |a| ctx.utility.clean_add.call(ctx, EdgetierStruct.stringify(a[2])) }
      return spec, nil
    end

    # Public APIs that need no auth omit the options.auth block entirely.
    if options["auth"].nil?
      headers.delete(HEADER_AUTH)
      return spec, nil
    end

    # The client's auth.name option, when set, replaces the name the API declares.
    auth_name = EdgetierStruct.getpath(options, "auth.name")
    name = auth_name.is_a?(String) && !auth_name.empty? ? auth_name.downcase : HEADER_AUTH

    # A credential left under the declared name would travel beside the renamed one.
    headers.delete(HEADER_AUTH) unless name == HEADER_AUTH

    # The secrets feature holds what it resolved or bought; the options hold what the caller set.
    features = ctx.client.respond_to?(:features) ? Array(ctx.client.features) : []
    secrets = features.find { |f| f.respond_to?(:credential) && f.get_name == "secrets" }
    held = secrets&.credential
    apikey = held.is_a?(String) && !held.empty? ? held :
      EdgetierStruct.getprop(options, OPTION_APIKEY, NOT_FOUND)

    if apikey.nil? || (apikey.is_a?(String) && (apikey == NOT_FOUND || apikey == ""))
      headers.delete(name)
    else
      auth_prefix = EdgetierStruct.getpath(options, "auth.prefix") || ""
      apikey_val = apikey.is_a?(String) ? apikey : ""
      # Empty prefix (raw apiKey credential) must not add a leading space.
      headers[name] =
        auth_prefix.empty? ? apikey_val : "#{auth_prefix} #{apikey_val}"
    end

    return spec, nil
  }
end
