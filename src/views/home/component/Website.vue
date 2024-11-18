<script setup lang="ts">
import { ref, reactive, h, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import type { AnchorProps } from 'ant-design-vue'

const targetOffset = ref<number | undefined>(undefined)
onMounted(() => {
    targetOffset.value = window.innerHeight / 2
})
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
                    @click="handleClick"
                    :target-offset="targetOffset"
                    :items="[
                        {
                            key: '1',
                            href: '#div1',
                            title: 'Basic demo'
                        },
                        {
                            key: '2',
                            href: '#div2',
                            title: 'Static demo'
                        },
                        {
                            key: '3',
                            href: '#div3',
                            title: 'API',
                            children: [
                                {
                                    key: '4',
                                    href: '#div4',
                                    title: 'Anchor Props'
                                },
                                {
                                    key: '5',
                                    href: '#div5',
                                    title: 'Link Props'
                                }
                            ]
                        }
                    ]"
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
