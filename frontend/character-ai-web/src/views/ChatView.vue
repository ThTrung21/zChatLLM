<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";

import { getCharacter } from "@/data/characters";
import ChatTopHeader from "@/components/ui/chat/ChatTopHeader.vue";
import ChatMessage from "@/components/ui/chat/ChatMessage.vue";
import InputTextArea from "@/components/ui/textarea/InputTextArea.vue";

const route = useRoute();
const character = computed(() =>
	getCharacter(String(route.params.characterId)),
);

const assistantReplies = ref([
	"Hello, human.",
	"Hello again. I was thinking of a more useful answer.",
]);
const activeAssistantReply = ref(0);

const previousAssistantReply = () => {
	activeAssistantReply.value = Math.max(activeAssistantReply.value - 1, 0);
};

const nextAssistantReply = () => {
	activeAssistantReply.value = Math.min(
		activeAssistantReply.value + 1,
		assistantReplies.value.length - 1,
	);
};

const regenerateAssistantReply = () => {
	assistantReplies.value.push(
		`Regenerated reply ${assistantReplies.value.length + 1}.`,
	);
	activeAssistantReply.value = assistantReplies.value.length - 1;
};

const rollbackAssistantReply = () => {
	assistantReplies.value = assistantReplies.value.slice(
		0,
		activeAssistantReply.value + 1,
	);
};
</script>

<template>
	<div v-if="character" class="flex h-full flex-col bg-card">
		<ChatTopHeader :character="character" />

		<section class="flex min-h-0 flex-1 flex-col">
			<div class="min-h-0 flex-1 overflow-y-auto">
				<div class="mx-8 flex min-h-full flex-col justify-end py-6">
					<div class="space-y-6">
						<ChatMessage
							role="assistant"
							:content="assistantReplies[activeAssistantReply]"
							:avatar="`/characters/${character.id}.svg`"
							:reply-count="assistantReplies.length"
							:reply-index="activeAssistantReply"
							:is-latest-node="
								activeAssistantReply ===
								assistantReplies.length - 1
							"
							@previous-reply="previousAssistantReply"
							@next-reply="nextAssistantReply"
							@regenerate-reply="regenerateAssistantReply"
							@rollback-reply="rollbackAssistantReply"
						/>
						<ChatMessage
							role="user"
							content="Hi."
							avatar="/characters/user.svg"
						/>
						<ChatMessage
							role="assistant"
							:content="assistantReplies[activeAssistantReply]"
							:avatar="`/characters/${character.id}.svg`"
							:reply-count="assistantReplies.length"
							:reply-index="activeAssistantReply"
							:is-latest-node="
								activeAssistantReply ===
								assistantReplies.length - 1
							"
							@previous-reply="previousAssistantReply"
							@next-reply="nextAssistantReply"
							@regenerate-reply="regenerateAssistantReply"
							@rollback-reply="rollbackAssistantReply"
						/>
					</div>
				</div>
			</div>

			<div class="shrink-0 border-t">
				<InputTextArea />
			</div>
		</section>
	</div>

	<div v-else>
		<h1 class="text-2xl font-semibold">Character not found</h1>
	</div>
</template>
