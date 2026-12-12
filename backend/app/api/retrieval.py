
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.retrieval_service import RetrievalService

router = APIRouter(
    prefix="/api/retrieval",
    tags=["Retrieval"]
)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)
    document_id: str | None = None


@router.post("/search")
def search_documents(request: SearchRequest):

    try:
        service = RetrievalService()

        results = service.search(
            query=request.query,
            top_k=request.top_k,
            document_id=request.document_id
        )

        return {
            "query": request.query,
            "total_results": len(results),
            "results": results
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Document search failed"
        )
