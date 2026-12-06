<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Shortcut } from '@/store/modules/CustomShortcutStore'
import IconSelector from '@/components/common/IconSelector.vue'

const props = defineProps<{
    shortcut?: Shortcut | null
    visible: boolean
}>()

const emit = defineEmits(['update:visible', 'save', 'cancel'])

const formRef = ref()
const formState = ref({
    title: '',
    url: '',
    icon: ''
})

const rules = {
    title: [{ required: true, message: '请输入标题' }],
    url: [
        { required: true, message: '请输入链接' },
        {
            pattern: /^(https?:\/\/)/,
            message: '链接必须以 http:// 或 https:// 开头'
        }
    ]
}

// 监听visible变化，重置表单
watch(
    () => props.visible,
    (newVal) => {
        if (newVal) {
            if (props.shortcut) {
                formState.value = {
                    title: props.shortcut.title,
                    url: props.shortcut.url,
                    icon: props.shortcut.icon || ''
                }
            } else {
                formState.value = {
                    title: '',
                    url: '',
                    icon: ''
                }
            }
        }
    }
)

const handleCancel = () => {
    emit('update:visible', false)
    emit('cancel')
    formRef.value?.resetFields()
}

const handleOk = () => {
    formRef.value
        .validate()
        .then(() => {
            if (props.shortcut) {
                // 编辑模式
                emit('save', {
                    id: props.shortcut.id,
                    ...formState.value
                })
            } else {
                // 新增模式
                emit('save', { ...formState.value })
            }
            handleCancel()
        })
        .catch(() => {
            // 验证失败，不执行任何操作
        })
}
</script>

<template>
    <a-modal
        :open="visible"
        :title="shortcut ? '编辑快捷方式' : '添加快捷方式'"
        :confirm-loading="false"
        centered
        width="min(500px, calc(100vw - 24px))"
        @ok="handleOk"
        @cancel="handleCancel"
    >
        <a-form ref="formRef" :model="formState" :rules="rules" layout="vertical">
            <a-form-item label="标题" name="title">
                <a-input v-model:value="formState.title" placeholder="请输入标题" />
            </a-form-item>

            <a-form-item label="链接" name="url">
                <a-input
                    v-model:value="formState.url"
                    placeholder="请输入链接，以http://或https://开头"
                />
            </a-form-item>

            <a-form-item label="图标(可选)" name="icon">
                <IconSelector v-model="formState.icon" />
            </a-form-item>
        </a-form>
    </a-modal>
</template>

<style scoped lang="scss">
:deep(.ant-form-item) {
    margin-bottom: 12px;
}
</style>
