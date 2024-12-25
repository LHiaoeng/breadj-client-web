<script setup lang="ts">
import { onUpdated, ref, onMounted } from 'vue'
import type { SizeType } from 'ant-design-vue/es/config-provider'
import { onUnmounted } from 'vue-demi'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'

const mainLayoutStore = useMainLayoutStore()

const keyword = ref<string>('')
const selectedEngine = ref<string>('baidu')
const searchInputSize = ref<SizeType>('large')
// 阴影

const showShadow = ref(false)

// 定义 ref 来引用输入框
const searchInputRef = ref(null)

// 在组件挂载完成后，自动聚焦输入框
onMounted(() => {
    // searchInputRef.value.focus()
})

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
</script>

<template>
    <div>
        <div class="dimmer" :class="{ dim: showShadow }"></div>
        <div class="searchBox" :style="{ top: handleScroll(mainLayoutStore.scrollPosition) + '%' }">
            <a-input-search
                style="width: 100%"
                v-model:value="keyword"
                enter-button
                @search="onSearch"
                :size="searchInputSize"
                allow-clear
                ref="searchInputRef"
                @focus="searchInputFocus"
                @blur="searchInputBlur"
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
                            >{{ engine.name }}
                        </a-select-option>
                    </a-select>
                </template>
            </a-input-search>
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
    width: 760px;
    position: fixed;
    left: 0;
    right: 0;
    margin: 0 auto;
    top: 20%;
    z-index: 4;

    .engine-select {
        width: 100px;
    }

    :deep(.ant-select-selector) {
        background-color: #ffffff !important;
    }

    :deep(.ant-input-group-addon) {
        opacity: 0.8;
    }

    :deep(.ant-input-affix-wrapper) {
        opacity: 0.8;
    }
}
</style>
