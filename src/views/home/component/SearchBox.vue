<script setup lang="ts">
import { onUpdated, ref, computed, watch } from 'vue'
import type { SizeType } from 'ant-design-vue/es/config-provider'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { useSystemStore } from '@/store/modules/SystemStore'
import useSearchSuggestionStore from '@/store/modules/SearchSuggestionStore'
import { getSuggestionService } from '@/services/suggestionService'
import debounceRef from '@/utils/debounceRef'
import { storeToRefs } from 'pinia'
import { searchEngines } from '@/views/home/homeSettingConfig'
import { GlobalOutlined } from '@ant-design/icons-vue'

const mainLayoutStore = useMainLayoutStore()
const systemStore = useSystemStore()
const suggestionStore = useSearchSuggestionStore()

const { isShowSearchComponent, scrollPosition } = storeToRefs(mainLayoutStore)
const { defaultSearchEngine } = storeToRefs(systemStore)

const keyword = ref<string>('')
const selectedEngine = ref<string>('')
const searchInputSize = ref<SizeType>('large')
const showShadow = ref(false)
const searchInputRef = ref(null)

// 监听默认搜索引擎的变化
watch(defaultSearchEngine, (newEngine) => {
    selectedEngine.value = newEngine
})

// 初始化时设置默认搜索引擎
selectedEngine.value = defaultSearchEngine.value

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

    const usrEngine = searchEngines.find((engine) => engine.id === selectedEngine.value)
    if (usrEngine) {
        const url = `${usrEngine.url}${searchValue}`
        window.open(url, '_blank') // 在新窗口打开搜索结果
    }
}

const handleScroll = (currentScrollPosition: number): number => {
    let searchInputTop: number
    // 初始top 为 20 ，滚动到 200px 时，top 值从 20 减到 9
    if (currentScrollPosition <= 200) {
        searchInputTop = 20 - (currentScrollPosition / 200) * (20 - 9)
    } else {
        searchInputTop = 9
    }

    return searchInputTop
}

const themeVariables = computed(() => {
    return {
        top: `${handleScroll(scrollPosition.value)}%`
    }
})
</script>

<template>
    <div class="searchBox-container" v-if="isShowSearchComponent">
        <div class="dimmer" :class="{ dim: showShadow }"></div>
        <div class="searchBox" :style="themeVariables">
            <a-space-compact block :size="searchInputSize">
                <a-select v-model:value="selectedEngine" class="engine-select">
                    <a-select-option
                        v-for="(engine, key) in searchEngines"
                        :key="key"
                        :value="engine.id"
                        :disabled="!engine.available"
                    >
                        <IconFont class="icon" v-if="engine.icon" :type="engine.icon" />
                        <GlobalOutlined class="icon" v-else />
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
.searchBox-container {
    max-height: 40px;

    .dimmer {
        position: fixed;
        width: 100%;
        height: 100%;
        inset: 0;
        pointer-events: none;
        transition: background-color 0.2s ease;
        background-color: transparent;
        z-index: $searchBox-zIndex;

        &.dim {
            pointer-events: all;
            background-color: rgba(0, 0, 0, 0.6);
        }
    }

    .searchBox {
        position: fixed;
        inset-inline: 0;
        width: var(--mainContentWidth);
        margin-inline: auto;
        top: 20%;
        z-index: $searchBox-zIndex;
        opacity: var(--bgOpacity);
        transform: translateY(0);
        // 添加过渡动画，使滚动时搜索框移动更平滑
        transition: top 0.2s ease-out, opacity 0.2s ease-out;

        .icon {
            margin-right: 2px;
        }
    }
}
</style>
