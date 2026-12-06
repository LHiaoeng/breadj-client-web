<script setup lang="ts">
import { reactive, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import useDictStore from '@/store/modules/DictStore'
import { getDictItemsByCode, dictConfig } from '@/config'
import { DictItem } from '@/api/dict'

const backgroundStore = useBackgroundStore()
const dictStore = useDictStore()

const { isDailyBackground, backgroundSourceSelectedList, backgroundTypeSelectedList } =
    storeToRefs(backgroundStore)
const { sysDictList } = storeToRefs(dictStore)

// 响应式字典标签数据与选中状态
const wallpaperSourceTagData = reactive<DictItem[]>([])
const selectedWallpaperSourceTags = reactive<boolean[]>([])
const wallpaperTypeTagData = reactive<DictItem[]>([])
const selectedWallpaperTypeTags = reactive<boolean[]>([])

const tagConfig = {
    wallpaperType: {
        label: '背景图片类型',
        dictCode: dictConfig.wallpaperType.code,
        selectedList: backgroundTypeSelectedList,
        selectTags: selectedWallpaperTypeTags,
        tagData: wallpaperTypeTagData,
        setter: backgroundStore.setBackgroundTypeSelectedList
    },
    wallpaperSource: {
        label: '背景图片来源',
        dictCode: dictConfig.wallpaperSource.code,
        selectedList: backgroundSourceSelectedList,
        selectTags: selectedWallpaperSourceTags,
        tagData: wallpaperSourceTagData,
        setter: backgroundStore.setBackgroundSourceSelectedList
    }
} as const

type TagName = keyof typeof tagConfig

const syncTagGroup = (tagName: TagName) => {
    const { dictCode, selectedList, selectTags, tagData, setter } = tagConfig[tagName]
    const nextItems = getDictItemsByCode(sysDictList.value, dictCode)
    const items = Array.isArray(nextItems) ? nextItems : []

    if (items.length === 0) {
        tagData.splice(0, tagData.length)
        selectTags.splice(0, selectTags.length)
        return
    }

    tagData.splice(0, tagData.length, ...items)

    const validValues = new Set(
        items.map((item) => parseInt(item.value, 10)).filter((n) => !Number.isNaN(n))
    )
    const nextSelectedSet = new Set(
        (selectedList.value || []).map(Number).filter((n) => validValues.has(n))
    )

    selectTags.splice(
        0,
        selectTags.length,
        ...items.map((item) => nextSelectedSet.has(parseInt(item.value, 10)))
    )

    setter(Array.from(nextSelectedSet))
}

watch(
    sysDictList,
    () => {
        ;(Object.keys(tagConfig) as TagName[]).forEach((tagName) => {
            syncTagGroup(tagName)
        })
    },
    { immediate: true, deep: true }
)

const handleTagChange = (value: string, checked: boolean, tagName: TagName) => {
    const { selectedList, setter } = tagConfig[tagName]
    const number = parseInt(value, 10)
    if (Number.isNaN(number)) return

    const selectedSet: Set<number> = new Set(selectedList.value)
    if (checked) {
        selectedSet.add(number)
    } else {
        selectedSet.delete(number)
    }

    setter(Array.from(selectedSet))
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
        <a-form-item v-for="(config, tagName) in tagConfig" :key="tagName" :label="config.label">
            <a-space :size="[0, 8]" wrap>
                <a-checkable-tag
                    v-for="({ name, value }, index) in config.tagData"
                    :key="value || index"
                    v-model:checked="config.selectTags[index]"
                    @change="(checked) => handleTagChange(value, checked, tagName as TagName)"
                >
                    {{ name }}
                </a-checkable-tag>
            </a-space>
        </a-form-item>
    </a-form>
</template>

<style scoped lang="scss"></style>
