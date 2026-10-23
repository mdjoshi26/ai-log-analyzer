import os
import logging
from pathlib import Path

from dotenv import load_dotenv
from huggingface_hub import InferenceClient
from huggingface_hub.errors import HfHubHTTPError

# Celery/worker cwd is unreliable; load env from backend and repo root.
_backend_dir = Path(__file__).resolve().parents[2]
_repo_dir = _backend_dir.parent
load_dotenv(_repo_dir / ".env")
load_dotenv(_backend_dir / ".env")

logger = logging.getLogger(__name__)

_ROUTER_BASE_URL = "https://router.huggingface.co/v1"
_DEFAULT_MODEL = "openai/gpt-oss-20b"
_DEFAULT_PROVIDER = "auto"
_DEFAULT_POLICY = "fastest"
_DEFAULT_FALLBACK_MODELS = "openai/gpt-oss-20b:fastest"


def _hf_token():
    return os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACEHUB_API_TOKEN")


def _models_to_try(primary_model):
    configured_fallbacks = os.getenv(
        "HF_LLM_FALLBACK_MODELS", _DEFAULT_FALLBACK_MODELS
    )
    candidates = [primary_model, *configured_fallbacks.split(",")]
    # Preserve order while removing whitespace, empty values, and duplicates.
    return list(dict.fromkeys(model.strip() for model in candidates if model.strip()))


def _routed_model(model, policy):
    """Add a server-side routing policy unless the model already has a suffix."""
    return model if ":" in model.rsplit("/", 1)[-1] else f"{model}:{policy}"


def _completion(token, model, provider, prompt):
    if provider == "auto":
        # Using the OpenAI-compatible endpoint leaves provider selection and
        # failover to Hugging Face's router. Older huggingface_hub clients pick
        # one provider client-side and cannot recover when it is circuit-broken.
        policy = os.getenv("HF_INFERENCE_POLICY", _DEFAULT_POLICY)
        client = InferenceClient(
            base_url=_ROUTER_BASE_URL,
            api_key=token,
            timeout=60,
        )
        model = _routed_model(model, policy)
    else:
        # Retain explicit-provider support for users who deliberately pin one.
        client = InferenceClient(
            model=model,
            token=token,
            provider=provider,
            timeout=60,
        )

    return client.chat_completion(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=400,
        temperature=0.2,
    )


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

    primary_model = os.getenv("HF_LLM_MODEL", _DEFAULT_MODEL)
    provider = os.getenv("HF_INFERENCE_PROVIDER", _DEFAULT_PROVIDER)
    failures = []

    for model in _models_to_try(primary_model):
        try:
            out = _completion(token, model, provider, prompt.strip())
            content = (out.choices[0].message.content or "").strip()
            if not content:
                raise RuntimeError("The inference provider returned an empty response.")
            return content
        except HfHubHTTPError as error:
            status = error.response.status_code if error.response is not None else None
            if status in (401, 403):
                raise RuntimeError(
                    "Hugging Face rejected the token. Create a fine-grained token "
                    "with 'Make calls to Inference Providers' permission."
                ) from error
            if status == 402:
                raise RuntimeError(
                    "Hugging Face inference credits are unavailable or exhausted."
                ) from error
            failures.append(f"{model} (HTTP {status or 'error'})")
            logger.warning("Hugging Face model %s failed: %s", model, error)
        except (OSError, RuntimeError, TimeoutError, ValueError) as error:
            failures.append(f"{model} ({type(error).__name__})")
            logger.warning("Hugging Face model %s failed: %s", model, error)

    attempted = ", ".join(failures)
    raise RuntimeError(
        "All configured Hugging Face inference models failed. "
        f"Attempts: {attempted}. Try again later or set HF_LLM_MODEL and "
        "HF_LLM_FALLBACK_MODELS to models available from Inference Providers."
    )
