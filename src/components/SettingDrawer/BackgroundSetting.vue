<script setup lang="ts">
import { onMounted, reactive, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import useDictStore from '@/store/modules/DictStore'
import { getDictItemsByCode, dictConfig } from '@/views/home/homeSettingConfig'
import { DictItem } from '@/api/dict'

const backgroundStore = useBackgroundStore()
const dictStore = useDictStore()

const { isDailyBackground, backgroundSourceSelectedList, backgroundTypeSelectedList } =
    storeToRefs(backgroundStore)
const { sysDictList } = storeToRefs(dictStore)

// 定义标签数据和选择状态
const wallpaperSourceTagData = reactive<DictItem[]>(
    getDictItemsByCode(sysDictList.value, dictConfig.wallpaperSource.code)
)
const selectedWallpaperSourceTags = reactive(
    Array.from({ length: wallpaperSourceTagData.length }, () => false)
)
const wallpaperTypeTagData = reactive<DictItem[]>(
    getDictItemsByCode(sysDictList.value, dictConfig.wallpaperType.code)
)
const selectedWallpaperTypeTags = reactive(
    Array.from({ length: wallpaperTypeTagData.length }, () => false)
)

// 配置对象，用于管理不同标签的差异部分
const tagConfig = {
    wallpaperType: {
        label: '背景图片类型',
        selectedList: backgroundTypeSelectedList,
        selectTags: selectedWallpaperTypeTags,
        tagData: wallpaperTypeTagData,
        setter: backgroundStore.setBackgroundTypeSelectedList
    },
    wallpaperSource: {
        label: '背景图片来源',
        selectedList: backgroundSourceSelectedList,
        selectTags: selectedWallpaperSourceTags,
        tagData: wallpaperSourceTagData,
        setter: backgroundStore.setBackgroundSourceSelectedList
    }
}

// 初始化标签选择状态
const initTags = (tagName: string) => {
    const { selectedList, selectTags, tagData, setter } = tagConfig[tagName]
    const selectedSet = new Set(selectedList.value.map(Number))

    selectTags.forEach((_, i) => {
        selectTags[i] = selectedSet.has(parseInt(tagData[i].value, 10))
    })

    // 清理无效值
    const validValues = tagData.map(({ value }) => parseInt(value, 10))

    // 删除selectedSet不存在validValues中的值
    selectedSet.forEach((value) => {
        if (!validValues.includes(value)) {
            selectedSet.delete(value)
        }
    })

    setter(Array.from(selectedSet))
}

// 处理标签变化
const handleTagChange = (value: string, checked: boolean, tagName: string) => {
    const { selectedList, setter } = tagConfig[tagName]
    const number = parseInt(value, 10)
    const selectedSet: Set<number> = new Set(selectedList.value)

    if (checked) {
        selectedSet.add(number)
    } else {
        selectedSet.delete(number)
    }

    setter(Array.from(selectedSet))
}

onMounted(() => {
    // 初始化所有标签
    Object.keys(tagConfig).forEach((key) => initTags(key))
})
</script>

<template>
    <a-form layout="vertical">
        <a-form-item label="每日一图">
            <a-switch
                v-model:checked="isDailyBackground"
                checked-children="开"
                un-checked-children="关"
            />
        </a-form-item>
        <a-form-item v-for="(config, tagName) in tagConfig" :key="tagName" :label="config.label">
            <a-space :size="[0, 8]" wrap>
                <a-checkable-tag
                    v-for="({ name, value }, index) in config.tagData"
                    :key="index"
                    v-model:checked="config.selectTags[index]"
                    @change="(checked) => handleTagChange(value, checked, tagName)"
                >
                    {{ name }}
                </a-checkable-tag>
            </a-space>
        </a-form-item>
    </a-form>
</template>

<style scoped lang="scss"></style>
