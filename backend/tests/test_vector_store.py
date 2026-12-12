
from app.services.embedding_service import EmbeddingService
from app.services.vector_store import VectorStore


def main():

    embedding_service = EmbeddingService()

    vector_store = VectorStore(
        persist_directory="data/test_chroma"
    )

    document_id = "test_document_001"

    chunks = [
        {
            "chunk_id": 0,
            "text": "Python is a popular programming language.",
            "page": 1
        },
        {
            "chunk_id": 1,
            "text": "Java is widely used for enterprise backend development.",
            "page": 2
        },
        {
            "chunk_id": 2,
            "text": "Machine learning uses algorithms to identify patterns.",
            "page": 3
        }
    ]

    texts = [chunk["text"] for chunk in chunks]

    embeddings = embedding_service.generate_embeddings(texts)

    vector_store.add_chunks(
        document_id=document_id,
        chunks=chunks,
        embeddings=embeddings
    )

    query = "Which language is popular for programming?"

    query_embedding = embedding_service.generate_query_embedding(query)

    results = vector_store.search(
        query_embedding=query_embedding,
        top_k=2
    )

    print("\nSearch results:")

    for result in results:
        print("Text:", result["text"])
        print("Distance:", result["distance"])
        print("Metadata:", result["metadata"])
        print()

    assert len(results) > 0

    print("Vector database test passed!")


if __name__ == "__main__":
    main()
