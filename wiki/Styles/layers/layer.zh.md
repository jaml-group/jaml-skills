# 图层样式

<!-- Generated from native authoring; do not edit. -->

[English](layer.md)

图层样式会向宿主元素追加子节点（通常带有 `slot="layer"`），并通过其阴影 DOM（shadow）图层插槽进行投影。几何尺寸和堆叠顺序取决于具体变体与 `zIndex`；仅靠插槽本身并不会将每个图层都置于前景内容之后。

---

## 图层工作原理

<a id="how-layers-work"></a>

图层节点属于宿主的轻 DOM（light DOM），阴影插槽控制它们的投影位置。请根据视觉效果及其堆叠约定选择背景层、覆盖层、边框层或其他图层。

背景图层示例：

```
┌──────────────────────────────┐
│  <slot name="layer">         │  ← 图层 DOM 节点渲染在此处
│    [spinner / canvas / ...]  │
│  </slot>                     │
│                              │
│  主内容                      │  ← cap、icon、value、子元素
│  （渲染在上方）              │
└──────────────────────────────┘
```

---

## 规则

<a id="rules"></a>

### 1. 宿主需要非静态定位

<a id="1-host-needs-non-static-positioning"></a>

大多数图层元素都是**绝对定位**的。宿主元素必须具备定位上下文——推荐使用 `position: relative`，或使用 `position: absolute`。否则，图层会塌缩为 `0×0`，或者错误地相对于非预期的祖先元素定位。

```json
{
  "type": "wrapper",
  "styles": [
    "css(position:relative;width:20rem;height:10rem)",
    "layer.canvas.particles(countRange:[20,40])"
  ]
}
```

### 2. 顺序：先尺寸，后图层

<a id="2-order-size-first-layer-last"></a>

对于在应用时需要测量宿主尺寸的图层，请先确定尺寸和间距。这是一种推荐的组合顺序，并非强制的通用要求：

```
['css(width:20rem;height:20rem)', 'layer.spinner.wave']
```

当效果需要稳定的绘制区域时，请显式设置预期的宿主尺寸。

### 3. 保持结构与装饰意图清晰

<a id="3-keep-structural-and-decorative-intent-clear"></a>

为了提升可读性，可将结构样式排在装饰性图层和交互样式之前。这种书写顺序并不会决定绘制顺序，绘制顺序由图层变体及其堆叠属性决定：

```
推荐顺序：
  size / padding / margin  →  layout  →  colors / backgrounds  →  layer  →  interact
```

### 4. 圆形效果使用正方形目标

<a id="4-square-target-for-circular-effects"></a>

当需要呈现圆形旋转加载器效果时，请设置相等的 `width` 和 `height`。滚动层图案则可使用矩形宿主：

```json
{ "styles": ["css(width:10rem;height:10rem)", "layer.spinner.wave"] }
```

---

## 图层参考

<a id="layer-reference"></a>

图层样式与加载指引：

| 分组                | 文档                              | 说明                                       |
| ------------------- | --------------------------------- | ------------------------------------------ |
| `layer.spinner.*`   | [spinner](./spinner.zh.md)        | 动画旋转/加载器效果                        |
| `layer.scroller.*`  | [scroller](./scroller.zh.md)      | 自动滚动的背景图案                         |
| `layer.canvas.*`    | [canvas](./canvas.zh.md)          | Canvas 粒子系统                            |
| `layer.follower.*`  | [follower](./follower.zh.md)      | 跟随光标的装饰效果（聚光、光晕、阴影）     |
| 加载指示器          | [loader](./loader.zh.md)          | 使用公开的旋转图层；加载状态由应用自行管理 |
| `layer.glare.*`     | [glare](./glare.zh.md)            | 光泽与反光效果                             |
| `layer.watermark.*` | [watermark](./watermark.zh.md)    | 水印与图标覆盖层                           |
| `layer.ribbon.*`    | [ribbon](./ribbon.zh.md)          | 角落缎带/角标装饰                          |
| `layer.combo.*`     | [combo](./combo.zh.md)            | 复合旋转加载器/遮罩组合                    |
| `layer.chart`       | [chart](./chart.zh.md)            | ECharts 集成图层                           |
| `layer.background`  | [background](./background.zh.md)  | 背景图层                                   |
| `layer.border`      | [border](./border.zh.md)          | 边框图层                                   |
| `layer.css`         | [css](./css.zh.md)                | 任意自定义 CSS 图层                        |
| `layer.crosshair`   | [crosshair](./crosshair.zh.md)    | 锚定至宿主的十字准星定位器                 |
| `layer.overlay`     | [overlay](./overlay.zh.md)        | 内容覆盖层                                 |

## `layer.glow`

<a id="entry-layer-glow"></a>

发光边缘

为有形状的表面边缘从内外两侧发光，形成霓虹轮廓。

