<script setup lang="ts">
import { MoreHorizontal } from "@lucide/vue";

import ConversationLink from "@/components/sidebar/ConversationLink.vue";
import { Button } from "@/components/ui/button";
import type { Character } from "@/types/character";

defineProps<{
	character: Character;
}>();
</script>

<template>
	<section class="rounded-xl border bg-background p-3.5">
		<div class="flex items-center gap-3">
			<img
				:src="character.image"
				:alt="`${character.name} avatar`"
				class="size-10 rounded-lg object-cover"
			/>

			<span class="min-w-0 flex-1 truncate text-sm font-semibold">
				{{ character.name }}
			</span>

			<Button variant="ghost" size="icon" class="size-8" as-child>
				<RouterLink
					:to="{
						name: 'character-settings',
						params: { characterId: character.id },
					}"
					:aria-label="`Open ${character.name} settings`"
				>
					<MoreHorizontal />
				</RouterLink>
			</Button>
		</div>

		<div class="mt-2 space-y-0.5 pl-12">
			<ConversationLink
				v-for="conversation in character.recentConversations.slice(
					0,
					3,
				)"
				:key="conversation.id"
				:character-id="character.id"
				:conversation="conversation"
			/>

			<RouterLink
				:to="{
					name: 'chat-history',
					params: { characterId: character.id },
				}"
				class="block rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
			>
				See all
			</RouterLink>
		</div>
	</section>
</template>
