import { createApp } from 'vue'
import router from '@/router/index'
// import Antd from 'ant-design-vue'
import { createFromIconfontCN } from '@ant-design/icons-vue'
import { websiteLogoIconfontUrl } from '@/config'
import { initSysDictAsync } from '@/utils/dictUtil'
import VueLazyLoad from 'vue3-lazyload'
import App from './App.vue'
import store from './store'
import 'ant-design-vue/dist/reset.css'

const IconFont = createFromIconfontCN({
    scriptUrl: websiteLogoIconfontUrl
})

const app = createApp(App)

app.component('IconFont', IconFont)

app.use(store)
    .use(router)
    .use(VueLazyLoad)
    // .use(Antd)
    .mount('#app')

// 在应用挂载后再初始化系统字典
// 异步初始化系统字典
initSysDictAsync()
