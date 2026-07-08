import uuid

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session, selectinload

from app.api.models.chat import Character, Conversation, Message, MessageRole
from app.api.schemas.chat import (
    CharacterCreate,
    CharacterUpdate,
    ConversationCreate,
    SelectedPersona,
)
from app.api.services.character_prompt import build_character_prompt


def get_character(db: Session, character_id: uuid.UUID) -> Character | None:
    return db.get(Character, character_id)


def list_characters(db: Session, offset: int, limit: int) -> list[Character]:
    return list(db.scalars(select(Character).order_by(Character.name).offset(offset).limit(limit)))


def create_character(db: Session, data: CharacterCreate) -> Character:
    character = Character(**data.model_dump())
    db.add(character)
    db.commit()
    db.refresh(character)
    return character


def update_character(db: Session, character: Character, data: CharacterUpdate) -> Character:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(character, field, value)
    db.commit()
    db.refresh(character)
    return character


def delete_character(db: Session, character: Character) -> None:
    db.delete(character)
    db.commit()


def get_conversation(db: Session, conversation_id: uuid.UUID) -> Conversation | None:
    statement = (
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.character), selectinload(Conversation.messages))
    )
    return db.scalar(statement)


def list_conversations(
    db: Session, character_id: uuid.UUID | None, offset: int, limit: int
) -> list[Conversation]:
    statement = select(Conversation)
    if character_id is not None:
        statement = statement.where(Conversation.character_id == character_id)
    statement = statement.order_by(Conversation.updated_at.desc()).offset(offset).limit(limit)
    return list(db.scalars(statement))


def create_conversation(db: Session, data: ConversationCreate) -> Conversation:
    conversation = Conversation(**data.model_dump())
    db.add(conversation)
    db.flush()
    greeting_content = (conversation.character.greeting or "").strip() or "Hello"
    greeting = Message(
        conversation_id=conversation.id,
        role=MessageRole.ASSISTANT,
        content=greeting_content,
        position=0,
    )
    db.add(greeting)
    db.commit()
    db.refresh(conversation)
    return conversation


def delete_conversation(db: Session, conversation: Conversation) -> None:
    db.delete(conversation)
    db.commit()


def build_model_messages(
    conversation: Conversation,
    selected_persona: SelectedPersona | None = None,
) -> list[dict[str, str]]:
    persona_payload = (
        {
            "name": selected_persona.name,
            "content": selected_persona.content,
        }
        if selected_persona is not None
        else None
    )
    model_messages = [
        {
            "role": "system",
            "content": build_character_prompt(conversation.character, persona_payload),
        }
    ]
    selected_by_position: dict[int, Message] = {}
    for message in conversation.messages:
        current = selected_by_position.get(message.position)
        if current is None or message.variant > current.variant:
            selected_by_position[message.position] = message
    for message in selected_by_position.values():
        model_messages.append({"role": message.role.value, "content": message.content})
    return model_messages


def add_user_message(db: Session, conversation: Conversation, content: str) -> Message:
    max_position = db.scalar(
        select(func.max(Message.position)).where(Message.conversation_id == conversation.id)
    )
    message = Message(
        conversation_id=conversation.id,
        role=MessageRole.USER,
        content=content,
        position=(max_position if max_position is not None else -1) + 1,
    )
    db.add(message)
    db.flush()
    conversation.updated_at = func.now()
    return message


def add_assistant_message(
    db: Session, conversation: Conversation, content: str, position: int, variant: int = 0
) -> Message:
    message = Message(
        conversation_id=conversation.id,
        role=MessageRole.ASSISTANT,
        content=content,
        position=position,
        variant=variant,
    )
    db.add(message)
    conversation.updated_at = func.now()
    db.commit()
    db.refresh(message)
    return message


def latest_assistant_position(db: Session, conversation_id: uuid.UUID) -> tuple[int, int] | None:
    position = db.scalar(
        select(func.max(Message.position)).where(
            Message.conversation_id == conversation_id,
            Message.role == MessageRole.ASSISTANT,
        )
    )
    if position is None:
        return None
    variant = db.scalar(
        select(func.max(Message.variant)).where(
            Message.conversation_id == conversation_id,
            Message.position == position,
            Message.role == MessageRole.ASSISTANT,
        )
    )
    return position, variant or 0


def remove_assistant_variants(db: Session, conversation_id: uuid.UUID, position: int) -> None:
    db.execute(
        delete(Message).where(
            Message.conversation_id == conversation_id,
            Message.position == position,
            Message.role == MessageRole.ASSISTANT,
        )
        
        
    )
    db.flush()
