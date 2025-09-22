import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/home/index.vue'

// 定义路由
const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        name: 'Home',
        component: Home
    },
    // {
    //     path: '/login',
    //     name: 'Login',
    //     component: () => import('@/views/login/index.vue'),
    //     meta: {
    //         title: '登录'
    //     }
    // },
    {
        path: '/lol/mythicShop',
        name: 'LolMythicShop',
        component: () => import('@/views/lol/mythicShop/indexV2.vue'),
        meta: {
            title: '英雄联盟神话商店'
        }
    }
    // 可以根据需要添加更多路由
]

// 创建路由实例
const router = createRouter({
    history: createWebHistory(),
    routes
})

// 添加路由守卫来设置页面标题
router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.title) {
        document.title = `${to.meta.title} - ${import.meta.env.VITE_APP_TITLE}`
    }
    next()
})

export default router
