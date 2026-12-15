"""Phase 2 contract: the SaaS API. Uses FastAPI's TestClient with a fake LLM and fake embeddings."""
import hashlib
import hmac
import json
from pathlib import Path

import httpx
import pytest
import respx
from fastapi.testclient import TestClient

from munshi.api.app import create_app
from munshi.config import Settings

CITY_SQL = (
    "SELECT st.city, SUM(sa.revenue) AS revenue FROM sales sa JOIN stores st "
    "ON sa.store_id = st.store_id GROUP BY st.city ORDER BY revenue DESC"
)
WEBHOOK_SECRET = "whsec_test"


def j(sql):
    return json.dumps({"sql": sql})


@pytest.fixture
def settings(tmp_path):
    return Settings(
        database_url=f"sqlite:///{tmp_path / 'app.db'}",
        data_dir=str(tmp_path / "data"),
        jwt_secret="test-secret-test-secret-test-secret",
        razorpay_key_id="rzp_test_key",
        razorpay_key_secret="rzp_test_secret",
        razorpay_webhook_secret=WEBHOOK_SECRET,
        razorpay_plan_pro="plan_PRO123",
        razorpay_plan_business="plan_BIZ123",
        rate_limit_per_minute=1000,
    )


@pytest.fixture
def llm(make_llm):
    # enough answers for any test: (sql, answer) pairs
    return make_llm(*([j(CITY_SQL), "Mangaluru leads."] * 60))


@pytest.fixture
def client(settings, llm, embedder):
    app = create_app(settings, llm=llm, embedder=embedder)
    with TestClient(app) as c:
        yield c


def signup(client, email="asha@example.com", password="s3cure-pass", name="Asha"):
    r = client.post("/auth/signup", json={"email": email, "password": password, "name": name})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


# ---------- health & metrics ----------
def test_health_and_metrics(client):
    assert client.get("/healthz").json() == {"status": "ok"}
    assert client.get("/readyz").json() == {"status": "ok"}
    m = client.get("/metrics")
    assert m.status_code == 200 and "munshi_" in m.text


# ---------- auth ----------
def test_signup_login_me(client):
    h = signup(client)
    me = client.get("/me", headers=h).json()
    assert me["email"] == "asha@example.com" and me["plan"] == "free"
    assert me["usage"]["questions_limit"] == 50 and me["usage"]["questions_used"] == 0
    r = client.post("/auth/login", json={"email": "asha@example.com", "password": "s3cure-pass"})
    assert r.status_code == 200 and r.json()["access_token"]


def test_auth_errors(client):
    signup(client)
    assert client.post("/auth/signup", json={"email": "asha@example.com", "password": "s3cure-pass",
                                             "name": "A"}).status_code == 409
    assert client.post("/auth/signup", json={"email": "b@example.com", "password": "short",
                                             "name": "B"}).status_code == 422
    assert client.post("/auth/login", json={"email": "asha@example.com", "password": "wrong-pass"}).status_code == 401
    assert client.get("/me").status_code == 401
    assert client.get("/me", headers={"Authorization": "Bearer nonsense"}).status_code == 401


def test_password_is_hashed(client, settings):
    signup(client)
    import sqlalchemy as sa
    eng = sa.create_engine(settings.database_url)
    with eng.connect() as c:
        dump = " ".join(str(v) for row in c.execute(sa.text("SELECT * FROM users")) for v in row)
    assert "s3cure-pass" not in dump


# ---------- datasets ----------
def test_upload_list_delete_dataset(client):
    h = signup(client)
    csv = b"item,qty,buyer_email\npen,3,a@example.com\nbook,5,b@example.com\n"
    r = client.post("/datasets", headers=h, files={"file": ("Stock Sheet.csv", csv, "text/csv")})
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["name"] == "stock_sheet" and body["row_count"] == 2
    pii = {c["name"]: c["pii"] for c in body["columns"]}
    assert pii["buyer_email"] is True
    assert "a@example.com" not in r.text
    assert [d["name"] for d in client.get("/datasets", headers=h).json()] == ["stock_sheet"]
    assert client.delete("/datasets/stock_sheet", headers=h).status_code == 204
    assert client.get("/datasets", headers=h).json() == []


