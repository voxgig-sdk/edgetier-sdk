# Edgetier SDK utility: prepare_path
require_relative 'struct/voxgig_struct'
module EdgetierUtilities
  # @param ctx [EdgetierContext]
  # @return [String]
  PreparePath = ->(ctx) {
    point = ctx.point
    parts = []
    if point
      p = EdgetierStruct.getprop(point, "parts")
      parts = p if p.is_a?(Array)
    end
    EdgetierStruct.join(parts, "/", true)
  }
end
