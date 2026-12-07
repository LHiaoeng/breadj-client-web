<script setup lang="ts">
import { computed } from 'vue'
import { RedoOutlined } from '@antdv-next/icons'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import type { PrestigeChromaHubState } from '@/store/modules/PrestigeChromaHubStore'
import LogoSvg from '@/components/common/LogoSvg.vue'

interface Props {
    inDrawer?: boolean
}

defineProps<Props>()

const prestigeChromaStore = usePrestigeChromaHubStore()

const sortOptions: Array<{ label: string; value: PrestigeChromaHubState['sortType'] }> = [
    { label: '发布时间由新到旧', value: 'new' },
    { label: '发布时间由旧到新', value: 'old' },
    { label: '英雄臻彩数量 ↓', value: 'heroDesc' },
    { label: '英雄臻彩数量 ↑', value: 'heroAsc' },
    { label: '按英雄 ID ↑', value: 'heroIdAsc' },
    { label: '按英雄 ID ↓', value: 'heroIdDesc' },
    { label: '皮肤系列数量 ↓', value: 'skinLineDesc' },
    { label: '皮肤系列数量 ↑', value: 'skinLineAsc' },
    { label: '皮肤宇宙数量 ↓', value: 'universeDesc' },
    { label: '皮肤宇宙数量 ↑', value: 'universeAsc' }
]

const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

const currentSortType = computed<PrestigeChromaHubState['sortType']>({
    get: () => prestigeChromaStore.sortType,
    set: (val) => {
        prestigeChromaStore.setSortType(val)
        scrollToTop()
    }
})

const searchKeyword = computed<string>({
    get: () => prestigeChromaStore.searchKeyword,
    set: (val) => {
        prestigeChromaStore.setSearchKeyword(val)
        scrollToTop()
    }
})

const newChromaOnly = computed<boolean>({
    get: () => prestigeChromaStore.newChromaOnly,
    set: (val) => {
        prestigeChromaStore.setNewChromaOnly(val)
        scrollToTop()
    }
})

const selectedCids = computed(() => prestigeChromaStore.selectedCids)

const categoryOptionsWithCount = computed(() =>
    prestigeChromaStore.categoryOptions.map((option) => ({
        ...option,
        count: prestigeChromaStore.prestigeChromas.filter((chroma) => chroma.cid === option.value)
            .length
    }))
)

const totalCount = computed(() => prestigeChromaStore.prestigeChromas.length)
const filteredCount = computed(() => prestigeChromaStore.filteredPrestigeChromas.length)
const newPrestigeChromasCount = computed(
    () => prestigeChromaStore.prestigeChromas.filter((chroma) => chroma.isNew === 1).length
)

const isAllCategoriesSelected = computed(() => selectedCids.value.length === 0)

const hasActiveFilters = computed(
    () =>
        selectedCids.value.length > 0 || newChromaOnly.value || Boolean(searchKeyword.value.trim())
)

const selectAllCategories = () => {
    prestigeChromaStore.setSelectedCids([])
    scrollToTop()
}

const toggleCategoryCid = (cid: string, checked: boolean) => {
    const next = checked
        ? Array.from(new Set([...selectedCids.value, cid]))
        : selectedCids.value.filter((id) => id !== cid)

    const allLen = prestigeChromaStore.categoryOptions.length
    prestigeChromaStore.setSelectedCids(allLen > 0 && next.length >= allLen ? [] : next)
    scrollToTop()
}

const resetFilters = () => {
    prestigeChromaStore.setSelectedCids([])
    prestigeChromaStore.setNewChromaOnly(false)
    prestigeChromaStore.setSearchKeyword('')
    scrollToTop()
}
</script>

