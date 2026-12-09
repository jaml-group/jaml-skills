# CurrantComposable — 仪表盘网格编排

[English](dashboard.md)

`CurrantComposable` 为仪表盘式布局提供拖放网格编排能力。它管理一个基于 CSS Grid 的画布，卡片可以在其中动态移动、调整大小、关闭和新增。网格布局配置会持久化到 localStorage 中。

## 构造函数

<a id="constructor"></a>

```typescript signature
new CurrantComposable(oldConfig?, config?, closedCard?, cvsRect?, cellSize?, multiple?, center?)
```

所有构造函数参数均为可选，也可以之后通过属性设置。

| 参数         | 类型                  | 默认值      | 说明                                     |
| ------------ | --------------------- | ----------- | ---------------------------------------- |
| `oldConfig`  | `any`                 | `undefined` | 原始配置的快照（用于重置）。             |
| `config`     | `any`                 | `undefined` | 当前布局配置。                           |
| `closedCard` | `CardInfo[]`          | `[]`        | 已关闭的卡片列表（可恢复）。             |
| `cvsRect`    | `any`                 | `undefined` | 布局画布的边界矩形。                     |
| `cellSize`   | `number[]`            | `[]`        | 计算得到的单元格尺寸 `[width, height]`。 |
| `multiple`   | `number`              | `2`         | 网格放置时的卡片尺寸倍率。               |
| `center`     | `HTMLElement \| null` | `null`      | 中心参考元素（用于将新卡片居中放置）。   |

## 属性

<a id="properties"></a>

| 属性         | 类型                  | 说明                                           |
| ------------ | --------------------- | ---------------------------------------------- |
| `config`     | `any`                 | 当前布局配置对象。                             |
| `oldConfig`  | `any`                 | 原始配置快照（用于重置）。                     |
| `closedCard` | `CardInfo[]`          | 已关闭卡片的收集列表。                         |
| `cvsRect`    | `any`                 | 布局画布的边界矩形（自动计算）。               |
| `gridSize`   | `number[]`            | 网格维度 `[rows, cols]`（默认 `[24, 12]`）。   |
| `cellSize`   | `number[]`            | 单元格像素尺寸 `[width, height]`（自动计算）。 |
| `multiple`   | `number`              | 卡片尺寸缩放倍率（默认 `2`）。                 |
| `center`     | `HTMLElement \| null` | 新卡片放置时用作视觉中心的元素。               |

## 存储键

<a id="storage-keys"></a>

| 常量                                 | 值                          | 说明                               |
| ------------------------------------ | --------------------------- | ---------------------------------- |
| `CurrantComposable.confStorageName`  | `'jam-layout-config'`       | 布局配置的 localStorage 键名。     |
| `CurrantComposable.propsStorageName` | `'jam-layout-props-config'` | 组件属性配置的 localStorage 键名。 |

## 方法

<a id="methods"></a>

| 方法                                | 说明                                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `buildLayoutCanvas(pageInfo)`       | 为页面创建网格画布覆盖层。容器必须是 `#jam-layout-container`。                                  |
| `clearLayoutCanvas()`               | 移除网格画布和移动阴影元素。                                                                    |
| `makePageEditable()`                | 为当前页面的所有卡片启用编辑（拖拽、调整大小、关闭）。会先构建布局画布。                        |
| `removePageEditable()`              | 禁用当前页面所有卡片的编辑模式并移除布局画布。                                                  |
| `makeComponentEditable(page, card)` | 为页面内的单张卡片启用拖拽、调整大小和关闭功能。                                                |
| `makeUnComponentEditable(card)`     | 禁用单张卡片的拖拽、调整大小和关闭功能。                                                        |
| `putNewCardInCanvas(resource)`      | 向画布添加新卡片——接受 `.mjs` 资源 URL 或组件配置对象。                                         |
| `sortCardsImmutable(pageInfos)`     | _(静态)_ 返回配置的新排序副本，卡片按网格位置排序（先行后列）。                                 |
| `findPageByPath(pageInfos, path)`   | _(静态)_ 按路径递归查找页面配置。                                                               |
| `findRegistryComponentById(id)`     | _(静态)_ 从存储在 localStorage 中的属性配置里查找组件。                                         |
| `getLayoutCanvas()`                 | 获取当前布局画布元素（或 `null`）。                                                             |
| `getMovingShadow()`                 | 获取当前移动阴影元素（或 `null`）。                                                             |
| `isLayoutCanvasBuilt()`             | 检查布局画布与移动阴影是否已构建。                                                              |
| `reset()`                           | 重置全部状态（`closedCard`、`cvsRect`、`config`、`cellSize`、`multiple`、`center`、布局画布）。 |
| `resetConfig()`                     | 将配置恢复为原始 `oldConfig` 快照。                                                             |
| `getCenter()`                       | 获取中心参考元素。                                                                              |
| `setCenter(center)`                 | 设置中心参考元素。                                                                              |
| `showCenter()`                      | 显示中心元素（动画淡入视图）。                                                                  |
| `hideCenter()`                      | 隐藏中心元素（动画淡出视图）。                                                                  |

