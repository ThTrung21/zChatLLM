<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

import { getCharacter } from "@/data/characters";
import ChatTopHeader from "@/components/ui/chat/ChatTopHeader.vue";

const route = useRoute();
const character = computed(() =>
	getCharacter(String(route.params.characterId)),
);
</script>

<template>
	<div v-if="character">
		<ChatTopHeader v-if="character" :character="character" />
		<section class="mx-auto max-w-4xl px-8 py-12">
			<h1 class="text-2xl font-semibold">
				Chat with {{ character?.name ?? "Character" }}
			</h1>
			<p class="mt-2 text-muted-foreground">
				The conversation interface will be built here.
			</p>
		</section>
	</div>
	<div v-else>
		<h1 class="text-2xl font-semibold">Character not found</h1>
	</div>
</template>
