<script setup lang="ts">
import { SettingOutlined } from '@ant-design/icons-vue'
</script>

<template>
    <header>
        <!--        <div class="hp_media_container_gradient"></div>-->
        <!--        <div class="shaders"><div class="bottom"></div></div>-->
        <!--        <div-->
        <!--            class="img_cont"-->
        <!--            style="-->
        <!--                background-image: url('https://www.bing.com/th?id=OHR.LionCubs_ZH-CN8538754038_1920x1080.webp&qlt=50');-->
        <!--                display: block;-->
        <!--            "-->
        <!--        >-->
        <!--            <div class="hp_top_cover_dim" style="opacity: 0" data-priority="2"></div>-->
        <!--        </div>-->
        <a-flex class="headerEnd">
            <a-button type="text" size="small"><SettingOutlined /></a-button>
        </a-flex>
    </header>
</template>

<style scoped lang="scss">
.header {
    position: fixed;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    overflow: hidden;

    .hp_media_container_gradient {
        height: 60px;
        position: absolute;
        background: linear-gradient(rgba(0, 0, 0, 0.6), transparent);
        width: 100%;
        z-index: 1;
    }

    .shaders {
        position: fixed;
        height: 100vh;
        width: 100%;
        left: 0;
        top: 0;
        z-index: 1;

        .bottom {
            background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6) 100%);
            bottom: 0;
            left: 0;
            width: 100%;
            height: 28%;
            position: absolute;
        }
    }

    .img_cont {
        background-position: center;
        background-size: cover;
        width: 100%;
        height: 100vh;
        left: 0;
        top: 0;
        position: absolute;

        .hp_top_cover_dim {
            background: #555;
            height: 100%;
            width: 100%;
            opacity: 0;
        }
    }

    .headerEnd {
        float: right;

        button {
            width: auto;
            color: white;
        }
        button:hover {
            color: white;
            background: rgba(240, 240, 240, 0.2);
        }
    }
}
</style>
