<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Slider from "./Slider.vue";
import {
	fontSizes,
	getSavedChatFontSize,
	saveChatFontSize,
} from "@/lib/chat-font.ts";

const currentSize = ref(getSavedChatFontSize());

const sliderValue = computed({
	get: () => [fontSizes.indexOf(currentSize.value)],
	set: ([index]) => {
		currentSize.value = fontSizes[index];
	},
});

watch(currentSize, (size) => {
	saveChatFontSize(size);
});
</script>

<template>
	<div class="space-y-2">
		<Slider
			v-model="sliderValue"
			:min="0"
			:max="fontSizes.length - 1"
			:step="1"
		/>

		<div class="flex justify-between text-xs text-muted-foreground">
			<span v-for="size in fontSizes" :key="size">
				{{ size }}
			</span>
		</div>
	</div>
</template>
