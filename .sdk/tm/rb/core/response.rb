# Edgetier SDK response

require_relative '../utility/struct/voxgig_struct'

class EdgetierResponse
  attr_accessor :status, :status_text, :headers, :json_func, :body, :err, :unreadable, :stream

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
    # A reader of the body, its headers readable before the first byte.
    st = EdgetierStruct.getprop(resmap, "stream")
    st = @body if st.nil? && !@body.is_a?(String) && @body.respond_to?(:read)
    @stream = st
  end
end
