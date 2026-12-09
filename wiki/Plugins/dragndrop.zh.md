# DamsonDragNDrop — 拖放引擎

[English](dragndrop.md)

一个功能完善的拖放引擎，支持移动（拖动以重新定位）和调整大小（拖动边缘或边角），同时提供用于可拖动与可放置交互的原生 HTML5 拖放辅助函数。

---

## 样式用法

<a id="style-usage"></a>

```json jaml-playground
{
    "type": "card",
    "styles": ["interact.movable", "interact.resizable"]
}
```

---

## 类型

<a id="types"></a>

```ts
type DndState = 'default' | 'ready' | 'start' | 'dragging';

type HandlePos = 'top' | 'right' | 'bottom' | 'left';

type DndEvent = {
    x: number; // pageX
    y: number; // pageY
    dx: number; // delta x since last event
    dy: number; // delta y since last event
    ox: number; // total offset x from origin
    oy: number; // total offset y from origin
    lockAxis?: 'x' | 'y' | 'none';
    rect?: Rect; // current rect (resize only)
    deltaRect?: Rect; // rect deltas (resize only)
    origEvent: MouseEvent;
    target: HTMLElement;
    stopPropagation: () => void;
};
```

---

## 构造函数

<a id="constructor"></a>

```typescript signature
new DamsonDragNDrop(el: HTMLElement, option: Partial<DamsonDragNDrop>)
```

| 参数          | 类型                 | 默认值   | 说明                             |
| ------------- | -------------------- | -------- | -------------------------------- |
| `el`          | `HTMLElement`        | —        | 要启用拖动或调整大小的目标元素。 |
| `option.type` | `'move' \| 'resize'` | `'move'` | 指定实例处理移动还是调整大小。   |

---

## 实例属性

<a id="instance-properties"></a>

| 属性             | 类型                                     | 默认值                                                 | 说明                                                            |
| ---------------- | ---------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- |
| `target`         | `HTMLElement`                            | —                                                      | 正在被拖动或调整大小的元素。                                    |
| `type`           | `'move' \| 'resize'`                     | `'move'`                                               | 行为模式。                                                      |
| `state`          | `DndState`                               | `'default'`                                            | 当前拖动状态。                                                  |
| `delay`          | `number`                                 | `0`                                                    | 激活拖动前的延迟时间（毫秒，鼠标按下阈值）。                    |
| `lockAxis`       | `'x' \| 'y' \| 'none'`                   | `'none'`                                               | 将移动限制在单一坐标轴上。                                      |
| `snap`           | `boolean`                                | `false`                                                | 将可移动实例吸附到 5 px 范围内附近已启用吸附的同级实例。        |
| `snapShape`      | `'rect' \| 'point'`                      | `'rect'`                                               | 吸附时使用边缘/中心锚点，或仅使用质心锚点。                     |
| `snapContainer`  | `HTMLElement \| undefined`               | 父元素                                                 | 其内部可移动后代元素作为吸附候选对象的容器。                    |
| `gap`            | `number`                                 | `12`                                                   | 边缘检测半径，单位为 px（仅用于调整大小）。                     |
| `scale`          | `number`                                 | `1`                                                    | 目标元素当前的缩放比例。                                        |
| `cursor`         | `string`                                 | `'move'`                                               | 元素可拖动时的 CSS 光标样式。                                   |
| `draggingCursor` | `string`                                 | `'move'`                                               | 正在拖动时的 CSS 光标样式。                                     |
| `handle`         | `string \| undefined`                    | `undefined`                                            | 拖动手柄元素的 CSS 选择器。                                     |
| `avoid`          | `string \| undefined`                    | `undefined`                                            | 不应触发拖动的元素的 CSS 选择器。                               |
| `preventClick`   | `boolean \| number`                      | `true`                                                 | 拖动结束后是否抑制点击事件。设为数字时，作为像素阈值使用。      |
| `contain`        | `boolean`                                | `false`                                                | 是否将元素限制在其父元素范围内。                                |
| `minWidth`       | `number`                                 | `0`                                                    | 调整大小的最小宽度。                                            |
| `minHeight`      | `number`                                 | `0`                                                    | 调整大小的最小高度。                                            |
| `edges`          | `{ [key in HandlePos]: boolean }`        | `{ left: true, right: true, top: true, bottom: true }` | 哪些边缘可触发调整大小。使用 `@mergable()` 装饰。               |
| `container`      | `Rect \| Element \| string \| undefined` | —                                                      | 约束容器（setter 接受 `Rect`、`Element` 或 CSS 选择器字符串）。 |
| `last`           | `Coord`                                  | `{ x: 0, y: 0 }`                                       | 上一次鼠标位置。                                                |
| `orig`           | `Coord`                                  | `{ x: 0, y: 0 }`                                       | 开始拖动时的鼠标位置。                                          |
| `lastRect`       | `Rect`                                   | —                                                      | 上一次的边界矩形。                                              |
| `cursorBkp`      | `string \| null`                         | `null`                                                 | 原始光标样式的备份。                                            |
| `currEdges`      | `HandlePos[]`                            | `[]`                                                   | 当前激活的调整大小边缘。                                        |

