<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import LogoSvg from '@/components/common/LogoSvg.vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const prestigeChromaStore = usePrestigeChromaHubStore()

// 排序选项
const sortOptions = ref([
    {
        label: '发布时间由新到旧',
        value: 'new'
    },
    {
        label: '发布时间由旧到新',
        value: 'old'
    },
    {
        label: '英雄臻彩数量↓',
        value: 'heroDesc'
    },
    {
        label: '英雄臻彩数量↑',
        value: 'heroAsc'
    },
    {
        label: '按英雄ID↑',
        value: 'heroIdAsc'
    },
    {
        label: '按英雄ID↓',
        value: 'heroIdDesc'
    },
    {
        label: '皮肤系列臻彩数量↓',
        value: 'skinLineDesc'
    },
    {
        label: '皮肤系列臻彩数量↑',
        value: 'skinLineAsc'
    },
    {
        label: '皮肤宇宙臻彩数量↓',
        value: 'universeDesc'
    },
    {
        label: '皮肤宇宙臻彩数量↑',
        value: 'universeAsc'
    }
])

// 当前选中的排序方式
const currentSortType = ref(prestigeChromaStore.sortType)
const selectedCids = ref<string[]>([...prestigeChromaStore.selectedCids])
const newChromaOnly = ref(prestigeChromaStore.newChromaOnly)
const searchKeyword = ref(prestigeChromaStore.searchKeyword)

// 计算每个分类的臻彩数量
const categoryOptionsWithCount = computed(() => {
    return prestigeChromaStore.categoryOptions.map((option) => {
        const count = prestigeChromaStore.prestigeChromas.filter(
            (chroma) => chroma.cid === option.value
        ).length
        return {
            ...option,
            count
        }
    })
})

// 计算筛选后的臻彩数量
const filteredPrestigeChromasCount = computed(() => {
    return prestigeChromaStore.filteredPrestigeChromas.length
})

// 计算新增臻彩数量
const newPrestigeChromasCount = computed(() => {
    return prestigeChromaStore.prestigeChromas.filter((chroma) => chroma.isNew === 1).length
})

// 监听排序方式变化
watch(
    currentSortType,
    (newVal) => {
        prestigeChromaStore.setSortType(
            newVal as
                | 'new'
                | 'old'
                | 'heroDesc'
                | 'heroAsc'
                | 'heroIdAsc'
                | 'heroIdDesc'
                | 'skinLineDesc'
                | 'skinLineAsc'
                | 'universeDesc'
                | 'universeAsc'
        )

        // 滚动到顶部
        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth' // 平滑滚动到顶部
            })
        }, 0)
    },
    { immediate: true }
)

// 监听分类筛选变化
watch(
    selectedCids,
    (newVal) => {
        prestigeChromaStore.setSelectedCids([...newVal])

        // 滚动到顶部
        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth' // 平滑滚动到顶部
            })
        }, 0)
    },
    { deep: true }
)

// 监听新增臻彩筛选变化
watch(newChromaOnly, (newVal) => {
    prestigeChromaStore.setNewChromaOnly(newVal)

    // 滚动到顶部
    setTimeout(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth' // 平滑滚动到顶部
        })
    }, 0)
})

// 监听搜索关键词变化
watch(searchKeyword, (newVal) => {
    prestigeChromaStore.setSearchKeyword(newVal)

    // 滚动到顶部
    setTimeout(() => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth' // 平滑滚动到顶部
        })
    }, 0)
})

// 全选/取消全选
const toggleSelectAll = () => {
    if (selectedCids.value.length === prestigeChromaStore.categoryOptions.length) {
        // 如果已经全选，则取消全选
        selectedCids.value = []
    } else {
        // 如果没有全选，则全选
        selectedCids.value = prestigeChromaStore.categoryOptions.map((option) => option.value)
    }
}

// 在组件挂载时检查URL参数
onMounted(() => {
    // 从URL参数中获取"k"的值并设置为搜索关键词
    if (route.query.k) {
        const keyword = Array.isArray(route.query.k) ? route.query.k[0] : route.query.k
        searchKeyword.value = keyword
        prestigeChromaStore.setSearchKeyword(keyword)
    }
})
</script>

<template>
    <div class="prestige-chroma-sider">
        <div class="header">
            <div class="logo-container">
                <LogoSvg class="logo" />
                <h2 class="title">LOL臻彩藏馆</h2>
            </div>
        </div>

        <a-form layout="vertical">
            <a-form-item label="臻彩总数">
                <span class="ant-form-text total-count"> {{ filteredPrestigeChromasCount }}</span>
            </a-form-item>

            <a-form-item label="名称搜索">
                <a-input v-model:value="searchKeyword" placeholder="输入关键词" allow-clear />
            </a-form-item>

            <a-form-item label="臻彩分类">
                <a-space :size="[0, 8]" wrap>
                    <a-checkable-tag
                        :checked="newChromaOnly"
                        @change="(checked: boolean) => (newChromaOnly = checked)"
                        class="category-tag new-chroma-tag"
                    >
                        新增臻彩 ({{ newPrestigeChromasCount }})
                    </a-checkable-tag>
                    <a-checkable-tag
                        :checked="
                            selectedCids.length === prestigeChromaStore.categoryOptions.length &&
                            selectedCids.length > 0
                        "
                        @change="toggleSelectAll"
                        class="category-tag select-all-tag"
                    >
                        {{
                            selectedCids.length === prestigeChromaStore.categoryOptions.length
                                ? '取消全选'
                                : `全选 (${selectedCids.length}/${prestigeChromaStore.categoryOptions.length})`
                        }}
                    </a-checkable-tag>
                    <a-checkable-tag
                        v-for="option in categoryOptionsWithCount"
                        :key="option.value"
                        :checked="selectedCids.includes(option.value)"
                        @change="(checked: boolean) => {
                            if (checked) {
                                selectedCids.push(option.value)
                            } else {
                                const index = selectedCids.indexOf(option.value)
                                if (index > -1) {
                                    selectedCids.splice(index, 1)
                                }
                            }
                        }"
                        class="category-tag"
                    >
                        {{ option.label }} ({{ option.count }})
                    </a-checkable-tag>
                </a-space>
            </a-form-item>

            <a-form-item label="排序方式">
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
        </a-form>
    </div>
</template>

<style scoped lang="scss">
.prestige-chroma-sider {
    padding: 16px;
}

.header {
    text-align: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--colorPrimaryBorder);
}

.total-count {
    font-weight: bold;
    text-align: center;
}

.logo-container {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
}

.logo {
    height: calc(var(--controlHeight) * 1px);
    width: calc(var(--controlHeight) * 1px);
}

.title {
    margin: 0;
    font-size: 18px;
}

.select-all-tag {
    font-weight: bold;
}

.new-chroma-tag {
    font-weight: bold;
}
</style>
