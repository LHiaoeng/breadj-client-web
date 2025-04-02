<script setup lang="ts">
import { MenuOutlined } from '@ant-design/icons-vue'
import SettingDrawer from '@/components/SettingDrawer'
import { computed, ref } from 'vue'
import { theme } from 'ant-design-vue'
import LogoSvg from '@/components/common/LogoSvg.vue'
import { projectTitle, projectSlogan } from '@/config'

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--colorBgContainer': token.value.colorBgContainer,
        '--borderRadiusLG': token.value.borderRadiusLG
    }
})

const settingDrawerRef = ref(null)

const showSettingDrawer = () => {
    settingDrawerRef.value.open = true
}
</script>

<template>
    <header class="header" :style="themeVariables">
        <a-flex>
            <a-flex flex="1" class="left-content">
                <a
                    target="_blank"
                    href="https://breadj.com/"
                    :title="`${projectTitle} - ${projectSlogan}`"
                >
                    <LogoSvg class="logo" />
                </a>
            </a-flex>
            <a-flex justify="center" class="setting_wrapper">
                <a-button type="text" @click="showSettingDrawer"><MenuOutlined /></a-button>
            </a-flex>
        </a-flex>

        <SettingDrawer ref="settingDrawerRef" />
    </header>
</template>

<style scoped lang="scss">
@import '@/styles/global.scss';
.header {
    position: fixed;
    top: 0;
    left: 0;
    z-index: $header-zIndex;
    padding: 10px 24px;
    width: 100%;

    .left-content {
        .logo {
            width: auto;
            height: 100%;
        }
    }

    .setting_wrapper {
        width: fit-content;
        background-color: var(--colorBgContainer);
        border-radius: calc(var(--borderRadiusLG) * 1px);
    }
}
</style>
