# prestigeChromaHub 模块开发文档

## 1. 模块概览

`prestigeChromaHub` 是 LOL 臻彩藏品展示模块，页面路由为 `/lol/prestige-chroma-hub`。模块从后端获取臻彩列表，支持按名称搜索、按臻彩分类筛选、只看新增臻彩、按发布时间/英雄/皮肤系列/皮肤宇宙排序或分组展示，并提供卡片图片预览能力。

当前实现基于：

- Vue 3 + `<script setup lang="ts">`
- Vue Router
- Pinia + `pinia-plugin-persistedstate`
- Ant Design Vue
- `vue3-lazyload`
- Axios 请求封装

## 2. 入口与文件结构

```text
src/
  api/lol/prestigeChroma.ts
  router/index.ts
  store/modules/PrestigeChromaHubStore.ts
  types/lol/prestige-chroma.d.ts
  views/lol/prestigeChromaHub/
    index.vue
    components/
      Content.vue
      ItemCard.vue
      ItemCardSkeleton.vue
      Sider.vue
```

核心职责：

- `src/router/index.ts`：注册 `/lol/prestige-chroma-hub` 路由，按需加载模块页面。
- `src/views/lol/prestigeChromaHub/index.vue`：页面布局，固定左侧筛选栏，右侧为内容区和页脚。
- `components/Sider.vue`：侧栏筛选和排序控件，负责把用户操作同步到 Pinia store。
- `components/Content.vue`：数据拉取、加载状态、空状态、普通列表和分组列表渲染。
- `components/ItemCard.vue`：单个臻彩卡片，负责封面图、分类图标、新品角标、图片预览。
- `components/ItemCardSkeleton.vue`：卡片加载骨架屏。
- `store/modules/PrestigeChromaHubStore.ts`：模块状态、筛选、排序、分组和持久化。
- `api/lol/prestigeChroma.ts`：后端接口封装。
- `types/lol/prestige-chroma.d.ts`：臻彩数据结构定义。

## 3. 路由

路由配置位于 `src/router/index.ts`：

```ts
{
    path: '/lol/prestige-chroma-hub',
    name: 'LolPrestigeChromaHub',
    component: () => import('@/views/lol/prestigeChromaHub/index.vue'),
    meta: {
        title: 'LOL Prestige Chroma Hub'
    }
}
```

进入页面后，路由守卫会把浏览器标题设置为：

```text
LOL Prestige Chroma Hub - <VITE_APP_TITLE>
```

侧栏还支持读取 URL 查询参数 `k`，用于初始化搜索关键词：

```text
/lol/prestige-chroma-hub?k=阿狸
```

## 4. 接口

接口封装位于 `src/api/lol/prestigeChroma.ts`。

### 4.1 获取臻彩列表

```ts
const getList = async (): Promise<ApiResponse<PrestigeChroma[]>> => {
    return request.get('/lol/prestige-chromas')
}
```

实际请求地址由 `src/utils/request/index.ts` 拼接 `VITE_REQUEST_BASE_URL` 得到。当前开发和生产环境均配置为：

```env
VITE_REQUEST_BASE_URL='/rest'
```

因此浏览器侧请求路径为：

```text
/rest/lol/prestige-chromas
```

开发服务器代理配置位于 `vite.config.ts`：

```ts
server: {
    port: 9528,
    proxy: {
        '/rest': {
            target: 'http://localhost:9527',
            changeOrigin: true
        }
    }
}
```

开发环境下该接口会代理到：

```text
http://localhost:9527/rest/lol/prestige-chromas
```

### 4.2 获取更新列表

```ts
const getUpdateList = async (): Promise<ApiResponse<PrestigeChroma[]>> => {
    return request.get('/lol/prestige-chromas/updates')
}
```

当前前端模块暂未使用 `getUpdateList`，可以用于后续新增“最近更新”视图或增量提示。

### 4.3 标准响应结构

请求封装期望后端返回：

```ts
interface ApiResponse<T> {
    code: number
    message: string
    data: T
}
```

`code === 200` 表示成功；非 200 会由请求拦截器和页面逻辑提示错误信息。

## 5. 数据模型

类型定义位于 `src/types/lol/prestige-chroma.d.ts`。

