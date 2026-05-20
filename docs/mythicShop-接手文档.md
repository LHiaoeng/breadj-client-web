# 英雄联盟神话商店 - 功能接手文档

## 概述

神话商店是一个数据展示页面，用于展示英雄联盟游戏内神话精粹可兑换的商品信息。页面从后端 API 获取商品数据，按分组展示，支持筛选、排序、图片预览、炫彩信息查看、商品统计、外部链接跳转等功能。

- **路由**：`/lol/mythic-shop`
- **路由名称**：`LolMythicShop`
- **技术栈**：Vue 3 + TypeScript + Composition API + Ant Design Vue + Pinia + dayjs

---

## 目录结构

```
src/views/lol/mythicShop/
├── index.vue                  # 页面入口（注入主题变量）
├── types.ts                   # 类型定义
├── constants.ts               # 配置常量（分组、排序顺序）
├── helpers.ts                 # 纯工具函数
├── components/
│   ├── LolMythicShopPage.vue  # 主业务组件
│   └── ItemInfoPopover.vue    # 商品信息弹出框（炫彩同系列展示）
└── composables/
    ├── index.ts               # 统一导出
    ├── useMythicShopData.ts   # 原始数据处理（API数据→分组）
    ├── useShopData.ts         # 数据获取、筛选、排序、分组逻辑
    ├── useItemDetails.ts      # 商品详情懒加载（炫彩/壁纸/统计）
    ├── useExternalLinks.ts    # "更多操作"菜单外部链接
    ├── useAutoRefresh.ts      # 倒计时更新定时器
    ├── useImagePreview.ts     # 图片预览状态管理
    ├── useAnchorNavigation.ts # 锚点导航和滚动定位
    └── useResponsive.ts       # 响应式布局（断点计算）
```

---

## 核心数据流

```
用户访问页面
    ↓
useShopData.loadShopData()
    ↓ 调用 getMythicShopV2() API
    ↓
useMythicShopData.processShopData(data)
    ↓ 按 catalog 分组，补全图片地址
    ↓
groupedProducts (原始分组数据)
    ↓
filteredGroupedProducts (按 selectedCategoryTypes 筛选)
    ↓
sortedGroupedProducts (如果排序开启，按类型→时间→价格排序)
    ↓
orderedGroupedProducts (按 MYTHIC_SHOP_GROUP_ORDER 排列分组顺序)
    ↓
模板渲染商品卡片
```

---

## API 接口

| 接口 | 文件 | 说明 |
|------|------|------|
| `getMythicShopV2()` | `src/api/lol/mythicShop.ts` | 获取神话商店全量数据 |
| `getTencentChromasInfo(id, name)` | 同上 | 获取腾讯臻彩皮肤信息 |
| `queryMythicShopByInstanceId(id)` | 同上 | 获取商品历史上架统计 |
| `getPbeChampionInfo(championId)` | `src/api/lol/baseInfo.ts` | 获取PBE英雄信息（炫彩颜色） |
| `getWallpaperByInstanceId(id)` | 同上 | 获取皮肤壁纸信息 |

---

## 数据模型

### Item（商品）

```typescript
interface Item {
    instanceId: string       // 实例ID（唯一标识）
    itemId: string           // 商品ID
    shopItemName: string     // 商品名称
    isChromas: string        // 是否炫彩（'1'为是）
    isTencentChromas: boolean // 是否臻彩
    assetsUrl: string        // 商品图片URL
    bakAssetsUrl: string     // 备用图片URL
    categoryType: string     // 商品类型（CHAMPION_SKIN/WARD_SKIN/SUMMONER_ICON/EMOTE）
    currency: Currency       // 货币信息（名称+图标）
    finalDelta: number       // 最终价格（神话精粹）
    endTime: string          // 截止时间（ISO格式）
    heroInfo: HeroInfo       // 英雄信息
    cuSkinInfo: CuSkinInfo   // 皮肤信息
    wallpaperList: Wallpaper[] // 壁纸列表
}
```

### MythicShopData（接口返回）

```typescript
interface MythicShopData {
    catalogs: Catalog[]      // 商品分组列表
    updateTime: number       // 更新时间戳（Unix秒）
}
```

---

## 商品分组

