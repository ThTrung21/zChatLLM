export interface UserPersona {
	id: string;
	name: string;
	content: string;
	isDefault: boolean;
}

const personaStorageKey = "chatllm-user-personas";
const characterPersonaStorageKey = "chatllm-character-persona-selections";

function createId() {
	if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
		return crypto.randomUUID();
	}

	return `persona-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizePersona(input: Partial<UserPersona>): UserPersona | null {
	const name = typeof input.name === "string" ? input.name.trim() : "";
	const content =
		typeof input.content === "string" ? input.content.trim() : "";

	if (!name || !content) return null;

	return {
		id:
			typeof input.id === "string" && input.id.trim()
				? input.id
				: createId(),
		name,
		content,
		isDefault: Boolean(input.isDefault),
	};
}

function ensureSingleDefault(personas: UserPersona[]) {
	if (personas.length === 0) return [];

	let hasDefault = false;

	return personas.map((persona, index) => {
		if (persona.isDefault && !hasDefault) {
			hasDefault = true;
			return persona;
		}

		if (persona.isDefault) {
			return { ...persona, isDefault: false };
		}

		if (!hasDefault && index === 0) {
			hasDefault = true;
			return { ...persona, isDefault: true };
		}

		return persona;
	});
}

export function getSavedPersonas(): UserPersona[] {
	const raw = localStorage.getItem(personaStorageKey);
	if (!raw) return [];

	try {
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];

		const personas = parsed
			.map((persona) => normalizePersona(persona))
			.filter((persona): persona is UserPersona => persona !== null);

		return ensureSingleDefault(personas);
	} catch {
		return [];
	}
}

export function savePersonas(personas: UserPersona[]) {
	const normalized = ensureSingleDefault(personas);
	localStorage.setItem(personaStorageKey, JSON.stringify(normalized));
	reconcileCharacterPersonaSelections(normalized);
}

export function upsertPersona(
	personas: UserPersona[],
	input: Pick<UserPersona, "id" | "name" | "content">,
) {
	const normalized = normalizePersona(input);
	if (!normalized) return personas;

	const exists = personas.some((persona) => persona.id === normalized.id);

	const next = exists
		? personas.map((persona) =>
				persona.id === normalized.id
					? {
							...persona,
							name: normalized.name,
							content: normalized.content,
						}
					: persona,
			)
		: [...personas, { ...normalized, isDefault: personas.length === 0 }];

	return ensureSingleDefault(next);
}

export function deletePersona(personas: UserPersona[], personaId: string) {
	return ensureSingleDefault(
		personas.filter((persona) => persona.id !== personaId),
	);
}

export function setDefaultPersona(
	personas: UserPersona[],
	personaId: string,
) {
	return ensureSingleDefault(personas.map((persona) => ({
		...persona,
		isDefault: persona.id === personaId,
	})));
}

export function getPersonaPreview(content: string, wordCount = 10) {
	return content.split(/\s+/).filter(Boolean).slice(0, wordCount).join(" ");
}

function getCharacterPersonaSelections(): Record<string, string> {
	const raw = localStorage.getItem(characterPersonaStorageKey);
	if (!raw) return {};

	try {
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			return {};
		}

		return Object.entries(parsed).reduce<Record<string, string>>(
			(accumulator, [key, value]) => {
				if (
					typeof key === "string" &&
					key.trim().length > 0 &&
					typeof value === "string" &&
					value.trim().length > 0
				) {
					accumulator[key] = value;
				}

				return accumulator;
			},
			{},
		);
	} catch {
		return {};
	}
}

function saveCharacterPersonaSelections(selections: Record<string, string>) {
	localStorage.setItem(
		characterPersonaStorageKey,
		JSON.stringify(selections),
	);
}

function getDefaultPersona(personas: UserPersona[]) {
	return personas.find((persona) => persona.isDefault) ?? personas[0] ?? null;
}

function reconcileCharacterPersonaSelections(personas: UserPersona[]) {
	const selections = getCharacterPersonaSelections();
	const defaultPersona = getDefaultPersona(personas);
	const validIds = new Set(personas.map((persona) => persona.id));
	const nextSelections = Object.entries(selections).reduce<
		Record<string, string>
	>((accumulator, [characterId, personaId]) => {
		if (validIds.has(personaId)) {
			accumulator[characterId] = personaId;
		} else if (defaultPersona) {
			accumulator[characterId] = defaultPersona.id;
		}

		return accumulator;
	}, {});

	saveCharacterPersonaSelections(nextSelections);
}

export function ensureCharacterPersonaSelection(
	characterId: string,
	personas = getSavedPersonas(),
) {
	if (!characterId.trim()) return null;

	const selections = getCharacterPersonaSelections();
	const personaIds = new Set(personas.map((persona) => persona.id));
	const selectedId = selections[characterId];

	if (selectedId && personaIds.has(selectedId)) {
		return selectedId;
	}

	const defaultPersona = getDefaultPersona(personas);
	if (!defaultPersona) return null;

	const nextSelections = {
		...selections,
		[characterId]: defaultPersona.id,
	};
	saveCharacterPersonaSelections(nextSelections);
	return defaultPersona.id;
}

export function getSelectedPersonaForCharacter(
	characterId: string,
	personas = getSavedPersonas(),
) {
	const selectedId = ensureCharacterPersonaSelection(characterId, personas);
	return personas.find((persona) => persona.id === selectedId) ?? null;
}

export function selectPersonaForCharacter(
	characterId: string,
	personaId: string,
	personas = getSavedPersonas(),
) {
	if (!characterId.trim() || !personaId.trim()) return;

	const exists = personas.some((persona) => persona.id === personaId);
	if (!exists) return;

	const selections = getCharacterPersonaSelections();
	saveCharacterPersonaSelections({
		...selections,
		[characterId]: personaId,
	});
}

export function initializeCharacterPersonaSelections(
	characterIds: string[],
	personas = getSavedPersonas(),
) {
	if (!personas.length) return;

	for (const characterId of characterIds) {
		if (typeof characterId === "string" && characterId.trim()) {
			ensureCharacterPersonaSelection(characterId, personas);
		}
	}
}
