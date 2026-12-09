# map

[English](map.md)

**类：** `MedlarMap` · **类型：** `"map"` · **继承自：** `CashewChart`

基于 ECharts 构建的地理地图图表，支持下钻、坐标感知子元素、可编辑连线路线以及自定义坐标覆盖。它通过 `MedlarMap.loader` 加载地图档案（profile），并通过 `mapJSON` 支持自定义 GeoJSON。

如需 3D 地形曲面或区域板块，请使用 [`map3d` 并准备你自己的地形资源](map-3d.zh.md)。

## 宿主前提

<a id="host-prerequisites"></a>

`map` 需要 ECharts 以及由宿主提供的地理数据。框架不附带中国区划档案、默认加载器模块或区域 GeoJSON 资源。构建地图时请从以下两种数据源中任选其一：

-   `loader: '/maps/profile-loader.mjs'`：由宿主提供的 ES 模块，其默认导出为可构造的地图加载器，构造时接收当前激活的地图实例。它负责提供档案、坐标、区域解析及下钻关系。请为该加载器请求的每一份 GeoJSON 文件提供服务。
-   `mapJSON: '/maps/site.json'`：由宿主提供、以 `.json` 为 URL 后缀的 GeoJSON FeatureCollection，用于自定义地图。要素名称必须与 `data` 及坐标感知子元素所使用的名称一致。该路径使用内置 GeoJSON 加载器，不会请求默认加载器模块。

若两个参数均未提供，运行时会在 `MedlarMap.jsonPath`（初始为 `assets/mapProfile/`）下请求 `defaultLoader.mjs`。这是一项集成约定，而非框架内置资源。模块或 GeoJSON 响应缺失属于宿主配置错误；请在组合地图前明确选定数据源。

下文的区域示例是针对已安装中国区划档案的宿主的集成片段，并非自包含的游乐场演示。该档案使用不带行政区划后缀的名称，例如 `"江苏"` 和 `"南京"`；其他档案可自行定义名称与标识符。

---

## JAML 用法

<a id="jaml-usage"></a>

```json
{
    "type": "map",
    "variant": "standard",
    "cap": "Jiangsu Population",
    "region": "江苏",
    "styles": ["css(height:25rem;width:35rem)"],
    "data": [
        { "name": "南京", "value": 949 },
        { "name": "苏州", "value": 1291 },
        { "name": "无锡", "value": 749 }
    ]
}
```

---

## 参数

<a id="params"></a>

继承 [CashewChart](./chart.zh.md) 的全部参数（其继承自 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement)）。

