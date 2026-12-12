import base64, io, json, os, sys
from urllib.parse import parse_qs, urlparse
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import app


def ev(method, path, body=None):
    return {"requestContext": {"http": {"method": method}}, "rawPath": path, "body": json.dumps(body) if body is not None else None}


class FakeBedrock:
    def converse(self, **kw):
        self.kw = kw
        return {"output": {"message": {"content": [{"text": "  Tome una pastilla.  "}]}}}


class FakePolly:
    def synthesize_speech(self, **kw):
        self.kw = kw
        return {"AudioStream": io.BytesIO(b"MP3DATA")}


def setup_function():
    app._clients.clear()
    os.environ.pop("BEDROCK_MODEL_ID", None)


def test_health():
    assert app.handler(ev("GET", "/health"))["statusCode"] == 200


def test_not_found():
    assert app.handler(ev("GET", "/nada"))["statusCode"] == 404


def test_simplify_not_configured_503():
    assert app.handler(ev("POST", "/messages/simplify", {"text": "x", "consent": True}))["statusCode"] == 503


def test_simplify_requires_consent():
    os.environ["BEDROCK_MODEL_ID"] = "m"
    assert app.handler(ev("POST", "/messages/simplify", {"text": "hola"}))["statusCode"] == 403


def test_simplify_validations():
    os.environ["BEDROCK_MODEL_ID"] = "m"
    assert app.handler(ev("POST", "/messages/simplify", {"text": " ", "consent": True}))["statusCode"] == 400
    assert app.handler(ev("POST", "/messages/simplify", {"text": "a" * 501, "consent": True}))["statusCode"] == 400
    bad = {"requestContext": {"http": {"method": "POST"}}, "rawPath": "/messages/simplify", "body": "{no"}
    assert app.handler(bad)["statusCode"] == 400


def test_simplify_ok():
    os.environ["BEDROCK_MODEL_ID"] = "m"
    app._clients["bedrock-runtime"] = fb = FakeBedrock()
    r = app.handler(ev("POST", "/messages/simplify", {"text": "Ingiera un comprimido", "consent": True}))
    assert r["statusCode"] == 200 and json.loads(r["body"]) == {"status": "ok", "proposal": "Tome una pastilla."}
    assert fb.kw["modelId"] == "m"


def test_simplify_upstream_error_is_502_without_leaking():
    os.environ["BEDROCK_MODEL_ID"] = "m"
    class Boom:
        def converse(self, **k): raise RuntimeError("texto secreto")
    app._clients["bedrock-runtime"] = Boom()
    r = app.handler(ev("POST", "/messages/simplify", {"text": "hola", "consent": True}))
    assert r["statusCode"] == 502 and "secreto" not in r["body"]


def test_synthesize_ok():
    app._clients["polly"] = fp = FakePolly()
    r = app.handler(ev("POST", "/speech/synthesize", {"text": "Me duele aquí"}))
    body = json.loads(r["body"])
    assert r["statusCode"] == 200 and base64.b64decode(body["audioBase64"]) == b"MP3DATA"
    assert fp.kw["LanguageCode"] == "es-MX" and fp.kw["Engine"] == "neural"


def test_presign_transcribe(monkeypatch):
    monkeypatch.setenv("AWS_ACCESS_KEY_ID", "AKIDEXAMPLE")
    monkeypatch.setenv("AWS_SECRET_ACCESS_KEY", "secret")
    monkeypatch.setenv("AWS_SESSION_TOKEN", "tok")
    monkeypatch.setenv("AWS_REGION", "us-east-1")
    r = app.handler(ev("GET", "/transcribe/presign"))
    body = json.loads(r["body"])
    u = urlparse(body["url"]); q = parse_qs(u.query)
    assert r["statusCode"] == 200 and u.scheme == "wss" and u.netloc.endswith(":8443")
    assert q["language-code"] == ["es-US"] and "X-Amz-Signature" in q and "X-Amz-Security-Token" in q
