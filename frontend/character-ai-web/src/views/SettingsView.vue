<script setup lang="ts">
import {
	Check,
	SquareUserRound,
	MessageSquareText,
	ChevronRight,
	Palette,
} from "@lucide/vue";
import { ref } from "vue";
// import { Slider } from "@/components/npx shadcn-vue@latest init/slider";
import {
	getSavedThemeColor,
	saveThemeColor,
	themeColors,
	type ThemeColorId,
} from "@/lib/theme-color";

const selectedColor = ref<ThemeColorId>(getSavedThemeColor());

function selectThemeColor(colorId: ThemeColorId) {
	selectedColor.value = colorId;
	saveThemeColor(colorId);
}

import FontSizeSlider from "@/components/ui/slider/FontSizeSlider.vue";
import { saveChatFontSize } from "@/lib/chat-font";

const fontSize = ref(16);
</script>

<template>
	<section class="mx-auto w-full max-w-5xl px-2 py-6 sm:px-8 sm:py-6">
		<header>
			<h1 class="text-2xl font-semibold tracking-tight">Settings</h1>
			<p class="mt-2 text-sm text-muted-foreground">
				Customize your local ChatLLM experience.
			</p>
		</header>

		<div class="mt-8 overflow-hidden rounded-xl border bg-card p-4">
			<!--MARK: Theme color Section -->
			<section class="grid gap-6 p-5 sm:grid-cols-[1fr_1.35fr] sm:p-6">
				<div class="flex gap-3">
					<Palette
						class="mt-0.5 size-5 shrink-0 text-muted-foreground"
					/>
					<div>
						<h2 class="text-lg font-medium">Theme color</h2>
						<p class="mt-1 text-sm leading-6 text-muted-foreground">
							Used for AI replies, buttons, focus rings, and other
							accents.
						</p>
					</div>
				</div>

				<div>
					<div
						class="flex flex-wrap gap-3"
						role="radiogroup"
						aria-label="Theme color"
					>
						<button
							v-for="color in themeColors"
							:key="color.id"
							type="button"
							role="radio"
							:aria-checked="selectedColor === color.id"
							:aria-label="color.label"
							:title="color.label"
							class="relative flex size-9 items-center justify-center rounded-full border-2 border-transparent transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
							:class="{
								'border-foreground': selectedColor === color.id,
							}"
							:style="{ backgroundColor: color.preview }"
							@click="selectThemeColor(color.id)"
						>
							<Check
								v-if="selectedColor === color.id"
								class="size-4"
								:style="{ color: color.foreground }"
							/>
						</button>
					</div>

					<div class="mt-5 rounded-lg bg-muted p-4">
						<p
							class="text-xs font-medium uppercase tracking-wide text-muted-foreground"
						>
							Preview
						</p>
						<div class="mt-3 flex flex-col gap-4">
							<div
								style="font-size: var(--chat-font-size)"
								class="max-w-sm self-start rounded-2xl rounded-bl-sm bg-(--bot-reply) px-4 py-2.5 text-sm text-primary-foreground"
							>
								Hello, this is a preview of how the model reply
								looks like.
							</div>
							<div
								style="font-size: var(--chat-font-size)"
								class="max-w-sm self-end rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
							>
								Hello, this will be how your reply look like
								inside a chat.
							</div>
							<div
								style="font-size: var(--chat-font-size)"
								class="max-w-sm self-start rounded-2xl rounded-bl-sm bg-(--bot-reply) px-4 py-2.5 text-sm text-primary-foreground"
							>
								and this will be a short reply.
							</div>
						</div>
					</div>
				</div>
			</section>

			<div class="h-px bg-border" />

			<!--MARK: Font Setting Section -->
			<section class="grid gap-4 p-5 sm:grid-cols-[1fr_1.35fr] sm:p-6">
				<div class="flex gap-3">
					<MessageSquareText
						class="mt-0.5 size-5 shrink-0 text-muted-foreground"
					/>
					<div>
						<h2 class="text-lg font-medium">Chat display</h2>
						<p class="mt-1 text-sm leading-6 text-muted-foreground">
							Message spacing, text size, and chat appearance.
						</p>
					</div>
				</div>
				<div>
					<h3 class="font-medium text-base text-secondary-foreground">
						Font Size
					</h3>

					<FontSizeSlider
						v-model="fontSize"
						class="py-4"
						@update:model-value="saveChatFontSize"
					/>
					<p class="text-sm text-muted-foreground">
						More display options will be added here.
					</p>
				</div>
			</section>

			<div class="h-px bg-border" />
			<!-- MARK: User's Persona Settings -->
			<section class="grid gap-4 p-5 sm:grid-cols-[1fr_1.35fr] sm:p-6">
				<div class="flex gap-3">
					<SquareUserRound
						class="mt-0.5 size-5 shrink-0 text-muted-foreground"
					/>
					<div>
						<h2 class="text-lg font-medium">
							Manage your Personas
						</h2>
						<p class="mt-1 text-sm leading-6 text-muted-foreground">
							Manage your personas
						</p>
					</div>
				</div>
				<!-- this section can be add for memories, system prompt to build base for every character. -->
				<!-- <p class="text-sm text-muted-foreground"></p> -->
				<RouterLink
					to="/persona"
					class="flex h-11 w-50 items-center gap-3 rounded-lg border bg-primary px-3 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
				>
					<ChevronRight class="size-4" />
					<div class="w-px h-5 bg-primary-foreground" />
					Persona Settings
				</RouterLink>
			</section>

			<div class="h-px bg-border" />
		</div>
	</section>
</template>
