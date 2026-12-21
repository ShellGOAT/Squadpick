import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
// Die Ebenen stehen zuerst fest, damit Tailwind unsere Komponentenstile ergänzen kann.
import './assets/tailwind.css'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.mount('#app')
