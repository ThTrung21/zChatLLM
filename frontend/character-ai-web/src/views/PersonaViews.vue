<script setup lang="ts">
import {
	CircleCheck,
	Ellipsis,
	Pencil,
	ScanSearch,
	SquarePen,
	Star,
	Trash2,
	UserRound,
	X,
} from "@lucide/vue";
import {
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuPortal,
	DropdownMenuRoot,
	DropdownMenuTrigger,
} from "reka-ui";
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";

import { Button } from "@/components/ui/button";
import {
	deletePersona,
	ensureCharacterPersonaSelection,
	getPersonaPreview,
	getSavedPersonas,
	getSelectedPersonaForCharacter,
	savePersonas,
	selectPersonaForCharacter,
	setDefaultPersona,
	upsertPersona,
	type UserPersona,
} from "@/lib/personas";
import { useCharacters } from "@/stores/characters";

const personas = ref<UserPersona[]>(getSavedPersonas());
const route = useRoute();
const { getCharacter, loadDatabaseCharacters } = useCharacters();

const isModalOpen = ref(false);
const editingPersonaId = ref<string | null>(null);
const form = reactive({
	name: "",
	content: "",
});

const characterId = computed(() =>
	typeof route.params.characterId === "string"
		? route.params.characterId
		: "",
);
const isCharacterContext = computed(() => Boolean(characterId.value));
const activeCharacter = computed(() =>
	characterId.value ? getCharacter(characterId.value) : undefined,
);
const selectedPersonaId = computed(() =>
	isCharacterContext.value
		? ensureCharacterPersonaSelection(characterId.value, personas.value)
		: null,
);
const modalTitle = computed(() =>
	editingPersonaId.value ? "Edit persona" : "Create persona",
);

const pageTitle = computed(() =>
	isCharacterContext.value ? "Select persona" : "Persona",
);

const pageDescription = computed(() =>
	isCharacterContext.value
		? `Choose which user persona ${activeCharacter.value?.name ?? "this character"} should use in chat replies.`
		: "Manage the roleplay personas you want the bot to use while replying.",
);

function resetForm() {
	form.name = "";
	form.content = "";
	editingPersonaId.value = null;
}

function openCreateModal() {
	resetForm();
	isModalOpen.value = true;
}

function openEditModal(persona: UserPersona) {
	editingPersonaId.value = persona.id;
	form.name = persona.name;
	form.content = persona.content;
	isModalOpen.value = true;
}

function closeModal() {
	isModalOpen.value = false;
	resetForm();
}

function persist(nextPersonas: UserPersona[]) {
	personas.value = nextPersonas;
	savePersonas(nextPersonas);
}

function savePersona() {
	const nextPersonas = upsertPersona(personas.value, {
		id: editingPersonaId.value ?? "",
		name: form.name,
		content: form.content,
	});

	persist(nextPersonas);
	closeModal();
}

function handleDelete(persona: UserPersona) {
	const confirmed = window.confirm(`Delete the persona "${persona.name}"?`);
	if (!confirmed) return;

	persist(deletePersona(personas.value, persona.id));
}

function handleSetDefault(persona: UserPersona) {
	if (persona.isDefault) return;
	persist(setDefaultPersona(personas.value, persona.id));
}

function handleSelectPersona(persona: UserPersona) {
	if (!isCharacterContext.value || !characterId.value) return;
	if (selectedPersonaId.value === persona.id) return;

	selectPersonaForCharacter(characterId.value, persona.id, personas.value);
	personas.value = [...personas.value];
}

function isPersonaHighlighted(persona: UserPersona) {
	if (isCharacterContext.value) {
		return selectedPersonaId.value === persona.id;
	}

	return persona.isDefault;
}

onMounted(async () => {
	if (isCharacterContext.value) {
		await loadDatabaseCharacters();
	}

	const selectedPersona = isCharacterContext.value
		? getSelectedPersonaForCharacter(characterId.value, personas.value)
		: null;
	if (selectedPersona) {
		personas.value = [...personas.value];
	}
});
</script>

