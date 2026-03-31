import os
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

load_dotenv()

client = InferenceClient(
    model="mistralai/Mistral-7B-Instruct-v0.2",
    token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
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

    response = client.text_generation(prompt, max_new_tokens=300)
    return response