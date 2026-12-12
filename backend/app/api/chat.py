
import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.services.rag_service import RAGService

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"]
)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1)
    document_id: str | None = None
    top_k: int = Field(default=5, ge=1, le=20)


@router.post("/ask")
def ask_question(request: ChatRequest):
    try:
        service = RAGService()

        result = service.ask(
            question=request.question,
            document_id=request.document_id,
            top_k=request.top_k
        )

        return result

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        print(f"Chat error: {error}")
        raise HTTPException(
            status_code=500,
            detail="Question answering failed"
        )


@router.post("/stream")
def stream_question(request: ChatRequest):

    try:
        service = RAGService()

        # Perform retrieval before starting the response.
        chunks = service.retrieval_service.search(
            query=request.question,
            top_k=request.top_k,
            document_id=request.document_id
        )

        if not chunks:
            def empty_response():
                yield json.dumps({
                    "type": "answer",
                    "content": "I could not find relevant information in the uploaded documents."
                }) + "\n"

                yield json.dumps({
                    "type": "sources",
                    "content": []
                }) + "\n"

            return StreamingResponse(
                empty_response(),
                media_type="application/x-ndjson"
            )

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
{request.question}

ANSWER:
"""

        sources = [
            {
                "chunk_id": chunk["id"],
                "metadata": chunk["metadata"],
                "distance": chunk["distance"]
            }
            for chunk in chunks
        ]

        def generate():

            try:
                for text_chunk in service.llm_service.generate_stream(prompt):

                    yield json.dumps({
                        "type": "answer",
                        "content": text_chunk
                    }) + "\n"

                yield json.dumps({
                    "type": "sources",
                    "content": sources
                }) + "\n"

            except Exception as error:
                print(f"Streaming error: {error}")

                yield json.dumps({
                    "type": "error",
                    "content": "AI response generation failed."
                }) + "\n"

        return StreamingResponse(
            generate(),
            media_type="application/x-ndjson"
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print(f"Streaming setup error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Streaming request failed"
        )
