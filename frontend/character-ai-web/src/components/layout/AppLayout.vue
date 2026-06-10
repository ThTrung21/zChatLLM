<script setup lang="ts">
import AppSidebar from "@/components/sidebar/AppSidebar.vue";
</script>

<template>
	<div class="flex min-h-screen bg-background text-foreground">
		<AppSidebar class="hidden lg:flex" />

		<main class="min-w-0 flex-1">
			<RouterView />
		</main>
	</div>
</template>
