<script setup lang="ts">
import { onUpdated, ref, onMounted, computed } from 'vue'
import type { SizeType } from 'ant-design-vue/es/config-provider'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import useSearchSuggestionStore from '@/store/modules/SearchSuggestionStore'
import { getSuggestionService, checkEngineAvailability } from '@/services/suggestionService/index'
import debounceRef from '@/utils/debounceRef'
import { useSystemStore } from '@/store/modules/SystemStore'
import { theme } from 'ant-design-vue'

const { useToken } = theme
const { token } = useToken()
const systemStore = useSystemStore()

const mainLayoutStore = useMainLayoutStore()
const suggestionStore = useSearchSuggestionStore()

const keyword = ref<string>('')
const selectedEngine = ref<string>('baidu')
const searchInputSize = ref<SizeType>('large')
// 阴影

const showShadow = ref(false)

// 定义 ref 来引用输入框
const searchInputRef = ref(null)

interface Engine {
    id: string
    name: string
    url: string
}

// 定义引擎列表，新增 available 属性
const engines: Array<Engine & { available: boolean }> = [
    { id: 'google', name: '谷歌', url: 'https://www.google.com/search?q=', available: true },
    { id: 'bing', name: '必应', url: 'https://www.bing.com/search?q=', available: true },
    { id: 'baidu', name: '百度', url: 'https://www.baidu.com/s?wd=', available: true }
]

// // 检测所有搜索引擎的可用性
// const checkEnginesAvailability = async () => {
//     for (const engine of engines) {
//         const available = await checkEngineAvailability(engine.id)
//         console.log(`${engine.name} 可用性：${available}`)
//         engine.available = available
//     }
// }
//
// // 在组件挂载完成后，自动聚焦输入框
// onMounted(async () => {
//     await checkEnginesAvailability()
// })

onUpdated(() => {
    // searchInputRef.value.focus()
})

// 如果输入框聚集，.dimmer 加上 .dim
const searchInputFocus = () => {
    showShadow.value = true
}

const searchInputBlur = () => {
    showShadow.value = false
}

const searchInputChange = debounceRef(async () => {
    await getSuggestionService(selectedEngine.value, keyword.value)
}, 200)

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

const handleScroll = (scrollPosition: number) => {
    let searchInputTop: number
    // 初始top 为 20 ，滚动到 200px 时，top 值从 20 减到 9
    if (scrollPosition <= 200) {
        searchInputTop = 20 - (scrollPosition / 200) * (20 - 9)
    } else {
        searchInputTop = 9
    }

    return searchInputTop
}

const themeVariables = computed(() => {
    return {
        '--colorBgContainer': token.value.colorBgContainer,
        '--bgOpacity': systemStore.bgOpacity,
        top: `${handleScroll(mainLayoutStore.scrollPosition)}%`
    }
})
</script>

<template>
    <div>
        <div class="dimmer" :class="{ dim: showShadow }"></div>
        <div class="searchBox" :style="themeVariables">
            <a-space-compact block :size="searchInputSize">
                <a-select v-model:value="selectedEngine" class="engine-select">
                    <a-select-option
                        v-for="(engine, key) in engines"
                        :key="key"
                        :value="engine.id"
                        :disabled="!engine.available"
                    >
                        {{ engine.name }}
                    </a-select-option>
                </a-select>
                <a-auto-complete
                    v-model:value="keyword"
                    :options="suggestionStore.suggestions"
                    @focus="searchInputFocus"
                    @blur="searchInputBlur"
                    @change="searchInputChange"
                    ref="searchInputRef"
                    :backfill="true"
                    @select="onSearch"
                    :defaultActiveFirstOption="false"
                    :defaultOpen="true"
                    style="width: 100%"
                >
                    <a-input-search
                        allow-clear
                        enter-button
                        :size="searchInputSize"
                        @search="onSearch"
                    >
                    </a-input-search>
                </a-auto-complete>
            </a-space-compact>
        </div>
    </div>
</template>

<style scoped lang="scss">
.dimmer {
    position: fixed;
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    pointer-events: none;
    transition: background-color 0.2s;
    background-color: transparent;
    z-index: 4;
}

.dimmer.dim {
    pointer-events: all;
    background-color: rgba(0, 0, 0, 0.6);
}

.searchBox {
    width: 50%;
    position: fixed;
    left: 0;
    right: 0;
    margin: 0 auto;
    top: 20%;
    z-index: 4;
    opacity: var(--bgOpacity);

    //:deep(.ant-select-selector, .ant-select) {
    //    opacity: 0.8 !important;
    //}
    //
    //:deep(.ant-input-group-addon) {
    //    opacity: 0.8;
    //}
    //
    //:deep(.ant-input-affix-wrapper) {
    //    opacity: 0.8;
    //}
}
</style>
