<script setup lang="ts">
import {
	Settings,
	ChevronLeft,
	ScrollText,
	CirclePlus,
	CircleUserRound,
	SquareUserRound,
} from "@lucide/vue";

import { createConversation } from "@/api/chat";
import { Button } from "@/components/ui/button";
import { useCharacters } from "@/stores/characters";
import type { Character } from "@/types/character";
import { useRouter } from "vue-router";
import { ref } from "vue";
import {
	DropdownMenuRoot,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DropdownMenuPortal,
} from "reka-ui";

const router = useRouter();
const { loadDatabaseCharacters } = useCharacters();
const props = defineProps<{
	character: Character;
}>();
const creatingConversation = ref(false);

function goBack() {
	if (window.history.length > 1) {
		router.back();
	} else {
		router.push("/");
	}
}

async function handleCreateNewChat() {
	const confirmed = window.confirm(
		`Start a new chat with ${props.character.name}?`,
	);
	if (!confirmed || creatingConversation.value) return;

	if (props.character.source !== "database") {
		await router.push({
			name: "new-chat",
			params: {
				characterId: props.character.id,
			},
		});
		return;
	}

	creatingConversation.value = true;
	try {
		const conversation = await createConversation(props.character.id);
		await loadDatabaseCharacters(true);
		await router.push({
			name: "chat",
			params: {
				characterId: props.character.id,
				conversationId: conversation.id,
			},
		});
	} finally {
		creatingConversation.value = false;
	}
}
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
				@click="goBack"
			>
				<ChevronLeft class="size-5" />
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

			<DropdownMenuRoot>
				<DropdownMenuTrigger as-child>
					<Button
						variant="ghost"
						size="icon"
						class="justify-self-center"
					>
						<Settings class="size-6!" />
					</Button>
				</DropdownMenuTrigger>

				<DropdownMenuPortal>
					<DropdownMenuContent
						align="end"
						:side-offset="4"
						class="min-w-48 rounded-lg border bg-accent p-1 text-popover-foreground shadow-md"
					>
						<DropdownMenuItem
							as-child
							class="cursor-pointer rounded-md outline-none hover:bg-input focus:bg-input"
						>
							<RouterLink
								:to="{
									name: 'character-settings',
									params: {
										characterId: character.id,
									},
								}"
								class="flex items-center gap-3 px-2 py-1.5"
							>
								<div class="flex w-5 justify-center">
									<CircleUserRound class="size-4" />
								</div>

								<div class="flex-1">Character Settings</div>
							</RouterLink>
						</DropdownMenuItem>

						<DropdownMenuItem
							as-child
							class="cursor-pointer rounded-md outline-none hover:bg-input focus:bg-input"
						>
							<RouterLink
								:to="{
									name: 'chat-history',
									params: {
										characterId: character.id,
									},
								}"
								class="flex items-center gap-3 px-2 py-1.5"
							>
								<div class="flex w-5 justify-center">
									<ScrollText class="size-4" />
								</div>

								<div class="flex-1">View History</div>
							</RouterLink>
						</DropdownMenuItem>

						<DropdownMenuItem
							class="cursor-pointer rounded-md px-2 py-1.5 outline-none hover:bg-input focus:bg-input"
							@click="handleCreateNewChat"
						>
							<div class="flex items-center gap-3">
								<div class="flex w-5 justify-center">
									<CirclePlus class="size-4" />
								</div>

								<div class="flex-1">Create new chat</div>
							</div>
						</DropdownMenuItem>
						<DropdownMenuItem
							as-child
							class="cursor-pointer rounded-md outline-none hover:bg-input focus:bg-input"
						>
							<RouterLink
								:to="{
									name: 'chat-persona',
									params: {
										characterId: character.id,
									},
								}"
								class="flex items-center gap-3 px-2 py-1.5"
							>
								<div class="flex w-5 justify-center">
									<SquareUserRound class="size-4" />
								</div>

								<div class="flex-1">Persona Settings</div>
							</RouterLink>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenuPortal>
			</DropdownMenuRoot>
		</div>
	</div>
</template>
