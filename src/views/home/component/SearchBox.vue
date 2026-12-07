<script setup lang="ts">
import { computed, h, ref, watch } from 'vue'
import type { SelectProps, SizeType } from 'antdv-next'
import { GlobalOutlined, SearchOutlined } from '@antdv-next/icons'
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
let skipNextEnterSearch = false

const engineMap = new Map(searchEngines.map((engine) => [engine.id, engine]))
const getEngineById = (id: unknown) => engineMap.get(String(id ?? ''))

const engineOptions: SelectProps['options'] = searchEngines.map((engine) => ({
    value: engine.id,
    label: engine.name,
    icon: engine.icon,
    disabled: !engine.available
}))

watch(defaultSearchEngine, (newEngine) => {
    if (newEngine && newEngine !== selectedEngine.value) {
        selectedEngine.value = newEngine
    }
})

const handleEngineChange: SelectProps['onChange'] = async (value) => {
    const nextEngine = String(value ?? '')
    if (!nextEngine) return

    if (nextEngine !== defaultSearchEngine.value) {
        systemStore.setDefaultSearchEngine(nextEngine)
    }

    if (keyword.value.trim()) {
        await getSuggestionService(nextEngine, keyword.value)
    } else {
        suggestionStore.setSuggestions([])
    }
}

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
    if (!keyword.value.trim()) {
        suggestionStore.setSuggestions([])
        return
    }
    await getSuggestionService(selectedEngine.value, keyword.value)
}, 200)

const handleClear = () => {
    suggestionStore.setSuggestions([])
}

const onSearch = (searchValue: string) => {
    const usrEngine = getEngineById(selectedEngine.value)
    if (usrEngine) {
        const url = `${usrEngine.url}${encodeURIComponent(searchValue ?? '')}`
        window.open(url, '_blank')
    }
}

const handleSelect = (value: string) => {
    skipNextEnterSearch = true
    queueMicrotask(() => {
        skipNextEnterSearch = false
    })
    onSearch(String(value ?? ''))
}

const handleKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.isComposing) return
    if (skipNextEnterSearch) {
        skipNextEnterSearch = false
        return
    }
    onSearch(keyword.value)
}

const scrollProgress = computed(() => Math.min(Math.max(scrollPosition.value, 0), 200) / 200)
const isScrolled = computed(() => scrollProgress.value > 0.35)

const searchBoxStyle = computed(() => ({
    '--scroll-progress': String(scrollProgress.value)
}))
</script>

<template>
    <div v-if="isShowSearchComponent" class="searchBox-container">
        <div class="dimmer" :class="{ dim: showShadow }" @click="handleDimmerClick"></div>
        <div class="searchBox" :class="{ 'is-scrolled': isScrolled }" :style="searchBoxStyle">
            <a-space-compact block :size="searchInputSize">
                <a-select
                    v-model:value="selectedEngine"
                    class="engine-select"
                    :options="engineOptions"
                    :classes="{ popup: { root: 'engine-select-popup' } }"
                    :popup-match-select-width="false"
                    @change="handleEngineChange"
                >
                    <template #labelRender="{ value, label }">
                        <span class="engine-option">
                            <IconFont
                                v-if="getEngineById(value)?.icon"
                                class="icon"
                                :type="getEngineById(value)!.icon!"
                            />
                            <GlobalOutlined v-else class="icon" />
                            <span class="engine-name">{{
                                getEngineById(value)?.name ?? label
                            }}</span>
                        </span>
                    </template>
                    <template #optionRender="{ option }">
                        <span class="engine-option">
                            <IconFont
                                v-if="getEngineById(option.value)?.icon"
                                class="icon"
                                :type="getEngineById(option.value)!.icon!"
                            />
                            <GlobalOutlined v-else class="icon" />
                            <span class="engine-name">{{
                                getEngineById(option.value)?.name ?? option.label
                            }}</span>
                        </span>
                    </template>
                </a-select>
                <a-auto-complete
                    ref="searchInputRef"
                    v-model:value="keyword"
                    class="search-auto-complete"
                    placeholder="搜索全网内容..."
                    allow-clear
                    :options="suggestionStore.suggestions"
                    :backfill="true"
                    :default-active-first-option="false"
                    @focus="searchInputFocus"
                    @blur="searchInputBlur"
                    @change="searchInputChange"
                    @clear="handleClear"
                    @select="handleSelect"
                    @keydown="handleKeydown"
                />
                <a-button
                    type="primary"
                    class="search-submit-btn"
                    :icon="h(SearchOutlined)"
                    aria-label="搜索"
                    @click="onSearch(keyword)"
                />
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
        transition: top 0.2s ease-out, opacity 0.2s ease-out, box-shadow 0.25s ease-out;

        &.is-scrolled {
            box-shadow: 0 12px 28px -4px rgba(0, 0, 0, 0.28), 0 4px 10px -2px rgba(0, 0, 0, 0.16);
        }

        .engine-select {
            flex: 0 0 auto;
        }

        .search-auto-complete {
            flex: 1;
            min-width: 0;
        }

        .search-submit-btn {
            flex: 0 0 auto;
        }

        .engine-option {
            display: flex;
            gap: calc(var(--marginXS, 8) * 1px);
            align-items: center;
            line-height: inherit;
        }

        .icon {
            flex-shrink: 0;
        }
    }
}

:global(.engine-select-popup .engine-option) {
    display: inline-flex;
    gap: calc(var(--marginXS, 8) * 1px);
    align-items: center;
}

:global(.engine-select-popup .engine-option .icon) {
    flex-shrink: 0;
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

                    .engine-option {
                        gap: 0;
                    }

                    .engine-name {
                        display: none;
                    }
                }
            }
        }
    }
}
</style>
