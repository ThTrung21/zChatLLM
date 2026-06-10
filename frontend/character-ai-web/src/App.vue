<script setup lang="ts">
import { ArrowRight, Bot, Code2, Layers3, Sparkles } from "@lucide/vue"

import { Button } from "@/components/ui/button"

const stack = [
  {
    name: "Vite",
    description: "Fast development and optimized production builds.",
    icon: Code2,
  },
  {
    name: "Vue",
    description: "Typed, component-driven user interfaces.",
    icon: Layers3,
  },
  {
    name: "shadcn-vue",
    description: "Accessible components owned by this codebase.",
    icon: Sparkles,
  },
]
</script>

<template>
  <main class="min-h-screen bg-background text-foreground">
    <div class="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 lg:px-8">
      <header class="flex items-center justify-between">
        <a href="/" class="flex items-center gap-2 font-semibold">
          <span class="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot class="size-5" />
          </span>
          ChatLLM
        </a>

        <Button variant="outline" size="sm">
          Get started
          <ArrowRight />
        </Button>
      </header>

      <section class="flex flex-1 flex-col justify-center py-20">
        <div class="max-w-3xl">
          <div class="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-sm text-muted-foreground">
            <Sparkles class="size-4 text-primary" />
            Frontend foundation ready
          </div>

          <h1 class="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
            Build the product, not the setup.
          </h1>
          <p class="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            A clean Vite and Vue workspace with Tailwind CSS, shadcn-vue conventions,
            and Lucide icons.
          </p>

          <div class="mt-8 flex flex-wrap gap-3">
            <Button size="lg">
              Start building
              <ArrowRight />
            </Button>
            <Button variant="outline" size="lg">Browse components</Button>
          </div>
        </div>

        <div class="mt-16 grid gap-4 md:grid-cols-3">
          <article
            v-for="item in stack"
            :key="item.name"
            class="rounded-xl border bg-card p-6 text-card-foreground shadow-sm"
          >
            <component :is="item.icon" class="mb-5 size-6 text-primary" />
            <h2 class="font-semibold">{{ item.name }}</h2>
            <p class="mt-2 text-sm leading-6 text-muted-foreground">
              {{ item.description }}
            </p>
          </article>
        </div>
      </section>
    </div>
  </main>
</template>
