
from app.services.embedding_service import EmbeddingService
from app.services.vector_store import VectorStore


class RetrievalService:

    def __init__(self):
        self.embedding_service = EmbeddingService()

        self.vector_store = VectorStore(
            persist_directory="data/chroma"
        )

    def search(
        self,
        query: str,
        top_k: int = 5,
        document_id: str | None = None
    ):

        if not query.strip():
            raise ValueError("Search query cannot be empty")

        if not 1 <= top_k <= 20:
            raise ValueError("top_k must be between 1 and 20")

        # Generate embedding for the question
        query_embedding = (
            self.embedding_service.generate_query_embedding(query)
        )

        # Retrieve relevant chunks
        results = self.vector_store.search(
            query_embedding=query_embedding,
            top_k=top_k,
            document_id=document_id
        )

        return results
