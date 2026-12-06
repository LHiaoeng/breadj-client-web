<script setup lang="ts">
import { h, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { MenuProps } from 'antdv-next'
import { MenuOutlined, ShopOutlined, BgColorsOutlined } from '@antdv-next/icons'
import SettingDrawer from '@/components/SettingDrawer'
import LogoSvg from '@/components/common/LogoSvg.vue'
import { projectTitle, projectSlogan } from '@/config'

const settingDrawerRef = ref<{ open: boolean } | null>(null)
const router = useRouter()

const showSettingDrawer = () => {
    if (settingDrawerRef.value) {
        settingDrawerRef.value.open = true
    }
}

const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    const routeData = router.resolve({
        name: String(key)
    })
    window.open(routeData.href, '_blank')
}

const lolDropdownMenu: MenuProps = {
    items: [
        {
            key: 'LolMythicShop',
            icon: () => h(ShopOutlined),
            label: '神话商店'
        },
        {
            key: 'LolPrestigeChromaHub',
            icon: () => h(BgColorsOutlined),
            label: '臻彩藏馆'
        }
    ],
    onClick: handleMenuClick
}
</script>

<template>
    <header class="header">
        <a-flex align="center">
            <a-flex flex="1" gap="middle" align="center" class="left-content">
                <a
                    class="logo-link"
                    target="_blank"
                    href="https://www.breadj.com/"
                    :title="`${projectTitle} - ${projectSlogan}`"
                >
                    <LogoSvg class="logo" />
                </a>
                <a-dropdown :menu="lolDropdownMenu" :trigger="['hover', 'click']">
                    <span class="lol-trigger" role="button" tabindex="0" title="英雄联盟专题">
                        <IconFont class="other-icon" type="icon-lol1" />
                    </span>
                </a-dropdown>
            </a-flex>
            <a-flex justify="center" class="setting_wrapper">
                <a-tooltip title="偏好设置" placement="bottomRight">
                    <a-button
                        type="text"
                        class="setting-btn"
                        aria-label="打开偏好设置"
                        @click="showSettingDrawer"
                    >
                        <MenuOutlined />
                    </a-button>
                </a-tooltip>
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
    width: 100%;
    padding: 10px 24px;

    .left-content {
        .logo-link {
            display: inline-flex;
            align-items: center;
            height: calc(var(--controlHeight, 32) * 1px);
        }

        .logo {
            width: auto;
            height: 100%;
        }

        .lol-trigger {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }

        .other-icon {
            font-size: calc(var(--fontSize, 14) * 2px);
            cursor: pointer;
        }
    }

    .setting_wrapper {
        width: fit-content;
        background-color: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG) * 1px);
        backdrop-filter: blur(12px) saturate(140%);

        .setting-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
    }
}

@media (max-width: 991px) {
    .header {
        padding: 10px 16px;
    }
}

@media (max-width: 767px) {
    .header {
        padding: 8px 12px;

        .setting_wrapper {
            .setting-btn {
                min-width: 36px;
                min-height: 36px;
            }
        }
    }
}
</style>
