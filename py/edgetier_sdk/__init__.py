# Edgetier SDK

from edgetier_sdk.utility.voxgig_struct import voxgig_struct as vs
from edgetier_sdk.core.utility_type import EdgetierUtility
from edgetier_sdk.core.spec import EdgetierSpec
from edgetier_sdk.core import helpers
from edgetier_sdk.utility.prepare_method import allowed
from edgetier_sdk.utility.param import direct_params
from edgetier_sdk.utility.result_body import unreadable_body
from edgetier_sdk.utility.media import header_value, is_binary_response
from edgetier_sdk.core.binary_source import BinarySource, ClientBinary, binary

# Load utility registration (populates Utility._registrar)
from edgetier_sdk.utility import register

# Load features
from edgetier_sdk.feature.base_feature import EdgetierBaseFeature
from edgetier_sdk.features import _has_feature, _make_feature


class EdgetierSDK:
    # The options hold the credential. A slot keeps them reachable as
    # `client.options` and out of `vars(client)` and every attribute dump;
    # the dict entry keeps the instance open for everything else.
    __slots__ = ("_options", "__dict__")

    def __init__(self, options=None):
        self.mode = "live"
        # Builds the file sources a binary field or a raw body takes, per client:
        # the stream and path sources belong to the binary feature.
        self.binary = ClientBinary(self)
        self.features = []
        self._options = None

        utility = EdgetierUtility()
        self._utility = utility

        from edgetier_sdk.config import shared_config
        config = shared_config()

        self._rootctx = utility.make_context({
            "client": self,
            "utility": utility,
            "config": config,
            "options": options if options is not None else {},
            "shared": {},
        }, None)

        self.options = utility.make_options(self._rootctx)

        if vs.getpath(self.options, "feature.test.active") is True:
            self.mode = "test"

        self._rootctx.options = self.options

        # Add features in the resolved order (make_options puts an explicit
        # list order first, else defaults to test-first). Ordering matters: the
        # `test` feature installs the base mock transport and the features
        # whose model declares `transport: 'wrap'` wrap whatever is
        # current, so `test` must be added before them to sit at the base.
        # Extension feature INSTANCES come from the RAW construction
        # options - extend is consumed exactly once, here. make_options
        # strips the key before cloning (vs.clone flattens arbitrary
        # objects), so self.options never carries the instances.
        feature_opts = helpers.to_map(vs.getprop(self.options, "feature"))
        extend = options.get("extend") if isinstance(options, dict) else None
        if not isinstance(extend, list):
            extend = []
        def fname_of(f):
            return f.get("name") if isinstance(f, dict) else getattr(f, "name", None)

        def is_active(fname):
            fopts = helpers.to_map((feature_opts or {}).get(fname))
            return fopts is not None and fopts.get("active") is True

        placed = []
        if feature_opts is not None:
            featureorder = vs.getpath(self.options, "__derived__.featureorder")
            if isinstance(featureorder, list):
                for fname in featureorder:
                    if is_active(fname):
                        # An active name with no generated feature class is
                        # legal when an extend-supplied instance carries that
                        # name (station's adopt path): the instance takes the
                        # slot the order gives its name.
                        carried = None if _has_feature(fname) else next(
                            (f for f in extend if fname == fname_of(f)), None)
                        if carried is not None:
                            placed.append(carried)
                            utility.feature_add(self._rootctx, carried)
                            continue
                        utility.feature_add(self._rootctx, _make_feature(fname))

        # An extend feature is active by its option, else by its own flag.
        def ext_active(f):
            fopts = helpers.to_map((feature_opts or {}).get(fname_of(f)))
            if fopts is not None and fopts.get("active") is not None:
                return fopts.get("active") is True
            own = f.get("active") if isinstance(f, dict) else getattr(f, "active", None)
            return own is True

        for f in extend:
            if any(f is p for p in placed) or not ext_active(f):
                continue
            if isinstance(f, dict) or (hasattr(f, "get_name") and callable(f.get_name)):
                utility.feature_add(self._rootctx, f)

        # A signer wraps the base transport wherever it sits in the order: it
        # inits after the last base feature and before every wrapping one.
        def role(f):
            name = f.get("name") if isinstance(f, dict) else getattr(f, "name", None)
            return None if name is None else vs.getpath(config, ["feature", name, "transport"])
        rest = [f for f in self.features if "sign" != role(f)]
        roles = [role(f) for f in rest]
        at = len(roles) - roles[::-1].index("base") if "base" in roles else 0
        signers = [f for f in self.features if "sign" == role(f)]
        for f in rest[:at] + signers + rest[at:]:
            utility.feature_init(self._rootctx, f)

        utility.feature_hook(self._rootctx, "PostConstruct")

    @property
    def options(self):
        return self._options

    @options.setter
    def options(self, value):
        self._options = value

    def __repr__(self):
        return "EdgetierSDK(mode=" + repr(self.mode) + ")"

    def options_map(self):
        out = vs.clone(self.options)
        if isinstance(out, dict):
            return out
        return {}

    def get_utility(self):
        return EdgetierUtility.copy(self._utility)

    def get_root_ctx(self):
        return self._rootctx

    def secrets(self):
        _s = getattr(self, "_secrets", None)
        return None if _s is None else _s.sekreto()

    def prepare(self, fetchargs=None):
        utility = self._utility

        if fetchargs is None:
            fetchargs = {}

        ctrl = helpers.to_map(vs.getprop(fetchargs, "ctrl"))
        if ctrl is None:
            ctrl = {}

        ctx = utility.make_context({
            "opname": "prepare",
            "ctrl": ctrl,
        }, self._rootctx)

        if getattr(self, "_secrets", None) is not None:
            self._secrets.resolve()

        options = self.options

        path = vs.getprop(fetchargs, "path") or ""
        if not isinstance(path, str):
            path = ""

        method = vs.getprop(fetchargs, "method") or "GET"
        if not isinstance(method, str):
            method = "GET"
        method = method.upper()

        allow_method = vs.getpath(options, "allow.method")
        if not allowed(allow_method, method):
            raise ctx.make_error("spec_method_allow",
                'Method "' + method +
                '" not allowed by SDK option allow.method value: "' + str(allow_method) + '"')

        params = direct_params(ctx, path, helpers.to_map(vs.getprop(fetchargs, "params")))
        query = helpers.to_map(vs.getprop(fetchargs, "query"))
        if query is None:
            query = {}

        headers = utility.prepare_headers(ctx)

        base = vs.getprop(options, "base") or ""
        if not isinstance(base, str):
            base = ""
        prefix = vs.getprop(options, "prefix") or ""
        if not isinstance(prefix, str):
            prefix = ""
        suffix = vs.getprop(options, "suffix") or ""
        if not isinstance(suffix, str):
            suffix = ""

        ctx.spec = EdgetierSpec({
            "base": base,
            "prefix": prefix,
            "suffix": suffix,
            "path": path,
            "method": method,
            "params": params,
            "query": query,
            "headers": headers,
            "body": vs.getprop(fetchargs, "body"),
            "step": "start",
        })

        # Merge user-provided headers.
        uh = vs.getprop(fetchargs, "headers")
        if isinstance(uh, dict):
            for k, v in uh.items():
                ctx.spec.headers[k] = v

        # A raw request has no point to declare its response type, so it asks
        # for the JSON it reads: an API that negotiates on Accept otherwise
        # answers in its own default format. A caller's own accept wins.
        if not any(str(k).lower() == "accept" for k in ctx.spec.headers):
            ctx.spec.headers["accept"] = "application/json"

        _, err = utility.prepare_auth(ctx)
        if err is not None:
            raise err

        fetchdef, err = utility.make_fetch_def(ctx)
        if err is not None:
            raise err

        return fetchdef

    # Raw endpoint access is operator-controllable, like every entity op.
    # Blocking it means denying BOTH the 'direct' and 'graphql' tokens, since
    # either one reaches the same endpoint.
    def direct(self, fetchargs=None):
        if not self._op_allowed("direct"):
            return self._op_denied("direct")

        return self._raw_request(fetchargs)

    # Is this raw-access op permitted by the SDK's allow.op option?
    def _op_allowed(self, op):
        return allowed(vs.getpath(self.options, "allow.op"), op)

    def _op_denied(self, op):
        allow_op = vs.getpath(self.options, "allow.op")
        return {
            "ok": False,
            "err": Exception(
                "EdgetierSDK: " + op + ": operation not allowed by"
                ' SDK option allow.op value: "' + str(allow_op) + '"'),
        }

    # Ungated request path shared by direct and graphql, each of which checks
    # its own allow.op token first. Private, rather than a flag on fetchargs:
    # a caller-supplied marker would let anyone opt straight back out of the
    # gate by passing it.
    def _raw_request(self, fetchargs=None):
        utility = self._utility

        try:
            fetchdef = self.prepare(fetchargs)
        except Exception as err:
            # direct() is the raw-HTTP escape hatch: it never raises, it
            # returns a result object callers branch on via result["ok"].
            # That error never passes through make_error, so it is cleaned.
            return {"ok": False, "err": utility.clean(self._rootctx, err)}

        if fetchargs is None:
            fetchargs = {}
        ctrl = helpers.to_map(vs.getprop(fetchargs, "ctrl"))
        if ctrl is None:
            ctrl = {}

        ctx = utility.make_context({
            "opname": "direct",
            "ctrl": ctrl,
        }, self._rootctx)

        url = fetchdef.get("url", "")
        fetched, fetch_err = utility.fetcher(ctx, url, fetchdef)

        if fetch_err is not None:
            return {"ok": False, "err": utility.clean(ctx, fetch_err)}

        if fetched is None:
            return {
                "ok": False,
                "err": ctx.make_error("direct_no_response", "response: undefined"),
            }

        if isinstance(fetched, dict):
            status = helpers.to_int(vs.getprop(fetched, "status"))
            headers = vs.getprop(fetched, "headers") or {}

            # No-body responses (204, 304) and explicit zero content-length
            # must skip JSON parsing — calling json() on an empty body raises.
            content_length = None
            if isinstance(headers, dict):
                content_length = headers.get("content-length")
            no_body = status in (204, 304) or str(content_length) == "0"

            json_data = None
            body_err = None
            if not no_body:
                jf = vs.getprop(fetched, "json")
                if callable(jf):
                    try:
                        json_data = jf()
                    except Exception:
                        # Non-JSON body (e.g. text/plain, text/html). Surface
                        # status + headers but leave data as None.
                        json_data = None
                if vs.getprop(fetched, "unreadable") is True:
                    failed = None if 200 <= status < 300 else ctx.make_error(
                        "request_status",
                        "request: " + str(status) + ": " + str(vs.getprop(fetched, "statusText")))
                    body_err = unreadable_body(ctx, status, headers, vs.getprop(fetched, "body"),
                                               fetchdef.get("headers"), failed)

            out = {
                "ok": body_err is None and status >= 200 and status < 300,
                "status": status,
                "headers": headers,
                "data": json_data,
            }
            # Bytes are not text: decoding them would invent characters.
            text = "" if no_body else vs.getprop(fetched, "body")
            if isinstance(text, str) and \
                    not is_binary_response(None, header_value(headers, "content-type")):
                out["text"] = text
            if body_err is not None:
                out["err"] = utility.clean(ctx, body_err)
            return out

        return {
            "ok": False,
            "err": ctx.make_error("direct_invalid", "invalid response type"),
        }

    # Raw GraphQL access: the pressure valve that makes the generated
    # surface's deliberate omissions (per-call selection sets, typed filter
    # builders, batching, subscriptions) livable — the whole schema stays
    # reachable.
    #
    # Thin wrapper over the same prepare/fetch path direct uses, with the one
    # thing raw direct cannot do for GraphQL: a GraphQL failure rides HTTP 200
    # as a top-level `errors` array, so status alone would report a failed
    # query as ok.
    #
    # NOTE: like direct, this bypasses the feature pipeline: no feature
    # hook runs on this path.
    def graphql(self, query, variables=None, ctrl=None):
        if not self._op_allowed("graphql"):
            return self._op_denied("graphql")

        res = self._raw_request({
            "method": "POST",
            "headers": {"content-type": "application/json"},
            "body": {"query": query, "variables": variables or {}},
            "ctrl": ctrl or {},
        })

        # Errors are read BEFORE any status check: a GraphQL parse or
        # validation failure comes back as HTTP 400 carrying the standard
        # { errors: [...] } body, and the raw path represents a non-2xx as
        # ok:False with no err — so returning early on status would discard
        # the server's own diagnostics, which are the only useful part of
        # that response.
        errors = vs.getpath(res, "data.errors")

        if isinstance(errors, list) and 0 < len(errors):
            first = errors[0] if isinstance(errors[0], dict) else {}
            msg = first.get("message") or "graphql error"
            res["ok"] = False
            res["err"] = Exception("EdgetierSDK: graphql: " + str(msg))
            res["graphql"] = errors

        return res


    def Agent(self, data=None) -> "AgentEntity":
        """Entity factory: client.Agent().list() / client.Agent().load({"id": ...})."""
        from edgetier_sdk.entity.agent_entity import AgentEntity
        return AgentEntity(self, data)


    def Contact(self, data=None) -> "ContactEntity":
        """Entity factory: client.Contact().list() / client.Contact().load({"id": ...})."""
        from edgetier_sdk.entity.contact_entity import ContactEntity
        return ContactEntity(self, data)


    def Event(self, data=None) -> "EventEntity":
        """Entity factory: client.Event().list() / client.Event().load({"id": ...})."""
        from edgetier_sdk.entity.event_entity import EventEntity
        return EventEntity(self, data)


    def EventWebhook(self, data=None) -> "EventWebhookEntity":
        """Entity factory: client.EventWebhook().list() / client.EventWebhook().load({"id": ...})."""
        from edgetier_sdk.entity.event_webhook_entity import EventWebhookEntity
        return EventWebhookEntity(self, data)


    def EventWebhookSecret(self, data=None) -> "EventWebhookSecretEntity":
        """Entity factory: client.EventWebhookSecret().list() / client.EventWebhookSecret().load({"id": ...})."""
        from edgetier_sdk.entity.event_webhook_secret_entity import EventWebhookSecretEntity
        return EventWebhookSecretEntity(self, data)


    def Interaction(self, data=None) -> "InteractionEntity":
        """Entity factory: client.Interaction().list() / client.Interaction().load({"id": ...})."""
        from edgetier_sdk.entity.interaction_entity import InteractionEntity
        return InteractionEntity(self, data)


    def InteractionVariable(self, data=None) -> "InteractionVariableEntity":
        """Entity factory: client.InteractionVariable().list() / client.InteractionVariable().load({"id": ...})."""
        from edgetier_sdk.entity.interaction_variable_entity import InteractionVariableEntity
        return InteractionVariableEntity(self, data)


    def Recording(self, data=None) -> "RecordingEntity":
        """Entity factory: client.Recording().list() / client.Recording().load({"id": ...})."""
        from edgetier_sdk.entity.recording_entity import RecordingEntity
        return RecordingEntity(self, data)


    def RecordingUrl(self, data=None) -> "RecordingUrlEntity":
        """Entity factory: client.RecordingUrl().list() / client.RecordingUrl().load({"id": ...})."""
        from edgetier_sdk.entity.recording_url_entity import RecordingUrlEntity
        return RecordingUrlEntity(self, data)


    def Tag(self, data=None) -> "TagEntity":
        """Entity factory: client.Tag().list() / client.Tag().load({"id": ...})."""
        from edgetier_sdk.entity.tag_entity import TagEntity
        return TagEntity(self, data)


    def TagGroup(self, data=None) -> "TagGroupEntity":
        """Entity factory: client.TagGroup().list() / client.TagGroup().load({"id": ...})."""
        from edgetier_sdk.entity.tag_group_entity import TagGroupEntity
        return TagGroupEntity(self, data)


    def Token(self, data=None) -> "TokenEntity":
        """Entity factory: client.Token().list() / client.Token().load({"id": ...})."""
        from edgetier_sdk.entity.token_entity import TokenEntity
        return TokenEntity(self, data)



    @classmethod
    def test(cls, testopts=None, sdkopts=None) -> "EdgetierSDK":
        if sdkopts is None:
            sdkopts = {}
        sdkopts = vs.clone(sdkopts)
        if not isinstance(sdkopts, dict):
            sdkopts = {}

        if testopts is None:
            testopts = {}
        testopts = vs.clone(testopts)
        if not isinstance(testopts, dict):
            testopts = {}
        testopts["active"] = True

        vs.setpath(sdkopts, "feature.test", testopts)

        sdk = cls(sdkopts)
        sdk.mode = "test"

        return sdk


from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from edgetier_sdk.entity.agent_entity import AgentEntity
    from edgetier_sdk.entity.contact_entity import ContactEntity
    from edgetier_sdk.entity.event_entity import EventEntity
    from edgetier_sdk.entity.event_webhook_entity import EventWebhookEntity
    from edgetier_sdk.entity.event_webhook_secret_entity import EventWebhookSecretEntity
    from edgetier_sdk.entity.interaction_entity import InteractionEntity
    from edgetier_sdk.entity.interaction_variable_entity import InteractionVariableEntity
    from edgetier_sdk.entity.recording_entity import RecordingEntity
    from edgetier_sdk.entity.recording_url_entity import RecordingUrlEntity
    from edgetier_sdk.entity.tag_entity import TagEntity
    from edgetier_sdk.entity.tag_group_entity import TagGroupEntity
    from edgetier_sdk.entity.token_entity import TokenEntity
