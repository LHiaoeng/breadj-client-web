import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import HomeEntry from '@/views/home/HomeEntry.vue'
import { installAnalyticsTracking } from '@/services/analyticsTracking'

const reviewMode = import.meta.env.VITE_REVIEW_MODE === 'true'

// 定义路由
const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        name: 'Home',
        component: HomeEntry,
        meta: { analyticsPage: 'home' },
        props: (route) => ({ showNavigation: !reviewMode || route.query.mode === 'nav' })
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
        path: '/lol/mythic-shop',
        name: 'LolMythicShop',
        component: () => import('@/views/lol/mythicShop/index.vue'),
        meta: {
            title: '英雄联盟神话商店',
            analyticsPage: 'lol_mythic_shop'
        }
    },
    {
        path: '/lol/prestige-chroma-hub',
        name: 'LolPrestigeChromaHub',
        component: () => import('@/views/lol/prestigeChromaHub/index.vue'),
        meta: {
            title: '英雄联盟臻彩藏品',
            analyticsPage: 'lol_prestige_chroma_hub'
        }
    }
    // 可以根据需要添加更多路由
]

// 创建路由实例
const router = createRouter({
    history: createWebHistory(),
    routes
})

installAnalyticsTracking(router, {
    getStorage: () => window.localStorage,
    createId: () => crypto.randomUUID(),
    send: (event) => {
        fetch(`${import.meta.env.VITE_API_URL}/analytics/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
            keepalive: true
        }).catch(() => undefined)
    }
})

// 添加路由守卫来设置页面标题
router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.title) {
        document.title = `${to.meta.title} - ${import.meta.env.VITE_APP_TITLE}`
    }
    next()
})

export default router
