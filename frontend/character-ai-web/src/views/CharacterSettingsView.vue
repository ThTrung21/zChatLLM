<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

import { getCharacter } from "@/data/characters";
import SettingTextArea from "@/components/ui/textarea/SettingTextArea.vue";

const route = useRoute();
const character = computed(() =>
	getCharacter(String(route.params.characterId)),
);
</script>

<template>
	<div v-if="character">
		<section class="mx-auto max-w-4xl px-8 py-6">
			<h1 class="text-2xl font-semibold">Model settings</h1>
			<div class="flex flex-col items-center my-4 gap-y-2">
				<img
					:src="character.image"
					:alt="`${character.name} avatar`"
					class="size-30 rounded-lg object-cover"
				/>
				<p class="mt-2 text-center font-semibold text-2xl">
					{{ character.name }}
				</p>
			</div>
			<div class=""></div>
			<div>
				<!-- character definition -->
				<h2 class="text-xl font-medium">Define Character</h2>
				<SettingTextArea
					v-model="character.description"
					description="Brief summary of the character."
					placeholder="Describe your character..."
					:rows="8"
				/>
			</div>
			<p class="mt-2 text-muted-foreground">
				Character settings will be built here.
			</p>
		</section>
	</div>
</template>
