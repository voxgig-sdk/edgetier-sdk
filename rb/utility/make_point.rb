# Edgetier SDK utility: make_point
require_relative 'struct/voxgig_struct'
require_relative '../core/helpers'
require_relative '../core/error'
require_relative 'param'
require_relative 'prepare_method'
require_relative 'op_key'
require_relative 'binary'
module EdgetierUtilities
  # The path parameters of a point that neither the call nor the entity gives
  # a value for, looked up as prepare_params looks them up.
  # @param ctx [EdgetierContext]
  # @param point [Hash]
  # @return [Array<String>]
  def self.unfilled_params(ctx, point)
    parts = EdgetierStruct.getprop(point, "parts")
    return [] unless parts.is_a?(Array)
    parts.each_with_object([]) do |part, missing|
      found = part.to_s.match(/\A\{([^{}\/]+)\}\z/)
      missing << found[1] if found && param_value(ctx, point, found[1]).nil?
    end
  end

  # Once the point is known, a body of bytes it answers is refused and the
  # sources its binary fields carry are lifted out of the data.
  # @param ctx [EdgetierContext]
  # @return [Array(Hash, nil), Array(nil, EdgetierError)]
  MakePoint = ->(ctx) {
    point, err = EdgetierUtilities::SelectPoint.call(ctx)
    return nil, err if err
    err = EdgetierUtilities.bytes_refused(ctx) || EdgetierUtilities.lift_sources(ctx)
    return nil, err if err
    return point, nil
  }

  # @param ctx [EdgetierContext]
  # @return [Array(Hash, nil), Array(nil, EdgetierError)]
  SelectPoint = ->(ctx) {
    if ctx.out["point"]
      preset = ctx.out["point"]
      # A feature may short-circuit endpoint resolution by placing an error
      # in ctx.out["point"] (e.g. an rbac denial): surface it as the error
      # tuple slot so the operation fails before any network use.
      return nil, preset if preset.is_a?(EdgetierError)
      ctx.point = preset
      return ctx.point, nil
    end

    op = ctx.op
    options = ctx.options

    allow_op = EdgetierStruct.getpath(options, "allow.op")
    unless EdgetierUtilities.op_keys(ctx).any? { |key| EdgetierUtilities.allowed(allow_op, key) }
      action = EdgetierUtilities.op_action(ctx)
      return nil, ctx.make_error("point_op_allow",
        "Operation \"#{op.name}#{action.nil? ? '' : ':' + action}\" not allowed by SDK option allow.op value: \"#{allow_op}\"")
    end

    if op.points.empty?
      return nil, ctx.make_error("point_no_points",
        "Operation \"#{op.name}\" has no endpoint definitions.")
    end

    reqselector = op.input == "data" ? ctx.reqdata : ctx.reqmatch
    selector = op.input == "data" ? ctx.data : ctx.match

    # A lone point still needs the call's action to agree with its own; the
    # selection below refuses a mismatch either way.
    if op.points.length == 1 &&
        EdgetierStruct.getprop(reqselector, "$action") ==
          EdgetierStruct.getprop(EdgetierStruct.getprop(op.points[0], "select"), "$action")
      ctx.point = op.points[0]
    else
      point = nil
      matched = false
      op.points.each do |p|
        select_def = EdgetierHelpers.to_map(EdgetierStruct.getprop(p, "select"))
        found = true

        if selector && select_def
          exist = EdgetierStruct.getprop(select_def, "exist")
          if exist.is_a?(Array)
            exist.each do |ek|
              rv = EdgetierStruct.getprop(reqselector, ek.to_s)
              sv = EdgetierStruct.getprop(selector, ek.to_s)
              if rv.nil? && sv.nil?
                found = false
                break
              end
            end
          end
        end

        if found
          req_action = EdgetierStruct.getprop(reqselector, "$action")
          select_action = EdgetierStruct.getprop(select_def, "$action")
          found = false if req_action != select_action
        end

        if found
          point = p
          matched = true
          break
        end
      end

      # select.exist can list more than the params needed to pick a point, so
      # nothing matches — fall back to the entity's own route rather than
      # whichever point came last.
      unless matched
        # A request naming an action reaches here only because that action's
        # own point failed its exist test, so it is unbuildable whatever we
        # pick. Refuse it BEFORE choosing a fallback: the guard below
        # compares the chosen point's $action and would wave the request
        # through whenever the fallback lands on the action point itself.
        req_action = reqselector ? EdgetierStruct.getprop(reqselector, "$action") : nil
        if req_action
          acting = op.points.select { |cand|
            req_action == EdgetierStruct.getprop(EdgetierStruct.getprop(cand, "select"), "$action")
          }
          if acting.empty?
            return nil, ctx.make_error("point_action_invalid",
              "Operation \"#{op.name}\" action \"#{EdgetierStruct.stringify(req_action)}\" is not valid.")
          end
          missing = []
          acting.each do |cand|
            exist = EdgetierStruct.getprop(EdgetierStruct.getprop(cand, "select"), "exist")
            (exist.is_a?(Array) ? exist : []).each do |ek|
              key = ek.to_s
              next unless EdgetierStruct.getprop(reqselector, key).nil? &&
                EdgetierStruct.getprop(selector, key).nil?
              missing << key unless missing.include?(key)
            end
          end
          return nil, ctx.make_error("point_no_match",
            "Operation \"#{op.name}\" action \"#{EdgetierStruct.stringify(req_action)}\" has no " \
            "endpoint whose required fields are all given (missing: #{missing.join(', ')}).")
        end

        # A terminal parameter marks a record route (/boards/{id}); a
        # cross-reference ends in the relationship's name
        # (/posts/{id}/author). Failing that, the shallower path wins.
        parts_len = ->(p) {
          parts = EdgetierStruct.getprop(p, "parts")
          parts.is_a?(Array) ? parts.length : 0
        }
        terminal_param = ->(p) {
          parts = EdgetierStruct.getprop(p, "parts")
          parts.is_a?(Array) && parts.length > 0 && parts[-1].to_s.start_with?("{")
        }
        own_point = ->(points) {
          best = points[0]
          points.each do |p|
            if terminal_param.call(p) != terminal_param.call(best)
              best = p if terminal_param.call(p)
            elsif parts_len.call(p) < parts_len.call(best)
              best = p
            end
          end
          best
        }

        # A call without an action falls back to a point without one, as
        # generation does, and only to a route the call can fill.
        plain = op.points.select { |p|
          EdgetierStruct.getprop(EdgetierHelpers.to_map(EdgetierStruct.getprop(p, "select")), "$action").nil?
        }
        if plain.empty?
          return nil, ctx.make_error("point_action_required",
            "Operation \"#{op.name}\" has only action endpoints; pass $action to choose one.")
        end

        fillable = plain.select { |p| EdgetierUtilities.unfilled_params(ctx, p).empty? }

        if fillable.empty?
          missing = EdgetierUtilities.unfilled_params(ctx, own_point.call(plain)).join(", ")
          return nil, ctx.make_error("point_no_match",
            "Operation \"#{op.name}\" has no endpoint whose path parameters are all given (missing: #{missing}).")
        end

        point = own_point.call(fillable)
      end

      if reqselector
        req_action = EdgetierStruct.getprop(reqselector, "$action")
        if req_action && point
          point_select = EdgetierHelpers.to_map(EdgetierStruct.getprop(point, "select"))
          point_action = EdgetierStruct.getprop(point_select, "$action")
          if req_action != point_action
            return nil, ctx.make_error("point_action_invalid",
              "Operation \"#{op.name}\" action \"#{EdgetierStruct.stringify(req_action)}\" is not valid.")
          end
        end
      end

      ctx.point = point
    end

    return ctx.point, nil
  }
end
