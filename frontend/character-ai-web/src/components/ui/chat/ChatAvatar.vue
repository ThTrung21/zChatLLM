<script setup lang="ts">
defineProps<{
	src?: string;
	name?: string;
}>();
</script>

<template>
	<img
		:src="src"
		:alt="name"
		class="size-10 shrink-0 rounded-full object-cover"
	/>
</template>
