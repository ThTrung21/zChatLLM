<script setup lang="ts">
import { computed } from "vue";

import { formatChatText } from "@/lib/chat-format";

interface Props {
	role: "user" | "assistant";
	content: string;
}

const props = defineProps<Props>();
const formattedContent = computed(() => formatChatText(props.content));
</script>

<template>
	<div
		:class="[
			'max-w-full rounded-2xl px-4 py-3 whitespace-pre-wrap',
			role === 'user'
				? 'bg-primary text-primary-foreground'
				: 'bg-(--bot-reply)',
		]"
		v-html="formattedContent"
	>
	</div>
</template>
