<script setup lang="ts">
import { MessageCircleMore } from "@lucide/vue"
</script>

<template>
  <section class="flex min-h-screen items-center justify-center px-8 py-16">
    <div class="text-center">
      <span class="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-foreground">
        <MessageCircleMore class="size-7" />
      </span>
      <h1 class="mt-6 text-3xl font-semibold tracking-tight">Welcome to ChatLLM</h1>
      <p class="mt-3 text-base text-muted-foreground">
        Choose a character to start chatting.
      </p>
    </div>
  </section>
</template>
