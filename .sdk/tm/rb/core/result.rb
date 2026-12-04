# Edgetier SDK result

require_relative '../utility/struct/voxgig_struct'

class EdgetierResult
  attr_accessor :ok, :status, :status_text, :headers, :body, :text, :err, :resdata, :resmatch,
                :paging, :streaming, :stream

  def initialize(resmap = {})
    resmap ||= {}
    @ok = EdgetierStruct.getprop(resmap, "ok") == true
    s = EdgetierStruct.getprop(resmap, "status")
    @status = s.is_a?(Numeric) ? s.to_i : -1
    st = EdgetierStruct.getprop(resmap, "statusText")
    @status_text = st.is_a?(String) ? st : ""
    h = EdgetierStruct.getprop(resmap, "headers")
    @headers = h.is_a?(Hash) ? h : {}
    @body = EdgetierStruct.getprop(resmap, "body")
    # The body verbatim, where the transport read it as text.
    @text = EdgetierStruct.getprop(resmap, "text")
    @err = EdgetierStruct.getprop(resmap, "err")
    @resdata = EdgetierStruct.getprop(resmap, "resdata")
    rm = EdgetierStruct.getprop(resmap, "resmatch")
    @resmatch = rm.is_a?(Hash) ? rm : nil
  end
end
