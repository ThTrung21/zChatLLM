<script setup lang="ts">
defineProps<{
	description?: string;
	placeholder?: string;
	rows?: number;
}>();

const model = defineModel<string>({
	default: "",
});
</script>

<template>
	<div class="space-y-2">
		<div>
			<p v-if="description" class="text-xs text-muted-foreground">
				{{ description }}
			</p>
		</div>

		<textarea
			v-model="model"
			:rows="5"
			:placeholder="placeholder"
			class="w-full resize-none overflow-y-auto rounded-md border bg-muted px-3 py-2"
		/>
	</div>
</template>
