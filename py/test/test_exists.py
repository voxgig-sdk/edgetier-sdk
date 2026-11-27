# Edgetier SDK exists test

import pytest
from edgetier_sdk import EdgetierSDK


class TestExists:

    def test_should_create_test_sdk(self):
        testsdk = EdgetierSDK.test(None, None)
        assert testsdk is not None
