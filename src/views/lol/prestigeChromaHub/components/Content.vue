<script setup lang="ts">
import { onMounted } from 'vue'
import { getList } from '@/api/lol/prestigeChroma'
import { message } from 'ant-design-vue'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import ItemCard from './ItemCard.vue'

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
        <a-spin :spinning="prestigeChromaStore.loading">
            <!-- 普通排序模式（由新到旧、由旧到新） -->
            <a-row
                v-if="
                    prestigeChromaStore.sortType === 'new' || prestigeChromaStore.sortType === 'old'
                "
                :gutter="[16, 16]"
            >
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

            <!-- 按英雄臻彩数量排序模式 -->
            <div
                v-if="
                    prestigeChromaStore.sortType === 'heroDesc' ||
                    prestigeChromaStore.sortType === 'heroAsc'
                "
            >
                <template
                    v-for="[heroId, chromas] in prestigeChromaStore.sortedByHeroCount"
                    :key="heroId"
                >
                    <a-card :title="`英雄ID: ${heroId} (${chromas.length}个臻彩)`">
                        <a-row :gutter="[16, 16]">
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
                <template
                    v-for="[heroId, chromas] in prestigeChromaStore.sortedByHeroId"
                    :key="heroId"
                >
                    <a-card :title="`英雄ID: ${heroId} (${chromas.length}个臻彩)`">
                        <a-row :gutter="[16, 16]">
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
                    prestigeChromaStore.prestigeChromas.length === 0 && !prestigeChromaStore.loading
                "
                description="暂无数据"
            />
        </a-spin>
    </div>
</template>

<style scoped lang="scss">
.prestige-chroma-content {
    padding: 16px;
    min-height: calc(100vh - 64px);

    :deep(.ant-card-meta-title) {
        overflow: unset;
        white-space: unset;
        text-overflow: unset;
    }
}
</style>