| 参数                 | 类型                                                                    | 默认值                                        | 说明                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `region`             | `string`                                                                | `''`                                          | 当前地图区域名称。示例中国区划档案使用不带后缀的名称：`"江苏"`、`"南京"`、`"鼓楼"`。设置后会在加载器就绪时解析并同步 `adcode`。 |
| `adcode`             | `string \| number`                                                      | `''`                                          | 当前地图区域标识符。设置后会通过 `MapLoader.getProfileByAdcode()` 解析并同步 `region`。                                         |
| `topLevel`           | `string`                                                                | `'level1'`                                    | 点击上钻可到达的最高加载器层级。内置 GeoJSON 加载器使用 `level1` 与 `level2`；自定义加载器自行定义层级档案。                    |
| `roam`               | `boolean`                                                               | `false`                                       | 启用平移与缩放。                                                                                                                |
| `click2Drill`        | `boolean`                                                               | `true`                                        | 点击区域下钻，点击背景上钻。                                                                                                    |
| `highlightTogether`  | `boolean`                                                               | `false`                                       | 悬停某一区域时，同步联动高亮与其关联的区域。                                                                                    |
| `silent`             | `boolean`                                                               | `false`                                       | 禁用区域交互与下钻处理器。启用 `roam` 时仍可平移缩放。                                                                          |
| `showBackground`     | `boolean`                                                               | `false`                                       | 渲染复用的背景 geo 图层及其可选散点标签。                                                                                       |
| `connections`        | `MapConnection[]`                                                       | `[]`                                          | 连线定义数组，包含唯一 `id` 以及 `from`、`to` 标签名称。                                                                        |
| `lineOption`         | `Omit<MapConnection, 'id' \| 'from' \| 'to' \| 'midpoints' \| 'state'>` | `{}`                                          | 合并于每条连线之下的共享线条默认配置。                                                                                          |
| `gap`                | `number \| string`                                                      | `0`                                           | 平行自动布线连线之间的间距。字符串值会在地图容器内转换为像素。                                                                  |
| `editMode`           | `boolean`                                                               | `false`                                       | 启用可拖拽的标签、端点、中间点、路线编辑、吸附控制与坐标导出控件。                                                              |
| `scenery`            | `string`                                                                | `''`                                          | 当前区域之下的可选坐标覆盖场景上下文。                                                                                          |
| `customCoords`       | `{ connections; labels }`                                               | `{ connections: {}, labels: {} }`             | 读取或应用导出的连线与标签坐标覆盖。                                                                                            |
| `labelPlacement`     | `'anchored'` \| `'callout'`                                             | `'anchored'`                                  | 将直属地理子项固定在锚点处，或自动偏移符合条件的 `item-ghost` 标签并配以引导线。                                                |
| `coloring`           | `'adjacency'` \| `'legacy'`                                             | `'adjacency'`                                 | 自动分配填充色以区分共享边界的相邻区域；`legacy` 使用旧版调色板分配方式。                                                       |
| `colored`            | `any[]`                                                                 | `[]`                                          | 当前视图中着色高亮的区域列表，默认根据 `region` 自动填充。                                                                      |
| `grayed`             | `any[]`                                                                 | `[]`                                          | 作为地理背景展示的区域列表，其调色板可使用任意色相；默认自动填充为 `colored` 的补集。                                           |
| `customAreas`        | `string[]`                                                              | `[]`                                          | 加载 `mapJSON` 时归入 `comboArea` 区域的自定义区域名称列表。                                                                    |
| `sizeFactor`         | `number`                                                                | `rem(0.2)`                                    | 缩放地图标签与阴影样式尺寸。                                                                                                    |
| `conf`               | `Dictionary`                                                            | `{}`                                          | 覆盖地图显示配置，如 `zoom`、`center`。                                                                                         |
| `onregionchange`     | `(profile) => void`                                                     | —                                             | 在区域准备完成（含下钻/上钻）后接收当前激活的区域档案。不传入上一区域档案参数。                                                 |
| `onconnectionchange` | `(change: MapConnectionChange) => void`                                 | —                                             | 连线编辑提交后触发。                                                                                                            |
| `oncoordchange`      | `(change: MapCoordinateChange) => void`                                 | —                                             | 标签坐标编辑提交后触发。                                                                                                        |
| `mapName`            | `string`                                                                | `''`                                          | 自定义 GeoJSON 数据源的可选注册名与加载器缓存名。请为每组不同的 GeoJSON 与 `customAreas` 组合使用不同名称。                     |
| `mapJSON`            | `string`（setter）                                                      | —                                             | 加载自定义 GeoJSON URL。会设置 `customData = true` 并拉取、注册地图数据。                                                       |
| `loader`             | `string`（setter）                                                      | `MedlarMap.jsonPath` 下的 `defaultLoader.mjs` | 加载地图加载器模块。其默认导出必须为接收当前 `MedlarMap` 实例的可构造加载器类。                                                 |

**数据格式：** `{name, value}` 对象数组，其中 `name` 匹配所选加载器或 GeoJSON 中的区域名称，`value` 用于色阶映射。

在支持邻接着色的构建中，自动调色板默认使用前五个色板颜色。非空的作者自定义前景调色板会自行决定槽位数量。Geo 配置中的颜色优先于 `Styles.echarts.map({ colors })`，显式区域样式与数据驱动填充保留各自设置；背景地理数据保持其背景调色板。在已挂载的地图上，读取 `coloringConflicts` 可获取仍分到相同自动颜色的具名相邻区域对。仅共享边界线段的相邻区域参与邻接判定。

