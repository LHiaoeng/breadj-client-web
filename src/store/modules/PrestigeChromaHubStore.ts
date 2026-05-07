import { defineStore } from 'pinia'
import { PrestigeChroma } from '@/types/lol/prestige-chroma.d'

export interface PrestigeChromaHubState {
    // 数据列表
    prestigeChromas: PrestigeChroma[]
    // 加载状态
    loading: boolean
    // 排序方式: 'new'(由新到旧), 'old'(由旧到新), 'heroDesc'(按英雄臻彩数量由多到少), 'heroAsc'(按英雄臻彩数量由少到多), 'heroIdAsc'(按英雄ID升序), 'heroIdDesc'(按英雄ID降序), 'skinLineDesc'(按皮肤系列臻彩数量由多到少), 'skinLineAsc'(按皮肤系列臻彩数量由少到多), 'universeDesc'(按皮肤宇宙臻彩数量由多到少), 'universeAsc'(按皮肤宇宙臻彩数量由少到多)
    sortType:
        | 'new'
        | 'old'
        | 'heroDesc'
        | 'heroAsc'
        | 'heroIdAsc'
        | 'heroIdDesc'
        | 'skinLineDesc'
        | 'skinLineAsc'
        | 'universeDesc'
        | 'universeAsc'
    // 选中的分类IDs
    selectedCids: string[]
    // 是否只看新增臻彩
    newChromaOnly: boolean
    // 分组后的数据
    groupedChromas: Map<number, PrestigeChroma[]>
    // 搜索关键词
    searchKeyword: string
    // 背景图片URL
    backgroundUrl: string | null
}