```ts
export interface SkinLine {
    id: number
    name: string
    description: string
}

export interface SkinUniverse {
    id: number
    name: string
    description: string
}

export interface PrestigeChroma {
    heroId: number
    heroName: string
    skinId: number
    itemMark: number
    disType: number
    itemScore: number
    itemName: string
    instanceId: string
    disImg: number
    imganimate: number
    rank: number
    startTime: string
    endTime: string
    startDate: string
    jurl: string
    cid: string
    sid: string
    timgUrl: string
    tid: string
    cname: string
    isNew: number
    skinLines: SkinLine[]
    universes: SkinUniverse[]
}
```

字段使用说明：

- `instanceId`：卡片唯一 key，同时用于拼接大图 URL。
- `itemName`：卡片标题和搜索字段。
- `heroId` / `heroName`：英雄维度排序、分组和搜索字段。
- `rank`：发布时间排序依据。`new` 使用 `rank` 降序，`old` 使用 `rank` 升序。
- `cid` / `cname`：臻彩分类筛选来源。
- `timgUrl`：卡片底部分类图标。
- `isNew`：值为 `1` 时展示 `new` 角标。
- `skinLines`：皮肤系列分组和搜索字段。
- `universes`：皮肤宇宙分组和搜索字段。

## 6. 页面数据流

页面加载流程：

1. 用户访问 `/lol/prestige-chroma-hub`。
2. `index.vue` 渲染固定侧栏 `Sider` 和主内容 `Content`。
3. `Content.vue` 在 `onMounted` 中调用 `fetchData()`。
4. `fetchData()` 调用 `getList()` 请求 `/lol/prestige-chromas`。
5. 请求成功后调用 `prestigeChromaStore.setPrestigeChromas(res.data || [])`。
6. `Sider.vue` 从 store 派生分类选项和筛选后数量。
7. `Content.vue` 根据 store 中的 `sortType` 决定渲染普通列表或分组列表。

交互数据流：

1. 用户在侧栏修改搜索关键词、分类或排序。
2. `Sider.vue` 的 `watch` 把本地 ref 同步到 store。
3. store getter 重新计算 `filteredPrestigeChromas`、`sortedPrestigeChromas` 或分组数据。
4. 内容区自动响应式更新。
5. 每次筛选或排序变更后，页面滚动到顶部。

## 7. Store 设计

Store 文件：`src/store/modules/PrestigeChromaHubStore.ts`。

Store id：

```ts
defineStore('PrestigeChromaStore', ...)
```

### 7.1 State

```ts
interface PrestigeChromaHubState {
    prestigeChromas: PrestigeChroma[]
    loading: boolean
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
    selectedCids: string[]
    newChromaOnly: boolean
    groupedChromas: Map<number, PrestigeChroma[]>
    searchKeyword: string
    backgroundUrl: string | null
}
```

当前持久化字段：

```ts
persist: {
    storage: localStorage,
    paths: ['sortType', 'selectedCids', 'newChromaOnly', 'searchKeyword', 'backgroundUrl']
}
```

注意：`prestigeChromas` 和 `loading` 不持久化，每次页面加载都会重新请求列表。

### 7.2 Getter

主要 getter：

- `categoryOptions`：从 `prestigeChromas` 中提取唯一的 `cid/cname` 分类选项，并按分类名排序。
- `filteredPrestigeChromas`：先按 `selectedCids` 过滤，再按 `newChromaOnly` 过滤新增臻彩，最后按 `searchKeyword` 匹配名称、英雄名、皮肤系列、皮肤宇宙。
- `sortedPrestigeChromas`：普通列表排序。支持 `new`、`old`、`heroIdAsc`、`heroIdDesc`。
- `groupedByHero`：按英雄 ID 分组。
- `sortedByHeroCount`：按英雄拥有臻彩数量排序。
- `sortedByHeroId`：按英雄 ID 排序后的英雄分组。
- `groupedBySkinLine`：按皮肤系列分组。一个臻彩属于多个系列时会出现在多个分组中。
- `groupedByUniverse`：按皮肤宇宙分组。一个臻彩属于多个宇宙时会出现在多个分组中。
- `sortedBySkinLine`：按皮肤系列分组数量排序。
- `sortedByUniverse`：按皮肤宇宙分组数量排序。

### 7.3 Actions

主要 action：

- `setPrestigeChromas(chromas)`：设置列表数据。
- `setLoading(loading)`：设置加载状态。
- `setSortType(sortType)`：设置排序方式。
- `setSelectedCids(cids)`：设置选中分类。
- `setNewChromaOnly(newChromaOnly)`：设置是否只看新增臻彩。
- `toggleCategory(cid)`：切换单个分类选中状态。
- `setSearchKeyword(keyword)`：设置搜索关键词。
- `setBackgroundUrl(url)`：设置背景图 URL。当前 UI 中设置背景入口被注释，保留为后续扩展点。