添加全尺寸、不响应指针的图层（zIndex 0）。外层先应用通用的 filter 和 dropShadow 效果，再应用 drop-shadow(offsetX offsetY blur color)。默认的两个内部元素分别将填充（默认透明）裁剪为形状，将描边（默认强调色）裁剪为描边环。自定义 content 会替换这两个元素。

宿主需设置 position:relative。使用 Styles.shape(...) 或 Styles.shape.chamfer(...) 发布 --jam-shape，也可直接传入 shape。切角形状还会发布 --jam-shape-ring。传入 ring 可指定自定义描边轮廓。

与 Styles.shape.chamfer 搭配用于切角面板。宿主不带 filter，因此裁剪为 var(--jam-shape) 并带 backdrop-filter 的背景图层仍可模糊宿主后方内容。

若要让发光向外延伸，请保持宿主和边缘图层不裁剪。自由形状无描边环时，发光仅来自已绘制的填充。默认填充透明，效果不可见。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `shape` → `ring` → `fill` → `stroke` → `color` → `blur` → `offsetX` → `offsetY`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `zIndex` | `number` | `0` |  |
| `dropShadow` | `boolean` | `false` |  |
| `boxShadow` | `string` | 未提供 |  |
| `mask` | `string` | 未提供 |  |
| `filter` | `string` | 未提供 |  |
| `padding` | `string` | 未提供 |  |
| `borderRadius` | `string` | 未提供 |  |
| `transform` | `string` | 未提供 |  |
| `border` | `string` | 未提供 |  |
| `clipPath` | `string` | 未提供 |  |
| `animation` | `string` | 未提供 |  |
| `opacity` | `number` | 未提供 |  |
| `css` | `dictionaryOrString` | 未提供 |  |
| `depth` | `number` | 未提供 |  |
| `class` | `string` | 未提供 |  |
| `attrs` | `dictionary` | 未提供 |  |
| `rotateX` | `number` | 未提供 |  |
| `rotateY` | `number` | 未提供 |  |
| `translateY` | `numberOrString` | 未提供 |  |
| `slot` | `string` | 未提供 |  |
| `content` | `any` | `<span class="jam-edge-fill" style="position:absolute;inset:0;clip-path:var(--jam-edge-shape);background:var(--jam-edge-fill)"></span><span class="jam-edge-ring" style="position:absolute;inset:0;clip-path:var(--jam-edge-ring);background:var(--jam-edge-stroke)"></span>` |  |
| `entryAnimation` | `string` | `fade-in 200ms ease-in-out both` |  |
| `exitAnimation` | `string` | `fade-out 200ms ease-in-out both` |  |
| `shape` | `string` | `var(--jam-shape, none)` | 形状：填充所跟随的 clip-path，默认取宿主的 --jam-shape |
| `ring` | `string` | `var(--jam-shape-ring, polygon(0 0, 0 0, 0 0))` | 描边环：描边所跟随的 clip-path，默认取宿主的 --jam-shape-ring |
| `fill` | `string` | `transparent` | 形状内的填充色 |
| `stroke` | `string` | `var(--jam-ac-color)` | 描边环的颜色 |
| `color` | `string` | `hsla(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l), 0.45)` | 发光或阴影颜色 |
| `blur` | `string` | `0.5rem` | 发光或阴影的模糊半径 |
| `offsetX` | `string` | `0rem` | 阴影水平偏移 |
| `offsetY` | `string` | `0rem` | 阴影垂直偏移 |

## `layer.shade`

<a id="entry-layer-shade"></a>

形状阴影

让有形状的表面（如不规则模态框或切角卡片）投下柔和阴影。

添加全尺寸、不响应指针的图层（zIndex -1）。外层先应用通用的 filter 和 dropShadow 效果，再应用 drop-shadow(offsetX offsetY blur color)。默认的两个内部元素以 fill（默认表面色）绘制形状，并以可选的 stroke 绘制描边环。自定义 content 会替换这两个元素。

宿主需设置 position:relative。使用 Styles.shape(...) 或 Styles.shape.chamfer(...) 发布 --jam-shape，也可直接传入 shape。切角形状还会发布 --jam-shape-ring。传入 ring 可指定自定义描边轮廓。

与 Styles.shape({ path, box: true }) 搭配可得到随宿主缩放的形状，也可与 Styles.shape.chamfer 搭配。宿主保持不裁剪，以便形状外的阴影可见。

