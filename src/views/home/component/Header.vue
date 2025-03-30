<script setup lang="ts">
import { MenuOutlined } from '@ant-design/icons-vue'
import SettingDrawer from '@/components/SettingDrawer'
import { ref } from 'vue'

const settingDrawerRef = ref(null)

const showSettingDrawer = () => {
    settingDrawerRef.value.open = true
}
</script>

<template>
    <header>
        <a-flex justify="center">
            <a-button type="text" @click="showSettingDrawer"><MenuOutlined /></a-button>
        </a-flex>
        <SettingDrawer ref="settingDrawerRef" />
    </header>
</template>

<style scoped lang="scss">
.header {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 3;
    padding: 0 24px;
}
</style>
