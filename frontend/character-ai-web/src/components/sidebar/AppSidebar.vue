<script setup lang="ts">
import { Coffee } from "@lucide/vue";
import { onMounted } from "vue";

import CharacterSection from "@/components/sidebar/CharacterSection.vue";
import SettingsButton from "@/components/sidebar/SettingsButton.vue";
import ThemeToggle from "@/components/sidebar/ThemeToggle.vue";
import { useCharacters } from "@/stores/characters";

const { characters, databaseError, loadDatabaseCharacters } = useCharacters();

onMounted(loadDatabaseCharacters);
</script>

<template>
	<aside class="flex h-screen w-80 shrink-0 flex-col border-r bg-card">
		<header class="flex h-16 shrink-0 items-center gap-3 border-b px-5">
			<RouterLink
				to="/"
				class="flex min-w-0 items-center gap-3 font-semibold"
			>
				<span
					class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
				>
					<Coffee class="size-5" />
				</span>
				<span>ChatLLM</span>
			</RouterLink>

			<ThemeToggle class="ml-auto" />
		</header>

		<div class="min-h-0 flex-1 overflow-y-auto px-3 py-4">
			<div
				v-if="databaseError"
				class="mb-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
			>
				<p>{{ databaseError }}</p>
				<button
					type="button"
					class="mt-2 font-semibold underline"
					@click="loadDatabaseCharacters(true)"
				>
					Retry backend
				</button>
			</div>

			<p
				class="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
			>
				Characters
			</p>

			<div class="space-y-3">
				<CharacterSection
					v-for="character in characters"
					:key="character.id"
					:character="character"
				/>
			</div>
		</div>

		<div class="shrink-0 border-t p-3">
			<SettingsButton />
		</div>
	</aside>
</template>
