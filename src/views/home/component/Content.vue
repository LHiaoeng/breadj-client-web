<script setup lang="ts">
import { onUpdated, ref, onMounted, nextTick } from 'vue'
import type { SizeType } from 'ant-design-vue/es/config-provider'
import type { Dayjs } from 'dayjs'
import Website from '@/views/home/component/Website.vue'

const keyword = ref<string>('')
const selectedEngine = ref<string>('baidu')
const searchInputSize = ref<SizeType>('large')

// 定义 ref 来引用输入框
const searchInputRef = ref(null)

// 在组件挂载完成后，自动聚焦输入框
onMounted(() => {
    searchInputRef.value.focus()
})

onUpdated(() => {
    searchInputRef.value.focus()
})

interface Engine {
    id: string
    name: string
    url: string
}

const engines: Array<Engine> = [
    {
        id: 'google',
        name: '谷歌',
        url: 'https://www.google.com/search?q='
    },
    { id: 'bing', name: '必应', url: 'https://www.bing.com/search?q=' },
    { id: 'baidu', name: '百度', url: 'https://www.baidu.com/s?wd=' }
]

const onSearch = (searchValue: string, e: MouseEvent) => {
    if (e.type === 'click' && e.target instanceof HTMLInputElement) {
        return
    }

    const usrEngine = engines.find((engine) => engine.id === selectedEngine.value)

    if (usrEngine) {
        const url = `${usrEngine.url}${searchValue}`
        window.open(url, '_blank') // 在新窗口打开搜索结果
    }
}

const count = 1
const fakeDataUrl = `https://randomuser.me/api/?results=${count}&inc=name,gender,email,nat,picture&noinfo`

const initLoading = ref(true)
const loading = ref(false)
const data = ref([])
const list = ref([])
onMounted(() => {
    fetch(fakeDataUrl)
        .then((res) => res.json())
        .then((res) => {
            initLoading.value = false
            data.value = res.results
            list.value = res.results
        })
})
</script>

<template>
    <div>
        <a-space direction="vertical" style="width: 100%">
            <div class="searchBox">
                <a-input-search
                    style="width: 100%"
                    v-model:value="keyword"
                    enter-button
                    @search="onSearch"
                    :size="searchInputSize"
                    allow-clear
                    ref="searchInputRef"
                >
                    <template #addonBefore>
                        <a-select
                            v-model:value="selectedEngine"
                            :size="searchInputSize"
                            class="engine-select"
                        >
                            <a-select-option
                                v-for="(engine, key) in engines"
                                :key="key"
                                :value="engine.id"
                                >{{ engine.name }}</a-select-option
                            >
                        </a-select>
                    </template>
                </a-input-search>
            </div>
        </a-space>

        <a-flex class="navAndContent" vertical>
            <Website />
        </a-flex>
    </div>
</template>

<style scoped lang="scss">
.searchBox {
    padding: 0 30%;
    margin-top: 50px;

    .engine-select {
        width: 100px;
    }

    :deep(.ant-input-group-addon) {
        opacity: 0.2;
        background: white;
    }

    :deep(.ant-input-affix-wrapper) {
        opacity: 0.2;
    }
}

.navAndContent {
    padding: 0 20%;
    margin-top: 120px;
    position: relative;
    transition: background-color 0.4s ease-in-out 0s;
    --content-min-width: 750px;
}
</style>