<template>
	<section class="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8">
		<header
			class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
		>
			<div>
				<h1 class="text-2xl font-semibold tracking-tight">
					{{ pageTitle }}
				</h1>
				<p class="mt-2 max-w-2xl text-sm text-muted-foreground">
					{{ pageDescription }}
				</p>
			</div>

			<Button
				type="button"
				class="gap-2 self-start"
				@click="openCreateModal"
			>
				<SquarePen class="size-4" />
				New persona
			</Button>
		</header>

		<div class="mt-8">
			<div
				v-if="personas.length === 0"
				class="rounded-xl border border-dashed bg-card px-6 py-10 text-center"
			>
				<div
					class="mx-auto flex size-12 items-center justify-center rounded-full bg-muted"
				>
					<UserRound class="size-5 text-muted-foreground" />
				</div>
				<h2 class="mt-4 text-lg font-medium">No personas yet</h2>
				<p class="mt-2 text-sm text-muted-foreground">
					Create one so you can quickly switch the user's roleplay
					context.
				</p>
				<Button
					type="button"
					class="mt-5 gap-2"
					@click="openCreateModal"
				>
					<SquarePen class="size-4" />
					Create persona
				</Button>
			</div>

			<div v-else class="space-y-3">
				<article
					v-for="persona in personas"
					:key="persona.id"
					class="rounded-xl border bg-card p-4 shadow-xs transition-colors"
					:class="
						isPersonaHighlighted(persona)
							? 'border-primary/50 bg-primary/5'
							: ''
					"
				>
					<div class="flex items-start gap-3">
						<div
							class="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted"
						>
							<UserRound class="size-5 text-muted-foreground" />
						</div>

						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-2">
								<h2 class="truncate text-base font-semibold">
									{{ persona.name }}
								</h2>
								<span
									v-if="
										isCharacterContext
											? selectedPersonaId === persona.id
											: persona.isDefault
									"
									class="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary"
								>
									<CircleCheck class="size-3.5" />
									{{
										isCharacterContext
											? "Selected"
											: "Default"
									}}
								</span>
							</div>

							<p class="mt-1 text-sm text-muted-foreground">
								{{ getPersonaPreview(persona.content) }}
								<span
									v-if="
										persona.content.trim().split(/\s+/)
											.length > 10
									"
								>
									...
								</span>
							</p>
						</div>

						<DropdownMenuRoot>
							<DropdownMenuTrigger as-child>
								<Button
									variant="ghost"
									size="icon"
									class="size-9 shrink-0"
									:aria-label="`Open actions for ${persona.name}`"
								>
									<Ellipsis class="size-4" />
								</Button>
							</DropdownMenuTrigger>

							<DropdownMenuPortal>
								<DropdownMenuContent
									align="end"
									:side-offset="6"
									class="min-w-48 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
								>
									<DropdownMenuItem
										v-if="isCharacterContext"
										class="cursor-pointer rounded-md px-2 py-1.5 outline-none hover:bg-accent focus:bg-accent"
										@click="handleSelectPersona(persona)"
									>
										<div class="flex items-center gap-3">
											<ScanSearch class="size-4" />
											<span>Select persona</span>
										</div>
									</DropdownMenuItem>

									<DropdownMenuItem
										class="cursor-pointer rounded-md px-2 py-1.5 outline-none hover:bg-input focus:bg-input"
										@click="openEditModal(persona)"
									>
										<div class="flex items-center gap-3">
											<Pencil class="size-4" />
											<span>Edit persona</span>
										</div>
									</DropdownMenuItem>

									<DropdownMenuItem
										class="cursor-pointer rounded-md px-2 py-1.5 outline-none hover:bg-accent focus:bg-accent"
										@click="handleSetDefault(persona)"
									>
										<div class="flex items-center gap-3">
											<Star class="size-4" />
											<span>Set as default</span>
										</div>
									</DropdownMenuItem>

									<DropdownMenuItem
										class="cursor-pointer rounded-md px-2 py-1.5 text-destructive outline-none hover:bg-destructive/10 focus:bg-destructive/10"
										@click="handleDelete(persona)"
									>
										<div class="flex items-center gap-3">
											<Trash2 class="size-4" />
											<span>Delete persona</span>
										</div>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenuPortal>
						</DropdownMenuRoot>
					</div>
				</article>
			</div>
		</div>
	</section>

	<div
		v-if="isModalOpen"
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
		@click.self="closeModal"
	>
		<div class="w-full max-w-2xl rounded-xl border bg-background shadow-xl">
			<div
				class="flex items-start justify-between gap-4 border-b px-5 py-4"
			>
				<div>
					<h2 class="text-lg font-semibold">{{ modalTitle }}</h2>
					<p class="mt-1 text-sm text-muted-foreground">
						Update the persona name and the roleplay description
						used for replies.
					</p>
				</div>

				<Button
					variant="ghost"
					size="icon"
					class="size-9"
					@click="closeModal"
				>
					<X class="size-4" />
				</Button>
			</div>

			<form class="space-y-5 px-5 py-5" @submit.prevent="savePersona">
				<label class="block space-y-2 text-sm font-medium">
					<span>Persona name</span>
					<input
						v-model="form.name"
						required
						maxlength="80"
						placeholder="Example: Helpful mentor"
						class="w-full rounded-lg border bg-background px-3 py-2 font-normal outline-none ring-0 transition focus:border-primary"
					/>
				</label>

				<label class="block space-y-2 text-sm font-medium">
					<span>Persona description</span>
					<textarea
						v-model="form.content"
						required
						rows="10"
						maxlength="4000"
						placeholder="Describe what the user is roleplaying as, how they should sound, and any relevant context the bot should remember."
						class="w-full resize-y rounded-lg border bg-background px-3 py-2 font-normal outline-none ring-0 transition focus:border-primary"
					/>
				</label>

				<div
					class="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end"
				>
					<Button type="button" variant="outline" @click="closeModal">
						Cancel
					</Button>
					<Button
						type="submit"
						:disabled="!form.name.trim() || !form.content.trim()"
					>
						Save persona
					</Button>
				</div>
			</form>
		</div>
	</div>
</template>
