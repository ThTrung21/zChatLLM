<script setup lang="ts">
import { MoreHorizontal } from "@lucide/vue";
import { computed } from "vue";

import { getMostRecentConversation } from "@/lib/characters";
import { Button } from "@/components/ui/button";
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
	<div class="rounded-xl border bg-background">
		<div class="flex items-center gap-2 p-3.5">
			<RouterLink
				:to="destination"
				class="flex min-w-0 flex-1 items-center gap-3 rounded-lg transition-colors hover:text-primary"
			>
				<img
					:src="character.image"
					:alt="`${character.name} avatar`"
					class="size-10 rounded-lg object-cover"
				/>

				<span class="min-w-0 truncate text-sm font-semibold">
					{{ character.name }}
				</span>
			</RouterLink>

			<Button
				variant="ghost"
				size="icon"
				class="size-8 shrink-0"
				as-child
			>
				<RouterLink
					:to="{
						name: 'character-settings',
						params: {
							characterId: character.id,
						},
					}"
					:aria-label="`Open ${character.name} settings`"
				>
					<MoreHorizontal class="size-4" />
				</RouterLink>
			</Button>
		</div>
	</div>
</template>
