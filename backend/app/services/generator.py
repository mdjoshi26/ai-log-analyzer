import os
from pathlib import Path

from dotenv import load_dotenv
from huggingface_hub import InferenceClient

# Celery/worker cwd is unreliable; load env from backend and repo root.
_backend_dir = Path(__file__).resolve().parents[2]
_repo_dir = _backend_dir.parent
load_dotenv(_repo_dir / ".env")
load_dotenv(_backend_dir / ".env")

_DEFAULT_MODEL = "mistralai/Mistral-7B-Instruct-v0.2"
# hf-inference returns 404 for many hub models on serverless chat; "auto" uses your HF inference
# provider order (often featherless/conversational — works with chat_completion, not text_generation).
_DEFAULT_PROVIDER = "auto"


def _hf_token():
    return os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACEHUB_API_TOKEN")


def analyze_logs(query, docs):
    context = "\n".join([d["text"] for d in docs])

    prompt = f"""
You are an expert Site Reliability Engineer.

Analyze logs and return JSON:
{{
  "root_cause": "...",
  "severity": "LOW | MEDIUM | HIGH",
  "fix": "...",
  "explanation": "..."
}}

Logs:
{context}

Question: {query}
    """

    token = _hf_token()
    if not token:
        raise ValueError(
            "Missing Hugging Face token: set HF_TOKEN or HUGGINGFACEHUB_API_TOKEN "
            f"in {_backend_dir / '.env'} or {_repo_dir / '.env'} (see https://huggingface.co/settings/tokens)"
        )

    model = os.getenv("HF_LLM_MODEL", _DEFAULT_MODEL)
    provider = os.getenv("HF_INFERENCE_PROVIDER", _DEFAULT_PROVIDER)
    client = InferenceClient(model=model, token=token, provider=provider)
    out = client.chat_completion(
        messages=[{"role": "user", "content": prompt.strip()}],
        max_tokens=300,
    )
    choice = out.choices[0].message
    return (choice.content or "").strip()