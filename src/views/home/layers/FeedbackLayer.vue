<script setup lang="ts">
import BackgroundGallery from '@/views/home/component/BackgroundGallery.vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { storeToRefs } from 'pinia'

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)
</script>

<template>
    <a-modal
        v-model:open="backgroundModalOpen"
        :footer="null"
        width="830px"
        :destroyOnClose="false"
        title="自定义背景"
    >
        <BackgroundGallery :modalOpen="backgroundModalOpen" />
    </a-modal>
</template>

<style scoped lang="scss"></style>
