<script setup lang="ts">
import AppSidebar from "@/components/sidebar/AppSidebar.vue";
</script>

<template>
	<div class="flex h-screen bg-background text-foreground">
		<AppSidebar class="hidden md:flex" />

		<main class="min-w-0 flex-1 overflow-y-auto">
			<RouterView />
		</main>
	</div>
</template>
