<script setup lang="ts">
import { onMounted } from 'vue'
import { getList } from '@/api/lol/prestigeChroma'
import { message } from 'ant-design-vue'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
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

onMounted(() => {
    fetchData()
})
</script>

<template>
    <div class="prestige-chroma-content">
        <!-- 普通排序模式（由新到旧、由旧到新） -->
        <template
            v-if="prestigeChromaStore.sortType === 'new' || prestigeChromaStore.sortType === 'old'"
        >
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

        <!-- 按英雄臻彩数量排序模式 -->
        <div
            v-if="
                prestigeChromaStore.sortType === 'heroDesc' ||
                prestigeChromaStore.sortType === 'heroAsc'
            "
        >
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
            <template
                v-else
                v-for="[heroId, chromas] in prestigeChromaStore.sortedByHeroCount"
                :key="heroId"
            >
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

        <!-- 按英雄ID排序模式 -->
        <div
            v-if="
                prestigeChromaStore.sortType === 'heroIdAsc' ||
                prestigeChromaStore.sortType === 'heroIdDesc'
            "
        >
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
            <template
                v-else
                v-for="[heroId, chromas] in prestigeChromaStore.sortedByHeroId"
                :key="heroId"
            >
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

        <a-empty
            v-if="prestigeChromaStore.prestigeChromas.length === 0 && !prestigeChromaStore.loading"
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
