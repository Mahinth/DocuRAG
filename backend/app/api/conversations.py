
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.conversation_manager import ConversationManager

router = APIRouter(
    prefix="/api/conversations",
    tags=["Conversations"]
)

manager = ConversationManager()


class CreateConversationRequest(BaseModel):
    title: str = "New Conversation"


class AddMessageRequest(BaseModel):
    role: str
    content: str = Field(min_length=1)
    sources: list[dict] = []


@router.post("/")
def create_conversation(request: CreateConversationRequest):
    return manager.create_conversation(request.title)


@router.get("/")
def list_conversations():
    return {
        "conversations": manager.get_conversations()
    }


@router.get("/{conversation_id}")
def get_conversation(conversation_id: str):
    conversation = manager.get_conversation(conversation_id)

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return conversation


@router.post("/{conversation_id}/messages")
def add_message(
    conversation_id: str,
    request: AddMessageRequest
):
    if request.role not in ["user", "assistant"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid message role"
        )

    conversation = manager.add_message(
        conversation_id=conversation_id,
        role=request.role,
        content=request.content,
        sources=request.sources
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return conversation


@router.delete("/{conversation_id}")
def delete_conversation(conversation_id: str):
    deleted = manager.delete_conversation(conversation_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return {
        "message": "Conversation deleted successfully"
    }
