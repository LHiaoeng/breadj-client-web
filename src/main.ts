import { createApp } from 'vue'
import router from '@/router/index'
// import Antd from 'antdv-next'
import IconFont from '@/components/common/IconFont'
import { initSysDictAsync } from '@/utils/dictUtil'
import VueLazyLoad from 'vue3-lazyload'
import App from './App.vue'
import store from './store'
import 'antdv-next/dist/reset.css'

const app = createApp(App)

app.component('IconFont', IconFont)

app.use(store)
    .use(router)
    .use(VueLazyLoad, {})
    // .use(Antd)
    .mount('#app')

// 在应用挂载后再初始化系统字典
// 异步初始化系统字典
initSysDictAsync()
