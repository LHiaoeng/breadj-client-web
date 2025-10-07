import { defineStore } from 'pinia'
import { Dict } from '@/api/dict'

const useDictStore = defineStore('DictStore', {
    state: () => ({
        sysDictList: [] as Dict[]
    }),
    actions: {
        setSysDictList(list: Dict[]) {
            this.sysDictList = list
        },
        // 更优雅的合并字典列表到sysDictList的方法
        mergeSysDictList(list: Dict[]) {
            const existingDicts = new Map(this.sysDictList.map((dict) => [dict.id, dict]))
            const newDicts = new Map(list.map((dict) => [dict.dictCode, dict]))

            // 合并两个Map，新值会覆盖旧值
            this.sysDictList = Array.from(new Map([...existingDicts, ...newDicts]).values())
        }
    },
    persist: {
        storage: localStorage,
        paths: ['sysDictList']
    }
})

export default useDictStore
