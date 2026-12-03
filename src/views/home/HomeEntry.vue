<script setup lang="ts">
import { watch } from 'vue'
import BlogHome from '@/views/blog/index.vue'
import { projectTitle, projectSlogan } from '@/config'
import NavigationHome from './index.vue'

const props = defineProps<{ showNavigation: boolean }>()

watch(
    () => props.showNavigation,
    (showNavigation) => {
        document.title = showNavigation ? `${projectTitle} - ${projectSlogan}` : '光影背景网'
    },
    { immediate: true }
)
</script>

<template>
    <NavigationHome v-if="showNavigation" />
    <BlogHome v-else />
</template>
