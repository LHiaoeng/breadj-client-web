<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup
import { ref } from 'vue'
import type { Locale } from 'ant-design-vue/es/locale-provider'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { useSystemStore } from '@/store/modules/SystemStore'
import { initSysDictAsync } from '@/utils/dictUtil'

const locale = ref<Locale>(zhCN)

const systemStore = useSystemStore()

// 异步获取系统字典（非阻塞）
initSysDictAsync()
</script>

<template>
    <a-config-provider
        :locale="locale"
        :theme="{
            algorithm: systemStore.getAlgorithm,
            token: {
                colorPrimary: systemStore.colorPrimary
            }
        }"
    >
        <router-view />
    </a-config-provider>
</template>

<style lang="scss">
:root {
    --bg-color: rgba(34, 34, 34, 0.9);
}

html,
body {
    margin: 0;
    padding: 0;
    background-color: var(--bg-color);
    overflow: hidden;
    width: 100%;
    height: 100%;
}
</style>
