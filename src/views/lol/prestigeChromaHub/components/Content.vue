<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getList } from '@/api/lol/prestigeChroma'
import { PrestigeChroma } from '@/types/lol/prestige-chroma.d'
import { message } from 'ant-design-vue'

const prestigeChromas = ref<PrestigeChroma[]>([])
const loading = ref<boolean>(false)

const fetchData = async () => {
    try {
        loading.value = true
        const res = await getList()
        if (res.code === 200) {
            prestigeChromas.value = res.data || []
        } else {
            message.error(res.message || '获取数据失败')
        }
    } catch (error) {
        message.error('获取数据失败')
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchData()
})
</script>

<template>
    <div class="prestige-chroma-content">
        <a-spin :spinning="loading">
            <a-row :gutter="[16, 16]">
                <a-col
                    :xs="24"
                    :sm="12"
                    :md="8"
                    :lg="6"
                    :xl="4"
                    v-for="item in prestigeChromas"
                    :key="item.instanceId"
                >
                    <a-card hoverable>
                        <template #cover>
                            <img
                                v-lazy="
                                    'https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-' +
                                    item.instanceId +
                                    '.jpg'
                                "
                                :alt="item.itemName"
                                @error="
                                    ;($event.target as HTMLImageElement).src =
                                        'https://game.gtimg.cn/images/lol/act/img/skinloading/' +
                                        item.instanceId +
                                        '.jpg'
                                "
                            />
                        </template>
                        <a-card-meta :title="item.itemName" :description="item.cname">
                            <template #avatar>
                                <!--                                <a-avatar-->
                                <!--                                    :size="{ xs: 24, sm: 32, md: 40, lg: 64, xl: 64, xxl: 64 }"-->
                                <!--                                    src="https://game.gtimg.cn/images/lol/profile-icons/5000/5899.jpg"-->
                                <!--                                />-->
                            </template>
                            <template #description> </template>
                        </a-card-meta>
                        <template #actions>
                            <setting-outlined key="setting" />
                            <edit-outlined key="edit" />
                            <ellipsis-outlined key="ellipsis" />
                        </template>
                    </a-card>
                </a-col>
            </a-row>
            <a-empty v-if="prestigeChromas.length === 0 && !loading" description="暂无数据" />
        </a-spin>
    </div>
</template>

<style scoped lang="scss">
//.prestige-chroma-content {
//    padding: 20px;
//}
</style>
