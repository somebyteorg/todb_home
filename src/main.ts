import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import router from '@/router'
import App from '@/App.vue'

const app = createApp(App)
import 'nprogress/nprogress.css'
import './style.css'

const pinia = createPinia()
pinia.use(
  createPersistedState({
    key: (id) => `todb_store_${id}`,
  }),
)
app.use(pinia)

app.use(router)

app.mount('#app')
