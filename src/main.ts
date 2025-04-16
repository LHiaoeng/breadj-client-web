import { createApp } from 'vue'
import router from '@/router/index'
// import Antd from 'ant-design-vue'
import App from './App.vue'
import store from './store'
import 'ant-design-vue/dist/reset.css'

const app = createApp(App)

app.use(router)
    .use(store)
    // .use(Antd)
    .mount('#app')