## 8. 筛选与排序规则

### 8.1 分类筛选

分类选项来自接口返回数据中的 `cid` 和 `cname`：

```ts
const cidMap = new Map<string, string>()
state.prestigeChromas.forEach((chroma) => {
    if (chroma.cid && chroma.cname) {
        cidMap.set(chroma.cid, chroma.cname)
    }
})
```

当 `selectedCids` 为空时，表示不过滤分类，展示全部数据。

当 `selectedCids` 非空时，只展示 `chroma.cid` 命中任一选中分类的数据。

侧栏在分类区域最前面提供特殊筛选项“新增臻彩”，其后是“全选”。该选项不属于后端 `cid/cname` 分类，不参与全选数量统计。选中后会叠加过滤：

```ts
result = result.filter((chroma) => chroma.isNew === 1)
```

因此“新增臻彩”可以单独使用，也可以和具体臻彩分类组合使用。

### 8.2 关键词搜索

关键词会 `toLowerCase().trim()` 后匹配：

- `itemName`
- `heroName`
- `skinLines[].name`
- `universes[].name`

当前实现依赖字段存在且为字符串。如果后端可能返回空值，建议在 getter 中增加空值保护。

### 8.3 排序方式

侧栏排序值与含义：

| sortType | 含义 | 展示模式 |
| --- | --- | --- |
| `new` | 发布时间由新到旧，`rank` 降序 | 普通列表 |
| `old` | 发布时间由旧到新，`rank` 升序 | 普通列表 |
| `heroDesc` | 英雄臻彩数量由多到少 | 按英雄分组 |
| `heroAsc` | 英雄臻彩数量由少到多 | 按英雄分组 |
| `heroIdAsc` | 英雄 ID 升序 | 按英雄分组 |
| `heroIdDesc` | 英雄 ID 降序 | 按英雄分组 |
| `skinLineDesc` | 皮肤系列臻彩数量由多到少 | 按皮肤系列分组 |
| `skinLineAsc` | 皮肤系列臻彩数量由少到多 | 按皮肤系列分组 |
| `universeDesc` | 皮肤宇宙臻彩数量由多到少 | 按皮肤宇宙分组 |
| `universeAsc` | 皮肤宇宙臻彩数量由少到多 | 按皮肤宇宙分组 |

组内排序统一按 `rank` 降序，即组内保持新内容优先。

## 9. 组件说明

### 9.1 `index.vue`

负责页面布局：

- 外层使用 `a-layout`。
- 左侧 `a-layout-sider` 固定定位，宽度使用 Ant Design Vue 默认侧栏宽度。
- 主布局通过 `margin-left: 200px` 避开固定侧栏。
- 内容区渲染 `Content`，页脚复用首页 `Footer`。

当前 `isMobile` 已定义并监听窗口尺寸，但模板中未使用。若要做移动端适配，可以基于该状态切换抽屉式筛选栏或取消固定侧栏。

### 9.2 `Sider.vue`

负责筛选和排序 UI：

- 展示模块 Logo 和标题。
- 展示筛选后的总数。
- 名称搜索输入框。
- 分类 `a-checkable-tag`，固定先展示“新增臻彩”特殊筛选项，再展示全选/取消全选入口。
- 排序 `a-select`。
- 从路由查询参数 `k` 初始化搜索关键词。

本组件保留本地状态：

```ts
const currentSortType = ref(prestigeChromaStore.sortType)
const selectedCids = ref<string[]>([...prestigeChromaStore.selectedCids])
const newChromaOnly = ref(prestigeChromaStore.newChromaOnly)
const searchKeyword = ref(prestigeChromaStore.searchKeyword)
```

然后通过 `watch` 同步到 store。

### 9.3 `Content.vue`

负责数据请求和内容渲染：

- `fetchData()` 设置 `loading`，调用 `getList()`，成功后写入 store。
- 普通列表模式下使用 `sortedPrestigeChromas`。
- 分组模式下使用 `currentGroupedData`。
- 加载中渲染 `ItemCardSkeleton`。
- 无数据时渲染 `a-empty`。

是否进入分组模式由 `sortType` 判断：

- 英雄分组：`heroDesc`、`heroAsc`、`heroIdAsc`、`heroIdDesc`
- 皮肤系列分组：`skinLineDesc`、`skinLineAsc`
- 皮肤宇宙分组：`universeDesc`、`universeAsc`

