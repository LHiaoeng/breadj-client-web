<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { getList } from '@/api/lol/prestigeChroma'
import { message } from 'antdv-next'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import type { PrestigeChroma } from '@/types/lol/prestige-chroma.d'
import { InfoCircleOutlined } from '@antdv-next/icons'
import ItemCard from './ItemCard.vue'
import ItemCardSkeleton from './ItemCardSkeleton.vue'

const prestigeChromaStore = usePrestigeChromaHubStore()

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

// 判断当前是否为按英雄分组的排序模式
const isGroupedByHero = computed(() => {
    return (
        prestigeChromaStore.sortType === 'heroDesc' ||
        prestigeChromaStore.sortType === 'heroAsc' ||
        prestigeChromaStore.sortType === 'heroIdAsc' ||
        prestigeChromaStore.sortType === 'heroIdDesc'
    )
})

// 判断当前是否为按皮肤系列分组的排序模式
const isGroupedBySkinLine = computed(() => {
    return (
        prestigeChromaStore.sortType === 'skinLineDesc' ||
        prestigeChromaStore.sortType === 'skinLineAsc'
    )
})

// 判断当前是否为按皮肤宇宙分组的排序模式
const isGroupedByUniverse = computed(() => {
    return (
        prestigeChromaStore.sortType === 'universeDesc' ||
        prestigeChromaStore.sortType === 'universeAsc'
    )
})

// 获取当前分组数据
const currentGroupedData = computed<Array<[number, PrestigeChroma[]]>>(() => {
    if (prestigeChromaStore.sortType === 'heroDesc' || prestigeChromaStore.sortType === 'heroAsc') {
        return prestigeChromaStore.sortedByHeroCount as Array<[number, PrestigeChroma[]]>
    }
    if (
        prestigeChromaStore.sortType === 'heroIdAsc' ||
        prestigeChromaStore.sortType === 'heroIdDesc'
    ) {
        return prestigeChromaStore.sortedByHeroId as Array<[number, PrestigeChroma[]]>
    }
    if (
        prestigeChromaStore.sortType === 'skinLineDesc' ||
        prestigeChromaStore.sortType === 'skinLineAsc'
    ) {
        return prestigeChromaStore.sortedBySkinLine as Array<[number, PrestigeChroma[]]>
    }
    if (
        prestigeChromaStore.sortType === 'universeDesc' ||
        prestigeChromaStore.sortType === 'universeAsc'
    ) {
        return prestigeChromaStore.sortedByUniverse as Array<[number, PrestigeChroma[]]>
    }
    return []
})

onMounted(() => {
    fetchData()
})
</script>

