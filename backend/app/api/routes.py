from fastapi import APIRouter, UploadFile
from app.services.ingestion import parse_and_store
from app.workers.celery_worker import process_query, celery_app

router = APIRouter()

@router.post("/upload")
async def upload(file: UploadFile):
    content = await file.read()
    count = parse_and_store(content)
    return {"chunks_stored": count}


@router.post("/query")
def query(q: str):
    task = process_query.delay(q)
    return {"task_id": task.id}


@router.get("/result/{task_id}")
def get_result(task_id: str):
    res = celery_app.AsyncResult(task_id)
    result = res.result
    if res.status == "FAILURE":
        result = str(result) if result is not None else "Task failed"
    return {"status": res.status, "result": result}