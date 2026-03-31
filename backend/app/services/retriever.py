from app.services.embeddings import embed
from app.db.vector_store import client, COLLECTION

def retrieve(query: str):
    q_vec = embed(query)

    hits = client.search(
        collection_name=COLLECTION,
        query_vector=q_vec,
        limit=5,
        with_payload=True
    )

    results = []
    for h in hits:
        results.append({
            "text": h.payload["text"],
            "score": h.score
        })

    return results