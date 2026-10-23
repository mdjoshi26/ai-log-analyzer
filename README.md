# TraceAI — AI Log Analyzer

TraceAI is a full-stack, AI-powered log analysis application that helps engineers investigate incidents without manually searching through large log files. Upload a text-based log file, ask a question in natural language, and receive a concise analysis containing the likely root cause, severity, explanation, recommended fix, and supporting log excerpts.

The application uses retrieval-augmented generation (RAG) to split and embed uploaded logs, retrieve the entries most relevant to a question, and pass that context to a Hugging Face language model for analysis.

## Screenshots

### Log analysis dashboard

![TraceAI log analysis dashboard](docs/images/Screenshot%202026-10-15%20at%207.33.21%E2%80%AFPM.png)

### Investigating an uploaded log

![TraceAI analyzing an uploaded log](docs/images/Screenshot%202026-10-15%20at%207.53.59%E2%80%AFPM.png)

## Tech stack

- React and Vite for the frontend
- FastAPI for the API
- Sentence Transformers for log embeddings
- Qdrant for vector search
- Hugging Face Inference API for analysis
- Celery and Redis for asynchronous query processing

## Prerequisites

Install the following before starting the application:

- Python 3.11 or 3.12
- Node.js 20.19 or later (Vite 8 requirement)
- Redis
- A [Hugging Face access token](https://huggingface.co/settings/tokens)

On macOS, Redis can be installed and started with Homebrew:

```bash
brew install redis
brew services start redis
```

## Setup

Clone the repository and move into the project directory:

```bash
git clone <repository-url>
cd ai-log-analyzer
```

### Backend dependencies

Create a virtual environment and install the Python dependencies:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ..
```

Create `backend/.env` and add your Hugging Face token:

```env
HF_TOKEN=your_huggingface_token
```

Optional model and provider overrides can also be configured:

```env
HF_LLM_MODEL=openai/gpt-oss-20b
HF_INFERENCE_PROVIDER=auto
HF_INFERENCE_POLICY=fastest
HF_LLM_FALLBACK_MODELS=openai/gpt-oss-20b:fastest
```

With `HF_INFERENCE_PROVIDER=auto`, requests use Hugging Face's server-side router so another provider can be selected when one is unavailable. `HF_LLM_FALLBACK_MODELS` accepts a comma-separated list of additional model IDs.

### Frontend dependencies

```bash
cd frontend/log-analyzer
npm install
cd ../..
```

## Run the application

The complete application requires Redis, the FastAPI server, the Celery worker, and the frontend. Run each process in a separate terminal.

### 1. Start Redis

If Redis is not already running as a system service:

```bash
redis-server
```

You can confirm that it is available with:

```bash
redis-cli ping
```

A working Redis instance responds with `PONG`.

### 2. Start the FastAPI server

From the repository root:

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

The API will be available at [http://localhost:8000](http://localhost:8000), with interactive documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Start the Celery worker

In another terminal, from the repository root:

```bash
cd backend
source .venv/bin/activate
celery -A app.workers.celery_worker.celery_app worker --loglevel=info --pool=solo
```

The `solo` worker pool is recommended on macOS because PyTorch and Sentence Transformers can be unstable with Celery's default prefork pool.

### 4. Start the frontend

In another terminal, from the repository root:

```bash
cd frontend/log-analyzer
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Using TraceAI

1. Upload a `.log`, `.txt`, `.json`, or `.csv` file.
2. Wait for the log chunks to be indexed.
3. Ask a question such as `What caused the latest error?`
4. Review the generated incident summary and supporting log excerpts.

## Current development note

Qdrant is currently configured with in-memory storage. FastAPI and Celery run in separate processes, so they do not share the same in-memory vector collection. For reliable end-to-end retrieval, configure both processes to use the same local or hosted Qdrant server before deploying the application.