<template>
    <div class="prestige-chroma-sider" :class="{ 'in-drawer': inDrawer }">
        <div v-if="!inDrawer" class="sider-header">
            <button type="button" class="brand-btn" @click="$router.push('/')">
                <LogoSvg class="logo" />
                <span class="title">LOL 臻彩藏馆</span>
            </button>
        </div>

        <div class="summary-bar">
            <span class="summary-text">
                共 <strong>{{ filteredCount }}</strong>
                <span v-if="totalCount && filteredCount !== totalCount" class="summary-total">
                    / {{ totalCount }}
                </span>
                款臻彩
            </span>
            <a-button
                v-if="hasActiveFilters"
                type="link"
                size="small"
                class="reset-btn"
                @click="resetFilters"
            >
                <template #icon>
                    <redo-outlined />
                </template>
                重置
            </a-button>
        </div>

        <a-form layout="vertical" class="sider-form">
            <a-form-item label="名称搜索" class="sider-form-item">
                <a-input-search
                    v-model:value="searchKeyword"
                    placeholder="搜索臻彩、英雄、系列..."
                    allow-clear
                />
            </a-form-item>

            <a-form-item label="排序方式" class="sider-form-item">
                <a-select v-model:value="currentSortType" style="width: 100%">
                    <a-select-option
                        v-for="option in sortOptions"
                        :key="option.value"
                        :value="option.value"
                    >
                        {{ option.label }}
                    </a-select-option>
                </a-select>
            </a-form-item>

            <a-form-item label="快捷筛选" class="sider-form-item">
                <div class="filter-chips">
                    <a-checkable-tag
                        class="filter-chip"
                        :checked="newChromaOnly"
                        @change="(checked: boolean) => (newChromaOnly = checked)"
                    >
                        <span>仅看新增</span>
                        <span class="filter-chip-count">{{ newPrestigeChromasCount }}</span>
                    </a-checkable-tag>
                </div>
            </a-form-item>

            <a-form-item label="臻彩分类" class="sider-form-item">
                <div class="filter-chips">
                    <a-checkable-tag
                        class="filter-chip"
                        :checked="isAllCategoriesSelected"
                        @change="selectAllCategories"
                    >
                        <span>全部</span>
                        <span class="filter-chip-count">{{ totalCount }}</span>
                    </a-checkable-tag>
                    <a-checkable-tag
                        v-for="option in categoryOptionsWithCount"
                        :key="option.value"
                        class="filter-chip"
                        :checked="selectedCids.includes(option.value)"
                        @change="(checked: boolean) => toggleCategoryCid(option.value, checked)"
                    >
                        <span>{{ option.label }}</span>
                        <span class="filter-chip-count">{{ option.count }}</span>
                    </a-checkable-tag>
                </div>
            </a-form-item>
        </a-form>
    </div>
</template>

<style scoped lang="scss">
.prestige-chroma-sider {
    padding: 16px;

    &.in-drawer {
        padding: 4px 0 16px;
    }
}

.sider-header {
    margin-bottom: 14px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--pch-border);
}

.brand-btn {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    padding: 0;
    color: var(--pch-text);
    font-weight: 700;
    font-size: 17px;
    line-height: 1.3;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: opacity 150ms ease;

    &:hover {
        opacity: 0.85;
    }

    .logo {
        width: 22px;
        height: 22px;
    }
}

.summary-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding: 8px 10px;
    background: var(--pch-fill-alter);
    border-radius: 8px;
}

.summary-text {
    color: var(--pch-text-secondary);
    font-size: 12px;
    font-variant-numeric: tabular-nums;

    strong {
        color: var(--pch-text);
        font-size: 14px;
    }
}

.summary-total {
    color: var(--pch-text-tertiary);
}

.reset-btn {
    height: auto;
    padding: 0 4px;
    font-size: 12px;
}

.sider-form-item {
    margin-bottom: 14px;
}

.filter-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.filter-chip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    margin: 0;
    padding: 2px 9px;
    color: var(--pch-text-secondary);
    font-size: 12px;
    line-height: 20px;
    background: var(--pch-fill-alter);
    border: 1px solid transparent;
    border-radius: 999px;
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;

    &:hover {
        color: var(--pch-text);
        background: var(--pch-fill-secondary);
    }

    &.ant-tag-checkable-checked {
        color: var(--pch-primary-text);
        font-weight: 500;
        background: var(--pch-primary-bg);
        border-color: var(--pch-primary-border);

        &:hover {
            color: var(--pch-primary-text);
            background: var(--pch-primary-bg);
        }
    }
}

.filter-chip-count {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    opacity: 0.72;
}
</style>
