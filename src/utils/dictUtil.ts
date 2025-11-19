import { getDictList } from '@/api/dict'
import useDictStore from '@/store/modules/DictStore'
import { dictConfig } from '@/config'

/**
 * 初始化系统字典
 * 从远程获取字典数据并存储到全局状态管理中
 */
export const initSysDict = async (): Promise<void> => {
    try {
        // 从配置中提取所有需要的字典编码
        const dictCodes: string[] = Object.values(dictConfig).map((item) => item.code)

        // 如果没有需要加载的字典编码，则直接返回
        if (dictCodes.length === 0) {
            return
        }

        // 获取字典数据
        const res = await getDictList({ dictCodes })
        const dictList = res.data

        // 存储到全局状态管理
        const dictStore = useDictStore()
        dictStore.setSysDictList(dictList)
    } catch (error) {
        console.error('Failed to initialize system dictionaries:', error)
        // 不再抛出错误，避免影响应用启动
    }
}

/**
 * 异步初始化系统字典（非阻塞）
 * 可用于应用启动时在后台初始化字典
 */
export const initSysDictAsync = (): void => {
    initSysDict().catch((error) => {
        console.warn('Dictionary initialization failed in background:', error)
    })
}
