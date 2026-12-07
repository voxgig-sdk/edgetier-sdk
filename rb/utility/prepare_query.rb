# Edgetier SDK utility: prepare_query
require_relative 'struct/voxgig_struct'
require_relative 'param'
module EdgetierUtilities
  # @param ctx [EdgetierContext]
  # @return [Hash]
  PrepareQuery = ->(ctx) {
    point = ctx.point
    reqmatch = ctx.reqmatch || {}
    params = []
    if point
      p = EdgetierStruct.getprop(point, "params")
      params = p.dup if p.is_a?(Array)
      # A path parameter travels in the path. The generated config lists them
      # as args.params, which prepare_params reads; params is the older list.
      pl = EdgetierStruct.getpath(point, "args.params")
      if pl.is_a?(Array)
        pl.each do |pd|
          name = EdgetierStruct.getprop(pd, "name")
          params << name if name.is_a?(String)
        end
      end
      # A header or cookie parameter travels in the headers, which prepare_headers
      # fills, and a field the point's body declares travels in the body, which
      # prepare_body fills, unless a query parameter shares its name: then both
      # are sent.
      ql = EdgetierStruct.getpath(point, "args.query")
      declared = ql.is_a?(Array) ? ql.map { |qd| EdgetierStruct.getprop(qd, "name") } : []
      [EdgetierStruct.getpath(point, "args.header"), EdgetierStruct.getpath(point, "args.cookie")].each do |hl|
        next unless hl.is_a?(Array)
        hl.each do |hd|
          name = EdgetierStruct.getprop(hd, "name")
          params << name if name.is_a?(String) && !declared.include?(name)
        end
      end
      fields = EdgetierStruct.getprop(point, "fields")
      if fields.is_a?(Array)
        fields.each { |name| params << name if name.is_a?(String) && !declared.include?(name) }
      end
    end
    # A query parameter travels under the name the definition gives it, its
    # orig, which the model may have renamed for the caller.
    wire = {}
    if point
      ql = EdgetierStruct.getpath(point, "args.query")
      if ql.is_a?(Array)
        ql.each do |qd|
          name = EdgetierStruct.getprop(qd, "name")
          orig = EdgetierStruct.getprop(qd, "orig")
          wire[name] = orig if name.is_a?(String) && orig.is_a?(String) && !orig.empty?
        end
      end
    end
    out = {}
    items = EdgetierStruct.items(reqmatch)
    if items
      items.each do |item|
        key, val = item[0], item[1]
        out[wire.fetch(key, key)] = val if val && key.is_a?(String) && key != "$action" && !params.include?(key)
      end
    end
    # A create or update passes its query arguments in its data, and the
    # client's params option gives one the call does not.
    EdgetierUtilities.call_args(ctx, "query").each do |name, orig, val|
      next if params.include?(name)
      val = EdgetierUtilities.param_default(ctx, name, orig) if val.nil? && out[orig].nil?
      out[orig] = val unless val.nil?
    end
    out
  }
end
