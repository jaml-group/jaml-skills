# MelonMove — 几何定位插件

[English](move.md)

基于几何计算的定位引擎，用于在容器内将元素相对于目标（吸附目标）进行定位，并支持自动溢出检测与翻转定位。广泛应用于提示框、弹出层、下拉菜单和上下文菜单。

---

## 样式用法

<a id="style-usage"></a>

```json jaml-playground
{
    "type": "badge",
    "cap": "Following",
    "styles": ["auto.moveAlong(target:#leader;delay:100)"]
}
```

```javascript
// hover.spotlight(position:top;bias:4;autoFlip:true)
```

---

## `Position` 映射表

<a id="the-position-map"></a>

将命名位置映射到相对坐标（数值为目标矩形的 0–1 比例）：

| 名称           | `x`               | `y`               | 说明                       |
| -------------- | ----------------- | ----------------- | -------------------------- |
| `top`          | `0.5`（水平居中） | `0`（顶部）       | 位于目标正上方并水平居中。 |
| `bottom`       | `0.5`（水平居中） | `1`（底部）       | 位于目标正下方并水平居中。 |
| `left`         | `0`（左侧）       | `0.5`（垂直居中） | 位于目标左侧并垂直居中。   |
| `right`        | `1`（右侧）       | `0.5`（垂直居中） | 位于目标右侧并垂直居中。   |
| `top-left`     | `0`（左侧）       | `0`（顶部）       | 位于目标左上方。           |
| `top-right`    | `1`（右侧）       | `0`（顶部）       | 位于目标右上方。           |
| `bottom-left`  | `0`（左侧）       | `1`（底部）       | 位于目标左下方。           |
| `bottom-right` | `1`（右侧）       | `1`（底部）       | 位于目标右下方。           |
| `center`       | `0.5`（水平居中） | `0.5`（垂直居中） | 在目标上居中对齐。         |

---

## 类型定义

<a id="types"></a>

```ts
type UpdatedCoords = {
    abs: Coord; // { x, y } absolute position (offsetLeft, offsetTop)
    delta: Coord; // { x, y } delta from origin
    brAbs: Coord; // { x, y } distance from container bottom-right edge
};

type MoveCallback = (coords: UpdatedCoords, move: MelonMove) => void;
type AutoFlip = boolean | 'initial';
```

---

## 构造函数

<a id="constructor"></a>

```typescript signature
new MelonMove(opt: ReadyOptions)
```

### ReadyOptions

| 选项            | 类型                                 | 默认值     | 说明                                                                                              |
| --------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------- |
| `object`        | `RectType \| HTMLElement`            | —          | 需要定位的元素。必填。                                                                            |
| `desc`          | `string`                             | `'mm'`     | 调试标识符。                                                                                      |
| `target`        | `RectType \| Coord \| HTMLElement`   | —          | 定位所相对的吸附目标。                                                                            |
| `container`     | `RectType \| HTMLElement`            | —          | 用于溢出检测的容器边界。                                                                          |
| `bias`          | `number`                             | `0`        | 被定位元素与吸附目标之间的间距（单位：px）。                                                      |
| `followCursor`  | `boolean`                            | `false`    | 为 `true` 时，将吸附目标视为动态光标位置。                                                        |
| `allowOverflow` | `boolean`                            | `false`    | 为 `false` 时，将元素限制在容器内部。                                                             |
| `position`      | `keyof typeof Position \| Coord`     | `'center'` | 相对于目标的首选位置。                                                                            |
| `debug`         | `boolean \| number`                  | `false`    | 启用可视化调试覆盖层。传入数字时表示显示持续时间（毫秒）。                                        |
| `autoFlip`      | `AutoFlip`（`boolean \| 'initial'`） | `true`     | `true` 在每次检测到溢出时自动翻转；`'initial'` 仅在首次移动时翻转并锁定该方向；`false` 永不翻转。 |
| `oncontchange`  | `MoveCallback`                       | —          | 当容器发生变化（通过 `set()`）时调用，触发重新定位。                                              |

---

## 实例方法

<a id="instance-methods"></a>

### `set(opt: SetOptions): this`

更新配置并重新计算位置。返回 `this` 以支持链式调用。

```typescript signature
set(opt: SetOptions): this
```

#### SetOptions（继承自 `Partial<ReadyOptions>`）

<a id="setoptions-extends-partial"></a>

包含 `ReadyOptions` 的所有可选字段，另加：

| 选项   | 类型    | 说明                                       |
| ------ | ------- | ------------------------------------------ |
| `dest` | `Coord` | 显式目标坐标，覆盖基于吸附目标的位置计算。 |

