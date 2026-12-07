# Edgetier SDK utility: make_context
require_relative '../core/context'
module EdgetierUtilities
  # @param ctxmap [Hash]
  # @param basectx [EdgetierContext, nil]
  # @return [EdgetierContext]
  MakeContext = ->(ctxmap, basectx) {
    EdgetierContext.new(ctxmap, basectx)
  }
end
