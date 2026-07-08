export interface Conversation {
	id: string;
	title: string;
}

export interface Character {
	id: string;
	name: string;
	image: string;
	description?: string;
	recentConversations: Conversation[];
	source?: "stock" | "database";
}

export interface ChatMessageData {
	id: string;
	conversation_id: string;
	role: "user" | "assistant" | "system";
	content: string;
	position: number;
	variant: number;
	created_at: string;
}

export interface ConversationDetail extends Conversation {
	character_id: string;
	character: ApiCharacter;
	messages: ChatMessageData[];
	created_at: string;
	updated_at: string;
}

export interface ApiCharacter {
	id: string;
	name: string;
	description: string | null;
	image_url: string | null;
	persona: string;
	scenario: string | null;
	speaking_style: string | null;
	example_dialogue: string | null;
	greeting: string;
	advanced_prompt: string | null;
	created_at: string;
	updated_at: string;
}

export interface CharacterUpdatePayload {
	name: string;
	description: string | null;
	image_url: string | null;
	persona: string;
	scenario: string | null;
	speaking_style: string | null;
	example_dialogue: string | null;
	greeting: string;
	advanced_prompt: string | null;
}

export interface ApiConversation extends Conversation {
	character_id: string;
	created_at: string;
	updated_at: string;
}

export interface ChatTurn {
	user_message: ChatMessageData;
	assistant_message: ChatMessageData;
}

export interface SelectedPersonaPayload {
	name: string;
	content: string;
}
