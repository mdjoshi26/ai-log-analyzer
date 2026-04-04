import uuid
from qdrant_client.models import PointStruct
from app.services.embeddings import embed
from app.db.vector_store import client, COLLECTION

def parse_and_store(file_bytes):
    # Lazy import to avoid Python 3.14 pydantic compatibility issues
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    
    text = file_bytes.decode("utf-8")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    chunks = splitter.split_text(text)

    points = []
    for chunk in chunks:
        vector = embed(chunk)

        points.append(
            PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={"text": chunk},
            )
        )

    client.upsert(collection_name=COLLECTION, points=points)

    return len(chunks)