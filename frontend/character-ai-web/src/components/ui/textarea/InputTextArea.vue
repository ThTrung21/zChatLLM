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
	<!-- <div class="px-4 md:px-14 py-4">
		<div class="flex items-end gap-2">
			<textarea
				ref="textareaRef"
				v-model="model"
				rows="1"
				placeholder="Type a message..."
				:disabled="disabled"
				:class="[
					'min-h-11 flex-1 resize-none rounded-xl border bg-muted px-4 py-2 leading-5',
					isOverflowing ? 'overflow-y-auto' : 'overflow-y-hidden',
				]"
				@keydown="handleKeydown"
			/>
			<button
				type="button"
				:disabled="disabled || !model.trim()"
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary"
				@click="sendMessage"
			>
				<SendHorizonal class="size-4 stroke-2" />
			</button>
		</div>
	</div> -->
	<div class="px-4 py-3 md:px-14">
		<div class="flex items-end gap-2 rounded-2xl border bg-muted px-3 py-2">
			<textarea
				ref="textareaRef"
				v-model="model"
				rows="1"
				placeholder="Type a message..."
				:disabled="disabled"
				:class="[
					'flex-1 resize-none bg-transparent py-1.5 outline-none',
					isOverflowing ? 'overflow-y-auto' : 'overflow-y-hidden',
				]"
				@keydown="handleKeydown"
			/>

			<button
				type="button"
				:disabled="disabled || !model.trim()"
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
				@click="sendMessage"
			>
				<SendHorizonal class="size-4 stroke-2" />
			</button>
		</div>
	</div>
</template>
