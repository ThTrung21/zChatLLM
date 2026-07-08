<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRoute } from "vue-router";

import { fetchConversation, sendChatMessage } from "@/api/chat";
import ChatTopHeader from "@/components/ui/chat/ChatTopHeader.vue";
import ChatMessage from "@/components/ui/chat/ChatMessage.vue";
import InputTextArea from "@/components/ui/textarea/InputTextArea.vue";
import { getSelectedPersonaForCharacter } from "@/lib/personas";
import { useCharacters } from "@/stores/characters";
import type { ChatMessageData } from "@/types/character";

const route = useRoute();
const { getCharacter, loadDatabaseCharacters } = useCharacters();

const characterId = computed(() => String(route.params.characterId));
const conversationId = computed(() =>
	typeof route.params.conversationId === "string"
		? route.params.conversationId
		: null,
);
const character = computed(() => getCharacter(characterId.value));
const isDatabaseCharacter = computed(
	() => character.value?.source === "database",
);

const messages = ref<ChatMessageData[]>([]);
const draft = ref("");
const loading = ref(false);
const sending = ref(false);
const errorMessage = ref<string | null>(null);
const messageScroller = ref<HTMLElement>();

const stockMessages: ChatMessageData[] = [
	{
		id: "stock-assistant",
		conversation_id: "stock",
		role: "assistant",
		content: "Hello, human.",
		position: 0,
		variant: 0,
		created_at: "",
	},
	{
		id: "stock-user",
		conversation_id: "stock",
		role: "user",
		content: "Hi.",
		position: 1,
		variant: 0,
		created_at: "",
	},
];

function selectLinearMessages(source: ChatMessageData[]): ChatMessageData[] {
	const selected = new Map<number, ChatMessageData>();
	for (const message of source) {
		const current = selected.get(message.position);
		if (!current || message.variant > current.variant) {
			selected.set(message.position, message);
		}
	}
	return [...selected.values()]
		.filter((message) => message.role !== "system")
		.sort((left, right) => left.position - right.position);
}

async function scrollToLatestMessage() {
	await nextTick();
	if (messageScroller.value) {
		messageScroller.value.scrollTop = messageScroller.value.scrollHeight;
	}
}

async function loadConversation() {
	loading.value = true;
	errorMessage.value = null;
	messages.value = [];

	await loadDatabaseCharacters();
	if (!isDatabaseCharacter.value) {
		messages.value = stockMessages;
		loading.value = false;
		await scrollToLatestMessage();
		return;
	}
	if (!conversationId.value) {
		loading.value = false;
		return;
	}

	try {
		const conversation = await fetchConversation(conversationId.value);
		if (conversation.character_id !== characterId.value) {
			throw new Error(
				"This conversation does not belong to the character",
			);
		}
		messages.value = selectLinearMessages(conversation.messages);
	} catch (error) {
		errorMessage.value =
			error instanceof Error
				? error.message
				: "Could not load conversation";
	} finally {
		loading.value = false;
		await scrollToLatestMessage();
	}
}

async function handleSend() {
	const content = draft.value.trim();
	if (
		!content ||
		sending.value ||
		!isDatabaseCharacter.value ||
		!conversationId.value
	)
		return;
	const activeConversationId = conversationId.value;

	const pendingId = `pending-${Date.now()}`;
	messages.value.push({
		id: pendingId,
		conversation_id: activeConversationId,
		role: "user",
		content,
		position: messages.value.length,
		variant: 0,
		created_at: new Date().toISOString(),
	});
	draft.value = "";
	sending.value = true;
	errorMessage.value = null;
	await scrollToLatestMessage();

	try {
		const selectedPersona = getSelectedPersonaForCharacter(characterId.value);
		const turn = await sendChatMessage(
			activeConversationId,
			content,
			selectedPersona
				? {
						name: selectedPersona.name,
						content: selectedPersona.content,
					}
				: null,
		);
		const pendingIndex = messages.value.findIndex(
			(message) => message.id === pendingId,
		);
		if (pendingIndex >= 0) messages.value[pendingIndex] = turn.user_message;
		messages.value.push(turn.assistant_message);
	} catch (error) {
		messages.value = messages.value.filter(
			(message) => message.id !== pendingId,
		);
		draft.value = content;
		errorMessage.value =
			error instanceof Error ? error.message : "Could not send message";
	} finally {
		sending.value = false;
		await scrollToLatestMessage();
	}
}

watch(() => [characterId.value, conversationId.value], loadConversation, {
	immediate: true,
});
</script>

<template>
	<div v-if="character" class="flex h-full flex-col bg-card">
		<ChatTopHeader :character="character" />

		<section class="flex min-h-0 flex-1 flex-col">
			<div ref="messageScroller" class="min-h-0 flex-1 overflow-y-auto">
				<div
					class="mx-4 flex min-h-full flex-col justify-end py-6 md:mx-8"
				>
					<p
						v-if="loading"
						class="text-center text-sm text-muted-foreground"
					>
						Loading conversation...
					</p>

					<div v-else class="space-y-6">
						<ChatMessage
							v-for="message in messages"
							:key="message.id"
							:role="
								message.role === 'user' ? 'user' : 'assistant'
							"
							:content="message.content"
							:avatar="
								message.role === 'user'
									? '/characters/user.svg'
									: character.image
							"
							:show-actions="false"
						/>

						<div
							v-if="sending"
							class="text-sm text-muted-foreground"
						>
							{{ character.name }} is replying...
						</div>
					</div>
				</div>
			</div>

			<p
				v-if="errorMessage"
				role="alert"
				class="shrink-0 border-t border-destructive/30 bg-destructive/10 px-5 py-2 text-sm text-destructive"
			>
				{{ errorMessage }}
			</p>

			<div class="shrink-0 border-t">
				<InputTextArea
					v-model="draft"
					:disabled="loading || sending || !isDatabaseCharacter"
					:placeholder="
						isDatabaseCharacter
							? 'Type a message...'
							: 'Stock character chat is demo-only for now'
					"
					@send="handleSend"
				/>
			</div>
		</section>
	</div>

	<div v-else class="p-8">
		<p v-if="loading" class="text-muted-foreground">Loading character...</p>
		<div v-else>
			<h1 class="text-2xl font-semibold">Character not found</h1>
			<p v-if="errorMessage" class="mt-2 text-destructive">
				{{ errorMessage }}
			</p>
		</div>
	</div>
</template>
