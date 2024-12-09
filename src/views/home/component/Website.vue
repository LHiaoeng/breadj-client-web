<script setup lang="ts">
import { ref, reactive, h, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import type { AnchorProps } from 'ant-design-vue'
import websiteData from '@/json/website.json'

const scrollContainer = ref<HTMLElement | null>(document.querySelector('.scrollCont'))

const targetOffset = ref<number | undefined>(250)

const baseStyle: CSSProperties = {
    width: '100%',
    height: '300px'
}
const handleClick: AnchorProps['onClick'] = (e, link) => {
    e.preventDefault()
    console.log(link)
}
</script>

<template>
    <div class="websitePan">
        <a-layout>
            <a-layout-sider :style="{ background: '#fff' }">
                <a-anchor
                    :get-container="() => scrollContainer"
                    @click="handleClick"
                    :target-offset="targetOffset"
                    :items="websiteData"
                ></a-anchor>
            </a-layout-sider>
            <a-layout
                ><a-flex vertical>
                    <div
                        v-for="(item, index) in new Array(5)"
                        :key="item"
                        :id="`div${index}`"
                        :style="{
                            ...baseStyle,
                            background: `${index % 2 ? '#1677ff' : '#1677ffbf'}`
                        }"
                    /> </a-flex
            ></a-layout>
        </a-layout>
    </div>
</template>

<style scoped lang="scss">
.websitePan {
    width: 100%;
    height: 100%;
    background-color: white;
}
</style>
