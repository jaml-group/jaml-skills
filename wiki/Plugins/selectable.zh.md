# SatsumaSelectable — 空间与元素选择插件

[English](selectable.md)

使用 [`interact.selectable`](../Styles/interact.zh.md#entry-interact-selectable) 通过原生的 `AbstractElement.selected`（`.jam-selected`）状态，在容器内的匹配元素上统一管理点击选择、可选框选、成组拖动与成组缩放。

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['layout.flex(gap:0.75rem)', 'css(padding:1rem;min-height:8rem)', Styles.interact.selectable({ selector: '.item', marquee: true, toggle: true })],
    components: [
        { type: 'card', class: 'item', cap: 'Alpha', styles: ['css(width:8rem)'] },
        { type: 'card', class: 'item', cap: 'Beta', styles: ['css(width:8rem)'] },
        { type: 'card', class: 'item', cap: 'Gamma', styles: ['css(width:8rem)'] }
    ]
};
```

## 元素选中状态与事件

<a id="element-selection-state-and-events"></a>

每个 `AbstractElement` 均提供布尔属性 `selected`（普通 `Element` 可使用 `jam.toggleSelect(el, selected?)`）：

-   设置 `el.selected = true` / `false` 会切换 `.jam-selected` 类，并在元素上派发 `selectedchange` 事件（`detail: { selected, oldSelected }`）。
-   当元素声明了 `role="treeitem"`、`role="option"` 或 `role="gridcell"` 时，`selected` 会自动同步 `aria-selected`。
-   当 `SatsumaSelectable` 宿主内的选区发生变化时，宿主会派发 `selectionchange`（`detail: { selected, added, removed, originalEvent }`）并调用可选的 `change` 回调。

### 可主题化的选中态外观

<a id="themeable-selection-visuals"></a>

可通过以下 CSS 自定义属性按区域覆盖默认的 `.jam-selected` 与 `.jam-selected:focus-visible` 轮廓，无需依赖高优先级选择器：

| 自定义属性                            | 默认值                                        | 用途                 |
| ------------------------------------- | --------------------------------------------- | -------------------- |
| `--jam-selected-outline`              | `0.125rem solid var(--jam-color-fg-strong)`   | 常态选中轮廓         |
| `--jam-selected-outline-offset`       | `0.125rem`                                    | 常态轮廓偏移         |
| `--jam-selected-focus-outline`        | `0.1875rem double var(--jam-color-fg-strong)` | 选中元素聚焦时的轮廓 |
| `--jam-selected-focus-outline-offset` | `0.25rem`                                     | 聚焦轮廓偏移         |

若组件在 `.jam-selected` 上自行绘制边框或光晕，可设置 `--jam-selected-outline: none`。

## 直接 API

<a id="direct-api"></a>

`new SatsumaSelectable(target, option?)` 会立即在 `target` 上启用选择控制。`SatsumaSelectable.get(target)` 返回容器当前绑定的控制器，`SatsumaSelectable.closest(element)` 用于查找可选项所属的控制器。

### 选项（`SelectableOption`）

<a id="options-selectableoption"></a>

-   `enabled?: boolean` — 启用或禁用手势处理（默认 `true`）。
-   `selector?: string` — 可选后代元素的 CSS 选择器（默认 `':scope > *'`）。
-   `hit?: 'touch' | 'contain'` — 框选命中规则（默认 `'touch'`）。
-   `marquee?: boolean | 'shift' | 'meta'` — 空白处框选策略（默认 `true`）。在平移优先的画布（`PearPanNZoom`）上设为 `'shift'`、`'meta'` 或 `false`，即可让普通空白拖拽正常平移；框选接管手势时会自动调用 `claimPanZoomEvent`。设置 `marquee: false` 还会标记 `jam-selectable-marquee="false"` 以保留触摸滚动。
-   `multiple?: boolean` — 允许选择多个元素（默认 `true`；设为 `false` 启用单选）。
-   `toggle?: boolean` — 普通点击当前唯一选中项时取消选中（默认 `false`）。
-   `avoid?: string` — 保留原生交互的后代控件选择器。
-   `acceptItem?: (element: HTMLElement, event: Event) => boolean` — 可选命中过滤函数（例如排除不可见的邻近热区，使点击热区视为点击空白处取消选中）。
-   `syncAria?: boolean | 'aria-selected' | 'aria-pressed'` — 将选中态投影至 ARIA 属性（设为 `true` 时，对 `treeitem`/`option`/`gridcell`/`row`/`tab` 写入 `aria-selected`，对按钮写入 `aria-pressed`；默认 `false`）。
-   `rovingTabIndex?: boolean` — 在当前/首个选中项上维护 `tabIndex = 0`、其余同级项为 `-1`（默认 `false`）。
-   `move?: boolean` — 拖动任一选中项时，同步移动其余选中的 `interact.movable` 或 `DamsonDragNDrop.delegate` 元素（默认 `true`）。
-   `resize?: boolean | SelectionResizeOption` — 选中 2 个及以上元素时启用组边界框与八向组缩放手柄（默认 `false`）。
-   `change?: (event: SelectableChange) => void` — 选区提交后的回调。

### 成组缩放（`resize` 与 `SelectionResizeOption`）

<a id="group-resize-resize-and-selectionresizeoption"></a>

当 `resize` 为 `true` 或 `SelectionResizeOption` 对象且选中 **2 个及以上**元素时，`SatsumaSelectable` 会渲染共享的选区边界框与八向缩放手柄（`n`、`ne`、`e`、`se`、`s`、`sw`、`w`、`nw`）：

-   **默认行为：** 拖动缩放手柄会在新的组边界内重新排布所选 HTML 元素的位置，同时保持各元素自身尺寸不变。拖动四角手柄时按住 `Shift` 可保持等比缩放。
-   **取消手势：** 按下 `Escape`、调用 `controller.cancel()` 或窗口失焦时，会取消进行中的成组缩放并恢复原始位置。
-   **自定义几何控制（`SelectionResizeOption`）：**
    -   `bounds?: (targets: Element[]) => RectType` — 以视口坐标提供自定义的选中项组边界。
    -   `begin?: (targets: Element[], bounds: RectType) => SelectionResizeSession | false` — 启动自定义缩放会话，返回 `{ update(bounds), commit(), cancel() }` 由编辑器自行维护模型几何；返回 `false` 则拒绝本次缩放。
-   **事件：** 宿主容器会依次派发 `selectionresizestart`（`{ targets, bounds }`）、`selectionresizing`（`{ targets, bounds, previousBounds }`）、`selectionresizeend`（`{ targets, bounds, previousBounds }`）与 `selectionresizecancel`（`{ targets, bounds }`）。
-   **键盘操作：** 聚焦的缩放手柄支持方向键步进调整（`Shift` 用于大步距或四角等比步进）以及 `Escape` 取消。

### 方法与键盘行为

<a id="methods-and-keyboard-behavior"></a>

-   `controller.selected` — 返回当前选中的匹配元素数组。
-   `controller.select(elements, originalEvent?)` — 替换当前选区并派发 `selectionchange`。
-   `controller.clear()` — 清空选区。
-   `controller.refresh()` — 在外部布局变化后重新计算组缩放边界框。
-   `controller.cancel()` — 取消进行中的框选、成组拖动或组缩放（按 `Escape` 自动取消）。
-   `controller.destroy()` — 取消活动手势，销毁缩放手柄与监听器，并恢复宿主属性。
-   位于 `.jam-selectable` 容器内且获得焦点的 `jam-button` 在通过 `Enter` / `Space` 激活时会保留 `Shift`、`Ctrl` 与 `Meta` 修饰键，原生支持键盘多选。

## 选择归属方决策指南

<a id="choosing-a-selection-owner"></a>

-   **`interact.selectable` + `selected`：** 二维画布、图谱、时间轴及需要框选、成组移动或组缩放的元素集合（约 100–300 个可见 DOM 节点）。
-   **`buttongroup-radio` / `buttongroup-ghostradio` + `check.accent`：** 分段单选标签栏与筛选条。
-   **`tree-radio` / `table`：** 虚拟化或超大规模（千行以上）数据集合，由数据模型持有行选中状态。
-   **`switch` / `switch-button`：** 相互独立的布尔开关。
