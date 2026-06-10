<script setup lang="ts">
import type { Conversation } from "@/types/character"

defineProps<{
  characterId: string
  conversation: Conversation
}>()
</script>

<template>
  <RouterLink
    :to="{
      name: 'chat',
      params: {
        characterId,
        conversationId: conversation.id,
      },
    }"
    class="block truncate rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
  >
    {{ conversation.title }}
  </RouterLink>
</template>
