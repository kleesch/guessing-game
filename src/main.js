import { createApp } from 'vue'
import { Quasar, Dialog, Dark } from 'quasar'

// Import icon libraries
import '@quasar/extras/material-icons/material-icons.css'

// Import Quasar css
import 'quasar/src/css/index.sass'

import './assets/main.css'

import App from './App.vue'

const myApp = createApp(App)

myApp.use(Quasar, {
  plugins: {
    Dialog,
    Dark
  }
})

// Set dark mode
Dark.set(true)

myApp.mount('#app')
