<script setup lang="ts">
import { fetchCharacterConversations } from "@/api/chat";
import { useCharacters } from "@/stores/characters";
import type { ApiConversation } from "@/types/character";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ChevronLeft } from "@lucide/vue";
const { getCharacter, loadDatabaseCharacters } = useCharacters();
const route = useRoute();
const conversations = ref<ApiConversation[]>([]);
const loading = ref(false);
const errorMessage = ref<string | null>(null);
const characterId = computed(() => String(route.params.characterId));
const character = computed(() => getCharacter(characterId.value));

async function loadHistory() {
	loading.value = true;
	errorMessage.value = null;

	await loadDatabaseCharacters();

	try {
		conversations.value = await fetchCharacterConversations(
			characterId.value,
		);
	} catch (error) {
		conversations.value = [];
		errorMessage.value =
			error instanceof Error
				? error.message
				: "Could not load conversation history";
	} finally {
		loading.value = false;
	}
}

const router = useRouter();
// Lead the user back to the previous page (if theres no previous page, lead user back to '/')
function goBack() {
	if (window.history.length > 1) {
		router.back();
	} else {
		router.push("/");
	}
}
watch(characterId, loadHistory, { immediate: true });
</script>

<template>
	<section class="mx-auto max-w-4xl px-8 py-12">
		<div class="flex items-center gap-3 text-center">
			<Button
				variant="ghost"
				size="icon"
				class="justify-self-center"
				as-child
				@click="goBack"
			>
				<ChevronLeft class="size-5!" />
			</Button>
			<h1 class="text-2xl font-semibold">
				{{ character?.name ?? "Character" }} past conversations
			</h1>
		</div>
		<p v-if="loading" class="mt-2 text-muted-foreground">
			Loading conversation history...
		</p>

		<p v-else-if="errorMessage" class="mt-2 text-destructive">
			{{ errorMessage }}
		</p>

		<ul v-else class="mt-6 space-y-3">
			<RouterLink
				v-for="conversation in conversations"
				:key="conversation.id"
				:to="{
					name: 'chat',
					params: {
						characterId: characterId,
						conversationId: conversation.id,
					},
				}"
				:aria-label="`Open conversation ${conversation.title}`"
				class="block rounded-lg border p-3 transition-colors hover:bg-accent hover:text-accent-foreground"
			>
				<p class="font-medium">{{ conversation.title }}</p>
				<p class="text-sm text-muted-foreground">
					{{ conversation.updated_at }}
				</p>
			</RouterLink>

			<li v-if="conversations.length === 0" class="text-muted-foreground">
				No conversations created yet.
			</li>
		</ul>
	</section>
</template>
