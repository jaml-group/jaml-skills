# LycheeLine — SVG 连接线

[English](line.md)

`LycheeLine` 用于在元素或显式 `EndiveElement` 磁吸点之间绘制 SVG 连接线。它以全局对象 `lychee` 暴露，用于宿主元素之间的连接；导出的类则提供更底层的路径、布局与端点编辑 API。

## 全局 API：`lychee.*`

<a id="global-api-lychee"></a>

| 方法                                                                       | 说明                                                                                                  |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `lychee.batch(container, fn)`                                              | 将同一容器内的多次 `LycheeLine` 创建与更新合并为单次读写布局刷新。                                    |
| `lychee.connect(startEl, endEl, options?)`                                 | 在两个 `AbstractElement` 宿主之间创建或更新连接。                                                     |
| `lychee.connectCoords(startCoord, endCoord, options?, directionResolver?)` | 直接连接容器局部坐标 `{ x, y, owner? }`，无需创建 DOM 磁吸点。                                        |
| `lychee.disconnect(startEl, endEl, animatedly?)`                           | 移除两个宿主之间的连接。                                                                              |
| `lychee.redraw(el, options?)`                                              | 重绘附着在某个宿主上的全部连接。                                                                      |
| `lychee.redraw(startEl, endEl, options?)`                                  | 重绘某一条宿主到宿主的连接。                                                                          |
| `lychee.remove(el, animatedly?)`                                           | 移除附着在某个宿主上的全部连接。                                                                      |
| `lychee.remove(startEl, endEl, animatedly?)`                               | 移除某一条宿主到宿主的连接。                                                                          |
| `lychee.removeAll(animatedly?)`                                            | 移除全部连接。                                                                                        |
| `lychee.redrawAll()`                                                       | 重绘全部连接。                                                                                        |
| `lychee.path(points, options?)`                                            | 基于纯坐标计算对齐的 SVG `d` / `markerD` 路径字符串及精确标记退让裁切。                               |
| `lychee.route(start, end, directions, options)`                            | 在局部画布坐标系中计算避障正交路径。                                                                  |
| `lychee.marker(svgOrDefs, options)`                                        | 在 `<defs>` 中创建或更新 `userSpaceOnUse` Lychee `<marker>` 并返回 `url(#id)`。                       |
| `lychee.draw(target, options?)`                                            | 在 `LycheeLine` 或带箭头同步的 `SVGElement`（含 `graph-arrow`）上播放逐笔绘制动效。                   |
| `lychee.connections(container, list?, options?)`                           | 创建增量 `LycheeConnections` 控制器，支持 `addConnection`、`upsertConnection` 与 `removeConnection`。 |

## `LineOption`

