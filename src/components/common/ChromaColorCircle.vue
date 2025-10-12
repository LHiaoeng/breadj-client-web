<template>
    <div class="chroma-color-circle-container">
        <div v-if="colors && colors.length > 0" class="color-segments" :style="circleStyle" />
        <div v-else class="empty-circle" />

        <!-- 加载状态 -->
        <a-spin v-if="loading" class="loading-overlay" size="small">
            <template #indicator>
                <LoadingOutlined style="color: white; font-size: 12px" />
            </template>
        </a-spin>

        <!-- 颜色弹出框 -->
        <a-popover
            v-if="uniqueColors.length > 0"
            placement="top"
            trigger="hover"
            overlayClassName="chroma-color-popover"
            :mouseEnterDelay="0.1"
            :mouseLeaveDelay="0.1"
        >
            <template #content>
                <a-flex gap="small" vertical>
                    <a-flex
                        gap="small"
                        v-for="(color, index) in uniqueColors"
                        :key="index"
                        class="color-item"
                    >
                        <a-button shape="circle" size="small" :style="{ backgroundColor: color }">
                        </a-button>
                        <span class="color-value">{{ color }}</span>
                        <!--                        <span class="chinese-color-name"-->
                        <!--                            >({{ getChineseColorName(getHueFromHex(color)) }})</span-->
                        <!--                        >-->
                    </a-flex>
                </a-flex>
            </template>
            <div class="popover-trigger" />
        </a-popover>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { LoadingOutlined } from '@ant-design/icons-vue'
import { getHueFromHex, getChineseColorName } from '@/utils/colorUtil'

const props = defineProps<{
    colors?: string[] | null
    loading?: boolean
}>()

// 去重后的颜色数组
const uniqueColors = computed(() => {
    if (!props.colors || props.colors.length === 0) {
        return []
    }
    // 使用原生JavaScript实现去重功能，避免依赖lodash-es
    return Array.from(new Set(props.colors))
})

// 圆形样式
const circleStyle = computed(() => {
    if (!uniqueColors.value || uniqueColors.value.length === 0) {
        return {}
    }

    // 如果只有一个颜色，直接使用背景色
    if (uniqueColors.value.length === 1) {
        return {
            backgroundColor: uniqueColors.value[0]
        }
    }

    // 当有两种颜色时，使用线性渐变实现对角线分割效果
    if (uniqueColors.value.length === 2) {
        // 创建一个旋转45度的线性渐变
        return {
            background: `linear-gradient(135deg, ${uniqueColors.value[0]} 50%, ${uniqueColors.value[1]} 50.3%)`
        }
    }

    // 当有多种颜色时，使用锥形渐变实现等分效果，并整体旋转45度
    const colorCount = uniqueColors.value.length
    const segmentAngle = 360 / colorCount
    const rotationOffset = 45 // 整个圆圈顺时针旋转45度

    const stops = []
    for (let i = 0; i < colorCount; i++) {
        const color = uniqueColors.value[i]
        const startAngle = (i * segmentAngle + rotationOffset) % 360
        let endAngle = ((i + 1) * segmentAngle + rotationOffset) % 360

        // 特殊处理：确保最后一个颜色结束在360度
        if (i === colorCount - 1) {
            endAngle = 360
        }

        // 添加渐变停止点
        if (i === 0) {
            stops.push(`${color} ${startAngle}deg`)
        }
        stops.push(`${color} ${endAngle}deg`)
    }

    return {
        background: `conic-gradient(${stops.join(', ')})`
    }
})
</script>

<style scoped lang="scss">
.chroma-color-circle-container {
    position: absolute;
    bottom: 10px;
    left: 50%;
    transform: translateX(-50%);
    width: 24px;
    height: 24px;
    z-index: 10;

    .color-segments,
    .empty-circle {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        border: 2px solid #d4af37;
        box-shadow: 0 0 4px rgba(0, 0, 0, 0.5);
    }

    .empty-circle {
        background-color: transparent;
    }

    .loading-overlay {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 30;
    }

    .popover-trigger {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        cursor: pointer;
    }

    .chinese-color-name {
        font-size: 12px;
        color: #666;
    }
}
</style>
