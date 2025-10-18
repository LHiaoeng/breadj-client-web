<script setup lang="ts">
import { MenuOutlined, ShopOutlined, BgColorsOutlined } from '@ant-design/icons-vue'
import SettingDrawer from '@/components/SettingDrawer'
import { ref } from 'vue'
import LogoSvg from '@/components/common/LogoSvg.vue'
import { projectTitle, projectSlogan } from '@/config'
import { useRouter } from 'vue-router'

const settingDrawerRef = ref(null)
const router = useRouter()

const showSettingDrawer = () => {
    settingDrawerRef.value.open = true
}

const handleClick = ({ key }: { key: string }) => {
    const routeData = router.resolve({
        name: key
    })
    window.open(routeData.href, '_blank')
}
</script>

<template>
    <header class="header">
        <a-flex>
            <a-flex flex="1" gap="middle" class="left-content">
                <a
                    target="_blank"
                    href="https://www.breadj.com/"
                    :title="`${projectTitle} - ${projectSlogan}`"
                >
                    <LogoSvg class="logo" />
                </a>
                <a-dropdown>
                    <IconFont class="other-icon" type="icon-lol1" />
                    <template #overlay>
                        <a-menu @click="handleClick">
                            <a-menu-item key="LolMythicShop"><ShopOutlined /> 神话商店</a-menu-item>
                            <a-menu-item key="LolPrestigeChromaHub">
                                <BgColorsOutlined /> 臻彩藏馆
                                <a-tag color="purple">Beta</a-tag></a-menu-item
                            >
                        </a-menu>
                    </template>
                </a-dropdown>
            </a-flex>
            <a-flex justify="center" class="setting_wrapper">
                <a-button type="text" @click="showSettingDrawer"><MenuOutlined /></a-button>
            </a-flex>
        </a-flex>

        <SettingDrawer ref="settingDrawerRef" />
    </header>
</template>

<style scoped lang="scss">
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

        .other-icon {
            font-size: calc(var(--fontSize) * 2px);
        }
    }

    .setting_wrapper {
        width: fit-content;
        background-color: var(--colorBgContainer);
        border-radius: calc(var(--borderRadiusLG) * 1px);
    }
}
</style>
