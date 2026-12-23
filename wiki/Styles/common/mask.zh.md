# common.mask

<!-- Generated from native authoring; do not edit. -->

[English](mask.md)

`Styles.mask.*` -- CSS `mask-image` 属性。

---

## 滚动边缘渐隐

<a id="scroll-edge-fades"></a>

<a id="entry-mask-overflow"></a>

溢出边缘渐隐

测量样式目标自身（或 target 指定的滚动容器），只在仍有内容的物理边缘渐隐。默认渐隐长度为 1.5rem，listenScroll 为 true，yieldOnFocus 为 true（当被遮罩的滚动容器自身处于 :focus-visible 时临时清除 mask-image，避免裁切焦点轮廓）。listenScroll 设为 false 时保留初次、尺寸及浅层 DOM 子树内容变化测量，但不订阅滚动事件。将文本省略号改为 clip，不改变 overflow 或换行设置。dynamic:true 时，size 为最大长度：起始边使用 size × min(1, p / threshold)，末尾使用 size × min(1, (1 - p) / threshold)，每个轴使用归一化物理进度。无溢出的边始终为零，默认仍为固定长度。dynamic:true 且提供 distance 时，各边改用 size × min(1, edgeDistance / distance)，长度换算为 CSS 像素。因此无论内容长度如何，滚动固定距离即可达到完整渐隐；省略时保留 threshold 比例行为。

与其他观察者共享目标观察器及至多一个滚动监听器。卸载元素释放本次订阅，移除样式插件时也移除遮罩样式；保留其他使用者；最后一个需要滚动的订阅移除后停止滚动监听。

应用到实际裁剪文本框或滚动视口，并设置有界尺寸及裁剪或滚动方式。自动持有观察订阅，无需另加 interact.scrollWatcher。每个目标重置自身渐隐变量。

遮罩影响整个目标，可能包括原生滚动条。listenScroll:false 不观察仅由滚动引起的变化。作为运行时样式应用到实际元素，或用 target 指定影子根中的滚动容器；不通过子目标、影子槽和 agent 样式菜单提供，不暴露公开回调接口。挂载时找不到 target 会抛出错误。threshold 限制在 0–1；零表示溢出边立即使用完整长度，非有限值回退到 0.1。这是渐变距离比例，不是最小渐隐长度。distance 为零或负值时，溢出边立即使用完整长度；换算结果非有限时回退到 threshold。使用 rem 或 px 等明确长度。

