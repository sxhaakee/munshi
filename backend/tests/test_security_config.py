"""Security regressions found in review: production secrets and empty webhook secret."""
import hashlib
import hmac
import json

import pytest
from fastapi.testclient import TestClient

from munshi.api.app import create_app
from munshi.config import Settings


def test_production_refuses_default_jwt_secret():
    with pytest.raises(ValueError):
        Settings(env="production", razorpay_webhook_secret="x")
    with pytest.raises(ValueError):
        Settings(env="production", jwt_secret="short")
    # billing can be configured after launch; the webhook then refuses everything (see next test)
    assert Settings(env="production", jwt_secret="a" * 40)


def test_empty_webhook_secret_cannot_be_forged(tmp_path, embedder, make_llm):
    s = Settings(database_url=f"sqlite:///{tmp_path / 'a.db'}", data_dir=str(tmp_path), razorpay_webhook_secret="")
    body = json.dumps({"event": "subscription.activated", "payload": {}}).encode()
    forged = hmac.new(b"", body, hashlib.sha256).hexdigest()
    with TestClient(create_app(s, llm=make_llm("x"), embedder=embedder)) as c:
        r = c.post("/billing/webhook", content=body, headers={"X-Razorpay-Signature": forged})
    assert r.status_code == 503