若要让投影向外延伸，请保持宿主和边缘图层不裁剪。自由形状无描边环时，阴影图层绘制填充轮廓，投影来自该填充。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `shape` → `ring` → `fill` → `stroke` → `color` → `blur` → `offsetX` → `offsetY`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `zIndex` | `number` | `-1` |  |
| `dropShadow` | `boolean` | `false` |  |
| `boxShadow` | `string` | 未提供 |  |
| `mask` | `string` | 未提供 |  |
| `filter` | `string` | 未提供 |  |
| `padding` | `string` | 未提供 |  |
| `borderRadius` | `string` | 未提供 |  |
| `transform` | `string` | 未提供 |  |
| `border` | `string` | 未提供 |  |
| `clipPath` | `string` | 未提供 |  |
| `animation` | `string` | 未提供 |  |
| `opacity` | `number` | 未提供 |  |
| `css` | `dictionaryOrString` | 未提供 |  |
| `depth` | `number` | 未提供 |  |
| `class` | `string` | 未提供 |  |
| `attrs` | `dictionary` | 未提供 |  |
| `rotateX` | `number` | 未提供 |  |
| `rotateY` | `number` | 未提供 |  |
| `translateY` | `numberOrString` | 未提供 |  |
| `slot` | `string` | 未提供 |  |
| `content` | `any` | `<span class="jam-edge-fill" style="position:absolute;inset:0;clip-path:var(--jam-edge-shape);background:var(--jam-edge-fill)"></span><span class="jam-edge-ring" style="position:absolute;inset:0;clip-path:var(--jam-edge-ring);background:var(--jam-edge-stroke)"></span>` |  |
| `entryAnimation` | `string` | `fade-in 200ms ease-in-out both` |  |
| `exitAnimation` | `string` | `fade-out 200ms ease-in-out both` |  |
| `shape` | `string` | `var(--jam-shape, none)` | 形状：填充所跟随的 clip-path，默认取宿主的 --jam-shape |
| `ring` | `string` | `var(--jam-shape-ring, polygon(0 0, 0 0, 0 0))` | 描边环：描边所跟随的 clip-path，默认取宿主的 --jam-shape-ring |
| `fill` | `string` | `var(--jam-color-surface-default)` | 形状内的填充色 |
| `stroke` | `string` | `transparent` | 描边环的颜色 |
| `color` | `string` | `hsla(var(--jam-ac-h), calc(var(--jam-ac-s) * 0.5), 10%, calc(var(--jam-lumi-a-base) + var(--jam-lumi-a-dev) * 24))` | 发光或阴影颜色 |
| `blur` | `string` | `1rem` | 发光或阴影的模糊半径 |
| `offsetX` | `string` | `0rem` | 阴影水平偏移 |
| `offsetY` | `string` | `0.375rem` | 阴影垂直偏移 |

## `layer.progress`

<a id="entry-layer-progress"></a>

进度图层

通过宿主上的半透明填充显示实际进度。

在图层插槽中创建原生 progress 元素，使用所配置的 value 和 indeterminate 模式。基础形式根据所配置的 inset 覆盖宿主。垂直样式可以改变填充方向。

为宿主提供可用几何尺寸，并根据应用状态更新 value 或 indeterminate。值遵循 progress 元素约定：数字比例或百分比字符串。

保存所创建的 progress 子节点，并在插件拆卸时销毁它，同时清除宿主和子节点的插件数据。

用于与应用工作关联的确定或不确定进度；不表示进度值时选择装饰性旋转图层。styles 用于定制所创建的 progress 子节点。

图层不会发现待完成工作，也不会自行更新其值。不确定模式保留已存储的值，供恢复确定模式时使用。

位置参数顺序: `value` → `indeterminate` → `vertical` → `inset` → `opacity` → `color` → `styles`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `value` | `numberOrString` | `0` | 进度 |
| `indeterminate` | `boolean` | `false` | 不确定进度 |
| `vertical` | `boolean` | `false` | 垂直 |
| `inset` | `string` | `0` | 内缩 |
| `opacity` | `number` | `0.25` | 透明度 |
| `color` | `string` | 未提供 | 颜色 |
| `styles` | `array` | `[]` | 进度条样式 |

## `layer.progress.bar`

<a id="entry-layer-progress-bar"></a>

底部进度条

通过宿主底部的细条显示实际进度。

在图层插槽中创建原生 progress 元素，使用所配置的 value 和 indeterminate 模式。条形形式设置固定高度并底部对齐。垂直样式可以改变填充方向。

为宿主提供可用几何尺寸，并根据应用状态更新 value 或 indeterminate。值遵循 progress 元素约定：数字比例或百分比字符串。

保存所创建的 progress 子节点，并在插件拆卸时销毁它，同时清除宿主和子节点的插件数据。

用于与应用工作关联的确定或不确定进度；不表示进度值时选择装饰性旋转图层。styles 用于定制所创建的 progress 子节点。

图层不会发现待完成工作，也不会自行更新其值。不确定模式保留已存储的值，供恢复确定模式时使用。

位置参数顺序: `value` → `indeterminate` → `vertical` → `inset` → `opacity` → `color` → `styles` → `height`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `value` | `numberOrString` | `0` | 进度 |
| `indeterminate` | `boolean` | `false` | 不确定进度 |
| `vertical` | `boolean` | `false` | 垂直 |
| `inset` | `string` | `0` | 内缩 |
| `opacity` | `number` | `1` | 透明度 |
| `color` | `string` | 未提供 | 颜色 |
| `styles` | `array` | `[]` | 进度条样式 |
| `height` | `string` | `0.25rem` | 高度 |
