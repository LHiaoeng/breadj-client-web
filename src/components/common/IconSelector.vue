<template>
    <div class="icon-selector">
        <a-select
            :value="modelValue"
            :show-search="true"
            :placeholder="placeholder || '请选择图标'"
            :filter-option="false"
            :allowClear="true"
            @change="handleChange"
            @search="handleSearch"
        >
            <a-select-option v-for="icon in filteredIcons" :key="icon" :value="icon">
                <div class="icon-option">
                    <IconFont :type="icon" class="icon" />
                    <span class="icon-name">{{ icon }}</span>
                </div>
            </a-select-option>
        </a-select>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getIconfontIds } from '@/utils/util'
import { websiteLogoIconfontUrl } from '@/config'

interface IconSelectorProps {
    modelValue?: string
    placeholder?: string
}

defineProps<IconSelectorProps>()

const emit = defineEmits(['update:modelValue'])

const icons = ref<string[]>([])
const loading = ref(false)
const searchValue = ref('')

const filteredIcons = computed(() => {
    if (!searchValue.value) {
        return icons.value
    }
    return icons.value.filter((icon) =>
        icon.toLowerCase().includes(searchValue.value.toLowerCase())
    )
})

const handleChange = (value: string) => {
    emit('update:modelValue', value)
}

const handleSearch = (value: string) => {
    searchValue.value = value
}

const handleSelect = (icon: string) => {
    emit('update:modelValue', icon)
}

onMounted(async () => {
    try {
        loading.value = true
        icons.value = await getIconfontIds(websiteLogoIconfontUrl)
    } catch (error) {
        console.error('获取图标列表失败:', error)
    } finally {
        loading.value = false
    }
})
</script>

<style scoped lang="scss">
.icon {
    margin-right: 8px;
}
</style>
