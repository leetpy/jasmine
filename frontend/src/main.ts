import { createApp } from 'vue'
import 'tailwindcss/utilities.css'
import './styles/main.scss'
import router from './router'
import App from './App.vue'

createApp(App).use(router).mount('#app')