## 配置格式

<a id="config-format"></a>

### PageInfo

```ts
type PageInfo = {
    path: string; // Page route path
    name: string; // Page display name
    size: number[]; // Grid dimensions [rows, cols]
    icon?: string; // Page icon
    gap?: number; // Grid gap in rem units
    group?: string; // Group for route organisation
    switchable?: boolean; // Whether route is switchable
    multiple?: number; // Card size multiplier (default 2)
    pages?: PageInfo[]; // Child pages (recursive)
    cards?: CardInfo[]; // Cards on this page
};
```

### CardInfo

```ts
type CardInfo = {
    id: string; // Card element ID
    resource: any; // Resource path (string) or component config (object)
    coord: number[]; // Grid position: [colStart, rowStart, colSpan, rowSpan]
};
```

生成的路由内容使用 `stylize: 'main'`。只有当卡片资源本身尚未声明 `stylize` 值时，才会默认使用 `stylize: 'tile'`。

## 示例

<a id="examples"></a>

### 基础配置

<a id="basic-setup"></a>

```ts
const composable = new CurrantComposable();

// Page configuration
const pageConfig = {
    path: '/dashboard',
    name: 'Dashboard',
    size: [24, 12],
    gap: 1,
    multiple: 2,
    cards: [
        {
            id: 'chart-card',
            resource: {
                type: 'container',
                components: [
                    /* ... */
                ]
            },
            coord: [1, 1, 12, 6] // colStart, rowStart, colSpan, rowSpan
        },
        {
            id: 'stats-card',
            resource: {
                type: 'container',
                components: [
                    /* ... */
                ]
            },
            coord: [13, 1, 12, 6]
        }
    ]
};

composable.config = pageConfig;
```

### 使页面可编辑

<a id="making-a-page-editable"></a>

```ts
// Enable drag-and-drop editing for the current route's page
composable.makePageEditable();

// Cards become draggable, resizable, and closable
// A grid overlay appears with snap-to-grid behaviour
```

### 退出编辑模式

<a id="removing-edit-mode"></a>

```ts
composable.removePageEditable();
// Grid overlay removed, cards return to static display
```

### 从模块资源添加新卡片

<a id="adding-a-new-card-from-a-module-resource"></a>

```ts
await composable.putNewCardInCanvas('/modules/widgets/weather-widget.mjs');
// The card is loaded, rendered at the center of the canvas, and made editable
```

### 从组件配置项添加新卡片

<a id="adding-a-new-card-from-a-component-option"></a>

```ts
const cardConfig = {
    type: 'container',
    id: 'custom-card',
    size: [3, 2], // width_multiple, height_multiple
    components: [{ type: 'text', value: 'Hello World' }]
};

await composable.putNewCardInCanvas(cardConfig);
```

### 按网格位置排序卡片

<a id="sorting-cards-by-grid-position"></a>

```ts
const sorted = CurrantComposable.sortCardsImmutable(pageInfos);
// Cards within each page are sorted row-first, then column
```

### 按路径查找页面

<a id="finding-a-page-by-path"></a>

```ts
const page = CurrantComposable.findPageByPath(composable.config, '/dashboard/settings');
// Recursively searches the config tree and returns the matching PageInfo
```

### 重置为原始配置

<a id="resetting-to-original-configuration"></a>

```ts
composable.oldConfig = cloneDeep(composable.config);
// ... make edits ...
composable.resetConfig(); // Restore to oldConfig
```

### 完整生命周期示例

<a id="full-lifecycle-example"></a>

```ts
const currant = new CurrantComposable();

// Load config from localStorage
currant.config = JSON.parse(localStorage.getItem('jam-layout-config') || '[]');

// Find the current page and make it editable
const page = CurrantComposable.findPageByPath(currant.config, rambutan.currPath);
currant.buildLayoutCanvas(page);
currant.makePageEditable();

// On route change, save and switch
rambutan.beforeSwitch = () => {
    // Save will be called on the next page navigation
    currant.removePageEditable();
    const nextPage = CurrantComposable.findPageByPath(currant.config, rambutan.currPath);
    currant.buildLayoutCanvas(nextPage);
    currant.makePageEditable(nextPage);
};
```