| 分组 Key | 中文名 | 锚点ID |
|----------|--------|--------|
| `MYTHIC_SHOPPE_DAILY_ROTATION` | 每日轮换 | `daily` |
| `MYTHIC_SHOPPE_FEATURED` | 精选商品 | `featured` |
| `MYTHIC_SHOPPE_WEEKLY_ROTATION` | 每周轮换 | `weekly` |
| `MYTHIC_SHOPPE_BIWEEKLY_ROTATION` | 每双周轮换 | `biweekly` |

显示顺序：每日轮换 → 精选商品 → 每周轮换 → 每双周轮换

---

## 功能说明

### 1. 商品筛选

- 按商品类型筛选：皮肤、炫彩、守卫皮肤、召唤师图标、表情
- 炫彩商品通过 `isChromas === '1'` 匹配 `CHROMAS` 类型
- 筛选后空分组自动隐藏
- 支持全选/取消全选

### 2. 商品排序

- 排序开关状态持久化到 localStorage（通过 Pinia + persist 插件）
- 排序规则：按类型（皮肤→炫彩→守卫→图标→表情）→ 截止时间升序 → 价格降序

### 3. 响应式布局

- **PC端**（≥1024px）：4列网格 + 左侧锚点导航
- **平板横屏**（769-1023px）：3列网格
- **平板竖屏**（768px以下但非移动端）：2列网格
- **移动端**（<768px）：1列网格，隐藏锚点导航

通过 `useResponsive` composable 计算 `columns`，注入 CSS 变量 `--columns` 驱动 Grid 布局。

### 4. 商品图片展示

| 商品类型 | 展示方式 |
|----------|----------|
| 皮肤（非炫彩） | `object-fit: cover`，有壁纸时自动播放视频 |
| 炫彩 | 专用背景图 + `object-fit: contain` |
| 召唤师图标 | 圆形裁剪 + 金色/蓝绿色边框 |
| 守卫皮肤/表情 | 深色背景 + `object-fit: contain` |

### 5. 炫彩/臻彩信息

- 炫彩商品图片加载完成后自动获取颜色信息和臻彩信息
- 臻彩商品显示紫色"臻彩"标签
- 商品信息弹窗展示同系列炫彩（臻彩排在前面）
- 点击预览时，臻彩商品显示臻彩专属图片

### 6. 商品统计

- 悬停统计按钮时懒加载历史上架数据
- 显示轮换次数和上一次结束购买时间

### 7. 更多操作

- B站UP主空间搜索（每周轮换炫彩使用"代币炫彩"关键词）
- B站全站搜索
- 卡达 3D 模型查看器（仅皮肤类型显示）
- 布锅锅 x 卡达 3D 模型查看器（仅皮肤类型显示）

### 8. 倒计时

- 每分钟更新一次剩余时间显示
- 已过期商品显示"已过期 X天X小时X分"
- 分组内时间一致时统一显示，不一致时每个商品单独显示

---

## 状态管理

### MythicShopStore（Pinia）

```typescript
// src/store/modules/MythicShopStore.ts
interface MythicShopState {
    isSortingEnabled: boolean  // 排序开关，持久化到 localStorage
}
```

---

## 暗色模式

- 页面级通过 `index.vue` 注入 Ant Design Vue 主题 token 为 CSS 变量
- 商品信息弹窗（Popover 渲染在 body 下）通过 `overlayInnerStyle` 注入 token 值
- 使用 `var(--colorText)`、`var(--colorBgContainer)`、`var(--colorBorderSecondary)` 等变量适配

---

## 外部依赖

- **Ant Design Vue**：UI 组件（Card, Popover, Anchor, Switch, Tag, Image 等）
- **Pinia**：状态管理（排序开关持久化）
- **dayjs**：日期格式化
- **iconfont**：自定义图标（icon-bzhan, icon-Khada）

---

## 注意事项

1. 灰烬骑士 莫德凯撒（instanceId: `745c2445-c6da-4335-aefd-16cc5e792058`）官方原画不存在，代码中有特殊处理
2. 图片加载失败时会尝试 `bakAssetsUrl` 备用地址，使用 `dataset.errorHandled` 防止死循环
3. 商品信息弹窗在图片预览打开期间不会被关闭（通过 `previewVisible` prop + 300ms 保护期实现）
4. 弹窗 z-index 设为 900，低于图片预览的默认 1000+
