# SaigonScroll — 虚拟滚动插件

[English](scroll.md)

这是一个行窗口引擎，用于挂载可见行及可选缓冲区，并移除该范围之外的行。对于常规 JAML，优先使用原生表格/样式集成。直接使用引擎需要由应用自行维护布局，以保留总滚动范围并定位每个已挂载的行；引擎本身不会创建占位元素或完整的列表布局。

---

## 样式用法

<a id="style-usage"></a>

```json jaml-playground
{
    "type": "table",
    "styles": ["interact.virtualScroll(height:2.5rem;padding:5)"],
    "data": [["col1"], ["row1"]]
}
```

---

## 接口

<a id="interface"></a>

### `LazyChild`

```ts
interface LazyChild {
    buildDom(): HTMLElement; // Called when the row scrolls into view
    dom?: HTMLElement; // Set by buildDom — cached DOM reference
    row: number; // Row index (1-based)
}
```

每一行由一个 `LazyChild` 表示，通过 `buildDom()` 延迟创建其 DOM。当范围内的某一行（包括缓冲区 `padding` 中的行）没有缓存的 `dom` 时，基础引擎会调用 `buildDom`。请保持每个 `LazyChild` 对象在多次查询间引用稳定，并在 `buildDom` 中为其 `dom` 属性赋值；仅返回节点本身并不会填充缓存。

---

## 构造函数

<a id="constructor"></a>

```typescript signature
new SaigonScroll(option: SaigonScrollOption)
```

### SaigonScrollOption（继承自 `RequiredPartial<SaigonScroll, 'fixHeight' | 'getChildrenByRow' | 'getRowNum'>`）

<a id="saigonscrolloption-extends-requiredpartial"></a>

| 选项               | 类型                                                   | 默认值 | 说明                                                                            |
| ------------------ | ------------------------------------------------------ | ------ | ------------------------------------------------------------------------------- |
| `container`        | `HTMLElement`                                          | —      | 可滚动容器元素。必填。                                                          |
| `fixHeight`        | `number`                                               | `0`    | 以 CSS 像素为单位的固定行高。请提供正数的实测值。                               |
| `gap`              | `number`                                               | `0`    | 以 CSS 像素为单位的行间距；会纳入行步长和容量计算。                             |
| `getChildrenByRow` | `(container: HTMLElement, row: number) => LazyChild[]` | —      | 获取指定行子项列表的工厂函数。必填。                                            |
| `getRowNum`        | `(container: HTMLElement) => number`                   | —      | 返回总行数。必填。                                                              |
| `scrollTarget`     | `HTMLElement`                                          | 未提供 | 即使与 `container` 为同一元素也需显式设置。用于接收滚动事件并提供视口尺寸测量。 |
| `throttle`         | `number`                                               | `10`   | 滚动回调的节流间隔（毫秒）。                                                    |
| `padding`          | `number`                                               | `0`    | 在可见范围上下额外渲染的缓冲行数。                                              |
| `startRow`         | `number`                                               | `1`    | 开始渲染的初始行号。                                                            |

---

## 实例属性

<a id="instance-properties"></a>

| 属性            | 类型          | 默认值 | 说明                                                     |
| --------------- | ------------- | ------ | -------------------------------------------------------- |
| `container`     | `HTMLElement` | —      | 可滚动容器。                                             |
| `scrollTarget`  | `HTMLElement` | 未提供 | 显式指定的滚动事件与尺寸测量目标元素。                   |
| `fixHeight`     | `number`      | `0`    | 以 CSS 像素为单位的行高。                                |
| `gap`           | `number`      | `0`    | 以 CSS 像素为单位的行间距。                              |
| `throttle`      | `number`      | `10`   | 滚动节流间隔（毫秒）。                                   |
| `padding`       | `number`      | `0`    | 缓冲行数。                                               |
| `startRow`      | `number`      | `1`    | 第一行可见行号。                                         |
| `scrollingDown` | `boolean`     | `true` | 用户是否正在向下滚动。                                   |
| `rowCapacity`   | `number`      | `0`    | 可见区域内可容纳的行数。在首次绘制或 resize 回调时计算。 |
| `colCapacity`   | `number`      | `0`    | 列容量（用于网格布局）。                                 |
| `virtual`       | `boolean`     | `true` | 设为 `false` 将绘制所有行并跳过滚动窗口计算。            |

### 计算属性

<a id="computed-properties"></a>

| 属性             | 说明                                                 |
| ---------------- | ---------------------------------------------------- |
| `endRow`         | 最后一行可见行：`startRow + rowCapacity`。           |
| `paddedStartRow` | 第一行缓冲行：`max(1, startRow - padding)`。         |
| `paddedEndRow`   | 最后一行缓冲行：`min(totalRows, endRow + padding)`。 |

