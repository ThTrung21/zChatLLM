import type { Character } from "@/types/character"

export const characters: Character[] = [
  {
    id: "elara",
    name: "Elara",
    image: "/characters/elara.svg",
    recentConversations: [
      { id: "moonlit-library", title: "The moonlit library" },
      { id: "lost-constellation", title: "A lost constellation" },
      { id: "quiet-morning", title: "A quiet morning" },
    ],
  },
  {
    id: "kael",
    name: "Kael",
    image: "/characters/kael.svg",
    recentConversations: [
      { id: "road-north", title: "The road north" },
      { id: "tavern-rumors", title: "Rumors at the tavern" },
    ],
  },
  {
    id: "mira",
    name: "Mira",
    image: "/characters/mira.svg",
    recentConversations: [
      { id: "first-contact", title: "First contact" },
    ],
  },
]

export function getCharacter(characterId: string) {
  return characters.find((character) => character.id === characterId)
}
