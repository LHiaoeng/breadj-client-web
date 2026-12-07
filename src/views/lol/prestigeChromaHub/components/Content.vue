<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { message } from 'antdv-next'
import { InfoCircleOutlined } from '@antdv-next/icons'
import { getList } from '@/api/lol/prestigeChroma'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import type { PrestigeChroma } from '@/types/lol/prestige-chroma.d'
import { buildChromaMenuProps, formatReleaseDate, getCategoryTagColor } from '../helpers'
import ItemCard from './ItemCard.vue'
import ItemCardSkeleton from './ItemCardSkeleton.vue'
import ItemDetailContent from './ItemDetailContent.vue'

interface Props {
    isMobile?: boolean
}

const props = defineProps<Props>()

interface GroupedSection {
    key: string | number
    title: string
    count: number
    popoverTitle?: string
    description?: string
    items: PrestigeChroma[]
}

const prestigeChromaStore = usePrestigeChromaHubStore()

const previewUrl = ref('')
const previewOpen = ref(false)
const activeDetailItem = ref<PrestigeChroma | null>(null)
const activeActionItem = ref<PrestigeChroma | null>(null)

watch(
    () => props.isMobile,
    () => {
        activeDetailItem.value = null
        activeActionItem.value = null
    }
)

const popoverStyles = {
    root: {
        maxWidth: 'calc(100vw - 24px)'
    }
}

const createBottomDrawerStyles = (bodyPadding: string) => ({
    wrapper: {
        maxHeight: '78vh',
        borderRadius: '16px 16px 0 0',
        overflow: 'hidden'
    },
    section: {
        borderRadius: '16px 16px 0 0'
    },
    header: {
        padding: '12px 16px'
    },
    body: {
        padding: bodyPadding
    }
})

const detailDrawerStyles = createBottomDrawerStyles('12px 16px 20px')
const actionDrawerStyles = createBottomDrawerStyles('6px 8px 16px')

const handlePreview = (url: string) => {
    previewUrl.value = url
    previewOpen.value = true
}

const handlePreviewOpenChange = (open: boolean) => {
    previewOpen.value = open
}

