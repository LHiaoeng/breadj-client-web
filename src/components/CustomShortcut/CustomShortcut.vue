<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import type { Shortcut } from '@/store/modules/CustomShortcutStore'
import ShortcutItem from './ShortcutItem.vue'
import ShortcutForm from './ShortcutForm.vue'

const customShortcutStore = useCustomShortcutStore()
const { shortcuts, isShowCustomShortcuts } = storeToRefs(customShortcutStore)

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
</script>

<template>
    <div v-if="isShowCustomShortcuts" class="custom-shortcut-container">
        <a-card
            variant="borderless"
            class="shortcut-card"
            :styles="{ body: { height: '100%', overflowY: 'auto' } }"
        >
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
    .shortcut-card {
        height: 100%;
        background: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        backdrop-filter: blur(12px) saturate(140%);

        .shortcut-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
            gap: 12px;
            justify-items: center;
            width: 100%;
        }

        .empty-shortcuts {
            padding: 24px 0;
            text-align: center;
        }
    }
}

@media (max-width: 991px) {
    .custom-shortcut-container {
        .shortcut-card {
            .shortcut-grid {
                grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
                gap: 10px;
            }
        }
    }
}

@media (max-width: 767px) {
    .custom-shortcut-container {
        .shortcut-card {
            :deep(.ant-card-body) {
                padding: 12px 10px;
            }

            .shortcut-grid {
                grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
                gap: 8px;
            }
        }
    }
}
</style>