---

## 实例方法

<a id="instance-methods"></a>

### `init(): this`

将滚动监听器附加到 `scrollTarget`，并将 `resize` 事件监听器附加到 `container`。返回 `this` 以支持链式调用。首次绘制请显式调用 `await lazyDraw(false)`。普通 DOM 元素不会自动触发框架的 resize 事件；集成层必须将相关的尺寸变化转发给 `resizeCallback`。

```typescript signature
init(): this
```

### `destroy(): void`

移除滚动和 resize 监听器。此方法不会移除已渲染的行，也不会取消已由 `lazyDraw(true)` 调度的行插入任务；宿主容器与绘制生命周期由应用自行管理。

```typescript signature
destroy(): void
```

### `lazyDraw(scrolling: boolean): Promise<void>`

手动触发一次绘制周期：移除缓冲范围之外的子项，并追加范围内的子项。

```typescript signature
lazyDraw(scrolling: boolean): Promise<void>
```

| 参数        | 类型      | 说明                                          |
| ----------- | --------- | --------------------------------------------- |
| `scrolling` | `boolean` | 本次绘制是否由滚动触发（影响 DOM 调度方式）。 |

### `appendRow(row: number, scrolling: boolean): Promise<void>`

如果任务执行时该行仍在范围内，则构建并追加该行的子项。当 `scrolling: true` 时，插入会延迟 `throttle` 毫秒；返回的 Promise 在该工作完成后落定。

```typescript signature
appendRow(row: number, scrolling: boolean): Promise<void>
```

### `append(child: LazyChild, scrolling: boolean): void`

将单个 `LazyChild` 的 DOM 追加到容器中。如需创建则会先构建 DOM。

### `remove(child: LazyChild): void`

从容器中移除单个 `LazyChild` 的 DOM。

### `calcRowCapacity(): number`

计算可见区域内可容纳的行数（基于 `Math.ceil(scrollTarget.clientHeight / (fixHeight + gap))`）。

### `shouldDraw(row: number): boolean`

如果该行位于缓冲范围内且未超出总行数，则返回 `true`。

### `shouldRemove(row: number): boolean`

如果该行位于缓冲范围之外，则返回 `true`。

---

## 回调（赋值给实例）

<a id="callbacks-assigned-to-instance"></a>

### `scrollCallback`

节流滚动处理器。按 `Math.floor(scrollTop / (fixHeight + gap)) + 1` 重新计算 `startRow` 并触发 `lazyDraw`。通过 `makeThrottle` 自动绑定。

### `resizeCallback`

处理容器尺寸变化。重新计算 `rowCapacity`，并在容量变化时触发 `lazyDraw`。

---

## 直接集成

<a id="direct-integration"></a>

以下适配器假定应用已经创建了有界滚动视口、保留了总滚动范围，并将稳定的行对象定位到了各自的逻辑行偏移位置。在此 API 边界处请以实测 CSS 像素提供 `fixHeight` 和 `gap`。外围布局请使用 `rem` 编写；这只是一个集成片段，而非独立可用的虚拟列表示例。

```ts
import { type LazyChild, SaigonScroll } from '@jam/jam-ui';

async function mountRows(container: HTMLElement, scrollTarget: HTMLElement, rows: LazyChild[][], fixHeight: number, gap = 0) {
    const _scroll = new SaigonScroll({
        container,
        scrollTarget,
        fixHeight,
        gap,
        padding: 5,
        throttle: 16,
        getChildrenByRow: (target, row) => rows[row - 1] ?? [],
        getRowNum: () => rows.length
    });

    _scroll.init();
    await _scroll.lazyDraw(false);
    return _scroll;
}
```

每个子项的 `row` 均为从 1 开始的索引，且重复查询必须返回相同的子项对象。当视口几何尺寸发生变化时，请通过原生 resize 事件转发变化，或直接调用 `scroll.resizeCallback()`。当数据变化时，在重绘之前更新集成层的行标识、几何信息和总范围。在释放宿主前，停止调度新的绘制并妥善处理所有待完成的绘制 Promise；随后调用 `scroll.destroy()` 并清理应用自有的观察器与布局资源。

对于原生表格，请使用[固定行高样式](../Styles/table-style.zh.md#entry-table-fixedrowheight)，它提供了表格的单元格查找和布局集成。请勿向已由该样式接管的表格再附加第二个引擎。

`appendRow(row, scrolling)` 和 `lazyDraw(scrolling)` 返回的 Promise 会在所请求的插入工作完成后兑现。当 `virtual: false` 时，缓冲范围会覆盖所有行。