const handleFilterKeyword = (keyword: string) => {
    activeDetailItem.value = null
    activeActionItem.value = null
    prestigeChromaStore.setSearchKeyword(keyword)
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

const activeActionMenu = computed(() => {
    if (!activeActionItem.value) return null
    return buildChromaMenuProps(activeActionItem.value, {
        onPreview: handlePreview,
        onFilterKeyword: handleFilterKeyword,
        onAfterAction: () => {
            activeActionItem.value = null
        }
    })
})

const handleMobileActionClick = (info: { key: string | number }) => {
    activeActionMenu.value?.onClick?.(info as never)
}

const fetchData = async () => {
    try {
        prestigeChromaStore.setLoading(true)
        const res = await getList()
        if (res.code === 200) {
            prestigeChromaStore.setPrestigeChromas(res.data || [])
        } else {
            message.error(res.message || '获取数据失败')
        }
    } catch (error) {
        message.error('获取数据失败')
    } finally {
        prestigeChromaStore.setLoading(false)
    }
}

const isGroupedByHero = computed(() =>
    ['heroDesc', 'heroAsc', 'heroIdAsc', 'heroIdDesc'].includes(prestigeChromaStore.sortType)
)

const isGroupedBySkinLine = computed(
    () =>
        prestigeChromaStore.sortType === 'skinLineDesc' ||
        prestigeChromaStore.sortType === 'skinLineAsc'
)

const isGroupedByUniverse = computed(
    () =>
        prestigeChromaStore.sortType === 'universeDesc' ||
        prestigeChromaStore.sortType === 'universeAsc'
)

const isGrouped = computed(
    () => isGroupedByHero.value || isGroupedBySkinLine.value || isGroupedByUniverse.value
)

const mapLoreSections = (
    raw: Array<[number, PrestigeChroma[]]>,
    kind: 'skinLines' | 'universes',
    keyPrefix: string,
    suffix: string,
    fallbackName: string
): GroupedSection[] =>
    raw.map(([groupId, chromas]) => {
        const matched = chromas[0]?.[kind]?.find((entry) => entry.id === groupId)
        const name = matched?.name || fallbackName
        return {
            key: `${keyPrefix}-${groupId}`,
            title: name,
            count: chromas.length,
            popoverTitle: `“${name}”${suffix}`,
            description: matched?.description || '',
            items: chromas
        }
    })

const groupedSections = computed<GroupedSection[]>(() => {
    if (isGroupedByHero.value) {
        const raw =
            prestigeChromaStore.sortType === 'heroIdAsc' ||
            prestigeChromaStore.sortType === 'heroIdDesc'
                ? (prestigeChromaStore.sortedByHeroId as Array<[number, PrestigeChroma[]]>)
                : (prestigeChromaStore.sortedByHeroCount as Array<[number, PrestigeChroma[]]>)

        return raw.map(([heroId, chromas]) => ({
            key: `hero-${heroId}`,
            title: chromas[0]?.heroName || '未知英雄',
            count: chromas.length,
            items: chromas
        }))
    }

    if (isGroupedBySkinLine.value) {
        return mapLoreSections(
            prestigeChromaStore.sortedBySkinLine as Array<[number, PrestigeChroma[]]>,
            'skinLines',
            'line',
            '系列',
            '未知系列'
        )
    }

    if (isGroupedByUniverse.value) {
        return mapLoreSections(
            prestigeChromaStore.sortedByUniverse as Array<[number, PrestigeChroma[]]>,
            'universes',
            'universe',
            '宇宙',
            '未知宇宙'
        )
    }

    return []
})

const hasActiveFilters = computed(
    () =>
        prestigeChromaStore.selectedCids.length > 0 ||
        prestigeChromaStore.newChromaOnly ||
        Boolean(prestigeChromaStore.searchKeyword.trim())
)

const isEmpty = computed(() => {
    if (prestigeChromaStore.loading) return false
    if (isGrouped.value) return groupedSections.value.length === 0
    return prestigeChromaStore.sortedPrestigeChromas.length === 0
})

const resetFilters = () => {
    prestigeChromaStore.setSelectedCids([])
    prestigeChromaStore.setNewChromaOnly(false)
    prestigeChromaStore.setSearchKeyword('')
}

onMounted(() => {
    fetchData()
})
</script>

<template>
    <div class="prestige-chroma-content">
        <!-- 平铺排序模式（由新到旧、由旧到新） -->
        <template v-if="!isGrouped">
            <div v-if="prestigeChromaStore.loading" class="chroma-grid">
                <ItemCardSkeleton v-for="i in 15" :key="i" />
            </div>
            <div v-else-if="prestigeChromaStore.sortedPrestigeChromas.length" class="chroma-grid">
                <ItemCard
                    v-for="item in prestigeChromaStore.sortedPrestigeChromas"
                    :key="item.instanceId"
                    :item="item"
                    :is-mobile="Boolean(isMobile)"
                    @preview="handlePreview"
                    @filter-keyword="handleFilterKeyword"
                    @open-detail="(itm) => (activeDetailItem = itm)"
                    @open-actions="(itm) => (activeActionItem = itm)"
                />
            </div>
        </template>

        <!-- 分组排序模式（英雄 / 皮肤系列 / 皮肤宇宙） -->
        <template v-else>
            <a-card v-if="prestigeChromaStore.loading" variant="borderless" class="section-card">
                <template #title>
                    <a-skeleton-input active size="small" class="skeleton-section-title" />
                </template>
                <div class="chroma-grid">
                    <ItemCardSkeleton v-for="i in 10" :key="i" />
                </div>
            </a-card>

            <a-card
                v-for="section in groupedSections"
                v-else
                :key="section.key"
                variant="borderless"
                class="section-card"
            >
                <template #title>
                    <div class="section-title-wrap">
                        <span class="section-title-text">{{ section.title }}</span>
                        <a-popover
                            v-if="section.description"
                            :title="section.popoverTitle"
                            :trigger="isMobile ? 'click' : 'hover'"
                            :arrow="{ pointAtCenter: true }"
                            :z-index="950"
                            :styles="popoverStyles"
                        >
                            <template #content>
                                <div class="section-desc-content">{{ section.description }}</div>
                            </template>
                            <info-circle-outlined class="section-info-icon" />
                        </a-popover>
                        <span class="section-count">{{ section.count }} 款</span>
                    </div>
                </template>

                <div class="chroma-grid">
                    <ItemCard
                        v-for="item in section.items"
                        :key="item.instanceId"
                        :item="item"
                        :is-mobile="Boolean(isMobile)"
                        @preview="handlePreview"
                        @filter-keyword="handleFilterKeyword"
                        @open-detail="(itm) => (activeDetailItem = itm)"
                        @open-actions="(itm) => (activeActionItem = itm)"
                    />
                </div>
            </a-card>
        </template>

        <!-- 空状态 -->
        <a-card v-if="isEmpty" variant="borderless" class="empty-card">
            <a-empty description="没有找到符合条件的臻彩">
                <a-button v-if="hasActiveFilters" type="primary" @click="resetFilters">
                    重置筛选条件
                </a-button>
            </a-empty>
        </a-card>

        <!-- 单例共享大图预览 -->
        <a-image
            v-if="previewUrl"
            :width="200"
            :src="previewUrl"
            :style="{ display: 'none' }"
            :preview="{
                open: previewOpen,
                onOpenChange: handlePreviewOpenChange
            }"
        />

        <!-- 移动端单例详情抽屉 -->
        <a-drawer
            :open="Boolean(activeDetailItem)"
            placement="bottom"
            size="auto"
            :z-index="950"
            destroy-on-hidden
            :styles="detailDrawerStyles"
            @close="activeDetailItem = null"
        >
            <template #title>
                <a-typography-text strong>{{ activeDetailItem?.itemName }}</a-typography-text>
            </template>

            <ItemDetailContent
                v-if="activeDetailItem"
                :item="activeDetailItem"
                :category-tag-color="getCategoryTagColor(activeDetailItem.cname)"
                :release-date="formatReleaseDate(activeDetailItem)"
                is-mobile
                @filter-keyword="handleFilterKeyword"
            />
        </a-drawer>

        <!-- 移动端单例更多操作抽屉 -->
        <a-drawer
            :open="Boolean(activeActionItem)"
            placement="bottom"
            size="auto"
            :z-index="950"
            destroy-on-hidden
            :styles="actionDrawerStyles"
            @close="activeActionItem = null"
        >
            <template #title>
                <a-typography-text strong>{{ activeActionItem?.itemName }}</a-typography-text>
            </template>

            <a-menu
                v-if="activeActionMenu"
                :selectable="false"
                :items="activeActionMenu.items"
                class="mobile-action-menu"
                @click="handleMobileActionClick"
            />
        </a-drawer>
    </div>
