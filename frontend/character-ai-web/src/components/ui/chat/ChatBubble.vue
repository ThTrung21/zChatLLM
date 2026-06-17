<script setup lang="ts">
interface Props {
	role: "user" | "assistant";
}

defineProps<Props>();
</script>

<template>
	<div
		:class="[
			'max-w-full rounded-2xl px-4 py-3 whitespace-pre-wrap',
			role === 'user'
				? 'bg-primary text-primary-foreground'
				: 'bg-(--bot-reply)',
		]"
	>
		<slot />
	</div>
</template>
