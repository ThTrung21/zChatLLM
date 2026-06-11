<script setup lang="ts">
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from "reka-ui";

const model = defineModel<number[]>({
	required: true,
});

defineProps<{
	min?: number;
	max?: number;
	step?: number;
}>();
</script>

<template>
	<SliderRoot
		v-model="model"
		:min="min ?? 0"
		:max="max ?? 100"
		:step="step ?? 1"
		class="relative flex w-full touch-none select-none items-center"
	>
		<SliderTrack
			class="bg-muted relative h-2 w-full grow overflow-hidden rounded-full"
		>
			<SliderRange class="bg-primary absolute h-full" />
		</SliderTrack>

		<SliderThumb
			class="border-primary bg-background block size-4 rounded-full border-2 shadow-sm transition-colors focus:outline-none"
		/>
	</SliderRoot>
</template>
