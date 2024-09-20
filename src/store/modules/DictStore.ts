import { defineStore } from 'pinia'
import { Dict } from '@/api/dict'

export const useDictStore = defineStore('DictStore', {
    state: () => ({
        sysDictList: [] as Dict[]
    }),
    actions: {
        setSysDictList(list: Dict[]) {
            this.sysDictList = list
        }
    }
})
