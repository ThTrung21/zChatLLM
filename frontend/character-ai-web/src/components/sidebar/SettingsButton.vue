<script setup lang="ts">
import { Settings } from "@lucide/vue"
</script>

<template>
  <RouterLink
    to="/settings"
    class="flex h-11 w-full items-center gap-3 rounded-lg border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
  >
    <Settings class="size-4" />
    Settings
  </RouterLink>
</template>