---

## 回调函数

<a id="callbacks"></a>

所有回调函数均接收一个 `DndEvent`：

| 回调       | 签名                    | 触发时机                                       |
| ---------- | ----------------------- | ---------------------------------------------- |
| `start`    | `(e: DndEvent) => void` | 开始拖动时（若设置了延迟阈值，则在延迟后）。   |
| `drag`     | `(e: DndEvent) => void` | 拖动过程中鼠标移动时。                         |
| `end`      | `(e: DndEvent) => void` | 拖动结束后松开鼠标时。                         |
| `abort`    | `(e: DndEvent) => void` | 未发生足够移动即松开鼠标时（仅用于调整大小）。 |
| `dblclick` | `(e: DndEvent) => void` | 双击调整大小边缘时。                           |

---

## 静态方法

<a id="static-methods"></a>

### `DamsonDragNDrop.enable(el, type, option)`

在元素上启用拖动或调整大小。会添加 `jam-dnd` 与 `jam-{move|resize}able` CSS 类。

```typescript signature
static enable(el: HTMLElement, type: 'move' | 'resize', option: Partial<DamsonDragNDrop>): void
```

### `DamsonDragNDrop.disable(el, type)`

```typescript signature
static disable(el: HTMLElement, type: 'move' | 'resize'): void
```

### `DamsonDragNDrop.isDnd(el)`

```typescript signature
static isDnd(el: EventTarget | null): boolean
```

如果元素具有 `jam-dnd` 类，则返回 `true`。

### `DamsonDragNDrop.isHandle(el)`

```typescript signature
static isHandle(el: EventTarget | null): boolean
```

如果元素同时具有 `jam-dnd` 和 `jam-handle` 类，则返回 `true`。

### `DamsonDragNDrop.findTarget(el, type)`

```typescript signature
static findTarget(el: EventTarget | null, type: 'move' | 'resize'): Element | null
```

沿 DOM 向上遍历，查找最近的 `.jam-dnd.jam-{move|resize}able` 祖先元素。

### `DamsonDragNDrop.get(el, type?)`

```typescript signature
static get(el: Element | null, type: 'move' | 'resize' = 'move'): DamsonDragNDrop | undefined
```

返回目标元素或其已配置手柄对应的当前活跃移动/调整大小控制器。

### 边缘检测（`withinEdges`）

<a id="edge-detection-withinedges"></a>

```typescript signature
withinEdges(e: MouseEvent): HandlePos[] | undefined
```

返回靠近当前鼠标位置的激活手柄边缘，并按当前缩放比例进行换算。

---

## 高层辅助函数

<a id="high-level-helpers"></a>

### `beginElementMove(el, detail)`

在不安装指针监听器的情况下启动一次协调式移动生命周期。它会立即派发 `movestart`，并返回 `move(offset, event)`、`end(event)` 与 `cancel()` 控制方法。所属磁吸（magnet）及监听移动的后代元素会收到对应的 `moving`、`moveend` 或 `movecancel` 事件。

### `makeMovable(el, option?)`

通过 CSS transform 或 `left`/`top` 定位使元素可拖动。

```typescript signature
makeMovable(el: HTMLElement, option?: MovableOption): void
```

#### MovableOption

| 选项            | 类型                                       | 默认值  | 说明                                                                |
| --------------- | ------------------------------------------ | ------- | ------------------------------------------------------------------- |
| `contain`       | `boolean`                                  | `false` | 限制在父元素范围内。                                                |
| `movestart`     | `(e: DndEvent) => void`                    | —       | 移动开始时的回调。                                                  |
| `moving`        | `(e: { x, y, dx, dy }) => void \| boolean` | —       | 移动过程中的回调。返回 `false` 可阻止移动。                         |
| `moveend`       | `(e: DndEvent) => void`                    | —       | 移动结束时的回调。                                                  |
| `useTransform`  | `boolean \| 'auto'`                        | `true`  | 使用 CSS transform 还是 `left`/`top`。`'auto'` 会根据现有样式推断。 |
| `manuallyApply` | `boolean`                                  | `false` | 为 `true` 时，由调用方自行负责应用位置变化。                        |

### `makeUnmovable(el)`

```typescript signature
makeUnmovable(el: HTMLElement): void
```

### `makeResizable(el, option?)`

通过拖动边缘或边角使元素可调整大小。

```typescript signature
makeResizable(el: HTMLElement, option?: ResizableOption): void
```

#### ResizableOption

