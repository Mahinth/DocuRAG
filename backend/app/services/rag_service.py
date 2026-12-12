
from app.services.retrieval_service import RetrievalService
from app.services.llm_service import LLMService


class RAGService:

    def __init__(self):
        self.retrieval_service = RetrievalService()
        self.llm_service = LLMService()

    def ask(self, question, document_id=None, top_k=5):

        if not question.strip():
            raise ValueError("Question cannot be empty")

        chunks = self.retrieval_service.search(
            query=question,
            top_k=top_k,
            document_id=document_id
        )

        if not chunks:
            return {
                "question": question,
                "answer": "I could not find relevant information in the uploaded documents.",
                "sources": []
            }

        context = "\n\n".join(
            [
                f"Source {index + 1}:\n{chunk['text']}"
                for index, chunk in enumerate(chunks)
            ]
        )

        prompt = f"""
You are DocuMind, an AI assistant that answers questions
using the provided document context.

Rules:
1. Answer using only the supplied context.
2. Do not invent facts.
3. If the answer is unavailable, clearly say so.
4. Keep the answer clear and informative.

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""

        answer = self.llm_service.generate_response(prompt)

        sources = [
            {
                "chunk_id": chunk["id"],
                "metadata": chunk["metadata"],
                "distance": chunk["distance"]
            }
            for chunk in chunks
        ]

        return {
            "question": question,
            "answer": answer,
            "sources": sources
        }

    def ask_stream(self, question, document_id=None, top_k=5):

        if not question.strip():
            raise ValueError("Question cannot be empty")

        chunks = self.retrieval_service.search(
            query=question,
            top_k=top_k,
            document_id=document_id
        )

        if not chunks:
            yield {
                "type": "answer",
                "content": "I could not find relevant information in the uploaded documents."
            }
            yield {
                "type": "sources",
                "content": []
            }
            return

        context = "\n\n".join(
            [
                f"Source {index + 1}:\n{chunk['text']}"
                for index, chunk in enumerate(chunks)
            ]
        )

        prompt = f"""
You are DocuMind, an AI assistant that answers questions
using the provided document context.

Rules:
1. Answer using only the supplied context.
2. Do not invent facts.
3. If the answer is unavailable, clearly say so.
4. Keep the answer clear and informative.

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""

        for text_chunk in self.llm_service.generate_stream(prompt):
            yield {
                "type": "answer",
                "content": text_chunk
            }

        sources = [
            {
                "chunk_id": chunk["id"],
                "metadata": chunk["metadata"],
                "distance": chunk["distance"]
            }
            for chunk in chunks
        ]

        yield {
            "type": "sources",
            "content": sources
        }