<template>
    <div class="prestige-chroma-content">
        <!-- 普通排序模式（由新到旧、由旧到新） -->
        <template v-if="!isGroupedByHero && !isGroupedBySkinLine && !isGroupedByUniverse">
            <a-row v-if="prestigeChromaStore.loading" :gutter="[16, 16]">
                <a-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4" v-for="i in 12" :key="i">
                    <ItemCardSkeleton />
                </a-col>
            </a-row>
            <a-row v-else :gutter="[16, 8]">
                <a-col
                    :xs="24"
                    :sm="12"
                    :md="8"
                    :lg="6"
                    :xl="4"
                    v-for="item in prestigeChromaStore.sortedPrestigeChromas"
                    :key="item.instanceId"
                >
                    <ItemCard :item="item" />
                </a-col>
            </a-row>
        </template>

        <!-- 按英雄分组排序模式 -->
        <div v-else-if="isGroupedByHero">
            <a-card v-if="prestigeChromaStore.loading">
                <template #title>
                    <a-skeleton-input style="width: 200px" active />
                </template>
                <a-row :gutter="[16, 8]">
                    <a-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4" v-for="i in 6" :key="i">
                        <ItemCardSkeleton />
                    </a-col>
                </a-row>
            </a-card>
            <template v-else v-for="[heroId, chromas] in currentGroupedData" :key="heroId">
                <a-card
                    :title="`${chromas && chromas.length > 0 ? chromas[0].heroName : '未知英雄'} (${
                        chromas.length
                    }个臻彩)`"
                >
                    <a-row :gutter="[16, 8]">
                        <a-col
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6"
                            :xl="4"
                            v-for="item in chromas"
                            :key="item.instanceId"
                        >
                            <ItemCard :item="item" />
                        </a-col>
                    </a-row>
                </a-card>
                <a-divider />
            </template>
        </div>

        <!-- 按皮肤系列分组排序模式 -->
        <div v-else-if="isGroupedBySkinLine">
            <a-card v-if="prestigeChromaStore.loading">
                <template #title>
                    <a-skeleton-input style="width: 200px" active />
                </template>
                <a-row :gutter="[16, 8]">
                    <a-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4" v-for="i in 6" :key="i">
                        <ItemCardSkeleton />
                    </a-col>
                </a-row>
            </a-card>
            <template v-else v-for="[skinLineId, chromas] in currentGroupedData" :key="skinLineId">
                <a-card>
                    <template #title>
                        <span>
                            {{
                                chromas &&
                                chromas.length > 0 &&
                                chromas[0].skinLines.find((line) => line.id === skinLineId)
                                    ? chromas[0].skinLines.find((line) => line.id === skinLineId)
                                          ?.name
                                    : '未知系列'
                            }}
                            <a-popover
                                v-if="
                                    chromas &&
                                    chromas.length > 0 &&
                                    chromas[0].skinLines.find((line) => line.id === skinLineId)
                                        ?.description
                                "
                                :title="`“${
                                    chromas[0].skinLines.find((line) => line.id === skinLineId)
                                        ?.name
                                }”系列`"
                                :content="
                                    chromas[0].skinLines.find((line) => line.id === skinLineId)
                                        ?.description
                                "
                                trigger="hover"
                            >
                                <InfoCircleOutlined
                                    style="color: var(--primaryColor, #1890ff); margin-left: 2px"
                                />
                            </a-popover>
                            ({{ chromas.length }}个臻彩)
                        </span>
                    </template>
                    <a-row :gutter="[16, 8]">
                        <a-col
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6"
                            :xl="4"
                            v-for="item in chromas"
                            :key="item.instanceId"
                        >
                            <ItemCard :item="item" />
                        </a-col>
                    </a-row>
                </a-card>
                <a-divider />
            </template>
        </div>

        <!-- 按皮肤宇宙分组排序模式 -->
        <div v-else-if="isGroupedByUniverse">
            <a-card v-if="prestigeChromaStore.loading">
                <template #title>
                    <a-skeleton-input style="width: 200px" active />
                </template>
                <a-row :gutter="[16, 8]">
                    <a-col :xs="24" :sm="12" :md="8" :lg="6" :xl="4" v-for="i in 6" :key="i">
                        <ItemCardSkeleton />
                    </a-col>
                </a-row>
            </a-card>
            <template v-else v-for="[universeId, chromas] in currentGroupedData" :key="universeId">
                <a-card>
                    <template #title>
                        <span>
                            {{
                                chromas &&
                                chromas.length > 0 &&
                                chromas[0].universes.find((u) => u.id === universeId)
                                    ? chromas[0].universes.find((u) => u.id === universeId)?.name
                                    : '未知宇宙'
                            }}
                            <a-popover
                                v-if="
                                    chromas &&
                                    chromas.length > 0 &&
                                    chromas[0].universes.find((u) => u.id === universeId)
                                        ?.description
                                "
                                :title="`“${
                                    chromas[0].universes.find((u) => u.id === universeId)?.name
                                }”宇宙`"
                                :content="
                                    chromas[0].universes.find((u) => u.id === universeId)
                                        ?.description
                                "
                                trigger="hover"
                            >
                                <InfoCircleOutlined
                                    style="color: var(--primaryColor, #1890ff); margin-left: 2px"
                                />
                            </a-popover>

                            ({{ chromas.length }}个臻彩)
                        </span>
                    </template>
                    <a-row :gutter="[16, 8]">
                        <a-col
                            :xs="24"
                            :sm="12"
                            :md="8"
                            :lg="6"
                            :xl="4"
                            v-for="item in chromas"
                            :key="item.instanceId"
                        >
                            <ItemCard :item="item" />
                        </a-col>
                    </a-row>
                </a-card>
                <a-divider />
            </template>
        </div>

        <a-empty
            v-if="
                (prestigeChromaStore.prestigeChromas.length === 0 ||
                    prestigeChromaStore.sortedPrestigeChromas.length === 0) &&
                !prestigeChromaStore.loading
            "
            description="暂无数据"
        />
    </div>
</template>

<style scoped lang="scss">
.prestige-chroma-content {
    padding: 16px;

    :deep(.ant-card-meta-title) {
        overflow: unset;
        white-space: unset;
        text-overflow: unset;
    }
}
</style>
