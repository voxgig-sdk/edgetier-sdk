# Edgetier SDK response

require_relative '../utility/struct/voxgig_struct'

class EdgetierResponse
  attr_accessor :status, :status_text, :headers, :json_func, :body, :err, :unreadable

  def initialize(resmap = {})
    resmap ||= {}
    s = EdgetierStruct.getprop(resmap, "status")
    @status = s.is_a?(Numeric) ? s.to_i : -1
    st = EdgetierStruct.getprop(resmap, "statusText")
    @status_text = st.is_a?(String) ? st : ""
    @headers = EdgetierStruct.getprop(resmap, "headers")
    jf = EdgetierStruct.getprop(resmap, "json")
    @json_func = jf.is_a?(Proc) ? jf : nil
    @body = EdgetierStruct.getprop(resmap, "body")
    @err = EdgetierStruct.getprop(resmap, "err")
    # Set by a transport that could not read a non-blank body as JSON.
    @unreadable = true == EdgetierStruct.getprop(resmap, "unreadable")
  end
end
