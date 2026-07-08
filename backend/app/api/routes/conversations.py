import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.models.chat import MessageRole
from app.api.schemas.chat import (
    ChatTurn,
    ConversationCreate,
    ConversationDetail,
    ConversationRead,
    ConversationUpdate,
    MessageCreate,
    MessageRead,
)
import app.api.services.chat as chat
from app.api.services.ollama import OllamaError, ollama_service
from app.core.database import get_db

router = APIRouter(prefix="/conversations", tags=["conversations"])
DbSession = Annotated[Session, Depends(get_db)]


def require_conversation(db: Session, conversation_id: uuid.UUID):
    conversation = chat.get_conversation(db, conversation_id)
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@router.get("", response_model=list[ConversationRead])
def list_conversations(
    db: DbSession,
    character_id: uuid.UUID | None = None,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
):
    return chat.list_conversations(db, character_id, offset, limit)


@router.post("", response_model=ConversationRead, status_code=status.HTTP_201_CREATED)
def create_conversation(payload: ConversationCreate, db: DbSession):
    if chat.get_character(db, payload.character_id) is None:
        raise HTTPException(status_code=404, detail="Character not found")
    return chat.create_conversation(db, payload)


@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation(conversation_id: uuid.UUID, db: DbSession):
    return require_conversation(db, conversation_id)


@router.patch("/{conversation_id}", response_model=ConversationRead)
def update_conversation(
    conversation_id: uuid.UUID, payload: ConversationUpdate, db: DbSession
):
    conversation = require_conversation(db, conversation_id)
    conversation.title = payload.title
    db.commit()
    db.refresh(conversation)
    return conversation


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: uuid.UUID, db: DbSession):
    chat.delete_conversation(db, require_conversation(db, conversation_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{conversation_id}/messages", response_model=ChatTurn)
async def send_message(conversation_id: uuid.UUID, payload: MessageCreate, db: DbSession):
    conversation = require_conversation(db, conversation_id)
    user_message = chat.add_user_message(db, conversation, payload.content)

    # Add the pending message to the in-memory history before requesting a reply.
    conversation.messages.append(user_message)
    model_messages = chat.build_model_messages(conversation, payload.selected_persona)
    try:
        response_content = await ollama_service.chat(model_messages)
    except OllamaError as exc:
        db.rollback()
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    assistant_message = chat.add_assistant_message(
        db, conversation, response_content, position=user_message.position + 1
    )
    db.refresh(user_message)
    return ChatTurn(user_message=user_message, assistant_message=assistant_message)


@router.post(
    "/{conversation_id}/messages/regenerate",
    response_model=MessageRead,
    status_code=status.HTTP_201_CREATED,
)
async def regenerate_message(conversation_id: uuid.UUID, db: DbSession):
    conversation = require_conversation(db, conversation_id)
    latest = chat.latest_assistant_position(db, conversation.id)
    if latest is None:
        raise HTTPException(status_code=409, detail="There is no assistant reply to regenerate")
    position, variant = latest

    model_messages = chat.build_model_messages(conversation)
    if model_messages[-1]["role"] == MessageRole.ASSISTANT.value:
        model_messages.pop()
    try:
        response_content = await ollama_service.chat(model_messages)
    except OllamaError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return chat.add_assistant_message(
        db, conversation, response_content, position=position, variant=variant + 1
    )


@router.delete(
    "/{conversation_id}/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_message(conversation_id: uuid.UUID, message_id: uuid.UUID, db: DbSession):
    conversation = require_conversation(db, conversation_id)
    message = next((item for item in conversation.messages if item.id == message_id), None)
    if message is None:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(message)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