位置参数顺序: `size` → `listenScroll` → `dynamic` → `threshold` → `distance` → `target` → `yieldOnFocus`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `size` | `numberOrString` | `1.5` | 渐隐长度；数值使用 rem<br>单位: `rem`<br>支持简写 |
| `listenScroll` | `boolean` | `true` | 监听原生滚动事件 |
| `dynamic` | `boolean` | `false` | 随边缘距离或进度调整渐隐长度，默认 false |
| `threshold` | `number` | `0.1` | 渐隐达到 size 所需的滚动比例，默认 0.1 |
| `distance` | `numberOrString` | 未提供 | 可选固定渐变距离，如 3rem 或 48px；数值使用 rem；dynamic:true 时优先于 threshold<br>单位: `rem` |
| `target` | `string` | 未提供 | 要遮罩的滚动容器选择器，替代元素自身，如用 ':host slot[name="tag"]' 指定影子根中的部分 |
| `yieldOnFocus` | `boolean` | `true` | 当被遮罩的滚动容器自身匹配 :focus-visible 时清除 mask-image 以免裁切焦点环；默认 true |

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['css(display:block;width:20rem;max-width:100%;height:12rem;overflow:auto;padding:0)', 'mask.overflow'],
    components: [
        {
            type: 'container',
            styles: ['css(display:flex;flex-direction:column;width:32rem;gap:1rem;padding:1.5rem)'],
            components: Array.from({ length: 12 }, (_, index) => ({ type: 'label', cap: `Scroll to discover item ${index + 1}` }))
        }
    ]
};
```

在滚动视口上使用 `mask.overflow(size:1.5rem)`，或在受限裁剪文本上使用 `mask.overflow(size:1.5rem;listenScroll:false)`。该简写会自行测量目标、用裁剪替代省略号、重置全部四个边缘变量，并持有共享的监听订阅。它会保留已声明的溢出、换行与尺寸设置。滚动监听默认开启；关闭后仍会保留初始化以及布局/内容变更时的更新。除非其他消费者需要，否则不要额外重复添加观察器。

如需在固定滚动距离后即达到完整渐隐长度（即使内容很长），请使用 `mask.overflow(size:1.5rem;dynamic:true;distance:3rem)`。同样支持显式像素值：`distance:48px`；纯数字单位为 `rem`。各物理边缘的渐隐宽度按 `size × min(1, edgeDistance / distance)` 计算。提供 `distance` 时将覆盖 `threshold`；距离为零或负数表示溢出边缘立即呈现完整渐隐，非有限数值转换则会回退到 `threshold`。

不指定 `distance` 时，`mask.overflow(size:1.5rem;dynamic:true;threshold:0.1)` 保留基于百分比的自适应渐隐。渐隐长度在物理滚动进度的前 10% 内从零增长至最大 `size`，对侧渐隐则在最后 10% 内收缩至零。在 5% 进度时起始端渐隐为半长；在中间段两个溢出边缘均使用完整长度。双轴相互独立，且兼容 RTL/反向起始方向。现有进度回调 API 仍保留原始值，该方案仅在内部使用归一化状态。

如需自定义遮罩方案，请将遮罩应用于实际滚动视口，并通过 `interact.scrollWatcher` 发布其自身状态，或在需要进度事件时使用 `event.scrollProgress({ updateAttr: true })`。配合[溢出方向样式](./overflow.zh.md)，仅在某边缘之外仍有内容时设置该边缘的渐隐宽度。无需额外的滚动处理函数或 JavaScript 遮罩位置同步。

若需四向渐隐，请用 `mask-composite: intersect` 组合水平与垂直渐变。请在每个滚动层上显式将全部四个自定义边缘宽度重置为零，避免嵌套滚动层继承外层渐隐；仅靠回退值无法阻止继承。默认边缘宽度保持为零，仅在匹配方向上设为较小的 `rem` 长度。位于起点时仅远端渐隐，位于中间时两端同时渐隐，到达终点时已触达的边缘恢复清晰。

遮罩会影响整个绘制出的滚动层，包括其背景，并可能波及原生滚动条。这种简洁组合接受该权衡；覆盖式滚动条的表现因浏览器与平台而异。将遮罩放在随滚动移动的内容上会导致遮罩随内容一起移动。请避免仅为保留滚动条外观而引入额外的视口层级。必要时可将边框与静止控件保留在现有的未遮罩父元素上。切勿在响应溢出状态时改变被测量的几何尺寸。

## 变体

<a id="variants"></a>

### `mask`

<a id="entry-mask"></a>

遮罩

使用 CSS 遮罩图像遮罩已渲染的目标。

通过标准样式应用路径将 mask 映射到 mask-image。

生成渐隐效果使用 mask.gradient，可见绘制使用背景样式。

此辅助样式不配置遮罩位置、重复或尺寸；需要这些属性时使用 css。

位置参数顺序: `mask`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `mask` | `string` | 遮罩<br>支持简写<br>`{"cssKey":"maskImage"}` |

为元素应用 CSS 遮罩图像。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Masked',
        styles: ['mask(mask:linear-gradient(black, transparent))']
    }
];
```

### `gradient`

<a id="entry-mask-gradient"></a>

渐变

根据路径生成用于背景绘制或遮罩的渐变。

background.gradient 写入 background-image；mask.gradient 写入 mask-image。两者都根据指定的 type、arg 和 stops 构建 CSS 渐变文本。

背景渐变用于可见颜色，遮罩渐变用于使渲染目标渐隐；两者效果不同。

提供符合渐变类型的 arg。共享构建器检查类型名中小写的 linear，因此 repeatingLinear 应通过 arg 指定角度，不应依赖 deg。

位置参数顺序: `deg` → `arg` → `stops` → `type`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `deg` | `numberOrString` | `calc(var(--jam-background-deg var(--jam-mask-deg, 180deg)) - 90deg)` | 角度<br>单位: `deg` |
| `arg` | `string` | 未提供 | 位置参数 |
| `stops` | `array` | `["black","transparent 60%"]` | 渐变色标 |
| `type` | `string` | `linear` | 样式<br>选项: `linear` — 线性, `radial` — 径向, `conic` — 锥形, `repeatingLinear` — 重复线性, `repeatingRadial` — 重复径向, `repeatingConic` — 重复锥形 |

为元素应用渐变遮罩。



## `mask.edges`

<a id="entry-mask-edges"></a>

固定四边渐隐

将水平与垂直方向的透明度渐变取交集，使四边渐隐。每个方向上的渐隐长度最多为目标对应尺寸的一半。

样式负责应用 CSS 遮罩规则，并在卸载样式时移除该规则。

遮罩内部视口，将焦点反馈保留在外框上。需要随剩余可滚动内容调整渐隐时，使用 mask.overflow。

位置参数顺序: `size` → `selector`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `size` | `numberOrString` | `1.5` | 各边的渐隐长度。可传入以 rem 为单位的数值、CSS 长度或百分比。<br>单位: `rem`<br>支持简写 |
| `selector` | `string` | 未提供 | 可选的遮罩目标选择器，默认作用于样式所在元素。可用 &::part(viewport) 等公开部件为内部视口添加渐隐。 |
