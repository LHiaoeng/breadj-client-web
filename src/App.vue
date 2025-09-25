<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup
import { ref } from 'vue'
import type { Locale } from 'ant-design-vue/es/locale-provider'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { useSystemStore } from '@/store/modules/SystemStore'
import { getDictList } from '@/api/dict'
import useDictStore from '@/store/modules/DictStore'
import { dictConfig } from '@/config'
// import locale_zh from 'dayjs/locale/zh-cn'
// import dayjs from 'dayjs'

const locale = ref<Locale>(zhCN)

// dayjs.locale('zh-cn')

const systemStore = useSystemStore()
const dictStore = useDictStore()

// 获取系统字典
const getSysDictList = async () => {
    const dictCodes: string[] = Object.values(dictConfig).map((item) => item.code)
    const res = await getDictList({ dictCodes })
    const dictList = res.data
    dictStore.setSysDictList(dictList)
}

getSysDictList()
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
