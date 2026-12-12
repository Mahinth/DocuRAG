
from app.services.document_loader import extract_text
from app.services.chunker import create_chunks
from app.services.embedding_service import EmbeddingService
from app.services.vector_store import VectorStore


class IngestionService:

    def __init__(self):

        self.embedding_service = EmbeddingService()

        self.vector_store = VectorStore(
            persist_directory="data/chroma"
        )

    def process_document(
        self,
        file_path: str,
        document_id: str
    ):

        # Step 1: Extract text
        pages = extract_text(file_path)

        if not pages:
            raise ValueError("No readable text found")

        # Step 2: Generate chunks
        chunks = create_chunks(
            pages,
            chunk_size=800,
            chunk_overlap=150
        )

        if not chunks:
            raise ValueError("No chunks generated")

        # Step 3: Generate embeddings
        texts = [chunk["text"] for chunk in chunks]

        embeddings = self.embedding_service.generate_embeddings(
            texts
        )

        # Step 4: Store in ChromaDB
        self.vector_store.add_chunks(
            document_id=document_id,
            chunks=chunks,
            embeddings=embeddings
        )

        return {
            "document_id": document_id,
            "total_pages": len(pages),
            "total_chunks": len(chunks),
            "total_embeddings": len(embeddings),
            "status": "success"
        }
