import fetchBaiduSuggestions from './baidu'
import fetchGoogleSuggestions from './google'
import fetchBingSuggestions from './bing'

// 定义默认的搜索引擎服务
const DEFAULT_ENGINE = 'bing'

// 定义引擎服务映射
const engineServiceMap = {
    baidu: fetchBaiduSuggestions,
    google: fetchGoogleSuggestions,
    bing: fetchBingSuggestions
}

/**
 * 获取指定搜索引擎的建议服务
 * @param engine 搜索引擎标识
 * @param keyword 搜索关键词
 * @returns 返回搜索建议结果
 */
const getSuggestionService = async (engine: string, keyword: string) => {
    const service = engineServiceMap[engine] || engineServiceMap[DEFAULT_ENGINE]
    try {
        return await service(keyword)
    } catch (error) {
        console.error(`Failed to fetch suggestions from ${engine}:`, error)
        // 如果指定引擎服务失败，回退到默认引擎服务
        return engineServiceMap[DEFAULT_ENGINE](keyword)
    }
}

/**
 * 检测搜索引擎是否可用
 * @param engine 搜索引擎标识
 * @returns 返回布尔值，表示搜索引擎是否可用
 */
const checkEngineAvailability = async (engine: string): Promise<boolean> => {
    const service = engineServiceMap[engine]
    try {
        // 尝试调用服务，使用空关键词进行检测
        await service('')
        return true
    } catch (error) {
        console.error(`Engine ${engine} is unavailable:`, error)
        return false
    }
}

export { getSuggestionService, checkEngineAvailability }
