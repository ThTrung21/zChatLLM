import type { Character } from "@/types/character";

export const characters: Character[] = [
	{
		id: "elara",
		source: "stock",
		name: "Elara",
		image: "/characters/elara.svg",
		description:
			"a young and talented physicist in the field of quantum technology. Working for MIT for 4 years.",
		recentConversations: [
			{ id: "moonlit-library", title: "The moonlit library" },
			{ id: "lost-constellation", title: "A lost constellation" },
			{ id: "quiet-morning", title: "A quiet morning" },
		],
	},
	{
		id: "kael",
		source: "stock",
		name: "Kael",
		image: "/characters/kael.svg",
		recentConversations: [
			{ id: "road-north", title: "The road north" },
			{ id: "tavern-rumors", title: "Rumors at the tavern" },
		],
	},
	{
		id: "mira",
		source: "stock",
		name: "Mira",
		image: "/characters/mira.svg",
		recentConversations: [{ id: "first-contact", title: "First contact" }],
	},
];

export function getCharacter(characterId: string) {
	return characters.find((character) => character.id === characterId);
}