调用 `set()` 会重新计算所有内部几何信息；如果容器发生变化，将携带更新后的坐标触发 `oncontchange` 回调。

### `move(callback: MoveCallback): this`

计算最终位置，并通过 `beforeNextRepaint` 将计算得到的坐标传给回调函数执行。

```typescript signature
move(callback: MoveCallback): this
```

| 参数       | 类型           | 说明                                       |
| ---------- | -------------- | ------------------------------------------ |
| `callback` | `MoveCallback` | 接收 `UpdatedCoords` 与 `MelonMove` 实例。 |

### `getRect(): Rect`

返回当前位置矩形（容器内的绝对位置）。

### `getCentroid(): Coord`

返回被定位元素的中心点 `{ x, y }`。

### `getContRect(): Rect`

返回容器边界矩形。

### `getSnapRect(): Rect`

返回吸附目标边界矩形。

### `getActualPosition(): Coord`

返回实际应用的位置坐标（如果发生了自动翻转，可能与首选位置不同）。

### `getOppositePosition(): Coord`

返回实际位置的对侧位置（例如 `bottom` → `top`）。

### `getAlteredDest(): Coord`

返回计算目标位置与元素实际落点（经过边界限制/翻转后）之间的偏移量。

---

## 静态方法

<a id="static-methods"></a>

### `MelonMove.hasMove(el)`

```typescript signature
static hasMove(el: HTMLElement): el is HTMLElement & { jammove: MelonMove }
```

检查元素上是否已存储 `MelonMove` 实例。

### `MelonMove.getFrom(el)`

```typescript signature
static getFrom(el: HTMLElement): MelonMove | undefined
```

获取存储在元素上的 `MelonMove` 实例。

### `MelonMove.removeFrom(el)`

```typescript signature
static removeFrom(el: HTMLElement): void
```

移除存储在元素上的 `MelonMove` 实例。

### `MelonMove.buildFor(el)`

```typescript signature
static buildFor(el: HTMLElement): MelonMove
```

在元素上创建并存储一个新的 `MelonMove` 实例，使用 `el.offsetParent` 作为容器。

---

## 辅助函数

<a id="helper-function"></a>

### `ready(opt: ReadyOptions): MelonMove`

`new MelonMove(opt)` 的简写形式。

---

## 命令式示例

<a id="imperative-examples"></a>

```ts
import { MelonMove, Position, ready } from 'jam-ui';

// Basic positioning
const mm = new MelonMove({
    object: document.getElementById('tooltip')!,
    target: document.getElementById('trigger')!,
    container: document.getElementById('viewport')!,
    position: 'bottom',
    bias: 8,
    autoFlip: true
});

mm.move((coords) => {
    el.style.left = coords.abs.x + 'px';
    el.style.top = coords.abs.y + 'px';
});

// Re-position on scroll/resize
mm.set({ position: 'top', bias: 4 });
mm.move((coords) => {
    el.style.transform = `translate(${coords.abs.x}px, ${coords.abs.y}px)`;
});

// With debug overlays
const mm2 = ready({
    object: popupEl,
    target: triggerEl,
    container: viewportEl,
    position: 'right',
    debug: 3000 // show debug rects for 3 seconds
});

mm2.move((coords) => {
    Object.assign(popupEl.style, {
        left: coords.abs.x + 'px',
        top: coords.abs.y + 'px'
    });
});

// Follow cursor
const mm3 = new MelonMove({
    object: floatingEl,
    target: { x: 0, y: 0 }, // Coord — triggers followCursor mode
    container: document.body,
    position: 'bottom-right',
    bias: 12,
    followCursor: true
});

// Static helpers
MelonMove.buildFor(myEl);
if (MelonMove.hasMove(myEl)) {
    const mm4 = MelonMove.getFrom(myEl)!;
    mm4.set({ position: 'left', bias: 10 });
    mm4.move((c) => applyPosition(c));
}
```

---

## 样式示例

<a id="style-examples"></a>

```json jaml-playground
{
    "type": "container",
    "style": "position:relative;width:22rem;height:10rem",
    "components": [
        { "type": "button", "id": "move-demo-target", "cap": "Drag target", "styles": ["interact.movable"] },
        { "type": "badge", "cap": "Follower", "styles": ["auto.moveAlong(target:#move-demo-target;throttle:25)"] }
    ]
}
```

```javascript
// hover.spotlight(position:top-left;bias:6;autoFlip:true;followCursor:true)
```
