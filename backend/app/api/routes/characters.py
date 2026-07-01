import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

import app.api.services.chat as chat
from app.api.schemas.chat import (
    CharacterCreate,
    CharacterRead,
    CharacterUpdate,
    ConversationRead,
)
from app.core.database import get_db

router = APIRouter(prefix="/characters", tags=["characters"])
DbSession = Annotated[Session, Depends(get_db)]


def require_character(db: Session, character_id: uuid.UUID):
    character = chat.get_character(db, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="Character not found")
    return character


@router.get("", response_model=list[CharacterRead])
def list_characters(
    db: DbSession,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
):
    return chat.list_characters(db, offset, limit)


@router.post("", response_model=CharacterRead, status_code=status.HTTP_201_CREATED)
def create_character(payload: CharacterCreate, db: DbSession):
    return chat.create_character(db, payload)


@router.get("/{character_id}", response_model=CharacterRead)
def get_character(character_id: uuid.UUID, db: DbSession):
    return require_character(db, character_id)


@router.get("/{character_id}/conversations", response_model=list[ConversationRead])
def list_character_conversations(
    character_id: uuid.UUID,
    db: DbSession,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
):
    character = require_character(db, character_id)
    return chat.list_conversations(db, character.id, offset, limit)


@router.patch("/{character_id}", response_model=CharacterRead)
def update_character(character_id: uuid.UUID, payload: CharacterUpdate, db: DbSession):
    return chat.update_character(db, require_character(db, character_id), payload)


@router.delete("/{character_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_character(character_id: uuid.UUID, db: DbSession):
    chat.delete_character(db, require_character(db, character_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
