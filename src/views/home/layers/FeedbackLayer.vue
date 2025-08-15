<script setup lang="ts">
import BackgroundGallery from '@/views/home/component/BackgroundGallery.vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { storeToRefs } from 'pinia'
import { theme } from 'ant-design-vue'
import { computed } from 'vue'

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--fontSizeHeading2': token.value.fontSizeHeading2,
        '--fontSizeHeading3': token.value.fontSizeHeading3,
        '--fontSizeHeading4': token.value.fontSizeHeading4,
        '--borderRadius': token.value.borderRadius,
        '--primaryColor': token.value.colorPrimary
    }
})
</script>

<template>
    <a-modal
        v-model:open="backgroundModalOpen"
        :footer="null"
        width="830px"
        :destroyOnClose="false"
        :style="themeVariables"
    >
        <template #title>
            <div class="backgroundModalTitle">自定义背景</div>
        </template>
        <BackgroundGallery :modalOpen="backgroundModalOpen" />
    </a-modal>
</template>

<style scoped lang="scss">
.backgroundModalTitle {
    font-size: calc(var(--fontSizeHeading3) * 1px);
}
</style>
