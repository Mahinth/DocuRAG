
import chromadb
from pathlib import Path


class VectorStore:

    def __init__(self, persist_directory="data/chroma"):

        Path(persist_directory).mkdir(
            parents=True,
            exist_ok=True
        )

        self.client = chromadb.PersistentClient(
            path=persist_directory
        )

        self.collection = self.client.get_or_create_collection(
            name="document_chunks",
            metadata={"hnsw:space": "cosine"}
        )

        print("ChromaDB initialized successfully!")

    def add_chunks(
        self,
        document_id: str,
        chunks: list[dict],
        embeddings: list[list[float]]
    ):

        if len(chunks) != len(embeddings):
            raise ValueError("Chunks and embeddings count mismatch")

        if not chunks:
            return

        ids = []
        documents = []
        metadatas = []

        for index, chunk in enumerate(chunks):

            chunk_id = f"{document_id}_{chunk['chunk_id']}"

            ids.append(chunk_id)
            documents.append(chunk["text"])

            metadata = {
                "document_id": document_id,
                "chunk_id": chunk["chunk_id"]
            }

            if chunk.get("page") is not None:
                metadata["page"] = chunk["page"]

            if chunk.get("paragraph") is not None:
                metadata["paragraph"] = chunk["paragraph"]

            metadatas.append(metadata)

        self.collection.upsert(
            ids=ids,
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas
        )

        print(f"Stored {len(chunks)} chunks successfully!")

    def search(
        self,
        query_embedding: list[float],
        top_k: int = 5,
        document_id: str | None = None
    ):

        query_args = {
            "query_embeddings": [query_embedding],
            "n_results": min(top_k, self.collection.count()),
            "include": ["documents", "metadatas", "distances"]
        }

        if document_id:
            query_args["where"] = {
                "document_id": document_id
            }

        if self.collection.count() == 0:
            return []

        results = self.collection.query(**query_args)

        retrieved_chunks = []

        for index in range(len(results["ids"][0])):

            retrieved_chunks.append({
                "id": results["ids"][0][index],
                "text": results["documents"][0][index],
                "metadata": results["metadatas"][0][index],
                "distance": results["distances"][0][index]
            })

        return retrieved_chunks

    def delete_document(self, document_id: str):

        self.collection.delete(
            where={"document_id": document_id}
        )

        print(f"Deleted document: {document_id}")