**样式：** 地图继承 CashewChart 的全部 ECharts 样式能力。可使用 `Styles.echarts.*` 样式、用于原始配置项的 `Styles.eopts`，或用于编程式修改的 `Styles.efuncs`。参见 [echarts 样式](../Styles/echarts.zh.md)。

设置 `variant: 'standard'` 可选用当前激活主题的[标准地图配方](../Theme/authoring.zh.md#standard-map-recipe)。[`Styles.echarts.map`](../Styles/echarts.zh.md#entry-echarts-map) 控制着色区域填充与内置地名文字色。配合 `showBackground: true` 使用 `Styles.echarts.map.background({ colors, opacity })` 可为置灰区域设置样式。[`Styles.echarts.map.layer`](../Styles/echarts.zh.md#entry-echarts-map-layer) 可叠加独立样式化的地理图层。

直属坐标感知地图子项使用 `stylize: 'item'`。`map > item` 父级上下文覆盖标签及相关浮层，无需引入单独的地图专用角色。地图配方可通过原生变体（如 `colored`、`grayed`、`external` 和 `line`）进一步细分该子项；`stylize: 'item-line'` 是 `stylize: 'item'` 加 `variant: 'line'` 的紧凑写法。若希望作者编写的坐标子项在非编辑状态下保持隐藏、仅在地图编辑时显示，请使用 `variant: 'autohide'`。

在支持自动引出标注的构建中，可设置 `labelPlacement: 'callout'` 并为直属子项指定 `stylize: 'item-ghost'`。数值型 `coord` 或已保存的名称坐标提供锚点；对于未保存坐标的 GeoJSON 名称，Medlar 优先使用区域质心，其次回退到档案位置。地图仅在有足够空间时移动标签，未能放置的标签保留在原锚点处。进入编辑模式会暂停自动定位。在子项上显式设置 `jam-map-callout`（例如 `attrs: { 'jam-map-callout': 'elbow' }`）则会改为采用作者指定的定位方式。

```json
{
    "type": "map",
    "region": "江苏",
    "styles": ["css(height:20rem;width:30rem)"],
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "南京",
            "cap": "Nanjing"
        }
    ]
}
```

---

## 实例方法

<a id="instance-methods"></a>

| 方法                                                       | 说明                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| `map.geoToPos(coord)`                                      | 将地理坐标 `[lng, lat]` 或区域名称转换为地图上的像素位置。            |
| `map.posToGeo(position)`                                   | 将像素位置或 `{ x, y }` 转换为 `[lng, lat]`。                         |
| `map.resolveGeoCoord(coord)`                               | 将坐标二元组、档案名称或当前激活的自定义覆盖解析为 `[lng, lat]`。     |
| `map.isCoordVisible(coord)`                                | 返回坐标是否处于当前图表视口之内。                                    |
| `map.calculatePos(el)`                                     | 根据子元素的 `jam-coord` 属性（地理坐标或区域名称）将其定位在地图上。 |
| `map.switchRegion()`                                       | 按当前 `region` 重新渲染地图。在修改 `region` 后调用。                |
| `map.repositionAllChild()`                                 | 重新计算所有带 `jam-coord` 属性子元素的位置。                         |
| `map.updateConnection(id, patch)`                          | 局部更新一条连线并重绘，返回 ID 与结果是否有效。                      |
| `map.getConnectionLayout(id, at?)`                         | 返回连线某位置处的正向位置与旋转元数据。`at` 默认为 `0.5`。           |
| `map.updateCustomizedPos(coord, value, region?, scenery?)` | 保存一条标签坐标覆盖，并返回带上下文限定的键名。                      |
| `map.downloadCustomCoords(filename?)`                      | 下载并返回当前的 `{ connections, labels }` 坐标覆盖文档。             |

## 连线与坐标编辑

<a id="connections-and-coordinate-editing"></a>

`MapConnection` 继承在地图上有意义的[线条选项](../Plugins/line.zh.md#lineoption)，并新增以下字段：

```ts
interface MapConnection {
    id: string;
    from: string;
    to: string;
    midpoints?: [number, number][];
    state?: 'default' | 'reverse';
}
```

请在 `from` 与 `to` 中使用地点名称。Medlar 会通过已加载的地理数据与已保存坐标解析每个名称。路线至少需要一个端点属于重点区域才会显示。单条连线级别的配置覆盖 `lineOption`。默认路线使用 `path: 'polyline'`。`state: 'reverse'` 会反转虚线流动动画并互换起止符号展示，同时保留作者定义的标识符。

```javascript
export default {
    type: 'map',
    region: '江苏',
    styles: ['css(height:25rem;width:35rem)'],
    gap: '1rem',
    lineOption: {
        width: 4,
        path: 'smooth',
        endTangent: 'path',
        endSymbol: 'arrow'
    },
    connections: [
        { id: 'nanjing-suzhou', from: '南京', to: '苏州' },
        { id: 'nanjing-wuxi', from: '南京', to: '无锡', animation: true }
    ]
};
```

设置 `editMode: true` 可在已渲染地图中直接调整标签、连线端点和中间点。提交连线编辑后会触发 `MapConnectionChange`，包含 `id`、`connection`、`startPoint`、`endPoint` 以及取值为 `endpoint-move`、`midpoint-add`、`midpoint-move`、`midpoint-remove` 或 `route-move` 的 `reason`。标签编辑则会触发 `MapCoordinateChange`，包含解析后的键名以及新旧坐标。

若子元素的 `coord` 等于某条连线的 ID，它会被附着到该路线的中段布局上：随路线位置和正向旋转自动对齐，悬停时高亮对应连线，在适用时接收 `state: 'reverse'`，且当其视觉朝向被翻转修正时暴露 `jam-flipped` 属性。

### 已保存坐标与标签数据

<a id="saved-coordinates-and-label-data"></a>

在 `customCoords` 中同时传入 `labels` 和 `connections`。`labels` 将地点或标签键映射到 `[longitude, latitude]`。`connections` 下的每条记录以连线 ID 为键，包含 `midpoints` 以及可选的 `startPoint` 和 `endPoint` 坐标。保存不含中间点的路线时使用 `midpoints: []`。已保存的路线点优先于基础路线。`downloadCustomCoords()` 导出的文档采用同一结构。

对于地点键或连线 ID，地图会依次查找 `<key>@<region>@<scenery>`、`<key>@<region>`，最后查找 `<key>`。在 Medlar 中，应用 `customCoords.labels` 会替换关联地图之间共享的已保存标签位置，而连线覆盖仅作用于接收该数据的地图。当多张地图共享位置时，请使用一份完整的标签字典。

作者编写的 `label` 或 `indicator` 均可使用地点名称或 `[longitude, latitude]` 二元组作为 `coord`。文案与读数值保留在子项自身或其绑定数据中。对于激活路线，Medlar 会自动生成缺失的端点标签，并复用具有相同坐标键的作者编写子项。图内端点使用地点键；图外地点可使用成对键（如 `North Basin-Relay Station`），若两端均需独立的外部键则追加 `-from` 或 `-to`。超出屏幕的外部标签可使用临时显示位置绘制在对应端点旁，同时保持已保存坐标不变。

如需单独托管连线数组和坐标覆盖，请使用 `connectionsURL` 和 `customCoordsURL`。在 `vars` 中使用按键 URL 可在保留本地默认值的同时拉取读数数据。[参数 URL 后缀](../JAML/jaml-format.zh.md#param-suffixes--keysuffix)

### 区域读数与路线标签

<a id="regional-readings-and-route-tags"></a>

在 `/assets/terrain/basin-regions.json` 处提供[合成盆地 GeoJSON](examples/basin-regions.json)。已保存的标签坐标将读数放置在路线上方；连线覆盖设定了路线的端点和中间点；由于标签的 `coord` 与连线 `id` 匹配，路线标签会跟随该连线排布。

```javascript
const plate = {
    backgroundColor: 'var(--jam-color-surface-default)',
    color: 'var(--jam-color-fg-default)',
    inlineSize: 'max-content',
    padding: '0.25rem 0.5rem',
    borderRadius: 'var(--jam-border-radius-s)'
};

export default {
    type: 'map',
    id: 'basin-map-2d',
    variant: 'standard',
    mapJSON: '/assets/terrain/basin-regions.json',
    customAreas: ['North Basin', 'East Shelf'],
    click2Drill: false,
    styles: [Styles.echarts.map({ showLabel: false })],
    style: { height: 'clamp(14rem, 60vw, 24rem)' },
    vars: { basinReading: 12 },
    lineOption: { color: 'var(--jam-color-fg-default)' },
    connections: [{ id: 'basin-link', from: 'North Basin', to: 'East Shelf' }],
    customCoords: {
        labels: { 'North Basin': [-113.2, 39.45] },
        connections: { 'basin-link': { startPoint: [-113.4, 38.5], midpoints: [[-111.95, 38.8]], endPoint: [-110.6, 38.5] } }
    },
    components: [
        { type: 'indicator', id: 'basin-reading', stylize: 'item', coord: 'North Basin', cap: 'North Basin', value: '{{basinReading}}', unit: 'MW', style: plate },
        { type: 'label', id: 'basin-route-tag', stylize: 'item-line', coord: 'basin-link', cap: 'Basin link', style: plate }
    ]
};
```

相同的数据也可用于[区域 3D 示例](map-3d.zh.md#regional-readings-and-route-tags)。

---

## 静态配置

<a id="static-configuration"></a>

在任意地图渲染之前完成一次性配置：

```javascript
MedlarMap.jsonPath = 'assets/mapProfile/'; // base path for GeoJSON files
MedlarMap.customizedPos = {}; // custom position overrides
```

### 静态属性

<a id="static-properties"></a>

| 属性                      | 类型         | 说明                                                                                 |
| ------------------------- | ------------ | ------------------------------------------------------------------------------------ |
| `MedlarMap.jsonPath`      | `string`     | GeoJSON 文件的基础 URL 路径。默认 `'assets/mapProfile/'`。                           |
| `MedlarMap.customizedPos` | `Dictionary` | 按区域名称覆盖默认区域位置。                                                         |
| `MedlarMap.extraNameMap`  | `Dictionary` | 供自定义区域使用的额外名称到 adcode 映射。                                           |
| `MedlarMap.allAreas`      | `Dictionary` | 按层级（`state`、`region`、`province`、`city`、`district`）预加载的区域列表。        |
| `MedlarMap.levelMap`      | `Dictionary` | 地图层级关系映射。                                                                   |
| `MedlarMap.loaderMap`     | `Dictionary` | 按地图名称缓存的自定义 `MapLoader` 实例。                                            |
| `MapLoader.SCALE_FACTOR`  | `number`     | 回退区域适配缩放倍率。默认 `0.93`，在 `conf.zoom` 与区域档案均未提供缩放比例时生效。 |

### 自定义加载器契约

<a id="custom-loader-contract"></a>

自定义加载器模块必须默认导出一个按 `new Loader(map)` 实例化的类。请保持名称查找与标识符查找相互独立：`getProfileByName(name)` 用于解析作者编写的区域名称，而 `getProfileByAdcode(adcode)` 用于解析下钻、绘制、着色和坐标查找所使用的标识符。`prepareRegion(adcode)` 与 `buildOptionConfig(adcode, conf)` 均接收当前标识符。

`buildOptionConfig(adcode, conf)` 可返回格式为 `[[minLng, minLat], [maxLng, maxLat]]` 的 `frame` 与 `parentFrame`。`frame` 描述当前聚焦区域；`parentFrame` 描述完整源地图，并提供用于保持复用图层与图像图层对齐的地理包围盒坐标。

---

## 事件

<a id="events"></a>

| 事件               | 说明                                                                      |
| ------------------ | ------------------------------------------------------------------------- |
| `regionchange`     | 当地图区域变化（下钻/上钻）时触发，触发时机与 `onregionchange` 钩子一致。 |
| `connectionchange` | 在连线编辑提交后触发，事件详情与 `onconnectionchange` 一致。              |
| `coordchange`      | 在标签坐标编辑提交后触发，事件详情与 `oncoordchange` 一致。               |
| `chartclick`       | ECharts 点击事件（继承自 CashewChart）。                                  |

---

## 示例

<a id="examples"></a>

### 江苏省及地市数据

<a id="jiangsu-province-with-city-data"></a>

```json
{
    "type": "map",
    "variant": "standard",
    "cap": "Jiangsu Population",
    "region": "江苏",
    "styles": ["css(height:25rem;width:35rem)"],
    "data": [
        { "name": "南京", "value": 949 },
        { "name": "苏州", "value": 1291 },
        { "name": "无锡", "value": 749 },
        { "name": "徐州", "value": 902 },
        { "name": "常州", "value": 536 },
        { "name": "南通", "value": 772 },
        { "name": "连云港", "value": 460 },
        { "name": "淮安", "value": 455 },
        { "name": "盐城", "value": 668 },
        { "name": "扬州", "value": 458 },
        { "name": "镇江", "value": 321 },
        { "name": "泰州", "value": 450 },
        { "name": "宿迁", "value": 498 }
    ]
}
```

### 下钻：省 → 市

<a id="drill-down-province--city"></a>

点击地市下钻至其区县，点击背景返回上一级：

```javascript
export default {
    type: 'map',
    styles: ['css(height:25rem;width:35rem)'],
    region: '江苏',
    topLevel: 'level1',
    click2Drill: true,
    data: [
        { name: '南京', value: 949 },
        { name: '苏州', value: 1291 },
        { name: '无锡', value: 749 }
    ],
    onregionchange: function (region) {
        nutmeg.info('Drilled to: ' + region.name);
    }
};
```

### 在地图上定位子元素

<a id="positioning-child-elements-on-the-map"></a>

带有 `jam-coord` 属性的子元素会自动定位到其地理坐标处。使用 `buildFor` 可为每条数据生成一个指标组件：

```javascript
export default {
    type: 'map',
    region: '江苏',
    styles: ['css(height:25rem;width:35rem)', 'animation.entry.fadein'],
    childStyles: ['background.crystal', 'css(borderRadius:1rem;boxShadow:0rem 0.5rem 0.5rem -0.5rem black;width:8rem;padding:0.4rem 0.8rem)', 'animation.entry.feather'],
    components: [
        {
            type: 'indicator',
            buildFor: 'i in data',
            stylize: 'item',
            icon: '👤',
            unit: '万',
            cap: '{{i.name}}',
            value: '{{i.value}}',
            coord: '{{i.name}}'
        }
    ],
    vars: {
        data: [
            { name: '南京', value: 949 },
            { name: '苏州', value: 1291 },
            { name: '无锡', value: 749 },
            { name: '徐州', value: 902 },
            { name: '常州', value: 536 }
        ]
    }
};
```

---

## 注意事项

<a id="notes"></a>

-   区域名称与标识符归属于所提供的档案。中国区划档案示例使用的 `"江苏"`、`"南京"` 和 `"鼓楼"` 并非通用命名要求。
-   GeoJSON 请求路径与文件命名遵循所提供的加载器。诸如 `100000.json` 与 `320100.json` 这类以 adcode 命名的文件是中国区划档案的约定，并非自定义 GeoJSON 的要求。
-   通过代码修改 `region` 或 `adcode` 后，请调用并 `await` `switchRegion()` 以准备所选区域并重绘。初始化与内置下钻交互会自行执行该切换。
-   启用 `click2Drill` 时，点击着色区域会下钻，点击背景会上钻。
-   在平移缩放（roaming）过程中，复用的 geo 图层和图像图层会保持同步，带 `jam-coord` 的子元素也会重新定位。拖拽手势会抑制下钻点击处理，直到平移缩放稳定。
-   自定义 GeoJSON 地图可通过 `mapJSON` 加载。当存在 `customAreas` 时，初始聚焦区域为 `comboArea`。
