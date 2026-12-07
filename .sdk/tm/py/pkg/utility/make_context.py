# Edgetier SDK utility: make_context

from __future__ import annotations
from typing import Any

from projectname_sdk.core.context import EdgetierContext


def make_context_util(ctxmap: dict[str, Any] | None,
                      basectx: EdgetierContext | None) -> EdgetierContext:
    return EdgetierContext(ctxmap, basectx)
