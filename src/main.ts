import { createApp } from 'vue'
import router from '@/router/index'
// import Antd from 'ant-design-vue'
import { createFromIconfontCN } from '@ant-design/icons-vue'
import App from './App.vue'
import store from './store'
import 'ant-design-vue/dist/reset.css'

const IconFont = createFromIconfontCN({
    scriptUrl: '//at.alicdn.com/t/c/font_4995671_wsa299gj3r8.js'
})

const app = createApp(App)

app.component('IconFont', IconFont)

app.use(router)
    .use(store)
    // .use(Antd)
    .mount('#app')