| 选项             | 类型                                                                | 默认值      | 说明                                            |
| ---------------- | ------------------------------------------------------------------- | ----------- | ----------------------------------------------- |
| `horizontalOnly` | `boolean`                                                           | `false`     | 仅允许水平方向调整大小（左/右边缘）。           |
| `verticalOnly`   | `boolean`                                                           | `false`     | 仅允许垂直方向调整大小（上/下边缘）。           |
| `contain`        | `boolean`                                                           | `false`     | 限制在父元素范围内。                            |
| `resizestart`    | `(e: DndEvent \| { width, height }) => void`                        | —           | 开始调整大小时的回调。                          |
| `resizing`       | `(e: DndEvent \| { width, height }) => void \| boolean`             | —           | 调整大小过程中的回调。返回 `false` 可阻止调整。 |
| `resizeend`      | `(e: DndEvent \| { width, height, prevWidth, prevHeight }) => void` | —           | 调整大小结束时的回调。                          |
| `reset`          | `(e: DndEvent) => void`                                             | —           | 双击时调用（重置为原始尺寸）。                  |
| `useTransform`   | `boolean \| 'auto'`                                                 | `true`      | 使用 CSS transform 还是 `left`/`top`。          |
| `edges`          | `{ left, right, top, bottom }`                                      | 全为 `true` | 启用的调整大小边缘。                            |

### `makeUnresizable(el)`

```typescript signature
makeUnresizable(el: HTMLElement): void
```

`makeUnresizable` 会禁用调整大小实例，并移除其 `passiveresize`、`resize` 和 `moveend` 回调。尚未执行的防抖/动画完成后续回调会被置为无效，而非统一取消。共享被动尺寸变化监听会继续为其他订阅者工作，并在最后一个回调被移除后停止；Jam 元素最终销毁时也会取消对目标的监听。该函数不保证取消正在进行的拖动。运行时前提条件与订阅契约请参见 [共享被动尺寸变化监听](../JAM-UI/JAM-UI.zh.md#shared-passive-resize)。此操作不会恢复之前的尺寸。

### `makeDraggable(el, option?)`

使元素支持原生 HTML5 拖动。

```typescript signature
makeDraggable(el: HTMLElement, option?: DraggableOption): void
```

#### DraggableOption

| 选项        | 类型                          | 说明                                                       |
| ----------- | ----------------------------- | ---------------------------------------------------------- |
| `data`      | `Callable<any[], Dictionary>` | 附加到拖动事件上的数据（以 `application/json` 形式写入）。 |
| `dragstart` | `(e: DragEvent) => void`      | 原生 `dragstart` 回调。                                    |
| `dragend`   | `(e: DragEvent) => void`      | 原生 `dragend` 回调。                                      |

### `makeUndraggable(el)`

```typescript signature
makeUndraggable(el: HTMLElement): void
```

### `makeDroppable(target, option?)`

为 HTML5 拖放注册放置区域。

```typescript signature
makeDroppable(target: HTMLElement | string, option?: DroppableOption): void
```

#### DroppableOption

| 选项          | 类型                                     | 默认值        | 说明                                                                                          |
| ------------- | ---------------------------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `handler`     | `EventHandler`                           | `() => {}`    | 放置事件处理函数。                                                                            |
| `dataHandler` | `(data: any) => void`                    | `() => {}`    | 接收解析后的放置数据。                                                                        |
| `prompt`      | `string`                                 | `'Drop here'` | 放置遮罩层中显示的提示文本。                                                                  |
| `accept`      | `(event: DragEvent) => boolean` 或其他值 | 接受全部      | 函数形式会在 `dragenter` 时检查拖动类型；非函数值（包括 MIME 数组和 `false`）目前均接受全部。 |

### `makeUndroppable(target)`

```typescript signature
makeUndroppable(target: HTMLElement | string): void
```

---

## 命令式示例

<a id="imperative-examples"></a>

```ts
import { makeMovable, makeResizable, makeDraggable, makeDroppable } from 'jam-ui';

// Movable element
makeMovable(document.getElementById('drag-me')!, {
    contain: true,
    movestart(pos) {
        console.log('start at', pos);
    },
    moving(pos) {
        console.log('moving to', pos.x, pos.y);
        // return false to cancel
    },
    moveend(pos) {
        console.log('ended at', pos);
    }
});

// Resizable panel
makeResizable(document.getElementById('panel')!, {
    minWidth: 100,
    minHeight: 100,
    edges: { left: true, right: true, bottom: true, top: false },
    resizestart(size) {
        console.log('initial size', size);
    },
    resizing(size) {
        console.log('new size', size);
    },
    resizeend(detail) {
        console.log('resize done', detail);
    },
    reset() {
        console.log('double-click reset');
    }
});

// HTML5 drag-and-drop
makeDraggable(document.getElementById('source')!, {
    data: () => ({ id: 'source-1', type: 'item' }),
    dragstart(e) {
        console.log('drag start', e);
    }
});

makeDroppable(document.getElementById('dropzone')!, {
    accept: (event) => Array.from(event.dataTransfer?.types ?? []).includes('application/json'),
    prompt: 'Drop item here',
    dataHandler(data) {
        console.log('received', data);
    }
});
```

---

## 样式示例

<a id="style-examples"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "Drag me",
    "styles": ["interact.movable"]
}
```

```json jaml-playground
{
    "type": "card",
    "cap": "Resize me",
    "styles": ["interact.resizable"]
}
```
