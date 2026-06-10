import type { Character, Conversation } from "@/types/character";

export function getMostRecentConversation(
	character: Character,
): Conversation | undefined {
	return character.recentConversations[0];
}
