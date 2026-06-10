<script setup lang="ts">
import { Moon, Sun } from "@lucide/vue";
import { ref } from "vue";

import { Button } from "@/components/ui/button";

defineOptions({
	inheritAttrs: false,
});

const themeStorageKey = "chatllm-theme";
const storedTheme = localStorage.getItem(themeStorageKey);
const isDark = ref(
	storedTheme
		? storedTheme === "dark"
		: window.matchMedia("(prefers-color-scheme: dark)").matches,
);

function applyTheme() {
	document.documentElement.classList.toggle("dark", isDark.value);
}

function toggleTheme() {
	isDark.value = !isDark.value;
	localStorage.setItem(themeStorageKey, isDark.value ? "dark" : "light");
	applyTheme();
}

applyTheme();
</script>

<template>
	<Button
		v-bind="$attrs"
		variant="ghost"
		size="icon"
		:aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
		:title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
		@click="toggleTheme"
	>
		<Sun v-if="isDark" class="size-4" />
		<Moon v-else class="size-4" />
	</Button>
</template>
