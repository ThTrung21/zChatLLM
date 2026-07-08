import type {
	ApiCharacter,
	ApiConversation,
	CharacterUpdatePayload,
	ChatTurn,
	ConversationDetail,
	SelectedPersonaPayload,
} from "@/types/character";

const apiBaseUrl = (
	import.meta.env.VITE_API_URL ?? "/api/v1"
).replace(/\/$/, "");

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
	const headers = new Headers(init?.headers);
	if (!headers.has("Content-Type")) {
		headers.set("Content-Type", "application/json");
	}

	const response = await fetch(`${apiBaseUrl}${path}`, {
		...init,
		headers,
	});

	if (!response.ok) {
		let message = `Request failed (${response.status})`;
		try {
			const body = (await response.json()) as { detail?: string };
			if (typeof body.detail === "string") message = body.detail;
		} catch {
			// Keep the HTTP status fallback when the response is not JSON.
		}
		throw new Error(message);
	}

	return (await response.json()) as T;
}

export function fetchCharacters(): Promise<ApiCharacter[]> {
	return apiRequest<ApiCharacter[]>("/characters");
}

export function fetchCharacter(characterId: string): Promise<ApiCharacter> {
	return apiRequest<ApiCharacter>(
		`/characters/${encodeURIComponent(characterId)}`,
	);
}

export function updateCharacter(
	characterId: string,
	payload: CharacterUpdatePayload,
): Promise<ApiCharacter> {
	return apiRequest<ApiCharacter>(
		`/characters/${encodeURIComponent(characterId)}`,
		{
			method: "PATCH",
			body: JSON.stringify(payload),
		},
	);
}

export function fetchConversations(
	characterId?: string,
): Promise<ApiConversation[]> {
	const query = new URLSearchParams({ limit: "100" });
	if (characterId) query.set("character_id", characterId);
	return apiRequest<ApiConversation[]>(`/conversations?${query.toString()}`);
}

export function fetchCharacterConversations(
	characterId: string,
): Promise<ApiConversation[]> {
	const query = new URLSearchParams({ limit: "100" });
	return apiRequest<ApiConversation[]>(
		`/characters/${encodeURIComponent(characterId)}/conversations?${query.toString()}`,
	);
}

export function fetchConversation(
	conversationId: string,
): Promise<ConversationDetail> {
	return apiRequest<ConversationDetail>(
		`/conversations/${encodeURIComponent(conversationId)}`,
	);
}

export function createConversation(
	characterId: string,
	title = "New conversation",
): Promise<ApiConversation> {
	return apiRequest<ApiConversation>("/conversations", {
		method: "POST",
		body: JSON.stringify({
			character_id: characterId,
			title,
		}),
	});
}

export function sendChatMessage(
	conversationId: string,
	content: string,
	selectedPersona?: SelectedPersonaPayload | null,
): Promise<ChatTurn> {
	return apiRequest<ChatTurn>(
		`/conversations/${encodeURIComponent(conversationId)}/messages`,
		{
			method: "POST",
			body: JSON.stringify({
				content,
				selected_persona: selectedPersona
					? {
							name: selectedPersona.name,
							content: selectedPersona.content,
						}
					: null,
			}),
		},
	);
}
