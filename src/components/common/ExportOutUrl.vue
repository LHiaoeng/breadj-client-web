<script setup lang="ts">
import { ExportOutlined } from '@antdv-next/icons'
import { computed } from 'vue'

interface Props {
    content: string
    link: string
}

const props = defineProps<Props>()

const isValidLink = computed(() => {
    const { link } = props
    // 判断link是否为空和是否是链接
    return link && (link.startsWith('http') || link.startsWith('//'))
})
</script>

<template>
    <div>
        <a v-if="isValidLink" :href="link" target="_blank">{{ content }} <ExportOutlined /> </a>
        <template v-else> {{ content }} </template>
    </div>
</template>

<style scoped lang="scss">
a {
    color: inherit;
    text-decoration: none;
}

a:hover {
    color: var(--primaryColor);
    cursor: pointer;
    text-decoration: underline;
}
</style>
