<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"

import { getCharacter } from "@/data/characters"

const route = useRoute()
const character = computed(() => getCharacter(String(route.params.characterId)))
</script>

<template>
  <section class="mx-auto max-w-4xl px-8 py-12">
    <h1 class="text-2xl font-semibold">
      {{ character?.name ?? "Character" }} conversations
    </h1>
    <p class="mt-2 text-muted-foreground">All past conversations will appear here.</p>
  </section>
</template>
