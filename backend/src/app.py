"""VOZ PRESENTE - API (AWS Lambda + API Gateway HTTP API).

Rutas:
  GET  /health
  POST /messages/simplify     Amazon Bedrock  (reescritura en lenguaje claro, con consentimiento)
  POST /speech/synthesize     Amazon Polly    (texto -> voz es-MX)
  GET  /transcribe/presign    Amazon Transcribe Streaming (URL WebSocket firmada de corta duración)

Privacidad: el texto de las personas NUNCA se registra en logs ni se guarda.
"""
from __future__ import annotations

import base64
import json
import os
from typing import Any
from urllib.parse import urlencode

MAX_CHARS = 500
_clients: dict[str, Any] = {}


def _client(name: str):
    if name not in _clients:
        import boto3

        _clients[name] = boto3.client(name)
    return _clients[name]


def _resp(status: int, body: dict) -> dict:
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json", "Cache-Control": "no-store"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def _parse(event: dict) -> dict | None:
    raw = event.get("body") or ""
    if event.get("isBase64Encoded"):
        raw = base64.b64decode(raw).decode("utf-8", "replace")
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else None
    except (ValueError, TypeError):
        return None


def _validated_text(event: dict, require_consent: bool):
    data = _parse(event)
    if data is None:
        return None, _resp(400, {"status": "error", "reason": "invalid-json"})
    if require_consent and data.get("consent") is not True:
        return None, _resp(403, {"status": "error", "reason": "consent-required"})
    text = data.get("text")
    if not isinstance(text, str) or not text.strip():
        return None, _resp(400, {"status": "error", "reason": "empty"})
    text = text.strip()
    if len(text) > MAX_CHARS:
        return None, _resp(400, {"status": "error", "reason": "too-long"})
    return text, None


SIMPLIFY_SYSTEM = (
    "Eres un asistente de comunicación accesible. Reescribe el mensaje del usuario en español claro y sencillo, "
    "con frases cortas y palabras comunes, conservando EXACTAMENTE su significado. "
    "No agregues información, diagnósticos, consejos médicos ni explicaciones. "
    "No cambies cifras, nombres, medicamentos ni dosis. Responde SOLO con el texto reescrito."
)


def simplify(event: dict) -> dict:
    model_id = os.environ.get("BEDROCK_MODEL_ID", "").strip()
    if not model_id:
        return _resp(503, {"status": "unavailable", "reason": "service-not-configured"})
    text, err = _validated_text(event, require_consent=True)
    if err:
        return err
    try:
        out = _client("bedrock-runtime").converse(
            modelId=model_id,
            system=[{"text": SIMPLIFY_SYSTEM}],
            messages=[{"role": "user", "content": [{"text": text}]}],
            inferenceConfig={"maxTokens": 300, "temperature": 0.2},
        )
        proposal = out["output"]["message"]["content"][0]["text"].strip()
    except Exception:  # noqa: BLE001 - sin registrar contenido
        return _resp(502, {"status": "error", "reason": "upstream"})
    if not proposal:
        return _resp(502, {"status": "error", "reason": "upstream"})
    return _resp(200, {"status": "ok", "proposal": proposal})


def synthesize(event: dict) -> dict:
    text, err = _validated_text(event, require_consent=False)
    if err:
        return err
    try:
        out = _client("polly").synthesize_speech(
            Text=text,
            OutputFormat="mp3",
            VoiceId=os.environ.get("POLLY_VOICE", "Mia"),
            Engine="neural",
            LanguageCode="es-MX",
        )
        audio = out["AudioStream"].read()
    except Exception:  # noqa: BLE001
        return _resp(502, {"status": "error", "reason": "upstream"})
    return _resp(200, {"status": "ok", "mimeType": "audio/mpeg", "audioBase64": base64.b64encode(audio).decode()})


def presign_transcribe(_event: dict) -> dict:
    from botocore.auth import SigV4QueryAuth
    from botocore.awsrequest import AWSRequest
    import boto3

    region = os.environ.get("AWS_REGION", "us-east-1")
    lang = os.environ.get("TRANSCRIBE_LANGUAGE", "es-US")
    creds = boto3.Session().get_credentials()
    if creds is None:
        return _resp(503, {"status": "unavailable", "reason": "service-not-configured"})
    host = f"transcribestreaming.{region}.amazonaws.com:8443"
    params = {"language-code": lang, "media-encoding": "pcm", "sample-rate": "16000"}
    url = f"https://{host}/stream-transcription-websocket?{urlencode(params)}"
    req = AWSRequest(method="GET", url=url)
    SigV4QueryAuth(creds.get_frozen_credentials(), "transcribe", region, expires=300).add_auth(req)
    ws_url = req.url.replace("https://", "wss://", 1)
    return _resp(200, {"status": "ok", "url": ws_url, "expiresInSeconds": 300, "sampleRate": 16000, "language": lang})


ROUTES = {
    ("GET", "/health"): lambda e: _resp(200, {"status": "ok", "service": "voz-presente"}),
    ("POST", "/messages/simplify"): simplify,
    ("POST", "/speech/synthesize"): synthesize,
    ("GET", "/transcribe/presign"): presign_transcribe,
}


def handler(event: dict, _context: Any = None) -> dict:
    http = event.get("requestContext", {}).get("http", {})
    key = (http.get("method", event.get("httpMethod", "")).upper(), event.get("rawPath", event.get("path", "")))
    fn = ROUTES.get(key)
    if fn is None:
        return _resp(404, {"status": "error", "reason": "not-found"})
    return fn(event)
