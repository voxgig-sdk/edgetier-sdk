# Edgetier SDK utility: make_context
require_relative '../core/context'
module EdgetierUtilities
  MakeContext = ->(ctxmap, basectx) {
    EdgetierContext.new(ctxmap, basectx)
  }
end
