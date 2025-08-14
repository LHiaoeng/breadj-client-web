<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import type { Shortcut } from '@/store/modules/CustomShortcutStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import ShortcutItem from './ShortcutItem.vue'
import ShortcutForm from './ShortcutForm.vue'

const customShortcutStore = useCustomShortcutStore()
const { shortcuts, isShowCustomShortcuts } = storeToRefs(customShortcutStore)
const mainLayoutStore = useMainLayoutStore()
const { scrollPosition } = storeToRefs(mainLayoutStore)

const isScrollShow = ref<boolean>(true)

// 表单相关状态
const isFormVisible = ref(false)
const editingShortcut = ref<Shortcut | null>(null)

// 拖拽相关状态
const draggedItem = ref<Shortcut | null>(null)
const dragOverItem = ref<Shortcut | null>(null)

// 处理添加快捷方式
const handleAddShortcut = () => {
    editingShortcut.value = null
    isFormVisible.value = true
}

// 处理点击快捷方式
const handleShortcutClick = (url: string) => {
    if (url === 'add') {
        handleAddShortcut()
    } else if (url) {
        window.open(url, '_blank')
    }
}

// 处理编辑快捷方式
const handleEditShortcut = (shortcut: Shortcut) => {
    editingShortcut.value = shortcut
    isFormVisible.value = true
}

// 处理删除快捷方式
const handleDeleteShortcut = (id: string) => {
    customShortcutStore.deleteShortcut(id)
}

// 保存快捷方式
const handleSaveShortcut = (shortcut: any) => {
    if ('id' in shortcut) {
        // 编辑
        const { id, ...updateData } = shortcut
        customShortcutStore.updateShortcut(id, updateData)
    } else {
        // 新增
        customShortcutStore.addShortcut(shortcut)
    }
}

// 拖拽开始事件
const handleDragStart = (event: DragEvent, shortcut: Shortcut) => {
    draggedItem.value = shortcut
    if (event.dataTransfer) {
        const { dataTransfer } = event
        dataTransfer.effectAllowed = 'move'
    }
}

// 拖拽经过事件
const handleDragOver = (event: DragEvent, shortcut: Shortcut) => {
    event.preventDefault()
    dragOverItem.value = shortcut

    if (event.dataTransfer) {
        const { dataTransfer } = event
        dataTransfer.dropEffect = 'move'
    }
}

// 放置事件
const handleDrop = (event: DragEvent, shortcut: Shortcut) => {
    event.preventDefault()
    if (!draggedItem.value) return

    // 如果拖拽的和放置的是同一个元素，则不处理
    if (draggedItem.value.id === shortcut.id) {
        return
    }

    // 重新排序
    const newShortcuts = [...shortcuts.value]
    const draggedIndex = newShortcuts.findIndex((s) => s.id === draggedItem.value!.id)
    const targetIndex = newShortcuts.findIndex((s) => s.id === shortcut.id)

    if (draggedIndex !== -1 && targetIndex !== -1) {
        // 移除拖拽项
        const [removed] = newShortcuts.splice(draggedIndex, 1)
        // 在目标位置插入
        newShortcuts.splice(targetIndex, 0, removed)

        // 更新store中的顺序
        customShortcutStore.reorderShortcuts(newShortcuts)
    }

    // 重置拖拽状态
    draggedItem.value = null
    dragOverItem.value = null
}

// 拖拽结束事件
const handleDragEnd = () => {
    draggedItem.value = null
    dragOverItem.value = null
}

watchEffect(() => {
    // 监听scrollPosition 不等于 0 时，CustomShortcuts隐藏
    if (isShowCustomShortcuts) {
        isScrollShow.value = scrollPosition.value === 0
    }
})
</script>

<template>
    <div v-if="isShowCustomShortcuts" class="custom-shortcut-container">
        <a-card v-show="isScrollShow">
            <div class="shortcut-grid">
                <ShortcutItem
                    v-for="shortcut in shortcuts"
                    :key="shortcut.id"
                    :shortcut="shortcut"
                    @click="handleShortcutClick"
                    @edit="handleEditShortcut"
                    @delete="handleDeleteShortcut"
                    @dragstart="handleDragStart"
                    @dragover="handleDragOver"
                    @drop="handleDrop"
                    @dragend="handleDragEnd"
                    :class="{
                        dragging: draggedItem?.id === shortcut.id,
                        'drag-over': dragOverItem?.id === shortcut.id
                    }"
                />
                <!-- 添加按钮作为网格项显示 -->
                <ShortcutItem is-add-button @click="handleShortcutClick" />
            </div>

            <ShortcutForm
                v-model:visible="isFormVisible"
                :shortcut="editingShortcut"
                @save="handleSaveShortcut"
            />
        </a-card>
    </div>
</template>

<style scoped lang="scss">
.custom-shortcut-container {
    position: absolute;
    width: var(--mainContentWidth);
    top: 51%;
    z-index: $searchBox-zIndex;
    left: 0;
    right: 0;
    margin: auto;
    opacity: var(--bgOpacity);

    .shortcut-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        h3 {
            margin: 0;
        }
    }

    .shortcut-grid {
        display: grid;
        gap: 16px;
        width: 100%;
        // 确保即使不满一行也居中显示
        grid-template-columns: repeat(auto-fit, minmax($shortcutItemWidth, max-content));
        justify-content: center;
    }

    .empty-shortcuts {
        padding: 24px 0;
        text-align: center;
    }
}
</style>
