import { createApp } from 'vue'
import router from '@/router/index'
// import Antd from 'ant-design-vue'
import { createFromIconfontCN } from '@ant-design/icons-vue'
import { websiteLogoIconfontUrl } from '@/config'
import App from './App.vue'
import store from './store'
import 'ant-design-vue/dist/reset.css'

const IconFont = createFromIconfontCN({
    scriptUrl: websiteLogoIconfontUrl
})

const app = createApp(App)

app.component('IconFont', IconFont)

app.use(router)
    .use(store)
    // .use(Antd)
    .mount('#app')
