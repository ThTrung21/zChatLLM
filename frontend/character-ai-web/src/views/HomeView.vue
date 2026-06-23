<script setup lang="ts">
import { Coffee } from "@lucide/vue";
import { onMounted } from "vue";

import MobileCharacterCard from "@/components/character/MobileCharacterCard.vue";
import { useCharacters } from "@/stores/characters";

const { characters, loadDatabaseCharacters } = useCharacters();

onMounted(loadDatabaseCharacters);
</script>

<template>
	<section
		class="flex min-h-screen items-center justify-center px-5 py-12 sm:px-8"
	>
		<div class="w-full max-w-xl">
			<div class="text-center">
				<span
					class="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-white"
				>
					<Coffee class="size-7" />
				</span>
				<h1 class="mt-6 text-3xl font-semibold tracking-tight">
					Welcome to ChatLLM lite.
				</h1>
				<p class="mt-3 text-base text-muted-foreground">
					Choose a character to start chatting.
				</p>
			</div>

			<div class="mt-10 grid gap-3 lg:hidden">
				<MobileCharacterCard
					v-for="character in characters"
					:key="character.id"
					:character="character"
				/>
			</div>
		</div>
	</section>
</template>
