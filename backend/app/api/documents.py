
from pathlib import Path
from unittest import result
from uuid import uuid4
from app.services.document_manager import DocumentManager
from app.services.vector_store import VectorStore
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.ingestion_service import IngestionService

router = APIRouter(prefix="/api/documents", tags=["Documents"])

UPLOAD_DIR = Path("data/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
@router.get("/")
def list_documents():

    manager = DocumentManager()

    return {
        "documents": manager.get_documents()
    }

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOCX and TXT files are supported"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 10 MB"
        )

    document_id = str(uuid4())

    file_path = UPLOAD_DIR / f"{document_id}{extension}"

    try:

        file_path.write_bytes(content)

        ingestion_service = IngestionService()

        result = ingestion_service.process_document(
            file_path=str(file_path),
            document_id=document_id
        )
        document_manager = DocumentManager()
        document_manager.add_document({
            "document_id": document_id,
            "filename": file.filename,
            "file_type": extension,
            "total_pages": result["total_pages"],
            "total_chunks": result["total_chunks"],
            "status": "success"
        })
        return {
            "filename": file.filename,
            **result
        }

    except Exception as error:

        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Document ingestion failed: {error}"
        )

@router.delete("/{document_id}")
def delete_document(document_id: str):

    manager = DocumentManager()

    if not manager.delete_document(document_id):
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    vector_store = VectorStore(
        persist_directory="data/chroma"
    )

    vector_store.delete_document(document_id)

    for file_path in UPLOAD_DIR.glob(f"{document_id}.*"):
        file_path.unlink(missing_ok=True)

    return {
        "message": "Document deleted successfully",
        "document_id": document_id
    }