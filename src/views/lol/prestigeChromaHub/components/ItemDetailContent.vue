<script setup lang="ts">
import { computed } from 'vue'
import type { PrestigeChroma } from '@/types/lol/prestige-chroma.d'

interface Props {
    item: PrestigeChroma
    categoryTagColor: string
    releaseDate?: string
    isMobile?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'filter-keyword', keyword: string): void
}>()

const descriptionStyles = {
    label: {
        width: '68px'
    }
}

const hasBasicInfo = computed(() =>
    Boolean(props.item.heroName || props.item.cname || props.releaseDate)
)

const loreSections = computed(() =>
    [
        { key: 'skinLines', title: '皮肤系列', items: props.item.skinLines || [] },
        { key: 'universes', title: '皮肤宇宙', items: props.item.universes || [] }
    ].filter((section) => section.items.length > 0)
)
</script>

<template>
    <a-flex vertical :gap="10" class="item-detail-content" :class="{ 'is-mobile': isMobile }">
        <!-- 层次 1：基础信息 -->
        <a-descriptions v-if="hasBasicInfo" size="small" :column="1" :styles="descriptionStyles">
            <a-descriptions-item v-if="item.heroName" label="英雄">
                <a-typography-link @click="emit('filter-keyword', item.heroName)">
                    {{ item.heroName }}
                </a-typography-link>
            </a-descriptions-item>
            <a-descriptions-item v-if="item.cname" label="分类">
                <a-tag :color="categoryTagColor" variant="filled">{{ item.cname }}</a-tag>
            </a-descriptions-item>
            <a-descriptions-item v-if="releaseDate" label="上线日期">
                <a-typography-text>{{ releaseDate }}</a-typography-text>
            </a-descriptions-item>
        </a-descriptions>

        <!-- 层次 2 / 3：皮肤系列 & 皮肤宇宙 -->
        <template v-for="(section, idx) in loreSections" :key="section.key">
            <a-divider v-if="hasBasicInfo || idx > 0" class="detail-divider" />
            <a-flex vertical :gap="8">
                <a-typography-text type="secondary" strong>{{ section.title }}</a-typography-text>
                <a-flex v-for="entry in section.items" :key="entry.id" vertical :gap="4">
                    <a-typography-link strong @click="emit('filter-keyword', entry.name)">
                        {{ entry.name }}
                    </a-typography-link>
                    <a-typography-paragraph
                        v-if="entry.description"
                        type="secondary"
                        class="detail-paragraph"
                        :ellipsis="{ rows: 3, expandable: true, symbol: '展开' }"
                    >
                        {{ entry.description }}
                    </a-typography-paragraph>
                </a-flex>
            </a-flex>
        </template>

        <a-empty
            v-if="!hasBasicInfo && !loreSections.length"
            description="暂无更多信息"
            :image-style="{ height: '40px' }"
        />
    </a-flex>
</template>

<style scoped lang="scss">
.item-detail-content {
    width: 320px;
    max-width: calc(100vw - 48px);
    max-height: 380px;
    overflow-y: auto;
    overscroll-behavior: contain;

    &.is-mobile {
        width: 100%;
        max-width: none;
        max-height: 60vh;
    }
}

.detail-divider {
    margin: 2px 0;
}

.detail-paragraph {
    margin-bottom: 0;
}
</style>