| 选项                                | 类型                                                     | 默认值                   | 说明                                                               |
| ----------------------------------- | -------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------ |
| `color`                             | `string`                                                 | 由强调色派生             | 线条颜色。                                                         |
| `width`                             | `number`                                                 | `2`                      | 线条宽度（像素）。                                                 |
| `hoverColor`                        | `string`                                                 | 可移除时由强调色派生     | 高亮时的线条颜色。                                                 |
| `hoverWidth`                        | `number`                                                 | 可移除时为 `width * 1.5` | 高亮时的线条宽度。                                                 |
| `hitWidth`                          | `number`                                                 | `0`                      | 额外的不可见指针命中目标宽度（像素）。                             |
| `type`                              | `'solid' \| 'dashed' \| 'dotted'`                        | `'solid'`                | 描边类型。`style` 保留为已弃用的别名。                             |
| `shadow`                            | `ShadowToken \| ShadowValue \| false`                    | `false`                  | 可选的 SVG 投影。                                                  |
| `container`                         | `HTMLElement \| string`                                  | 公共祖先元素             | 承载 SVG 图层的稳定容器。                                          |
| `path`                              | `'polyline' \| 'catmullRom' \| 'smooth' \| 'orthogonal'` | `'catmullRom'`           | 路径插值方式。参见[正交路径](#orthogonal-paths)。                  |
| `cornerRadius`                      | `number`                                                 | `12`                     | 正交折角半径（画布单位）。设为 `0` 时呈直角转折。                  |
| `stubLength`                        | `number`                                                 | `24`                     | 请求的正交末端引出段长度（画布单位）。                             |
| `endTangent`                        | `'center' \| 'edge' \| 'path'`                           | `'center'`               | 端点标记切线方向的解析方式。                                       |
| `tension`                           | `number`                                                 | `0.5`                    | Catmull-Rom 曲线张力。                                             |
| `lengthFactor`                      | `number`                                                 | `0.6`                    | 平滑路径的控制点距离系数。                                         |
| `angleFactor`                       | `number`                                                 | `80`                     | 平滑路径在大倾角时的控制点偏移量。                                 |
| `startSymbol` / `endSymbol`         | `SymbolType`                                             | `'none'`                 | 端点标记。                                                         |
| `startSymbolSize` / `endSymbolSize` | `number`                                                 | `6`                      | 标记尺寸。                                                         |
| `startGap` / `endGap`               | `number`                                                 | `0`                      | 端点间距（像素）。标记可能会增大该间距。                           |
| `animation`                         | `boolean \| 'default' \| 'reverse'`                      | `false`                  | 启用虚线流动动画；`'reverse'` 会反转流动方向。                     |
| `label`                             | `string`                                                 | —                        | 显示在线条上的文本。                                               |
| `labelPosition`                     | `LabelPositionKey`                                       | `'cm'`                   | 标签位置简码。                                                     |
| `labelColor`                        | `string`                                                 | 线条颜色                 | 标签颜色。                                                         |
| `labelSize`                         | `number`                                                 | `12`                     | 标签字体大小（像素）。                                             |
| `labelShadow`                       | `string`                                                 | —                        | 标签的 `text-shadow`。                                             |
| `labelOffsetX` / `labelOffsetY`     | `number`                                                 | `0`                      | 标签偏移量（像素）。                                               |
| `labelSpacing`                      | `number`                                                 | `0`                      | 标签字间距。                                                       |
| `labelStroke`                       | `string \| boolean`                                      | —                        | 描边颜色；设为 `true` 时自动选择高对比度颜色。                     |
| `anchors`                           | `AnchorPairKey`                                          | `'auto'`                 | 宿主锚点配对简码。                                                 |
| `startAnchor` / `endAnchor`         | `string`                                                 | `'auto'`                 | 具名边或百分比坐标，例如 `'50% 100%'`。                            |
| `midpoints`                         | `readonly { along: number; across: number }[]`           | `[]`                     | 相对于端点基线的路径中间点。                                       |
| `removable`                         | `boolean`                                                | `false`                  | 悬停时显示关闭控件。                                               |
| `enterDelay`                        | `number`                                                 | `150`                    | 悬停激活延迟（毫秒）。                                             |
| `leaveDelay`                        | `number`                                                 | `250`                    | 悬停取消延迟（毫秒）。                                             |
| `onclose`                           | `() => void`                                             | —                        | 处理关闭控件操作。提供此回调会默认启用 `removable`，除非显式禁用。 |
| `onremove`                          | `() => void`                                             | —                        | 线条被移除后调用。                                                 |

`SymbolType` 为 `'none' | 'arrow' | 'triangle' | 'tripleLine' | 'dot' | 'circle' | 'bar' | 'hollowArrow'`。

`LabelPositionKey` 将纵向 `u`/`c`/`l` 与横向 `s`/`m`/`e` 组合而成：`us`、`um`、`ue`、`cs`、`cm`、`ce`、`ls`、`lm` 或 `le`。

`AnchorPairKey` 为 `tt`、`tb`、`bt`、`bb`、`ll`、`lr`、`rl`、`rr` 或 `auto`，其中每个字母分别表示上（top）、下（bottom）、左（left）或右（right）。

### 正交路径

<a id="orthogonal-paths"></a>

设置 `path: 'orthogonal'` 可使用水平和垂直线段穿过端点及任意 `midpoints`。转折处默认带圆角，圆角半径上限为相邻每条线段长度的一半。使用 `cornerRadius: 0` 可得到直角转折。请求的 `stubLength` 最小会钳制到 1 个单位，且在跨度较短时实际引出段可能会缩短。这两个选项均使用线条容器的局部画布坐标。

-   对于元素宿主，请使用 `lychee.connect(startEl, endEl, { path: 'orthogonal' })`。当磁吸点位于宿主边缘时，末端线段将沿该边缘的法线方向引出。
-   对于已有的磁吸点，请使用 `LycheeLine.connectMagnets(startMagnet, endMagnet, { path: 'orthogonal' }, directionResolver)`。可选的解析器为每个磁吸点返回一个向外向量，Lychee 会取该向量的主轴作为端点方向。未提供方向时，Lychee 会使用磁吸点相对于宿主的位置，或相邻路径线段的方向。

端点间距遵循与引出段相同的四个正交主方向。[Medlar 地理连接](../JAM-UI/map.zh.md#connections-and-coordinate-editing)支持 `polyline`、`catmullRom` 和 `smooth`。

## 实例 API

<a id="instance-api"></a>

`lychee.connect(...)`、`LycheeLine.connect(...)` 和 `LycheeLine.connectMagnets(...)` 会返回一个继承自 `EventTarget` 的 `LycheeLine` 实例。

| 成员                                                                                       | 说明                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `highlight(active?)`                                                                       | 应用或清除悬停高亮状态。                                                                                                                                                                                                                                                                           |
| `setVisible(visible)`                                                                      | 显示或隐藏线条图层。                                                                                                                                                                                                                                                                               |
| `play(option?)`                                                                            | 播放路径动画（`LycheePlaybackOption`：`effect` 可选 `'token' \| 'trace' \| 'pulse' \| 'packet' \| 'flow' \| 'comet' \| 'draw'`，默认 `'token'`；`duration` 默认 `1200`；`delay` 默认 `0`）并返回 `LycheePlayback` 句柄（`state`、`progress`、`finished`、`pause`、`resume`、`cancel`、`finish`）。 |
| `getRoute()` / `setRoute(route)`                                                           | 读取或替换相对路径中间点。                                                                                                                                                                                                                                                                         |
| `getRoutePoints()`                                                                         | 以容器局部坐标返回当前路径点。                                                                                                                                                                                                                                                                     |
| `toRelativePoint(point)`                                                                   | 将容器局部坐标转换为 `{ along, across }`。                                                                                                                                                                                                                                                         |
| `getEndpointMagnet(side)` / `peekEndpointMagnet(side)` / `setEndpointMagnet(side, magnet)` | 按需具现化、只读探测（不创建 DOM）或重新绑定起点/终点磁吸点。                                                                                                                                                                                                                                      |
| `setEndpointCoords(startCoord?, endCoord?, directionResolver?)`                            | 原地更新起点和/或终点坐标，不触碰 DOM 磁吸点。                                                                                                                                                                                                                                                     |
| `beginEndpointEdit(mode, side?)`                                                           | 启动受约束的端点编辑并返回 `update`、`commit` 和 `cancel` 控制器。模式为 `'ced'` 与 `'eod'`。                                                                                                                                                                                                      |
| `getMiddleSegmentLayout()`                                                                 | 返回中间线段的正向位置与旋转元数据。                                                                                                                                                                                                                                                               |
| `getClosestRouteSegmentIndex(point)`                                                       | 查找最近的路径线段索引。                                                                                                                                                                                                                                                                           |
| `getLayout(at?)`                                                                           | 返回归一化路径位置处的正向位置与旋转元数据，默认 `0.5`。                                                                                                                                                                                                                                           |
| `redraw(options?)` / `setOption(options)`                                                  | 重绘线条或替换处理后的选项。                                                                                                                                                                                                                                                                       |
| `remove(animatedly?)`                                                                      | 移除线条并释放其 SVG 资源。                                                                                                                                                                                                                                                                        |

线条会派发 `redraw`、`endpointchange` 和 `remove` 事件。`endpointchange` 事件的 detail 包含 `side`、`magnet` 和 `previousMagnet`。声明式 `LycheeConnection` 条目（`Styles.layout.connections` 与 [`stage`](../JAM-UI/stage.zh.md) `connections`）支持 `enter?: 'draw'`、`enterDuration?: number`（默认 `520`）、`drawDelay?: number`（默认 `0`，独立于悬停延迟 `enterDelay`）、`enterEasing?: LycheePlaybackEasing`（默认 `'easeOut'`）与 `pen?: boolean`（绘制时的瞬态笔尖火花）。在受导演编排的 `stage`（或 `reveal: 'manual'`）内，`enter: 'draw'` 会延迟至 `@reveal` 提示或 `stage.revealTargets()` 触发时再播放绘制动画；在 `prefers-reduced-motion: reduce` 偏好下，`'draw'` 会立即落定。

### 磁吸点连接

<a id="magnet-connections"></a>

当端点已是 `type: 'magnet'` 的 `EndiveElement` 实例时，使用 `LycheeLine.connectMagnets(startMagnet, endMagnet, options?, directionResolver?)`。与宿主连接不同，磁吸点连接不会自动创建或自动放置其端点。

## 端点创建编辑器

<a id="endpoint-creation-editor"></a>

`LycheeLineEditor` 负责管理新线条端点的拖拽连接生命周期：

```ts
const editor = LycheeLineEditor.create(
    sourceMagnet,
    {
        container: canvas,
        type: 'dashed',
        endSymbol: 'arrow'
    },
    {
        resolveDrop: (event, line) => findDropMagnet(event),
        onchange: ({ reason, magnet, previousMagnet }) => {
            console.log(reason, magnet, previousMagnet);
        }
    }
);
```

必需的 `resolveDrop(event, line)` 回调用于返回目标磁吸点，返回 `undefined` 则回滚。选项还支持 `endpoint`、`onchange` 和 `rollbackDuration`。编辑器暴露 `handle`、`line`、`sourceMagnet`、`endpointMagnet` 和 `isConnected` 属性，以及 `connect(magnet)`、`reset(animatedly?, notify?)` 和 `destroy()` 方法。

## 示例

<a id="examples"></a>

```ts
const line = lychee.connect(source, target, {
    type: 'dashed',
    path: 'smooth',
    endTangent: 'path',
    endSymbol: 'arrow',
    animation: true,
    label: 'depends on'
});

line.setRoute([
    { along: 0.35, across: -40 },
    { along: 0.7, across: 24 }
]);

const layout = line.getLayout(0.5);
lychee.disconnect(source, target, true);
```