### 9.4 `ItemCard.vue`

负责单个臻彩卡片：

- 封面图使用 `vue3-lazyload` 的 `v-lazy`。
- 点击封面或分类图标打开 `a-image` 预览。
- `isNew === 1` 时展示左上角 `new` 角标。
- 标题使用 `a-typography-paragraph` 两行省略。

大图 URL 拼接规则：

```ts
const getBigImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${props.item.instanceId}.jpg`
})
```

因此 `instanceId` 是图片展示的关键字段，后端需要保证该字段与腾讯资源路径一致。

### 9.5 `ItemCardSkeleton.vue`

负责加载态骨架屏：

- 使用 `a-skeleton-image` 模拟 16:9 封面。
- 使用 `a-skeleton` 模拟标题。

## 10. 新增功能开发指引

### 10.1 新增排序方式

1. 在 `PrestigeChromaHubState['sortType']` 联合类型中添加新值。
2. 在 `Sider.vue` 的 `sortOptions` 中添加选项。
3. 在 `Sider.vue` 的 `setSortType` 类型断言中补充新值。
4. 在 store getter 中实现排序或分组逻辑。
5. 在 `Content.vue` 中决定该排序是普通列表还是分组列表。

### 10.2 新增筛选条件

1. 在 store state 中添加筛选状态。
2. 如需持久化，将字段加入 `persist.paths`。
3. 在 `Sider.vue` 增加对应控件。
4. 在 `filteredPrestigeChromas` 中追加过滤逻辑。
5. 确认空状态和总数是否符合预期。

### 10.3 接入更新列表

当前已有 `getUpdateList()`，可按以下方式扩展：

1. 在 store 中新增 `updatePrestigeChromas` 或新增视图状态。
2. 在 `Content.vue` 中根据用户选择调用 `getList()` 或 `getUpdateList()`。
3. 在 `Sider.vue` 增加“全部/最近更新”切换控件。
4. 确认后端 `/lol/prestige-chromas/updates` 返回结构仍为 `ApiResponse<PrestigeChroma[]>`。

### 10.4 移动端适配

`index.vue` 已有 `isMobile` 状态但未使用。建议实现方向：

- 桌面端保持固定 `a-layout-sider`。
- 移动端隐藏固定侧栏，改为顶部筛选按钮 + `a-drawer`。
- 主内容在移动端取消 `margin-left: 200px`。
- 分类标签较多时限制侧栏滚动区域高度。

## 11. 运行与验证

安装依赖：

```bash
pnpm install
```

启动开发服务器：

```bash
pnpm dev
```

默认访问：

```text
http://localhost:9528/lol/prestige-chroma-hub
```

后端开发环境需运行在：

```text
http://localhost:9527
```

构建：

```bash
pnpm build
```

代码检查：

```bash
pnpm lint:js
pnpm lint:css
```

建议人工验证点：

- 首次进入页面能展示骨架屏并完成列表加载。
- 接口失败时能展示错误提示。
- 搜索关键词能匹配臻彩名、英雄名、皮肤系列、皮肤宇宙。
- 分类筛选、全选、取消全选和“新增臻彩”筛选逻辑正确。
- 所有排序方式展示结果符合预期。
- 分组模式下组标题和数量正确。
- 卡片图片懒加载、点击预览、`new` 角标正常。
- 刷新页面后，排序、分类、“新增臻彩”筛选、搜索关键词能从 localStorage 恢复。

## 12. 注意事项

- 当前部分源码注释和中文文案存在字符编码异常，表现为乱码。开发时建议先统一文件编码为 UTF-8，再修改中文文案，避免继续扩散。
- `groupedChromas` 在 state 中定义但当前未被实际使用，可后续清理或用于缓存分组结果。
- `backgroundUrl` 和 `setBackgroundUrl` 已持久化，但卡片中的“设置背景”入口当前被注释，属于预留能力。
- `filteredPrestigeChromas` 中对 `itemName`、`heroName`、`skinLines`、`universes` 直接调用字符串或数组方法，后端字段为空时可能抛错。若接口数据不稳定，建议增加默认值保护。
- 分组排序中，一个臻彩可能因多个 `skinLines` 或 `universes` 出现在多个分组，这是当前设计行为，不是去重缺陷。
- 图片 URL 依赖腾讯静态资源路径和 `instanceId`，如果后端切换数据源，需要同步确认图片路径规则。