def test_upload_rejects_bad_type(client):
    h = signup(client)
    r = client.post("/datasets", headers=h, files={"file": ("virus.exe", b"MZ", "application/octet-stream")})
    assert r.status_code == 400


def test_free_plan_dataset_limit(client):
    h = signup(client)
    assert client.post("/datasets", headers=h, files={"file": ("a.csv", b"x\n1\n", "text/csv")}).status_code == 201
    r = client.post("/datasets", headers=h, files={"file": ("b.csv", b"x\n1\n", "text/csv")})
    assert r.status_code == 402


def test_demo_data_load(client):
    h = signup(client)
    r = client.post("/datasets/demo", headers=h)
    assert r.status_code == 201
    assert {"sales", "stores"} <= {d["name"] for d in r.json()}


# ---------- chat ----------
def demo_user(client, **kw):
    h = signup(client, **kw)
    assert client.post("/datasets/demo", headers=h).status_code == 201
    tid = client.post("/threads", headers=h, json={"title": "Q4 review"}).json()["id"]
    return h, tid


def test_ask_returns_answer_chart_sql_and_counts_usage(client):
    h, tid = demo_user(client)
    r = client.post(f"/threads/{tid}/ask", headers=h, json={"question": "Which city sells the most?"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["answer"] == "Mangaluru leads."
    assert body["chart"] == {"type": "bar", "x": "city", "y": "revenue"}
    assert "LIMIT" in body["sql"].upper() and body["result"]["rows"]
    assert client.get("/me", headers=h).json()["usage"]["questions_used"] == 1
    msgs = client.get(f"/threads/{tid}/messages", headers=h).json()
    assert msgs[-1]["question"] == "Which city sells the most?" and msgs[-1]["answer"] == "Mangaluru leads."
    traces = client.get(f"/threads/{tid}/traces", headers=h).json()
    assert [t["node"] for t in traces][:2] == ["retrieve_schema", "write_sql"]


def test_ask_stream_sse(client):
    h, tid = demo_user(client)
    with client.stream("POST", f"/threads/{tid}/ask/stream", headers=h,
                       json={"question": "Which city sells the most?"}) as r:
        assert r.status_code == 200
        text = "".join(r.iter_text())
    assert "event: step" in text and "event: final" in text
    assert "Mangaluru leads." in text


def test_question_quota(client, settings):
    h, tid = demo_user(client)
    for _ in range(50):
        assert client.post(f"/threads/{tid}/ask", headers=h, json={"question": "q"}).status_code == 200
    r = client.post(f"/threads/{tid}/ask", headers=h, json={"question": "one more"})
    assert r.status_code == 402 and "upgrade" in r.json()["detail"].lower()


def test_users_are_isolated(client):
    _h1, tid = demo_user(client)
    h2 = signup(client, email="ravi@example.com")
    assert client.get("/datasets", headers=h2).json() == []
    assert client.get(f"/threads/{tid}/messages", headers=h2).status_code == 404
    assert client.post(f"/threads/{tid}/ask", headers=h2, json={"question": "x"}).status_code == 404


def test_rate_limit(settings, llm, embedder):
    settings.rate_limit_per_minute = 3
    with TestClient(create_app(settings, llm=llm, embedder=embedder)) as c:
        h, tid = demo_user(c)
        codes = [c.post(f"/threads/{tid}/ask", headers=h, json={"question": "q"}).status_code for _ in range(5)]
    assert codes[:3] == [200, 200, 200] and 429 in codes[3:]


# ---------- billing ----------
def test_plans(client):
    plans = {p["id"]: p for p in client.get("/billing/plans").json()}
    assert plans["free"]["price_inr"] == 0
    assert plans["pro"]["price_inr"] == 999 and plans["business"]["price_inr"] == 4999


@respx.mock
def test_subscribe_creates_razorpay_subscription(client):
    h = signup(client)
    route = respx.post("https://api.razorpay.com/v1/subscriptions").mock(
        return_value=httpx.Response(200, json={"id": "sub_ABC", "short_url": "https://rzp.io/i/x", "status": "created"})
    )
    r = client.post("/billing/subscribe", headers=h, json={"plan": "pro"})
    assert r.status_code == 200, r.text
    assert r.json() == {"subscription_id": "sub_ABC", "key_id": "rzp_test_key", "short_url": "https://rzp.io/i/x"}
    sent = json.loads(route.calls[0].request.content)
    assert sent["plan_id"] == "plan_PRO123" and sent["notes"]["user_id"]
    assert route.calls[0].request.headers["authorization"].startswith("Basic ")


def test_subscribe_rejects_unknown_plan(client):
    h = signup(client)
    assert client.post("/billing/subscribe", headers=h, json={"plan": "gold"}).status_code == 422


def _webhook(client, payload, secret=WEBHOOK_SECRET, event_id="evt_1"):
    body = json.dumps(payload).encode()
    sig = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return client.post("/billing/webhook", content=body,
                       headers={"X-Razorpay-Signature": sig, "X-Razorpay-Event-Id": event_id,
                                "Content-Type": "application/json"})


def _sub_event(event, user_id, plan_id="plan_PRO123"):
    return {"event": event, "payload": {"subscription": {"entity": {
        "id": "sub_ABC", "plan_id": plan_id, "status": "active", "notes": {"user_id": str(user_id)}}}}}


def test_webhook_activates_and_cancels_plan(client):
    h = signup(client)
    uid = client.get("/me", headers=h).json()["id"]
    assert _webhook(client, _sub_event("subscription.activated", uid)).status_code == 200
    me = client.get("/me", headers=h).json()
    assert me["plan"] == "pro" and me["usage"]["questions_limit"] == 1000
    assert _webhook(client, _sub_event("subscription.cancelled", uid), event_id="evt_2").status_code == 200
    assert client.get("/me", headers=h).json()["plan"] == "free"


def test_webhook_rejects_bad_signature(client):
    h = signup(client)
    uid = client.get("/me", headers=h).json()["id"]
    assert _webhook(client, _sub_event("subscription.activated", uid), secret="wrong").status_code == 400
    assert client.get("/me", headers=h).json()["plan"] == "free"


def test_webhook_is_idempotent(client):
    h = signup(client)
    uid = client.get("/me", headers=h).json()["id"]
    assert _webhook(client, _sub_event("subscription.activated", uid), event_id="evt_9").status_code == 200
    assert _webhook(client, _sub_event("subscription.cancelled", uid), event_id="evt_9").status_code == 200
    assert client.get("/me", headers=h).json()["plan"] == "pro"  # replayed id ignored


def test_off_topic_reply_is_free(settings, make_llm, embedder):
    refusal = '{"sql": null, "reply": "I only answer questions about your business data."}'
    with TestClient(create_app(settings, llm=make_llm(refusal), embedder=embedder)) as c:
        h, tid = demo_user(c)
        r = c.post(f"/threads/{tid}/ask", headers=h, json={"question": "write me python code"})
        assert r.status_code == 200 and r.json()["sql"] is None
        assert "business data" in r.json()["answer"]
        assert c.get("/me", headers=h).json()["usage"]["questions_used"] == 0


# ---------- password reset ----------
def test_password_reset_flow(client, monkeypatch):
    import munshi.api.auth as auth_mod

    sent = {}
    monkeypatch.setattr(auth_mod, "send_email", lambda s, to, subj, text, html: sent.update(to=to, text=text))
    signup(client)
    r = client.post("/auth/forgot", json={"email": "Asha@Example.com"})
    assert r.status_code == 202 and sent["to"] == "asha@example.com"
    token = sent["text"].split("token=")[1].split()[0]

    r = client.post("/auth/reset", json={"token": token, "password": "brand-new-pass"})
    assert r.status_code == 200 and r.json()["access_token"]
    assert client.post("/auth/login", json={"email": "asha@example.com", "password": "s3cure-pass"}).status_code == 401
    assert client.post("/auth/login", json={"email": "asha@example.com", "password": "brand-new-pass"}).status_code == 200
    # single use
    assert client.post("/auth/reset", json={"token": token, "password": "another-pass1"}).status_code == 400


def test_forgot_unknown_email_looks_the_same(client, monkeypatch):
    import munshi.api.auth as auth_mod

    calls = []
    monkeypatch.setattr(auth_mod, "send_email", lambda *a: calls.append(a))
    r = client.post("/auth/forgot", json={"email": "nobody@example.com"})
    assert r.status_code == 202 and "reset link" in r.json()["detail"] and calls == []


def test_reset_rejects_bad_and_expired_tokens(client, settings):
    import datetime

    from munshi.api.auth import _hash_token
    from munshi.models import PasswordReset, User

    assert client.post("/auth/reset", json={"token": "x" * 40, "password": "whatever-123"}).status_code == 400
    signup(client)
    state = client.app.state.container
    with state.session_factory() as db:
        uid = db.query(User).one().id
        db.add(PasswordReset(user_id=uid, token_hash=_hash_token("y" * 40),
                             expires_at=datetime.datetime.now(datetime.UTC) - datetime.timedelta(minutes=1)))
        db.commit()
    assert client.post("/auth/reset", json={"token": "y" * 40, "password": "whatever-123"}).status_code == 400


# ---------- photo to table, voice ----------
BILL = Path(__file__).parent / "fixtures" / "bill.jpg"
BILL_COLS = ["Item", "Qty", "Rate", "Amount"]
BILL_ROWS = [["Rice 5kg", "2", "340", "680"], ["Toor Dal 1kg", "3", "165", "495"]]


def _groq_reply(payload: dict) -> httpx.Response:
    return httpx.Response(200, json={"choices": [{"message": {"content": json.dumps(payload)}}]})


@respx.mock
def test_extract_table_endpoint(client, settings):
    settings.groq_api_key = "gsk_test"
    respx.post("https://api.groq.com/openai/v1/chat/completions").mock(
        return_value=_groq_reply(
            {"title": "Bill 1043", "columns": BILL_COLS, "rows": BILL_ROWS, "unreadable": ["row 2 / Rate: smudged"],
             "printed_totals": [{"label": "TOTAL", "column": "Amount", "value": "1175"}]}
        )
    )
    h = signup(client)
    r = client.post("/media/extract-table", headers=h, files={"file": ("bill.jpg", BILL.read_bytes(), "image/jpeg")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["columns"] == BILL_COLS and body["rows"] == BILL_ROWS
    assert body["warnings"] == ["Couldn't read: row 2 / Rate: smudged"]
    assert "Items add up to the printed TOTAL (1175)." in body["checks"]
    assert client.get("/datasets", headers=h).json() == []  # nothing saved until the user confirms


def test_extract_rejects_non_images(client):
    h = signup(client)
    r = client.post("/media/extract-table", headers=h, files={"file": ("x.pdf", b"%PDF", "application/pdf")})
    assert r.status_code == 400


@respx.mock
def test_transcribe_endpoint(client, settings):
    settings.groq_api_key = "gsk_test"
    respx.post("https://api.groq.com/openai/v1/audio/transcriptions").mock(
        return_value=httpx.Response(200, json={"text": "sabse zyada kya bika?"})
    )
    h = signup(client)
    r = client.post("/media/transcribe", headers=h, files={"file": ("v.webm", b"\x1a\x45\xdf\xa3", "audio/webm")})
    assert r.status_code == 200 and r.json() == {"text": "sabse zyada kya bika?"}


# ---------- admin ----------
def test_admin_stats_only_for_admins(client, settings):
    h = signup(client)
    assert client.get("/admin/stats", headers=h).status_code == 404
    settings.admin_emails = ["asha@example.com"]
    client.post("/datasets/demo", headers=h)
    tid = client.post("/threads", headers=h, json={"title": "t"}).json()["id"]
    client.post(f"/threads/{tid}/ask", headers=h, json={"question": "Which city sells the most?"})
    signup(client, email="ravi@example.com")
    r = client.get("/admin/stats", headers=h)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["users"]["total"] == 2 and body["users"]["today"] == 2
    assert body["activity"]["questions_total"] == 1 and body["activity"]["active_users_7_days"] == 1
    assert body["activity"]["users_who_loaded_demo"] == 1
    assert len(body["daily"]) == 14 and body["daily"][-1]["questions"] == 1
    assert {s["email"] for s in body["recent_signups"]} == {"asha@example.com", "ravi@example.com"}
