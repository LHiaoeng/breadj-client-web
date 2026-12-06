<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SizeType } from 'antdv-next'
import { GlobalOutlined } from '@antdv-next/icons'
import { storeToRefs } from 'pinia'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { useSystemStore } from '@/store/modules/SystemStore'
import useSearchSuggestionStore from '@/store/modules/SearchSuggestionStore'
import { getSuggestionService } from '@/services/suggestionService'
import debounceRef from '@/utils/debounceRef'
import { searchEngines } from '@/views/home/homeSettingConfig'

const mainLayoutStore = useMainLayoutStore()
const systemStore = useSystemStore()
const suggestionStore = useSearchSuggestionStore()

const { isShowSearchComponent, scrollPosition } = storeToRefs(mainLayoutStore)
const { defaultSearchEngine } = storeToRefs(systemStore)

const keyword = ref<string>('')
const selectedEngine = ref<string>(defaultSearchEngine.value)
const searchInputSize = ref<SizeType>('large')
const showShadow = ref(false)
const searchInputRef = ref<{ blur?: () => void } | null>(null)

watch(defaultSearchEngine, (newEngine) => {
    selectedEngine.value = newEngine
})

const searchInputFocus = () => {
    showShadow.value = true
}

const searchInputBlur = () => {
    showShadow.value = false
}

const handleDimmerClick = () => {
    showShadow.value = false
    searchInputRef.value?.blur?.()
}

const searchInputChange = debounceRef(async () => {
    await getSuggestionService(selectedEngine.value, keyword.value)
}, 200)

const onSearch = (searchValue: string, e?: MouseEvent) => {
    if (e && e.type === 'click' && e.target instanceof HTMLInputElement) {
        return
    }

    const usrEngine = searchEngines.find((engine) => engine.id === selectedEngine.value)
    if (usrEngine) {
        const url = `${usrEngine.url}${encodeURIComponent(searchValue)}`
        window.open(url, '_blank')
    }
}

const scrollProgress = computed(() => Math.min(Math.max(scrollPosition.value, 0), 200) / 200)

const searchBoxStyle = computed(() => ({
    '--scroll-progress': String(scrollProgress.value)
}))
</script>

<template>
    <div v-if="isShowSearchComponent" class="searchBox-container">
        <div class="dimmer" :class="{ dim: showShadow }" @click="handleDimmerClick"></div>
        <div class="searchBox" :style="searchBoxStyle">
            <a-space-compact block :size="searchInputSize">
                <a-select
                    v-model:value="selectedEngine"
                    class="engine-select"
                    :popup-match-select-width="false"
                >
                    <a-select-option
                        v-for="engine in searchEngines"
                        :key="engine.id"
                        :value="engine.id"
                        :disabled="!engine.available"
                    >
                        <span class="engine-option">
                            <IconFont v-if="engine.icon" class="icon" :type="engine.icon" />
                            <GlobalOutlined v-else class="icon" />
                            <span class="engine-name">{{ engine.name }}</span>
                        </span>
                    </a-select-option>
                </a-select>
                <a-auto-complete
                    ref="searchInputRef"
                    v-model:value="keyword"
                    :options="suggestionStore.suggestions"
                    :backfill="true"
                    :default-active-first-option="false"
                    style="width: 100%"
                    @focus="searchInputFocus"
                    @blur="searchInputBlur"
                    @change="searchInputChange"
                    @select="onSearch"
                >
                    <a-input-search
                        allow-clear
                        enter-button
                        placeholder="搜索全网内容..."
                        :size="searchInputSize"
                        @search="onSearch"
                    />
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
        inset: 0;
        z-index: $searchBox-zIndex;
        width: 100%;
        height: 100%;
        background-color: transparent;
        transition: background-color 0.2s ease;
        pointer-events: none;

        &.dim {
            background-color: rgba(0, 0, 0, 0.55);
            pointer-events: all;
        }
    }

    .searchBox {
        position: fixed;
        inset-inline: 0;
        top: calc(
            clamp(72px, 18dvh, 180px) - (clamp(72px, 18dvh, 180px) - 64px) *
                var(--scroll-progress, 0)
        );
        z-index: $searchBox-zIndex;
        width: var(--mainContentWidth);
        margin-inline: auto;
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
        transform: translateY(0);
        opacity: var(--bgOpacity);
        transition: top 0.2s ease-out, opacity 0.2s ease-out;

        .engine-select {
            flex: 0 0 auto;
        }

        .engine-option {
            display: inline-flex;
            gap: 4px;
            align-items: center;
        }

        .icon {
            flex-shrink: 0;
        }
    }
}

@media (max-width: 767px) {
    .searchBox-container {
        .searchBox {
            top: calc(64px - 8px * var(--scroll-progress, 0));

            .engine-select {
                width: 58px;

                :deep(.ant-select-content),
                :deep(.ant-select-selection-item) {
                    padding-inline-end: 16px;

                    .engine-name {
                        display: none;
                    }
                }
            }
        }
    }
}
</style>
