# sync

<!-- Generated from native authoring; do not edit. -->

[English](sync.md)

`Styles.sync` 监听宿主上的框架 `resize` 事件，并使用解析后的目标元素与源元素调用回调。适用于某个元素需要复制另一个元素计算尺寸的场景；若常规 flex/grid 布局已能表达这种关系，请优先使用布局。

## 参数

<a id="arguments"></a>

<a id="entry-sync"></a>

同步样式

在宿主尺寸变化时协调两个解析得到的元素。

从 self、parent、root 或所选父级内的选择器解析 source 和 target，然后安排在重绘前执行回调。

两个元素都必须成功解析；提供负责所需同步的回调。

使用一个宿主作为尺寸变化触发器，并防止回调写入导致失控的尺寸变化循环。

它观察宿主尺寸变化事件，而不是 source 的任意变化。移除样式会阻止已排队的重绘回调运行；自定义回调已经执行的写入仍由调用方负责。

位置参数顺序: `target` → `source` → `parent` → `callback`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `target` | `string` | 未提供 | 目标选择器 |
| `source` | `string` | 未提供 | 源选择器 |
| `parent` | `string` | `self` | 父选择器<br>选项: `self`, `parent`, `root` |
| `callback` | `functionOrString` | 未提供 | 回调 |

回调接收 `(target, source)` 参数，其 `this` 指向应用样式的宿主。

自定义复制回调使用 JavaScript 编写最为清晰。

源元素与目标元素必须均能解析。回调会在宿主收到尺寸变化通知后的下一次重绘前执行；它并不是针对源元素一切可能变更的独立观察器。

```javascript jaml-playground
export default {
    type: 'wrapper',
    components: [
        { type: 'label', id: 'sync-source', cap: 'Width source', style: 'width:12rem' },
        {
            type: 'label',
            cap: 'Mirrored width',
            styles: [
                Styles.sync({
                    source: '#sync-source',
                    target: 'self',
                    parent: 'parent',
                    callback(target, source) {
                        target.style.width = getComputedStyle(source).width;
                    }
                })
            ]
        }
    ]
};
```

如需同步高度，可在同一回调中将 `getComputedStyle(source).height` 复制到 `target.style.height`。

## 便捷变体

<a id="convenience-variants"></a>

<a id="entry-sync-size"></a>

同步尺寸

将所选的计算尺寸从解析得到的源复制到解析得到的目标。

将 source、target 和 parent 选择参数传递给 sync，然后在宿主尺寸变化触发时，通过具有所有权的内联尺寸设置复制计算后的 width 和/或 height。

移除时通过共享属性所有权机制恢复此次应用拥有的尺寸设置，并阻止已排队的更新在移除后运行。

source 和 target 都必须成功解析。宿主尺寸变化事件触发复制；它不会独立观察 source 的每次变化。内置尺寸回调替换 callback 参数；自定义回调使用 sync。

位置参数顺序: `target` → `source` → `parent` → `callback` → `width` → `height`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `target` | `string` | 未提供 | 目标选择器 |
| `source` | `string` | 未提供 | 源选择器 |
| `parent` | `string` | `self` | 父选择器<br>选项: `self`, `parent`, `root` |
| `callback` | `functionOrString` | 未提供 | 回调 |
| `width` | `boolean` | `true` | 同步宽度 |
| `height` | `boolean` | `true` | 同步高度 |

`sync.size` 解析配置的选择器，并在宿主触发尺寸变化时复制计算宽度和/或高度。它持有这些复制来的内联尺寸，并在移除时恢复其写入的改动；来自已移除应用实例的排队更新将不再执行。其内置的尺寸回调会替代 `callback` 参数。如需自定义同步逻辑，请使用 `sync`；该回调所做的写入由调用方自行负责。

```javascript jaml-playground
export default {
    type: 'wrapper',
    components: [
        { type: 'label', id: 'size-source', cap: 'Width source', styles: ['css(width:12rem)'] },
        {
            type: 'label',
            cap: 'Mirrored width',
            styles: ['sync.size(source:#size-source;target:self;parent:parent;height:false)']
        }
    ]
};
```

`sync.width` 与 `sync.height` 仍为捕获了数值且未设置源/目标选择器的预构建样式实例。如需选择元素，请使用 `sync.size`；请勿将这些预设当作参数化工厂函数调用。

## `sync.width`

<a id="entry-sync-width"></a>

同步尺寸

表示由路径命名的仅宽度或仅高度同步预设。

sync.width 和 sync.height 是从 sync.size 派生的预构建样式实例，禁用另一个维度。

这些是具有捕获值的预构建样式实例，不是可配置的工厂。其捕获的 source 和 target 未设置；使用带显式选择器的 sync.size 进行尺寸同步。

位置参数顺序: `parent` → `width` → `height`.

| 参数 | 契约 |
| --- | --- |
| `parent` | 此预构建尺寸预设捕获的作用域值，不是可配置的选择器参数。使用显式指定 source、target 和 parent 的 sync.size 进行尺寸同步。 |
| `width` | 此预构建预设捕获的宽度复制标志。sync.width 启用宽度复制，sync.height 禁用宽度复制；这不是可调用的配置参数。 |
| `height` | 此预构建预设捕获的高度复制标志。sync.height 启用高度复制，sync.width 禁用高度复制；这不是可调用的配置参数。 |

## `sync.height`

<a id="entry-sync-height"></a>

同步尺寸

表示由路径命名的仅宽度或仅高度同步预设。

sync.width 和 sync.height 是从 sync.size 派生的预构建样式实例，禁用另一个维度。

这些是具有捕获值的预构建样式实例，不是可配置的工厂。其捕获的 source 和 target 未设置；使用带显式选择器的 sync.size 进行尺寸同步。

位置参数顺序: `parent` → `height` → `width`.

| 参数 | 契约 |
| --- | --- |
| `parent` | 此预构建尺寸预设捕获的作用域值，不是可配置的选择器参数。使用显式指定 source、target 和 parent 的 sync.size 进行尺寸同步。 |
| `height` | 此预构建预设捕获的高度复制标志。sync.height 启用高度复制，sync.width 禁用高度复制；这不是可调用的配置参数。 |
| `width` | 此预构建预设捕获的宽度复制标志。sync.width 启用宽度复制，sync.height 禁用宽度复制；这不是可调用的配置参数。 |
