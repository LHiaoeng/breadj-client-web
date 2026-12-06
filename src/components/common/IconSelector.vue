<template>
    <div class="icon-selector">
        <a-select
            :value="modelValue || undefined"
            class="icon-select"
            :options="iconOptions"
            :loading="loading"
            :show-search="true"
            :placeholder="placeholder || '请选择图标'"
            :filter-option="false"
            :allow-clear="true"
            :classes="{ popup: { root: 'icon-selector-popup' } }"
            @change="handleChange"
            @search="handleSearch"
        >
            <template #labelRender="{ value, label }">
                <span class="icon-option">
                    <IconFont v-if="value" :type="String(value)" class="icon" />
                    <span class="icon-name">{{ label ?? value }}</span>
                </span>
            </template>
            <template #optionRender="{ option }">
                <span class="icon-option">
                    <IconFont :type="String(option.value)" class="icon" />
                    <span class="icon-name">{{ option.label }}</span>
                </span>
            </template>
        </a-select>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { SelectProps } from 'antdv-next'
import { getIconfontIds } from '@/utils/util'
import { websiteLogoIconfontUrl } from '@/config'

interface IconSelectorProps {
    modelValue?: string
    placeholder?: string
}

defineProps<IconSelectorProps>()

const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'update:modelValue', value: string): void
}>()

const icons = ref<string[]>([])
const loading = ref(false)
const searchValue = ref('')

const filteredIcons = computed(() => {
    const query = searchValue.value.trim().toLowerCase()
    if (!query) {
        return icons.value
    }
    return icons.value.filter((icon) => icon.toLowerCase().includes(query))
})

const iconOptions = computed<SelectProps['options']>(() =>
    filteredIcons.value.map((icon) => ({
        value: icon,
        label: icon
    }))
)

const handleChange: SelectProps['onChange'] = (value) => {
    emit('update:modelValue', value ? String(value) : '')
}

const handleSearch = (value: string) => {
    searchValue.value = value
}

onMounted(async () => {
    try {
        loading.value = true
        icons.value = await getIconfontIds(websiteLogoIconfontUrl)
    } catch {
        icons.value = []
    } finally {
        loading.value = false
    }
})
</script>

<style scoped lang="scss">
.icon-selector {
    width: 100%;

    .icon-select {
        width: 100%;
    }

    .icon-option {
        display: flex;
        gap: calc(var(--marginXS, 8) * 1px);
        align-items: center;
        line-height: inherit;
    }

    .icon {
        flex-shrink: 0;
    }
}

:global(.icon-selector-popup .icon-option) {
    display: inline-flex;
    gap: calc(var(--marginXS, 8) * 1px);
    align-items: center;
}

:global(.icon-selector-popup .icon-option .icon) {
    flex-shrink: 0;
}
</style>
