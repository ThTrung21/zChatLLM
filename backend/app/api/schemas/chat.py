import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.api.models.chat import MessageRole


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CharacterCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1_000)
    image_url: str | None = Field(default=None, max_length=500)
    persona: str = Field(min_length=1, max_length=4_000)
    scenario: str | None = Field(default=None, max_length=2_000)
    speaking_style: str | None = Field(default=None, max_length=2_000)
    example_dialogue: str | None = Field(default=None, max_length=4_000)
    greeting: str = Field(min_length=1, max_length=4_000)
    advanced_prompt: str | None = Field(default=None, max_length=4_000)


class CharacterUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1_000)
    image_url: str | None = Field(default=None, max_length=500)
    persona: str | None = Field(default=None, min_length=1, max_length=4_000)
    scenario: str | None = Field(default=None, max_length=2_000)
    speaking_style: str | None = Field(default=None, max_length=2_000)
    example_dialogue: str | None = Field(default=None, max_length=4_000)
    greeting: str | None = Field(default=None, min_length=1, max_length=4_000)
    advanced_prompt: str | None = Field(default=None, max_length=4_000)

    @model_validator(mode="after")
    def prevent_required_fields_from_being_cleared(self):
        for field in ("name", "persona", "greeting"):
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null")
        return self


class CharacterRead(ORMModel):
    id: uuid.UUID
    name: str
    description: str | None
    image_url: str | None
    persona: str
    scenario: str | None
    speaking_style: str | None
    example_dialogue: str | None
    greeting: str
    advanced_prompt: str | None
    created_at: datetime
    updated_at: datetime


class ConversationCreate(BaseModel):
    character_id: uuid.UUID
    title: str = Field(default="New conversation", min_length=1, max_length=200)


class ConversationUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class ConversationRead(ORMModel):
    id: uuid.UUID
    character_id: uuid.UUID
    title: str
    created_at: datetime
    updated_at: datetime


class SelectedPersona(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=80)
    content: str = Field(min_length=1, max_length=4_000)


class MessageCreate(BaseModel):
    content: str = Field(min_length=1, max_length=100_000)
    selected_persona: SelectedPersona | None = None


class MessageRead(ORMModel):
    id: uuid.UUID
    conversation_id: uuid.UUID
    role: MessageRole
    content: str
    position: int
    variant: int
    created_at: datetime


class ConversationDetail(ConversationRead):
    character: CharacterRead
    messages: list[MessageRead]


class ChatTurn(BaseModel):
    user_message: MessageRead
    assistant_message: MessageRead
