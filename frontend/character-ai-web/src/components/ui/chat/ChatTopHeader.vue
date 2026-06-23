<script setup lang="ts">
import { Settings, ChevronLeft } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import type { Character } from "@/types/character";
import { useRouter } from "vue-router";
const router = useRouter();
const props = defineProps<{
	character: Character;
}>();
</script>

<template>
	<div class="border-b">
		<div
			class="grid w-full grid-cols-[48px_56px_1fr_48px] items-center gap-2 p-3.5"
		>
			<!-- Back -->
			<Button
				variant="ghost"
				size="icon"
				class="justify-self-center"
				as-child
				@click="router.back()"
			>
				<!-- <RouterLink to="/" , aria-label="`Back Home`"> -->
				<ChevronLeft class="size-5" />
				<!-- </RouterLink> -->
			</Button>

			<!-- Avatar -->
			<img
				:src="character.image"
				:alt="`${character.name} avatar`"
				class="size-12 rounded-lg object-cover"
			/>

			<!-- Name -->
			<span class="min-w-0 truncate text-lg font-semibold">
				{{ character.name }}
			</span>

			<!-- Menu -->

			<RouterLink
				:to="{
					name: 'character-settings',
					params: {
						characterId: character.id,
					},
				}"
				:aria-label="`Open ${character.name} settings`"
			>
				<Button variant="ghost" size="icon" class="justify-self-center">
					<Settings class="size-6!"
				/></Button>
			</RouterLink>
		</div>
	</div>
</template>
