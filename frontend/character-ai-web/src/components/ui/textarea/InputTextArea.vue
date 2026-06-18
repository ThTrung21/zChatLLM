<script setup lang="ts">
import { nextTick, ref, onMounted, watch } from "vue";
import { SendHorizonal } from "@lucide/vue";
onMounted(async () => {
	await nextTick();
	resizeTextarea();
});
const model = defineModel<string>({ default: "" });

defineProps<{
	placeholder?: string;
	disabled?: boolean;
}>();

const emit = defineEmits<{
	send: [];
}>();

const textareaRef = ref<HTMLTextAreaElement>();

const isOverflowing = ref(false);

function resizeTextarea() {
	const el = textareaRef.value;
	if (!el) return;

	el.style.height = "auto";

	const style = getComputedStyle(el);
	const lineHeight = parseFloat(style.lineHeight);
	const maxHeight = lineHeight * 10;

	const nextHeight = Math.min(el.scrollHeight, maxHeight);

	el.style.height = `${nextHeight}px`;

	isOverflowing.value = el.scrollHeight > maxHeight;
}

function sendMessage() {
	if (!model.value.trim()) return;

	emit("send");
}

function handleKeydown(event: KeyboardEvent) {
	if (event.key === "Enter" && !event.shiftKey) {
		event.preventDefault();
		sendMessage();
	}
}

watch(model, async () => {
	await nextTick();
	resizeTextarea();
});
</script>

<template>
	<div class="px-4 md:px-14 py-4">
		<div class="relative">
			<textarea
				ref="textareaRef"
				v-model="model"
				rows="1"
				placeholder="Type a message..."
				:disabled="disabled"
				:class="[
					'w-full resize-none rounded-xl border bg-muted px-4 py-2 leading-5 min-h-11',
					isOverflowing ? 'overflow-y-auto' : 'overflow-y-hidden',
				]"
				@keydown="handleKeydown"
			/>
			<button
				type="button"
				:disabled="disabled || !model.trim()"
				class="absolute right-3 bottom-3 flex h-7 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary"
				@click="sendMessage"
			>
				<SendHorizonal class="size-4 stroke-2" />
			</button>
		</div>
	</div>
</template>
