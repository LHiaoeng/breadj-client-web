import { defineStore } from 'pinia'
import { Dict } from '@/api/dict'

const useDictStore = defineStore('DictStore', {
    state: () => ({
        sysDictList: [] as Dict[]
    }),
    actions: {
        setSysDictList(list: Dict[]) {
            this.sysDictList = list
        }
    },
    persist: {
        storage: localStorage,
        paths: ['sysDictList']
    }
})

export default useDictStore
