from app.services.embeddings import embed
from app.db.vector_store import client, COLLECTION

def retrieve(query: str):
    q_vec = embed(query)

    response = client.query_points(
        collection_name=COLLECTION,
        query=q_vec,
        limit=5,
        with_payload=True,
    )

    results = []
    for h in response.points:
        results.append({
            "text": h.payload["text"],
            "score": h.score,
        })

    return results