<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { theme, useBreakpoint } from 'antdv-next'
import BackgroundGallery from '@/views/home/component/BackgroundGallery.vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

const screens = useBreakpoint()
const isMobile = computed(() => !screens.value.md)

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => ({
    '--fontSizeHeading2': token.value.fontSizeHeading2,
    '--fontSizeHeading3': token.value.fontSizeHeading3,
    '--fontSizeHeading4': token.value.fontSizeHeading4,
    '--borderRadius': token.value.borderRadius,
    '--primaryColor': token.value.colorPrimary
}))

const modalStyles = computed(() => ({
    body: isMobile.value
        ? {
              height: '82dvh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column' as const,
              paddingTop: '8px'
          }
        : {
              maxHeight: 'min(82dvh, 680px)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column' as const,
              paddingTop: '8px'
          }
}))
</script>

<template>
    <a-modal
        v-model:open="backgroundModalOpen"
        centered
        :footer="null"
        :width="isMobile ? 'calc(100vw - 20px)' : 'min(920px, calc(100vw - 32px))'"
        :destroy-on-hidden="false"
        :style="themeVariables"
        :styles="modalStyles"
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
