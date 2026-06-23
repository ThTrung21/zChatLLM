<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";

import { fetchCharacter, updateCharacter } from "@/api/chat";
import { Button } from "@/components/ui/button";
import SettingTextArea from "@/components/ui/textarea/SettingTextArea.vue";
import { useCharacters } from "@/stores/characters";
import type { CharacterUpdatePayload } from "@/types/character";
import { ChevronLeft } from "@lucide/vue";
const route = useRoute();
const { getCharacter, loadDatabaseCharacters } = useCharacters();

const characterId = computed(() => String(route.params.characterId));
const character = computed(() => getCharacter(characterId.value));
const isDatabaseCharacter = computed(
	() => character.value?.source === "database",
);

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);

const form = reactive({
	name: "",
	description: "",
	imageUrl: "",
	persona: "",
	scenario: "",
	speakingStyle: "",
	exampleDialogue: "",
	greeting: "",
	advancedPrompt: "",
});

function optionalValue(value: string): string | null {
	const trimmed = value.trim();
	return trimmed || null;
}

async function loadCharacterSettings() {
	loading.value = true;
	errorMessage.value = null;
	successMessage.value = null;

	await loadDatabaseCharacters();
	const summary = getCharacter(characterId.value);
	if (!summary) {
		errorMessage.value = "Character not found";
		loading.value = false;
		return;
	}

	if (summary.source !== "database") {
		form.name = summary.name;
		form.description = summary.description ?? "";
		form.imageUrl = summary.image;
		loading.value = false;
		return;
	}

	try {
		const data = await fetchCharacter(characterId.value);
		form.name = data.name;
		form.description = data.description ?? "";
		form.imageUrl = data.image_url ?? "";
		form.persona = data.persona;
		form.scenario = data.scenario ?? "";
		form.speakingStyle = data.speaking_style ?? "";
		form.exampleDialogue = data.example_dialogue ?? "";
		form.greeting = data.greeting;
		form.advancedPrompt = data.advanced_prompt ?? "";
	} catch (error) {
		errorMessage.value =
			error instanceof Error ? error.message : "Could not load character";
	} finally {
		loading.value = false;
	}
}

async function saveSettings() {
	if (!isDatabaseCharacter.value || saving.value) return;

	const payload: CharacterUpdatePayload = {
		name: form.name.trim(),
		description: optionalValue(form.description),
		image_url: optionalValue(form.imageUrl),
		persona: form.persona.trim(),
		scenario: optionalValue(form.scenario),
		speaking_style: optionalValue(form.speakingStyle),
		example_dialogue: optionalValue(form.exampleDialogue),
		greeting: form.greeting.trim(),
		advanced_prompt: optionalValue(form.advancedPrompt),
	};

	saving.value = true;
	errorMessage.value = null;
	successMessage.value = null;
	try {
		await updateCharacter(characterId.value, payload);
		await loadDatabaseCharacters(true);
		successMessage.value = "Character settings saved.";
	} catch (error) {
		errorMessage.value =
			error instanceof Error ? error.message : "Could not save character";
	} finally {
		saving.value = false;
	}
}

watch(characterId, loadCharacterSettings, { immediate: true });
</script>

<template>
	<section class="mx-auto max-w-4xl px-5 py-8 md:px-8">
		<p v-if="loading" class="text-muted-foreground">Loading character...</p>

		<div v-else-if="character">
			<div class="flex items-center gap-4 border-b pb-6">
				<Button
					variant="ghost"
					size="icon"
					as-child
					@click="$router.back()"
				>
					<ChevronLeft class="size-5" />
				</Button>

				<img
					:src="form.imageUrl || character.image"
					:alt="`${form.name || character.name} avatar`"
					class="size-20 rounded-xl object-cover"
				/>
				<div>
					<h1 class="text-2xl font-semibold">Character settings</h1>
					<p class="mt-1 text-muted-foreground">
						{{ form.name || character.name }}
					</p>
				</div>
			</div>

			<p
				v-if="!isDatabaseCharacter"
				class="mt-6 rounded-lg border bg-muted p-3 text-sm text-muted-foreground"
			>
				Stock characters are temporary demo data and are read-only.
			</p>

			<form class="mt-6 space-y-6" @submit.prevent="saveSettings">
				<div class="grid gap-5 md:grid-cols-2">
					<label class="space-y-2 text-sm font-medium">
						<span>Name</span>
						<input
							v-model="form.name"
							required
							maxlength="100"
							:disabled="!isDatabaseCharacter"
							class="w-full rounded-md border bg-muted px-3 py-2 font-normal"
						/>
					</label>

					<label class="space-y-2 text-sm font-medium">
						<span>Image URL</span>
						<input
							v-model="form.imageUrl"
							maxlength="500"
							:disabled="!isDatabaseCharacter"
							placeholder="Optional"
							class="w-full rounded-md border bg-muted px-3 py-2 font-normal"
						/>
					</label>
				</div>

				<SettingTextArea
					v-model="form.description"
					description="Short user-facing summary shown on character cards."
					placeholder="Describe the character briefly..."
					:rows="3"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.persona"
					description="Core identity, temperament, motivations, and relevant background."
					placeholder="Define who the character is..."
					:rows="7"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.scenario"
					description="Default setting used when a conversation has no specific scenario."
					placeholder="Optional default scenario..."
					:rows="4"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.speakingStyle"
					description="Tone, vocabulary, mannerisms, and typical response length."
					placeholder="Describe how the character speaks..."
					:rows="4"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.exampleDialogue"
					description="A few short exchanges that demonstrate the intended voice."
					placeholder="User: ...\nCharacter: ..."
					:rows="6"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.greeting"
					description="Opening assistant message for newly created conversations."
					placeholder="Write the character's greeting..."
					:rows="4"
					:disabled="!isDatabaseCharacter"
				/>

				<SettingTextArea
					v-model="form.advancedPrompt"
					description="Optional additional roleplay instructions for advanced control."
					placeholder="Optional advanced instructions..."
					:rows="5"
					:disabled="!isDatabaseCharacter"
				/>

				<p
					v-if="errorMessage"
					role="alert"
					class="text-sm text-destructive"
				>
					{{ errorMessage }}
				</p>
				<p v-if="successMessage" class="text-sm text-green-600">
					{{ successMessage }}
				</p>

				<Button
					v-if="isDatabaseCharacter"
					type="submit"
					:disabled="
						saving ||
						!form.name.trim() ||
						!form.persona.trim() ||
						!form.greeting.trim()
					"
				>
					{{ saving ? "Saving..." : "Save changes" }}
				</Button>
			</form>
		</div>

		<div v-else>
			<h1 class="text-2xl font-semibold">Character not found</h1>
			<p v-if="errorMessage" class="mt-2 text-destructive">
				{{ errorMessage }}
			</p>
		</div>
	</section>
</template>
