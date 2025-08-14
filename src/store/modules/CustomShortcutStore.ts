import { defineStore } from 'pinia'

export interface Shortcut {
    id: string
    title: string
    url: string
    icon?: string
}

interface CustomShortcutState {
    shortcuts: Shortcut[]
    isShowCustomShortcuts: boolean
}

const useCustomShortcutStore = defineStore('CustomShortcutStore', {
    state: (): CustomShortcutState => ({
        shortcuts: [],
        isShowCustomShortcuts: true
    }),

    actions: {
        // 添加快捷方式
        addShortcut(shortcut: Omit<Shortcut, 'id'>) {
            const newShortcut: Shortcut = {
                ...shortcut,
                id: Date.now().toString()
            }
            this.shortcuts.push(newShortcut)
        },

        // 更新快捷方式
        updateShortcut(id: string, updatedShortcut: Partial<Shortcut>) {
            const index = this.shortcuts.findIndex((s) => s.id === id)
            if (index !== -1) {
                this.shortcuts[index] = { ...this.shortcuts[index], ...updatedShortcut }
            }
        },

        // 删除快捷方式
        deleteShortcut(id: string) {
            this.shortcuts = this.shortcuts.filter((s) => s.id !== id)
        },

        // 清空所有快捷方式
        clearAllShortcuts() {
            this.shortcuts = []
        },

        // 设置是否显示自定义快捷方式
        setShowCustomShortcuts(show: boolean) {
            this.isShowCustomShortcuts = show
        },

        // 重新排序快捷方式
        reorderShortcuts(newOrder: Shortcut[]) {
            this.shortcuts = newOrder
        }
    },

    persist: {
        storage: localStorage,
        paths: ['shortcuts', 'isShowCustomShortcuts']
    }
})

export default useCustomShortcutStore
