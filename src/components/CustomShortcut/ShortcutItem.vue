<script setup lang="ts">
import { ref, h } from 'vue'
import type { Shortcut } from '@/store/modules/CustomShortcutStore'
import { MoreOutlined, LinkOutlined, PlusOutlined } from '@antdv-next/icons'
import type { MenuProps } from 'antdv-next'

interface Props {
    shortcut?: Shortcut
    isAddButton?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits(['click', 'edit', 'delete', 'dragstart', 'dragover', 'drop', 'dragend'])

const visible = ref<boolean>(false)

const handleClick = () => {
    if (props.isAddButton) {
        emit('click', 'add')
    } else if (props.shortcut) {
        emit('click', props.shortcut.url)
    }
}

const handleEdit = () => {
    if (props.shortcut) {
        emit('edit', props.shortcut)
    }
}

const handleDelete = () => {
    if (props.shortcut) {
        emit('delete', props.shortcut.id)
    }
}

const handleDragStart = (event: DragEvent) => {
    if (props.shortcut) {
        emit('dragstart', event, props.shortcut)
    }
}

const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (props.shortcut) {
        emit('dragover', event, props.shortcut)
    }
}

const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    if (props.shortcut) {
        emit('drop', event, props.shortcut)
    }
}

const handleDragEnd = (event: DragEvent) => {
    emit('dragend', event)
}

const items: MenuProps['items'] = [
    {
        key: 'edit',
        label: '修改快捷方式'
    },
    {
        key: 'delete',
        label: '移除'
    }
]

const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'edit') {
        handleEdit()
    } else if (key === 'delete') {
        visible.value = true
    }
}

const cancel = () => {
    visible.value = false
}

const handleVisibleChange = (bool: boolean) => {
    if (!bool) {
        visible.value = false
    }
}
</script>

<template>
    <a-popconfirm
        v-if="!isAddButton"
        title="确定要移除这个快捷方式吗？"
        :open="visible"
        ok-text="确定"
        cancel-text="取消"
        @confirm="handleDelete"
        @cancel="cancel"
        @openChange="handleVisibleChange"
    >
        <div
            class="shortcut-item"
            :class="{ 'add-shortcut': isAddButton }"
            @click="handleClick"
            draggable="true"
            @dragstart="handleDragStart"
            @dragover="handleDragOver"
            @drop="handleDrop"
            @dragend="handleDragEnd"
            :title="shortcut?.title"
        >
            <div class="shortcut-icon">
                <PlusOutlined v-if="isAddButton" />
                <LinkOutlined v-else-if="!shortcut || !shortcut.icon" />
                <IconFont v-else :type="shortcut.icon" />
            </div>
            <div class="shortcut-title">
                {{ isAddButton ? '添加快捷方式' : shortcut?.title }}
            </div>
            <div
                v-if="!isAddButton && shortcut"
                class="shortcut-actions"
                :title="`可对“${shortcut.title}”快捷方式执行的更多操作`"
            >
                <a-dropdown :trigger="['click']" :menu="{ items, onClick: handleMenuClick }">
                    <a-button
                        @click.stop.prevent
                        shape="circle"
                        type="text"
                        size="small"
                        :icon="h(MoreOutlined)"
                    ></a-button>
                </a-dropdown>
            </div>
        </div>
    </a-popconfirm>
    <div
        v-else
        class="shortcut-item"
        :class="{ 'add-shortcut': isAddButton }"
        @click="handleClick"
        draggable="false"
    >
        <div class="shortcut-icon">
            <PlusOutlined />
        </div>
        <div class="shortcut-title">{{ isAddButton ? '添加快捷方式' : shortcut?.title }}</div>
    </div>
</template>

<style scoped lang="scss">
$borderDefaultColor: var(--colorBorderSecondary);
$iconWidth: calc(var(--controlHeight) * 1px);

.shortcut-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: calc(var(--padding) / 2 * 1px);
    border-radius: calc(var(--borderRadius) * 1px);
    background: var(--colorBgContainer);
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    width: 100%;
    max-width: $shortcutItemWidth;
    border: 1px solid $borderDefaultColor;

    &:hover {
        border-color: var(--primaryColor);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        .shortcut-actions {
            display: block;
        }
    }

    &.add-shortcut {
        border: 1px dashed $borderDefaultColor;
        background: transparent;

        &:hover {
            border-color: var(--primaryColor);
            background: var(--colorBgContainer);
        }
    }

    &.dragging {
        opacity: 0.5;
    }

    &.drag-over {
        border-color: var(--primaryColor);
        box-shadow: 0 0 0 2px var(--primaryColor);
    }

    .shortcut-icon {
        font-size: calc((var(--fontSize) - 2) * 2px);
        margin-bottom: 8px;
        width: $iconWidth;
        height: $iconWidth;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: var(--primaryColor);
        color: white;

        .add-shortcut & {
            background: var(--colorFillTertiary);
            color: var(--colorTextSecondary);
        }
    }

    .shortcut-title {
        font-size: calc(var(--fontSize) * 1px);
        text-align: center;
        width: 100%;
        overflow: hidden; //超出的文本隐藏
        text-overflow: ellipsis; //溢出用省略号显示
        white-space: nowrap; //溢出不换行

        .add-shortcut & {
            color: var(--colorTextSecondary);
        }
    }

    .shortcut-actions {
        position: absolute;
        top: 4px;
        right: 4px;
        display: none;

        button {
            font-size: 12px;
        }
    }
}

@media (hover: none), (max-width: 767px) {
    .shortcut-item {
        padding: 8px 6px;

        .shortcut-icon {
            margin-bottom: 6px;
        }

        .shortcut-title {
            font-size: 12px;
        }

        .shortcut-actions {
            top: 2px;
            right: 2px;
            display: block;
            opacity: 0.72;
        }
    }
}
</style>