const usePrestigeChromaHubStore = defineStore('PrestigeChromaStore', {
    state: (): PrestigeChromaHubState => ({
        prestigeChromas: [],
        loading: false,
        sortType: 'new',
        selectedCids: [],
        newChromaOnly: false,
        groupedChromas: new Map(),
        searchKeyword: '',
        backgroundUrl: null
    }),
    getters: {
        // 获取所有分类选项
        categoryOptions: (state) => {
            const cidMap = new Map<string, string>() // Map<cname, cid>
            state.prestigeChromas.forEach((chroma) => {
                if (chroma.cid && chroma.cname) {
                    cidMap.set(chroma.cid, chroma.cname)
                }
            })

            // 转换为选项数组
            const options = Array.from(cidMap.entries()).map(([cid, cname]) => ({
                label: cname,
                value: cid
            }))

            // 按照cname排序
            options.sort((a, b) => a.label.localeCompare(b.label))

            return options
        },

        // 获取筛选后的臻彩列表
        filteredPrestigeChromas: (state) => {
            let result = state.prestigeChromas

            // 如果没有选中任何分类，则返回所有数据
            if (state.selectedCids.length > 0) {
                // 返回匹配任一选中分类的数据
                result = result.filter((chroma) => state.selectedCids.includes(chroma.cid))
            }

            if (state.newChromaOnly) {
                result = result.filter((chroma) => chroma.isNew === 1)
            }

            // 根据搜索关键词过滤
            if (state.searchKeyword) {
                const keyword = state.searchKeyword.toLowerCase().trim()
                result = result.filter(
                    (chroma) =>
                        chroma.itemName.toLowerCase().includes(keyword) ||
                        chroma.heroName.toLowerCase().includes(keyword) ||
                        chroma.skinLines.some((skinLine) =>
                            skinLine.name.toLowerCase().includes(keyword)
                        ) ||
                        chroma.universes.some((universe) =>
                            universe.name.toLowerCase().includes(keyword)
                        )
                )
            }

            return result
        },

        // 获取排序后的臻彩列表
        sortedPrestigeChromas(state) {
            const chromas = this.filteredPrestigeChromas

            // 按rank字段排序
            if (state.sortType === 'new') {
                // 由新到旧（rank从大到小）
                return [...chromas].sort((a, b) => b.rank - a.rank)
            }
            if (state.sortType === 'old') {
                // 由旧到新（rank从小到大）
                return [...chromas].sort((a, b) => a.rank - b.rank)
            }
            if (state.sortType === 'heroIdAsc') {
                // 按英雄ID升序排序
                return [...chromas].sort((a, b) => a.heroId - b.heroId)
            }
            if (state.sortType === 'heroIdDesc') {
                // 按英雄ID降序排序
                return [...chromas].sort((a, b) => b.heroId - a.heroId)
            }
            // 默认返回原始顺序
            return chromas
        },

        // 获取按英雄分组的数据
        groupedByHero() {
            const groups = new Map<number, PrestigeChroma[]>()
            const chromas = this.filteredPrestigeChromas

            chromas.forEach((chroma) => {
                const { heroId } = chroma

                if (!groups.has(heroId)) {
                    groups.set(heroId, [])
                }
                groups.get(heroId)?.push(chroma)
            })

            // 对每个分组内部按rank从大到小排序（由新到旧）
            groups.forEach((groupChromas, heroId) => {
                groups.set(
                    heroId,
                    groupChromas.sort((a, b) => b.rank - a.rank)
                )
            })

            return groups
        },

        // 获取按英雄臻彩数量排序的列表
        sortedByHeroCount(state) {
            const groups = new Map<number, PrestigeChroma[]>()
            const chromas = this.filteredPrestigeChromas

            chromas.forEach((chroma) => {
                const { heroId } = chroma
                if (!groups.has(heroId)) {
                    groups.set(heroId, [])
                }
                groups.get(heroId)?.push(chroma)
            })

            // 对每个分组内部按rank从大到小排序（由新到旧）
            groups.forEach((groupChromas, heroId) => {
                groups.set(
                    heroId,
                    groupChromas.sort((a, b) => b.rank - a.rank)
                )
            })

            // 转换为数组并按数量排序
            const groupArray = Array.from(groups.entries())

            if (state.sortType === 'heroDesc') {
                // 按英雄臻彩数量由多到少排序，如果数量一致则按英雄ID从小到大排序
                groupArray.sort((a, b) => {
                    // 先按数量排序
                    const countComparison = b[1].length - a[1].length
                    if (countComparison !== 0) {
                        return countComparison
                    }
                    // 如果数量一致，则按英雄ID从小到大排序
                    return a[0] - b[0]
                })
            } else if (state.sortType === 'heroAsc') {
                // 按英雄臻彩数量由少到多排序，如果数量一致则按英雄ID从小到大排序
                groupArray.sort((a, b) => {
                    // 先按数量排序
                    const countComparison = a[1].length - b[1].length
                    if (countComparison !== 0) {
                        return countComparison
                    }
                    // 如果数量一致，则按英雄ID从小到大排序
                    return a[0] - b[0]
                })
            }

            return groupArray
        },

        // 获取按英雄ID排序的列表
        sortedByHeroId(state) {
            const groups = new Map<number, PrestigeChroma[]>()
            const chromas = this.filteredPrestigeChromas

            chromas.forEach((chroma) => {
                const { heroId } = chroma
                if (!groups.has(heroId)) {
                    groups.set(heroId, [])
                }
                groups.get(heroId)?.push(chroma)
            })

            // 对每个分组内部按rank从大到小排序（由新到旧）
            groups.forEach((groupChromas, heroId) => {
                groups.set(
                    heroId,
                    groupChromas.sort((a, b) => b.rank - a.rank)
                )
            })

            // 转换为数组并按英雄ID排序
            const groupArray = Array.from(groups.entries())

            if (state.sortType === 'heroIdAsc') {
                // 按英雄ID升序排序
                groupArray.sort((a, b) => a[0] - b[0])
            } else if (state.sortType === 'heroIdDesc') {
                // 按英雄ID降序排序
                groupArray.sort((a, b) => b[0] - a[0])
            }

            return groupArray
        },

        // 获取按皮肤系列分组的数据
        groupedBySkinLine() {
            const groups = new Map<number, PrestigeChroma[]>()
            const chromas = this.filteredPrestigeChromas

            chromas.forEach((chroma) => {
                // 一个臻彩可能属于多个皮肤系列
                chroma.skinLines.forEach((skinLine) => {
                    const { id } = skinLine

                    if (!groups.has(id)) {
                        groups.set(id, [])
                    }
                    groups.get(id)?.push(chroma)
                })
            })

            // 对每个分组内部按rank从大到小排序（由新到旧）
            groups.forEach((groupChromas, skinLineId) => {
                groups.set(
                    skinLineId,
                    groupChromas.sort((a, b) => b.rank - a.rank)
                )
            })

            return groups
        },

        // 获取按皮肤宇宙分组的数据
        groupedByUniverse() {
            const groups = new Map<number, PrestigeChroma[]>()
            const chromas = this.filteredPrestigeChromas

            chromas.forEach((chroma) => {
                // 一个臻彩可能属于多个皮肤宇宙
                chroma.universes.forEach((universe) => {
                    const { id } = universe

                    if (!groups.has(id)) {
                        groups.set(id, [])
                    }
                    groups.get(id)?.push(chroma)
                })
            })

            // 对每个分组内部按rank从大到小排序（由新到旧）
            groups.forEach((groupChromas, universeId) => {
                groups.set(
                    universeId,
                    groupChromas.sort((a, b) => b.rank - a.rank)
                )
            })

            return groups
        },

        // 获取按皮肤系列臻彩数量排序的列表
        sortedBySkinLine(state) {
            const groups = this.groupedBySkinLine

            // 转换为数组
            const groupArray = Array.from(groups.entries())

            if (state.sortType === 'skinLineDesc') {
                // 按皮肤系列臻彩数量排序（从多到少）
                groupArray.sort((a, b) => {
                    // 按数量排序，多到少
                    return b[1].length - a[1].length
                })
            } else if (state.sortType === 'skinLineAsc') {
                // 按皮肤系列臻彩数量排序（从少到多）
                groupArray.sort((a, b) => {
                    // 按数量排序，少到多
                    return a[1].length - b[1].length
                })
            }

            return groupArray
        },

        // 获取按皮肤宇宙臻彩数量排序的列表
        sortedByUniverse(state) {
            const groups = this.groupedByUniverse

            // 转换为数组
            const groupArray = Array.from(groups.entries())

            if (state.sortType === 'universeDesc') {
                // 按皮肤宇宙臻彩数量排序（从多到少）
                groupArray.sort((a, b) => {
                    // 按数量排序，多到少
                    return b[1].length - a[1].length
                })
            } else if (state.sortType === 'universeAsc') {
                // 按皮肤宇宙臻彩数量排序（从少到多）
                groupArray.sort((a, b) => {
                    // 按数量排序，少到多
                    return a[1].length - b[1].length
                })
            }

            return groupArray
        }
    },
    actions: {
        // 设置臻彩数据
        setPrestigeChromas(chromas: PrestigeChroma[]) {
            this.prestigeChromas = chromas
        },

        // 设置加载状态
        setLoading(loading: boolean) {
            this.loading = loading
        },

        // 设置排序类型
        setSortType(
            sortType:
                | 'new'
                | 'old'
                | 'heroDesc'
                | 'heroAsc'
                | 'heroIdAsc'
                | 'heroIdDesc'
                | 'skinLineDesc'
                | 'skinLineAsc'
                | 'universeDesc'
                | 'universeAsc'
        ) {
            this.sortType = sortType
        },

        // 设置选中的分类IDs
        setSelectedCids(cids: string[]) {
            this.selectedCids = cids
        },

        // 设置是否只看新增臻彩
        setNewChromaOnly(newChromaOnly: boolean) {
            this.newChromaOnly = newChromaOnly
        },

        // 切换分类选中状态
        toggleCategory(cid: string) {
            const index = this.selectedCids.indexOf(cid)
            if (index >= 0) {
                // 如果已选中，则取消选中
                this.selectedCids.splice(index, 1)
            } else {
                // 如果未选中，则选中
                this.selectedCids.push(cid)
            }
        },

        // 设置搜索关键词
        setSearchKeyword(keyword: string) {
            this.searchKeyword = keyword
        },

        // 设置背景图片URL
        setBackgroundUrl(url: string | null) {
            this.backgroundUrl = url
        }
    },
    persist: {
        storage: localStorage,
        paths: ['sortType', 'selectedCids', 'newChromaOnly', 'searchKeyword', 'backgroundUrl']
    }
})

export default usePrestigeChromaHubStore
