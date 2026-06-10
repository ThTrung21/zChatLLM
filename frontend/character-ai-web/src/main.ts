import { createApp } from "vue"

import App from "./App.vue"
import { initializeThemeColor } from "./lib/theme-color"
import router from "./router"
import "./style.css"

initializeThemeColor()

createApp(App).use(router).mount("#app")