</template>

<style scoped lang="scss">
.prestige-chroma-content {
    padding: 16px 20px 28px;
}

.chroma-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
}

.section-card {
    margin-bottom: 16px;
    border: 1px solid var(--pch-border);
    border-radius: var(--pch-radius-lg);
    box-shadow: var(--pch-shadow);

    &:last-of-type {
        margin-bottom: 0;
    }
}

.section-title-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 8px;
    align-items: center;
}

.section-title-text {
    color: var(--pch-text);
    font-weight: 600;
    font-size: 16px;
    line-height: 22px;
}

.section-info-icon {
    color: var(--pch-primary);
    font-size: 14px;
    cursor: pointer;
}

.section-count {
    color: var(--pch-text-tertiary);
    font-weight: 400;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}

.section-desc-content {
    max-width: min(320px, calc(100vw - 48px));
    font-size: 13px;
    line-height: 1.6;
}

.skeleton-section-title {
    width: 160px;

    :deep(.ant-skeleton-input) {
        width: 160px;
        min-width: 0;
    }
}

.empty-card {
    padding: 36px 0;
    border: 1px solid var(--pch-border);
    border-radius: var(--pch-radius-lg);
}

.mobile-action-menu {
    border-inline-end: none;
}

@media (max-width: 1499px) {
    .chroma-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
}

@media (max-width: 1199px) {
    .chroma-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
    }
}

@media (max-width: 767px) {
    .prestige-chroma-content {
        padding: 10px 10px 20px;
    }

    .chroma-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
    }

    .section-card {
        margin-bottom: 12px;

        :deep(.ant-card-head) {
            min-height: auto;
            padding: 10px 12px;
        }

        :deep(.ant-card-head-title) {
            padding: 0;
        }

        :deep(.ant-card-body) {
            padding: 10px;
        }
    }

    .section-title-text {
        font-size: 15px;
        line-height: 20px;
    }
}

@media (max-width: 480px) {
    .chroma-grid {
        gap: 8px;
    }
}
</style>
