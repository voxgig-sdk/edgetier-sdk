# Edgetier SDK utility: make_context

from edgetier_sdk.core.context import EdgetierContext


def make_context_util(ctxmap, basectx):
    return EdgetierContext(ctxmap, basectx)
