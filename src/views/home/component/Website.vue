<script setup lang="ts">
import { ref, reactive, h, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import type { AnchorProps } from 'ant-design-vue'
import websiteData from '@/json/website.json'

const scrollContainer = ref<HTMLElement | null>(null)

const targetOffset = ref<number | undefined>(350)

const baseStyle: CSSProperties = {
    width: '100%',
    height: '300px'
}
const handleClick: AnchorProps['onClick'] = (e, link) => {
    e.preventDefault()
    console.log(link)
}

onMounted(() => {
    scrollContainer.value = document.querySelector('.scrollCont')
})

interface DataItem {
    title: string
}
const data: DataItem[] = [
    {
        title: 'Ant Design Title 1'
    },
    {
        title: 'Ant Design Title 2'
    },
    {
        title: 'Ant Design Title 3'
    },
    {
        title: 'Ant Design Title 4'
    },
    {
        title: 'Ant Design Title 1'
    },
    {
        title: 'Ant Design Title 2'
    },
    {
        title: 'Ant Design Title 3'
    },
    {
        title: 'Ant Design Title 4'
    }
]
</script>

<template>
    <a-flex align="flex-start" gap="large">
        <div class="leftCont">
            <a-anchor
                :get-container="() => scrollContainer"
                wrapper-class="anchorWrapper"
                @click="handleClick"
                :target-offset="targetOffset"
                :items="websiteData"
            ></a-anchor>
        </div>

        <a-flex class="rightCont" flex="1" vertical gap="middle">
            <a-card
                title="Card Title"
                size="small"
                v-for="(item, index) in new Array(5)"
                :key="item"
                :id="`div${index}`"
                class="itemCard"
            >
                <!--                <a-list :grid="{ gutter: 16, column: 4 }" :data-source="data">-->
                <!--                    <template #renderItem="{ item }">-->
                <!--                        <a-list-item>-->
                <!--                            <a-list-item-meta-->
                <!--                                description="Ant Design, a design language for background applications, is refined by Ant UED Team"-->
                <!--                            >-->
                <!--                                <template #title>-->
                <!--                                    <a href="https://www.antdv.com/">{{ item.title }}</a>-->
                <!--                                </template>-->
                <!--                                <template #avatar>-->
                <!--                                    <a-avatar-->
                <!--                                        src="https://api.ekumao.com/api/favicon?url=https://0x3.com/"-->
                <!--                                    />-->
                <!--                                </template>-->
                <!--                            </a-list-item-meta>-->
                <!--                        </a-list-item>-->
                <!--                    </template>-->
                <!--                </a-list>-->

                <!--                <a-card-grid style="width: 25%; text-align: center">Content</a-card-grid>-->
                <!--                <a-card-grid style="width: 25%; text-align: center">Content</a-card-grid>-->
                <!--                <a-card-grid style="width: 25%; text-align: center">Content</a-card-grid>-->
                <!--                <a-card-grid style="width: 25%; text-align: center">Content</a-card-grid>-->
                <!--                <a-card-grid style="width: 25%; text-align: center"-->
                <!--                    ><a-card-meta title="Card title" description="This is the description">-->
                <!--                        <template #avatar>-->
                <!--                            <a-avatar src="https://joeschmoe.io/api/v1/random" />-->
                <!--                        </template> </a-card-meta-->
                <!--                ></a-card-grid>-->
                <!--                <a-card-grid style="width: 25%; text-align: center">Content</a-card-grid>-->

                <a-row :gutter="16">
                    <a-col :span="8">
                        <a-card hoverable>
                            <a-card-meta
                                title="Card title"
                                description="This is the descriptionThis is the descriptionThis is the descriptionThis is the descriptionThis is the descriptionThis is the descriptionThis is the descriptionThis is the description"
                            >
                                <template #avatar>
                                    <a-avatar
                                        shape="square"
                                        size="large"
                                        src="https://api.ekumao.com/api/favicon?url=https://0x3.com/"
                                    />
                                </template>
                            </a-card-meta>
                        </a-card>
                    </a-col>
                    <a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card>
                    </a-col>
                    <a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card>
                    </a-col>
                    <a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card>
                    </a-col>
                    <a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card> </a-col
                    ><a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card> </a-col
                    ><a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card> </a-col
                    ><a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card> </a-col
                    ><a-col :span="8">
                        <a-card title="Card title" :bordered="false">
                            <p>card content</p>
                        </a-card>
                    </a-col>
                </a-row>
            </a-card>
        </a-flex>
    </a-flex>
</template>

<style scoped lang="scss">
.websitePan {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: flex-start;

    .anchorCont {
        background: red;
        width: 300px;
    }

    .webCont {
        flex: 1;
        background: blue;
    }
}

.leftCont {
    width: 300px;

    :deep(.anchorWrapper) {
        background: rgba(255, 255, 255, 0.8);
        padding: 12px 24px 12px 12px;
        margin-block-start: 0;
        border-radius: 8px;
    }
}

.rightCont {
    .itemCard {
        background: rgba(255, 255, 255, 0.8);
    }
}
</style>
