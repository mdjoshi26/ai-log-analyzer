from celery import Celery
from app.services.retriever import retrieve
from app.services.generator import analyze_logs
from app.services.cache import get_cache, set_cache

celery_app = Celery(
    "tasks",
    broker="redis://localhost:6379/0"
)

@celery_app.task
def process_query(query):
    cached = get_cache(query)
    if cached:
        return cached

    docs = retrieve(query)
    result = analyze_logs(query, docs)

    final = {
        "analysis": result,
        "sources": docs
    }

    set_cache(query, str(final))
    return final