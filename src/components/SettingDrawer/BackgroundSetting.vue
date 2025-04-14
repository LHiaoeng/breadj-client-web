<script setup lang="ts">
import { reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import useDictStore from '@/store/modules/DictStore'
import { getWallpaperSourceList } from '@/views/home/settingConfig'
import { DictItem } from '@/api/dict'

const backgroundStore = useBackgroundStore()
const dictStore = useDictStore()

const { isDailyBackground, backgroundSourceSelectedList } = storeToRefs(backgroundStore)
const { sysDictList } = storeToRefs(dictStore)

const tagsData = reactive<DictItem[]>(getWallpaperSourceList(sysDictList.value))
const selectTags = reactive(Array.from({ length: tagsData.length }, () => false))

// 使用 Set 优化初始化逻辑
const initSelectTags = () => {
    const selectedSet = new Set(backgroundSourceSelectedList.value.map(Number))
    for (let i = 0; i < tagsData.length; i++) {
        selectTags[i] = selectedSet.has(parseInt(tagsData[i].value, 10))
    }

    // 清理无效值
    const validValues = tagsData.map((tag) => parseInt(tag.value, 10))
    backgroundStore.setBackgroundSourceSelectedList(
        Array.from(selectedSet).filter((item) => validValues.includes(item))
    )
}

initSelectTags()

// 使用 Set 优化数组操作
const handleChange = (value: string, checked: boolean) => {
    const number = parseInt(value, 10)
    const selectedSet = new Set(backgroundSourceSelectedList.value)

    if (checked) {
        selectedSet.add(number)
    } else {
        selectedSet.delete(number)
    }

    backgroundStore.setBackgroundSourceSelectedList(Array.from(selectedSet))
}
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
        <a-form-item label="背景图片来源">
            <a-space :size="[0, 8]" wrap>
                <a-checkable-tag
                    v-for="({ name, value }, index) in tagsData"
                    :key="index"
                    v-model:checked="selectTags[index]"
                    @change="(checked) => handleChange(value, checked)"
                >
                    {{ name }}
                </a-checkable-tag>
            </a-space>
        </a-form-item>
    </a-form>
</template>

<style scoped lang="scss"></style>
