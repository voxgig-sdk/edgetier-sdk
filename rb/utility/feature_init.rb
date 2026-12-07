# Edgetier SDK utility: feature_init
require_relative 'struct/voxgig_struct'
module EdgetierUtilities
  # @param ctx [EdgetierContext]
  # @param f [EdgetierBaseFeature]
  # @return [void]
  FeatureInit = ->(ctx, f) {
    fname = f.get_name
    fopts = {}
    if ctx.options
      feature_opts = EdgetierStruct.getprop(ctx.options, "feature")
      if feature_opts.is_a?(Hash)
        fo = EdgetierStruct.getprop(feature_opts, fname)
        fopts = fo if fo.is_a?(Hash)
      end
    end
    f.init(ctx, fopts) if fopts["active"] == true
  }
end
