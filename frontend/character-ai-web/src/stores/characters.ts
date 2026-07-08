import { computed, ref } from "vue";

import { fetchCharacters, fetchConversations } from "@/api/chat";
import { characters as stockCharacters } from "@/data/characters";
import { initializeCharacterPersonaSelections } from "@/lib/personas";
import type { Character } from "@/types/character";

const databaseCharacters = ref<Character[]>([]);
const databaseError = ref<string | null>(null);
let loadPromise: Promise<void> | null = null;
let hasLoaded = false;

const characters = computed(() => [
	...databaseCharacters.value,
	...stockCharacters,
]);

async function loadDatabaseCharacters(force = false): Promise<void> {
	if (hasLoaded && !force) return;
	if (loadPromise && !force) return loadPromise;

	loadPromise = (async () => {
		try {
			const apiCharacters = await fetchCharacters();
			databaseCharacters.value = apiCharacters.map(
				(character): Character => ({
					id: character.id,
					name: character.name,
					image: character.image_url || "/characters/user.svg",
					description: character.description ?? undefined,
					recentConversations: [],
					source: "database",
				}),
			);

			const conversations = await fetchConversations();
			const conversationsByCharacter = new Map<
				string,
				Character["recentConversations"]
			>();
			for (const conversation of conversations) {
				const recent =
					conversationsByCharacter.get(conversation.character_id) ??
					[];
				recent.push({ id: conversation.id, title: conversation.title });
				conversationsByCharacter.set(conversation.character_id, recent);
			}
			databaseCharacters.value = databaseCharacters.value.map(
				(character) => ({
					...character,
					recentConversations:
						conversationsByCharacter.get(character.id) ?? [],
				}),
			);
			initializeCharacterPersonaSelections(
				[
					...databaseCharacters.value.map((character) => character.id),
					...stockCharacters.map((character) => character.id),
				],
			);
			databaseError.value = null;
			hasLoaded = true;
		} catch (error) {
			databaseError.value =
				error instanceof Error
					? error.message
					: "Could not load characters";
		} finally {
			loadPromise = null;
		}
	})();

	return loadPromise;
}

function getCharacter(characterId: string): Character | undefined {
	return characters.value.find((character) => character.id === characterId);
}

export function useCharacters() {
	return {
		characters,
		databaseError,
		getCharacter,
		loadDatabaseCharacters,
	};
}
