# PearPanNZoom — 平移与缩放插件

[English](pannzoom.md)

为任意 HTML 元素提供交互式平移（拖拽）与缩放（滚轮）能力。该插件负责管理目标元素上的 CSS `translate` + `scale` 变换，同时提供命令式和声明式（基于样式）两套 API。

---

## 样式用法

<a id="style-usage"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["interact.panNZoom(minScale:0.5;maxScale:5;scaleStep:0.01)"]
}
```

---

## 构造函数

<a id="constructor"></a>

```typescript signature
new PearPanNZoom(el: HTMLElement, option: Partial<PearPanNZoom>)
```

| 参数     | 类型                    | 说明                                          | 备注                               |
| -------- | ----------------------- | --------------------------------------------- | ---------------------------------- |
| `el`     | `HTMLElement`           | 将被平移/缩放的元素。必须具有已定位的父元素。 | 必填。父元素会接收滚轮事件监听器。 |
| `option` | `Partial<PearPanNZoom>` | 部分配置项——参见下方的实例属性。              | 可选。通过 `assign` 合并到实例上。 |

---

## 实例属性

<a id="instance-properties"></a>

| 属性        | 类型           | 默认值             | 说明                                                               |
| ----------- | -------------- | ------------------ | ------------------------------------------------------------------ |
| `target`    | `HTMLElement`  | —                  | 被变换的目标元素。由构造函数设置。                                 |
| `parent`    | `HTMLElement`  | `el.parentElement` | 接收滚轮事件监听器的父元素。                                       |
| `minScale`  | `number`       | `0.5`              | 允许的最小缩放比例。                                               |
| `maxScale`  | `number`       | `5.0`              | 允许的最大缩放比例。                                               |
| `scaleStep` | `number`       | `0.01`             | 每次滚轮刻度的缩放增量。按住 Ctrl 拖拽会降低灵敏度（×0.25 系数）。 |
| `state`     | `PanZoomState` | `'default'`        | 当前状态：`'default'` \| `'panning'` \| `'zooming'`。              |

---

## 回调

<a id="callbacks"></a>

所有回调都会接收一个 `PanZoomEvent` 对象：

```ts
type PanZoomEvent = {
    x: number; // pageX
    y: number; // pageY
    scale: number; // current scale
    dx: number; // delta x since last event
    dy: number; // delta y since last event
    dscale: number; // delta scale since last event
    origEvent: WheelEvent | MouseEvent;
    stopPropagation: () => void;
};
```

| 回调    | 签名                        | 触发时机                      |
| ------- | --------------------------- | ----------------------------- |
| `start` | `(e: PanZoomEvent) => void` | 开始拖拽平移时（mousedown）。 |
| `pan`   | `(e: PanZoomEvent) => void` | 拖拽平移过程中（mousemove）。 |
| `zoom`  | `(e: PanZoomEvent) => void` | 每次滚轮缩放步进时。          |
| `end`   | `(e: PanZoomEvent) => void` | 结束拖拽平移时（mouseup）。   |

### 变更事件

<a id="change-event"></a>

当平移或缩放改变了变换状态时，会在 200ms 防抖之后于目标元素上触发本地 `pannzoom` 框架通知。即使目标是普通元素，也请通过框架辅助函数订阅：

```ts
const onPanZoom = (e: CustomEvent) => {
    const { scale, position } = e.detail;
    // scale: current scale, position: { x, y } offset
};
jam.bindEvent(el, 'pannzoom', onPanZoom);
// On owner cleanup:
jam.unbindEvent(el, 'pannzoom', onPanZoom);
```

---

## 实例方法

<a id="instance-methods"></a>

<a id="instance-methods-1"></a>

### `locateZoom(el?, targetScale?, duration?)`

以动画方式同时调整缩放与平移，使某个子元素的中心点在目标缩放比例下居中显示在父元素中。

```typescript signature
locateZoom(el?: HTMLElement, targetScale?: number, duration?: number): void
```

| 参数          | 类型          | 默认值       | 说明                                                       |
| ------------- | ------------- | ------------ | ---------------------------------------------------------- |
| `el`          | `HTMLElement` | `undefined`  | 要居中的子元素。若省略，则仅改变缩放比例。                 |
| `targetScale` | `number`      | 当前缩放比例 | 目标缩放比例（会被限制在 `[minScale, maxScale]` 范围内）。 |
| `duration`    | `number`      | `350`        | 动画持续时间（毫秒）。                                     |

### `recover(duration?)`

以动画方式恢复到缩放比例 `1.0` 且零位移的初始状态。

```typescript signature
recover(duration?: number): void
```

| 参数       | 类型     | 默认值 | 说明                   |
| ---------- | -------- | ------ | ---------------------- |
| `duration` | `number` | `350`  | 动画持续时间（毫秒）。 |

---

## 静态方法

<a id="static-methods"></a>

### `PearPanNZoom.enable(el, option?)`

在元素上启用平移与缩放。会在父元素上挂载滚轮事件监听器，并通过 `DamsonDragNDrop` 设置拖拽平移。

```typescript signature
static enable(el: HTMLElement, option?: Partial<PearPanNZoom>): void
```

-   添加 CSS 类 `jam-pan-n-zoom`。
-   设置 `cursor: grab`（平移过程中切换为 `grabbing`）。
-   在元素上存储 `jampanzoom` 引用。

### `PearPanNZoom.disable(el)`

移除所有平移与缩放监听器，并重置内联样式。

```typescript signature
static disable(el: HTMLElement): void
```

-   移除滚轮监听器，销毁拖拽实例，清除 `cursor` 和 `transform`，并移除 `--jam-zoom-scale`。

---

## 静态辅助函数

<a id="static-helpers"></a>

### `makePannable(el, option?)`

仅启用平移（缩放回调会被禁用）。

```typescript signature
makePannable(el: HTMLElement, option?: Partial<PearPanNZoom>): void
```

等价于 `PearPanNZoom.enable(el, merge({ zoom: undefined }, option))`。

### `makeUnpannable(el)`

```typescript signature
makeUnpannable(el: HTMLElement): void
```

调用 `PearPanNZoom.disable(el)`。

### `makeZoomable(el, option?)`

仅启用缩放（平移回调会被禁用）。

```typescript signature
makeZoomable(el: HTMLElement, option?: Partial<PearPanNZoom>): void
```

等价于 `PearPanNZoom.enable(el, merge({ pan: undefined }, option))`。

### `makeUnzoomable(el)`

```typescript signature
makeUnzoomable(el: HTMLElement): void
```

调用 `PearPanNZoom.disable(el)`。

---

## 全局辅助函数（`pear.*`）

<a id="global-helpers-pear"></a>

| 全局函数       | 签名                                                           | 说明                                               |
| -------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| `pear.zoom`    | `(el: HTMLElement, scale: number, duration?: number) => void`  | 缩放到指定比例，并以该元素自身为中心对齐。         |
| `pear.locate`  | `(el: HTMLElement, scale?: number, duration?: number) => void` | 按指定缩放比例定位特定子元素（将其居中于视口中）。 |
| `pear.recover` | `(el: HTMLElement, duration?: number) => void`                 | 以动画方式恢复至初始状态（缩放比例为 1、零位移）。 |

每个函数都会沿 DOM 向上查找最近的 `.jam-pan-n-zoom` 祖先元素，并调用对应的实例方法。

---

## 命令式示例

<a id="imperative-examples"></a>

```ts
import { PearPanNZoom, makePannable, makeZoomable } from 'jam-ui';

// Full pan + zoom
PearPanNZoom.enable(document.getElementById('canvas')!, {
    minScale: 0.25,
    maxScale: 8,
    scaleStep: 0.02,
    start(e) {
        console.log('start pan', e);
    },
    zoom(e) {
        console.log('zoomed to', e.scale);
    }
});

// Pan-only
makePannable(myEl, { minScale: 1, maxScale: 1 });

// Zoom-only
makeZoomable(myEl, { minScale: 0.5, maxScale: 3 });

// Programmatic zoom and recover
pear.zoom(document.querySelector('.node')!, 2, 300);
pear.locate(document.querySelector('.target-child')!, 3, 400);
pear.recover(document.querySelector('.node')!, 250);

// Instance methods
const pz = new PearPanNZoom(el, { minScale: 0.1, maxScale: 10 });
pz.locateZoom(someChild, 2.5, 500);
pz.recover(300);
```

---

## 样式示例

<a id="style-example"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["interact.panNZoom"]
}
```

或者显式指定全部默认值：

```json jaml-playground
{
    "type": "container",
    "styles": ["interact.panNZoom(minScale:0.5;maxScale:5;scaleStep:0.01)"]
}
```
