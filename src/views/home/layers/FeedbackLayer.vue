<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { theme } from 'antdv-next'
import BackgroundGallery from '@/views/home/component/BackgroundGallery.vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => ({
    '--fontSizeHeading2': token.value.fontSizeHeading2,
    '--fontSizeHeading3': token.value.fontSizeHeading3,
    '--fontSizeHeading4': token.value.fontSizeHeading4,
    '--borderRadius': token.value.borderRadius,
    '--primaryColor': token.value.colorPrimary
}))
</script>

<template>
    <a-modal
        v-model:open="backgroundModalOpen"
        centered
        :footer="null"
        width="min(830px, calc(100vw - 24px))"
        :destroy-on-hidden="false"
        :style="themeVariables"
        :styles="{ body: { maxHeight: '78dvh', overflowY: 'auto' } }"
    >
        <template #title>
            <div class="backgroundModalTitle">自定义背景</div>
        </template>
        <BackgroundGallery :modalOpen="backgroundModalOpen" />
    </a-modal>
</template>

<style scoped lang="scss">
.backgroundModalTitle {
    font-size: calc(var(--fontSizeHeading3, 18) * 1px);
}
</style>
