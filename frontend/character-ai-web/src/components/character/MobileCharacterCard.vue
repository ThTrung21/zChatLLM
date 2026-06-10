<script setup lang="ts">
import { computed } from "vue";

import { getMostRecentConversation } from "@/lib/characters";
import type { Character } from "@/types/character";

const props = defineProps<{
	character: Character;
}>();

const mostRecentConversation = computed(() =>
	getMostRecentConversation(props.character),
);

const destination = computed(() => {
	if (mostRecentConversation.value) {
		return {
			name: "chat",
			params: {
				characterId: props.character.id,
				conversationId: mostRecentConversation.value.id,
			},
		};
	}

	return {
		name: "chat-history",
		params: {
			characterId: props.character.id,
		},
	};
});
</script>

<template>
	<RouterLink
		:to="destination"
		class="flex items-center gap-3 rounded-xl border bg-background p-3.5 transition-colors hover:bg-accent hover:text-accent-foreground"
	>
		<img
			:src="character.image"
			:alt="`${character.name} avatar`"
			class="size-11 shrink-0 rounded-lg object-cover"
		/>

		<span class="min-w-0 flex-1 truncate text-sm font-semibold">
			{{ character.name }}
		</span>
	</RouterLink>
</template>
