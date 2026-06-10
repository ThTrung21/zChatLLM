import { createRouter, createWebHistory } from "vue-router"

import ChatHistoryView from "@/views/ChatHistoryView.vue"
import ChatView from "@/views/ChatView.vue"
import CharacterSettingsView from "@/views/CharacterSettingsView.vue"
import HomeView from "@/views/HomeView.vue"
import SettingsView from "@/views/SettingsView.vue"

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/characters/:characterId/chats",
      name: "chat-history",
      component: ChatHistoryView,
    },
    {
      path: "/characters/:characterId/chats/:conversationId",
      name: "chat",
      component: ChatView,
    },
    {
      path: "/characters/:characterId/settings",
      name: "character-settings",
      component: CharacterSettingsView,
    },
    {
      path: "/settings",
      name: "settings",
      component: SettingsView,
    },
  ],
})

export default router
