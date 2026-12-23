# interact

<!-- Generated from native authoring; do not edit. -->

[English](interact.md)

`Styles.interact.*` — 可应用于任意元素的交互行为。

---

## 变体

<a id="variants"></a>

### `interact.foldable`

<a id="entry-interact-foldable"></a>

独立折叠区域

将单个区域注册到祖先 layout.accordion，并通过 foldable 句柄控制。

宿主 HTMLElement 暴露 element.foldable.fold()、unfold()、toggle()，均返回是否接受请求的布尔值，以及只读 folded 和 size。size 为当前逻辑轨道尺寸，单位是 CSS 像素，而非动画表面矩形。不冒泡的 foldchange 事件携带 detail:{folded}；不冒泡的 foldresize 事件携带 detail:{size,folded}。重复 fold/unfold 请求被接受，但不会再次触发 foldchange。外部按钮可调用同一句柄。

显式模板网格所有者必须安装 layout.accordion。区域在 axis 上必须恰好占据一个轨道；subgrid 后代可通过明确放置映射至单个祖先轨道。foldSize、minSize、maxSize、resizeThreshold 使用非负 CSS 长度，且 maxSize 不小于 minSize。所有者缺失或无效时，fold/unfold 返回 false。 设置分数轨道上限的轴支持明确长度/百分比、fr 和 minmax(length,fr) 轨道，不支持 intrinsic 或计算式轨道。作者最小值大于 maxSize 时最小值优先，应避免此冲突。 saveState:true 要求此子区域具有稳定 id，仅父元素 id 不够。

折叠期间子内容和状态保持挂载。所有折叠宿主均 inert 且 aria-hidden，包含 foldSize 非零的可见条带；零尺寸折叠还会隐藏视觉呈现。展开会恢复自身临时样式以及作者的 overflow/最小尺寸。移除父样式会重置当前会话。saveState:true 且子区域具有稳定 id 时，新 Foldable 实例（包括重新加载后）从 localStorage 恢复已提交的展开首选尺寸；展开/折叠意图仍由作者控制。取消拖动、临时几何和模式切换不会覆盖保存值。无效数据或存储不可用时使用作者尺寸。共享同一祖先轨道的 subgrid 区域共享折叠状态和尺寸。

在父网格模板中声明展开首选值，在区域上配置 minSize/maxSize 和 resizeThreshold。弹性首选值在达到上限前仍保持比例。阈值拖动期间可越过作者模板和插件的展开最小值；释放时低于 resizeThreshold 则折叠并保留拖动前首选值，否则恢复展开限制。Escape 取消拖动。外部导航栏控制应放在该宿主旁边，而非其中。完整父子示例见 layout.accordion。

edge 选择缩放手柄边，而非动画原点。内部区域使用居中 squeeze 入场/离场，边缘区域使用对应边，邻接区域使用布局 FLIP。尚未实现可选悬停激活。resizable:false 移除拖动手柄，resizable:{hide:true} 仅隐藏指示器。折叠控件无法重新展开其自身 inert 宿主，必须提供外部控制。

位置参数顺序: `axis` → `edge` → `foldSize` → `minSize` → `maxSize` → `resizeThreshold` → `folded` → `saveState` → `resizable`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `axis` | `string` | `columns` | 受管理的轨道轴。<br>选项: `columns`, `rows` |
| `edge` | `string` | 未提供 | 缩放手柄边；内部区域通常使用后侧边界，最后区域使用前侧边界。<br>选项: `left`, `right`, `top`, `bottom` |
| `foldSize` | `string` | `0rem` | 折叠轨道尺寸；非零可见条带仍为 inert。 |
| `minSize` | `string` | `0rem` | 展开最小尺寸，与作者 minmax 最小值共同生效。 |
| `maxSize` | `string` | 未提供 | 展开尺寸上限，不是首选尺寸；达到上限前弹性区域保持比例。 |
| `resizeThreshold` | `string` | `0rem` | 拖动释放时低于该尺寸则折叠；零表示禁用阈值折叠。 |
| `folded` | `boolean` | `false` | 首次注册区域时的初始折叠状态。 |
| `saveState` | `boolean` | `false` | 按稳定子区域 id 和轴持久化已提交的展开首选尺寸，重载后恢复；不保存折叠状态。默认 false。 |
| `resizable` | `dictionaryOrBoolean` | `true` | 启用缩放；false 禁用手柄，{hide:true} 仅隐藏指示器。 |

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        { type: 'label', cap: 'The rail stays interactive while navigation and inspector fold independently.' },
        {
            type: 'container',
            id: 'folding-example',
            styles: [Styles.layout.accordion({ cols: '4rem 12rem minmax(12rem,1fr) 10rem', rows: 'minmax(0,1fr)' }), 'css(height:14rem;width:100%;gap:0.5rem)'],
            components: [
                {
                    type: 'container',
                    styles: ['css(grid-column:1;display:flex;flex-direction:column;gap:0.5rem;background:ac4)'],
                    components: [
                        {
                            type: 'button',
                            cap: 'Nav',
                            onclick() {
                                this.closest('#folding-example').querySelector('#folding-navigation').foldable.toggle();
                            }
                        },
                        {
                            type: 'button',
                            cap: 'Info',
                            onclick() {
                                this.closest('#folding-example').querySelector('#folding-inspector').foldable.toggle();
                            }
                        }
                    ]
                },
                {
                    type: 'wrapper-vertical',
                    id: 'folding-navigation',
                    cap: 'Navigation',
                    styles: ['css(grid-column:2;min-width:0;overflow:auto;background:ac1)', Styles.interact.foldable({ foldSize: '2rem', minSize: '6rem', maxSize: '20rem', resizeThreshold: '3rem' })],
                    components: [{ type: 'input', cap: 'Filter', value: 'Retained navigation value', styles: ['label.atTop', 'size.fullwidth'] }]
                },
                {
                    type: 'container',
                    styles: ['css(grid-column:3;min-width:0;overflow:auto;background:ac5)'],
                    components: [{ type: 'label', cap: 'Main content receives the remaining space. The visible folded strip is inert; use the rail to reopen it.' }]
                },
                {
                    type: 'wrapper-vertical',
                    id: 'folding-inspector',
                    cap: 'Inspector',
                    styles: ['css(grid-column:4;min-width:0;overflow:auto;background:ac3)', Styles.interact.foldable({ minSize: '6rem', maxSize: '16rem', resizeThreshold: '3rem' })],
                    components: [{ type: 'input', cap: 'Notes', value: 'Retained inspector value', styles: ['label.atTop', 'size.fullwidth'] }]
                }
            ]
        }
    ]
};
```

### `interact.movable`

<a id="entry-interact-movable"></a>

可移动元素

通过现有移动辅助方法启用宿主的指针移动操作。

将提供的参数原样传给 jam.makeMovable；不添加参数结构中的默认值。

移动行为由辅助方法提供；此样式不提供专门控件或键盘界面。

提供合适的已挂载或已连接宿主，并按辅助方法的约定确定几何、操作柄及边界限制。

在挂载时运行，或对已挂载的框架宿主或已连接的普通元素立即运行。卸载宿主、拆卸样式或销毁宿主时，对当前设置调用 makeUnmovable；样式仍然安装时，重新挂载可再次启用移动。

审慎地与宿主布局及堆叠行为组合。这个开放的目录结构未描述转发参数的具体字段。

禁用移动不会恢复先前坐标，也不会移除共享的全局手势处理器。键盘交互、无障碍支持、几何约束和应用位置持久化仍由调用方负责。

参数转发至 `jam.makeMovable`；未声明字段的类型、默认值和补全尚不可用。空参数表不表示拒绝参数。

宿主: `HTMLElement`.

状态: `mount`, `unmount`.

开发示例需在提供对应场景的匹配版本 Playground 中打开：

- `#/testground?jaml=intent-interact-movable`

移动与缩放辅助能力会在宿主卸载、样式清理或宿主销毁时停用。停用缩放会移除其 `passiveresize`、`resize` 和 `moveend` 回调，并使旧的防抖/完成任务失效。对于其他订阅者，观察仍保持活跃，仅在最后一个回调移除后停止。订阅方式、尺寸测量与运行时前提请参阅[共享被动尺寸观察](../JAM-UI/JAM-UI.zh.md#shared-passive-resize)。停用不会恢复先前的坐标与尺寸；持久化与无障碍替代交互仍由应用负责。

通过 `DamsonDragNDrop` 使元素可拖拽移动。使用 `handle` 限定拖拽起始区域；`contain` 将移动范围限制在父级边界内。

参数通过开放契约转发给 `jam.makeMovable`。目前尚不支持字段级补全以及推断类型/默认值；空的运行时配置不会拒绝所转发的选项。

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Drag me',
        styles: ['interact.movable(contain:true)']
    },
    {
        type: 'card',
        cap: 'Free drag',
        styles: ['interact.movable']
    }
];
```

### `interact.resizable`

<a id="entry-interact-resizable"></a>

可调整大小的元素

通过现有尺寸调整辅助方法启用宿主的指针调整尺寸操作。

将提供的参数原样传给 jam.makeResizable；不添加参数结构中的默认值。

调整尺寸由辅助方法管理；此样式不会创建完整的无障碍尺寸调节控件。

提供合适的已挂载或已连接宿主、有意义的尺寸及位置约束，以及辅助方法所需的操作柄或边界设置。

在挂载时或对已挂载或已连接的宿主运行。卸载宿主、拆卸样式或销毁宿主时调用 makeUnresizable。禁用时移除此尺寸调整实例的 passiveresize、resize 和 moveend 监听器；过期的防抖和动画完成后续操作不能重置已移除或替代的实例。

使尺寸约束与父级布局保持一致。转发参数的具体字段不属于这个开放结构；编辑器接受某个字段，不代表运行时该字段有效。

禁用不会恢复原始尺寸。已排队的防抖或 animationEnd promise 仍可能完成，但其过期的后续操作不会产生作用。被动尺寸观察由订阅者共享。禁用会释放本次订阅，仅在没有剩余回调时停止观察目标；Jam 元素最终销毁时也会停止观察。运行时前提见共享被动尺寸观察说明。键盘控制、无障碍支持和尺寸持久化仍由调用方负责。

参数转发至 `jam.makeResizable`；未声明字段的类型、默认值和补全尚不可用。空参数表不表示拒绝参数。

宿主: `HTMLElement`.

状态: `mount`, `unmount`.

开发示例需在提供对应场景的匹配版本 Playground 中打开：

- `#/testground?jaml=intent-interact-resizable`

通过边缘和边角拖拽手柄使元素可调整尺寸。

参数通过开放契约转发给 `jam.makeResizable`。目前尚不支持字段级补全以及推断类型/默认值；空的运行时配置不会拒绝所转发的选项。

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Resize me',
        styles: ['interact.resizable']
    },
    {
        type: 'card',
        cap: 'Horizontal only',
        styles: ['interact.resizable(horizontalOnly:true;contain:true)']
    }
];
```

### `interact.expandable`

<a id="entry-interact-expandable"></a>

可展开

将一个面板扩展到相邻兄弟元素的空间中。

根据 direction 选择前一个或后一个兄弟元素，并添加可选切换按钮和尺寸调整边缘。在 accordion 外，saveState:true 通过 localStorage 持久化：flex 必须为应用样式的元素本身设置 id；旧式 grid 优先使用父级 id，否则使用元素 id，并结合轴区分状态。仅父级有 id 可以通过前置检查，但不会启用 flex 持久化。

需要相邻兄弟元素和可测量父容器。传入 saveState:true 始终需要稳定的元素或父级 id，即使在跳过存储处理的 accordion 内也如此；在该模式下应省略无关旧式选项。在 accordion 外，持久化为可选功能。在 accordion 内，邻接轨道必须安装 interact.foldable。

移除时释放尺寸调整、监听器和按钮，并移除展开相关类。

在 accordion 外这是双面板交互，而非覆盖层。在 layout.accordion 内，邻接的 interact.foldable 拥有折叠状态、首选尺寸、最小/最大值和阈值行为；expandable 的旧式 default、saveState、resizeThreshold 被跳过。按钮调用邻接 foldable API，缩放使用共享网格所有者。在 foldable 上配置初始状态和限制，在父模板中配置展开首选值。

位置参数顺序: `direction` → `resizeThreshold` → `default` → `button` → `saveState` → `resizable`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `direction` | `string` | `left` | 方向<br>支持简写<br>选项: `top`, `right`, `bottom`, `left` |
| `resizeThreshold` | `number` | `50` | 兄弟元素尺寸小于此阈值时自动展开 |
| `default` | `string` | 未提供 | 默认尺寸占比 |
| `button` | `dictionaryOrBoolean` | `true` | 按钮 |
| `saveState` | `boolean` | `false` | 保存状态 |
| `resizable` | `dictionaryOrBoolean` | `true` | 可调整大小 |

在此元素与其相邻兄弟元素之间添加切换控件。在 accordion 外部，可选的 `saveState:true` 会启用 `localStorage` 持久化：flex 要求应用该样式的元素自身具有 `id`；旧式 grid 使用父级 `id`（若无则回退至元素 `id`）并结合轴向区分。仅父级具有 `id` 可通过初始前置检查，但不会启用 flex 持久化。在 accordion 内部，请配置相邻的 `interact.foldable` 与父级模板；此处的旧式 `default`、`saveState` 和 `resizeThreshold` 选项不会控制该轨道。

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['css(display:flex;width:100%;height:10rem)'],
    components: [
        { type: 'container', styles: ['css(width:30%;min-width:0;background:ac1)'], components: [{ type: 'label', cap: 'Paired sidebar' }] },
        {
            type: 'container',
            id: 'paired-example-main',
            styles: ['css(width:70%;min-width:0;background:ac5)', Styles.interact.expandable({ direction: 'left', default: '70%', resizable: true })],
            components: [{ type: 'label', cap: 'Use the boundary toggle or resize handle. State is not persisted unless saveState is enabled with an id.' }]
        }
    ]
};
```

### `interact.closable`

<a id="entry-interact-closable"></a>

可关闭

为宿主添加关闭控件。

在宿主的 extra 插槽创建带无障碍名称的关闭按钮。除标签页外，双击宿主图标也可关闭。默认回调移除最近的可关闭宿主。

关闭时需要更新应用状态或请求确认，应提供 callback。

位置参数顺序: `callback` → `label`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `callback` | `function` | 运行时决定 (function) | 回调接收应用此样式的宿主，this 指向生成的关闭按钮。<br>支持简写 |
| `label` | `functionOrString` | 未提供 | 关闭按钮的无障碍名称：字符串或 (host) => string，默认使用本地化的关闭，语言切换时更新。 |

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Close me',
        styles: ['interact.closable'],
        components: [{ type: 'label', cap: 'Click the X or double-click the icon' }]
    }
];
```

### `interact.resettable`

<a id="entry-interact-resettable"></a>

可重置

为可重置元素添加重置操作。

添加本地化的重置按钮。禁用或只读时忽略点击。

默认行为要求宿主实现 reset()。

位置参数顺序: `callback` → `label`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `callback` | `function` | 运行时决定 (function) | 替代 reset()，参数为宿主，this 为按钮。<br>支持简写 |
| `label` | `functionOrString` | 未提供 | 提示文字和无障碍名称，接受文本或以宿主为参数的函数。 |

```javascript jaml-playground
export default [
    {
        type: 'input',
        cap: 'Edit then reset',
        styles: ['interact.resettable']
    }
];
```

### `interact.clearable`

<a id="entry-interact-clearable"></a>

可清除

为可清空元素添加清空操作。

添加本地化的清除按钮。禁用或只读时忽略点击。

默认行为要求宿主实现 clear()。

清除后的值由宿主决定。

位置参数顺序: `callback` → `label`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `callback` | `function` | 运行时决定 (function) | 替代 clear()，参数为宿主，this 为按钮。<br>支持简写 |
| `label` | `functionOrString` | 未提供 | 提示文字和无障碍名称，接受文本或以宿主为参数的函数。 |

```javascript jaml-playground
export default [
    {
        type: 'input',
        cap: 'Type then clear',
        styles: ['interact.clearable']
    }
];
```

### `interact.removable`

<a id="entry-interact-removable"></a>

可移除

添加移除条目的操作。

创建移除按钮；onremove 同步返回 false 时阻止移除，否则移除宿主。

不会等待异步 promise 来决定是否阻止移除。应在回调中同步应用数据和持久化状态。

位置参数顺序: `onremove` → `label`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `onremove` | `function` | 移除回调 |
| `label` | `functionOrString` | 移除按钮的提示文字与无障碍名称：字符串或 (host) => string；默认使用本地化的移除文本，并在语言切换时自动更新。 |

添加 `jam-removable` CSS 类及一个移除按钮。该按钮会阻止事件冒泡并调用 `onremove` 回调（若已提供）。

移除按钮回调执行时以应用该样式的宿主作为 `this`，不传位置参数。在 `onremove` 中返回 `false` 可取消移除。

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Removable item',
        styles: ["interact.removable(onremove:function(el) { console.log('removing', el) })"]
    }
];
```

### `interact.scrollX`

<a id="entry-interact-scrollx"></a>

鼠标横向滚动

用纵向滚轮手势滚动横向内容条。

安装非被动、带节流的 wheel 监听器，阻止默认滚动，并将纯纵向滚动增量转换为平滑的横向移动。

宿主必须存在横向溢出。

此样式会消耗滚轮事件；嵌套滚动和触控板需要进行交互检查。

通过 `scrollBy({ left, behavior: 'smooth' })` 将纵向鼠标滚轮输入转换为横向滚动。无参数。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['interact.scrollX', 'css(overflow-x:auto;whiteSpace:nowrap;width:20rem)'],
        components: [
            { type: 'label', cap: 'Item 1' },
            { type: 'label', cap: 'Item 2' },
            { type: 'label', cap: 'Item 3' },
            { type: 'label', cap: 'Item 4' },
            { type: 'label', cap: 'Item 5' }
        ]
    }
];
```

### `interact.virtualScroll`

<a id="entry-interact-virtualscroll"></a>

虚拟滚动

通过 SaigonScroll 对固定高度的 DOM 行进行虚拟化。

为宿主和解析得到的滚动目标创建 SaigonScroll，传入提供的行提供器和固定行高。它安装滚动和尺寸变化监听器；此通用样式不执行初始绘制。

提供 getRowNum 和 getChildrenByRow 回调、稳定行高及可测量的滚动目标。返回的行子节点必须提供 row、buildDom()，并在构建后提供 dom。调用方必须提供行定位和完整的可滚动范围。 水平 steps 需要完整序列，在安装所属控制器前即拒绝纵向虚拟滚动。

移除时销毁当前应用所属的 SaigonScroll 控制器，释放监听器及目标状态；仅当宿主引用仍指向该控制器时清除引用。重新应用可创建新的控制器。

组件网格使用 grid.virtualScroll，高度可变的纵向组件使用 layout.lazyload，原生表格行使用 table.fixedrowheight。

位置参数顺序: `scrollTarget` → `height` → `throttle` → `padding` → `getChildrenByRow` → `getRowNum`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `scrollTarget` | `string` | 未提供 | 滚动目标 |
| `height` | `numberOrString` | `2.5` | 行高<br>单位: `rem`<br>支持简写 |
| `throttle` | `number` | 未提供 | 节流 |
| `padding` | `number` | 未提供 | 额外渲染行数 |
| `getChildrenByRow` | `function` | 未提供 | 获取子元素 |
| `getRowNum` | `function` | 未提供 | 获取行数 |

使用 `SaigonScroll` 为大型列表提供虚拟滚动，仅渲染可见行以提升性能。

需提供 `getChildrenByRow(container, row)` 返回指定行的子元素，以及 `getRowNum(container)` 返回总行数。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['interact.virtualScroll(height:3;throttle:16)', 'css(height:20rem)']
    }
];
```

### `interact.scrollWatcher`

<a id="entry-interact-scrollwatcher"></a>

滚动激活

发布剩余可滚动边缘，并保留旧版滚动状态类。

延迟后（默认 100 毫秒）立即测量解析后的目标，并在滚动、尺寸和轻 DOM 内容变化时更新。在宿主的 jam-overflow 属性中发布以空格分隔的 left/right/top/bottom；无溢出时移除属性。物理边缘支持 horizontal-tb 下的 LTR/RTL 和反向 flex 原点。jam-x-scrolled 和 jam-y-scrolled 保留原有正偏移含义。

卸载或销毁会取消待执行任务并释放监听器和观察器。重叠应用由最后一个活动所有者发布状态；最后清理时恢复原有 jam-overflow 值，但保留后来外部替换的值。保留最后的旧版滚动类。重新挂载会重新解析目标。

clazz 参数仍未使用。overflow 样式读取所选目标自身的属性，不自动启用观察。暂不支持 slot 和 agent 的 overflow 样式。边缘使用半像素容差。避免用溢出状态样式改变被测量的几何尺寸。不遍历目标内部的后代影子树。

位置参数顺序: `clazz` → `delay` → `target` → `listenScroll`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `clazz` | `string` | `jam-scrolled` | 激活类名 |
| `delay` | `number` | `100` | 延迟 |
| `target` | `string` | 未提供 | 目标 |
| `listenScroll` | `boolean` | `true` | 监听原生滚动事件；false 仍保留初次及布局和内容变化观察 |

在初始化时以及滚动、尺寸变化和轻 DOM 内容变化后测量解析得到的目标。对于被裁剪但不滚动的内容，可设置 `listenScroll:false`；初始测量与布局/内容测量仍保持活跃，但该订阅不会监听滚动事件。默认值为 `true`。滚动监听器为共享实例，仅在至少有一个订阅者需要时存在。在宿主上通过 `jam-overflow` 属性发布剩余可滚动的物理边缘（以空格分隔的令牌）。旧版 `jam-x-scrolled` / `jam-y-scrolled` 类保留其原有的正偏移语义。`overflow.css(...)` 与 `overflow.left/right/top/bottom.css(...)` 读取所选目标自身的该属性，这些样式不会自动安装观察。插槽与 agent 路径不在支持范围内。清理时会恢复先前的属性值（除非已被外部替换），保留最后的旧版滚动类，并释放所有观察。来自本样式、`event.scrollProgress` 与表格进度的订阅在每个目标上共享同一个原生滚动监听器；移除其中一个消费者不影响其余消费者，最后一个清理时断开观察。滚动更新立即生效；布局/内容失效会合并到动画帧中处理。不会观察后代影子树；竖排书写模式不在受支持的几何契约范围内。已声明的 `clazz` 参数目前未使用。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['interact.scrollWatcher', 'css(overflow:auto;width:20rem;height:8rem)'],
        components: [
            {
                type: 'label',
                cap: 'Scrollable content',
                styles: ['css(display:block;width:32rem;height:14rem)']
            }
        ]
    }
];
```

### `interact.zoomable`

<a id="entry-interact-zoomable"></a>

可缩放

添加类似最大化/还原的控件。

创建缩放按钮和标签插槽双击触发器；默认回调通过位置过渡切换宿主的几何尺寸。

每次有效挂载时安装标签插槽的双击监听器，并在卸载宿主、拆卸样式或销毁宿主时移除它。拆卸时移除此样式拥有的缩放按钮。

此样式改变类似窗口的布局尺寸；内容视角的平移缩放应使用 interact.panNZoom。

位置参数顺序: `callback` → `gap`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `callback` | `function` | 运行时决定 (function) | 回调 |
| `gap` | `numberOrString` | `0` | 间距<br>单位: `px`<br>支持简写 |

添加放大按钮。双击标签插槽会通过 `positionFlip` 切换缩放状态。

缩放回调接收 `(element, gap)`。未提供自定义回调时，将配合 FLIP 动画切换 CSS 缩放。

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Zoom me',
        styles: ['interact.zoomable(gap:16)']
    }
];
```

### `interact.panNZoom`

<a id="entry-interact-pannzoom"></a>

可缩放

平移和缩放内容表面。

挂载时根据缩放范围和步长安装 Pear 平移和缩放行为。滚轮策略按全屏（always）→ 最近祖先 jam-wheel-policy → 实例 wheelPolicy 解析，滚轮输入按最近祖先 jam-wheel-input → 实例 wheelInput 解析；Ctrl/Cmd+滚轮在所有启用的策略下均执行缩放。卸载宿主、拆卸样式或销毁宿主时移除监听并恢复行内样式。

用于空间内容；interact.zoomable 则在常规尺寸和展开尺寸之间切换类似窗口的宿主。

位置参数顺序: `minScale` → `maxScale` → `scaleStep` → `panMode` → `wheelInput` → `fitOnResize` → `wheelPolicy`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `minScale` | `number` | `0.5` | 最小缩放比例 |
| `maxScale` | `number` | `5` | 最大缩放比例 |
| `scaleStep` | `number` | `0.01` | 缩放步长 |
| `panMode` | `string` | `auto` | 平移模式：auto、scroll 或 transform<br>选项: `auto`, `scroll`, `transform` |
| `wheelInput` | `string` | `auto` | 滚轮识别模式：auto、mouse 或 touchpad（平移优先：无修饰键滚轮/双指滚动执行平移，捏合或 Ctrl/Cmd+滚轮缩放）；可由最近祖先 jam-wheel-input 覆盖<br>选项: `auto`, `mouse`, `touchpad` |
| `fitOnResize` | `boolean` | `false` | 视口尺寸变化时自动重新适配上次 fit 区域，直至手动操作或调用相机定位 |
| `wheelPolicy` | `string` | `always` | 滚轮接管策略：always（始终接管）、modifier（仅捏合或 Ctrl/Cmd+滚轮缩放）、focused（聚焦或按住修饰键时接管）或 none（禁用滚轮与捏合）；可由最近祖先 jam-wheel-policy 覆盖（全屏强制为 always）<br>选项: `always`, `modifier`, `focused`, `none` |

使用 `PearPanNZoom` 实现拖拽平移以及以光标为中心的滚轮缩放。

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['interact.panNZoom(minScale:0.25;maxScale:10;scaleStep:0.02)', 'css(width:30rem;height:20rem;overflow:hidden)'],
        components: [{ type: 'label', cap: 'Drag to pan, scroll to zoom' }]
    }
];
```

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'card',
    cap: 'Movable Panel',
    styles: ['interact.movable', 'interact.resizable', 'interact.closable'],
    components: [{ type: 'label', cap: 'Drag me by the title' }]
};
```

## `interact.sortable`

<a id="entry-interact-sortable"></a>

孩子拖拽排序

对匹配的直接子项启用拖拽排序，并可在共享同一 group 的容器间转移。

管理拖拽预览，并在放下时提交子项顺序。顺序或容器变化时，change 接收来源、目标、原索引和新索引及项目列表。

提供含匹配直接子项的容器，并合理设置 handle/avoid。仅在需要容器间转移时使用共享的非空 group。

用 change 同步应用数据顺序。自由定位使用 movable；浏览器原生数据传递使用 draggable/droppable。

重新排列渲染元素不会持久化应用模型。键盘排序及无障碍播报需由应用另行实现。

位置参数顺序: `selector` → `group` → `placement` → `overlap` → `handle` → `avoid` → `scroll` → `scrollMargin` → `scrollSpeed` → `change`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `selector` | `string` | `*` | 排序孩子选择器 |
| `group` | `string` | 未提供 | 允许跨容器排序的组名 |
| `placement` | `string` | `live` | 实时移动占位或释放时排序<br>选项: `live`, `deferred` |
| `overlap` | `number` | 未提供 | 拖拽物体覆盖比例(0~1)，超过1-此值确认所在区域 |
| `handle` | `string` | 未提供 | 孩子拖拽手柄选择器 |
| `avoid` | `string` | 未提供 | 不触发拖拽的选择器 |
| `scroll` | `boolean` | `true` | 边缘自动滚动 |
| `scrollMargin` | `number` | `48` | 边缘滚动范围(px) |
| `scrollSpeed` | `number` | `600` | 最大滚动速度(px/s) |
| `change` | `function` | 未提供 | function(change)，普通函数的 this 为容器元素。接收 { item, from, to, oldIndex, newIndex, fromItems, toItems }。跨容器转移会分别通知两个容器，this 各为对应容器；箭头函数保留词法 this。 |

拖拽可重排匹配的直接子项。非空 group 相同的容器允许跨容器转移。插件通过 CSS order 提交视觉顺序；转移时将子项移入目标容器，但不会重写应用模型。

省略 group 可将子项限制在当前容器。placement:live 实时移动占位，deferred 在释放时提交。change 回调接收 { item, from, to, oldIndex, newIndex, fromItems, toItems }。普通函数中的 this 为当前容器元素；跨容器转移会分别通知两个容器，this 各为对应容器。箭头函数保留词法 this。

写入模型数据前，先根据事件中已排序的元素数组获取对应的数据记录；响应式写入可能更新或重建子项。示例从 cards 渲染具有稳定键的卡片，并将提交后的顺序写回同一模型数组。跨模型生命周期的保存仍由应用负责。跨容器转移时，先读取两个集合的快照，再分别更新其数据所有者。身份与更新行为见[带键的子项渲染](../JAML/jaml-format.md#buildfor)。

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Drag cards to reorder',
    vars: {
        cards: [
            { id: 'plan', title: 'Planning' },
            { id: 'build', title: 'Building' },
            { id: 'check', title: 'Checking' }
        ]
    },
    styles: [
        'layout.flex(direction:column;gap:0.5rem)',
        'css(width:20rem)',
        Styles.interact.sortable({
            selector: 'jam-card',
            change({ toItems }) {
                const _cardsById = new Map(this.vars.cards.map((card) => [card.id, { ...card }]));
                const _cards = toItems.map((item) => _cardsById.get(item.getAttribute('data-card-id')));
                this.vars.cards = _cards;
            }
        }),
        'animation.flipchild(duration:200)'
    ],
    components: [
        {
            buildFor: 'card in cards',
            key: 'id',
            type: 'card',
            cap: '{{card.title}}',
            attrs: { 'data-card-id': '{{card.id}}' },
            styles: ['css(min-height:4rem)']
        }
    ]
};
```

## `interact.keyScope`

<a id="entry-interact-keyscope"></a>

焦点隔离的键盘作用域

将 bindKey 与 bindKeySequence 快捷键隔离到单个交互组件内，仅在焦点位于该区域内时响应按键。

为宿主设置 jam-key-scope，并在缺少 tabindex 时默认设为 0。主指针按下作用域内非可编辑区域时会自动聚焦宿主（不滚动页面），且默认轮廓通过 :focus-within 在宿主或内部子控件持有焦点期间持续显示。作用域内的按钮/开关 bindKey、jam.bindKey 及 jam.bindKeySequence 仅在焦点位于该作用域内（含内部按钮）时触发，不会全局泄漏或串扰其他同级作用域。默认通过 composedPath() 跳过作用域内的可编辑目标（含 Shadow DOM 中的 jam-input 与 contenteditable），除非设置 allowEditable:true。已消费的按键在作用域处调用 preventDefault()，早于外层抽屉或窗口级按钮激活监听器执行。

移除样式时解绑作用域监听器、重置作用域内按键序列，并移除 jam-key-scope 与样式自身添加的 tabindex。

应用于计算器、键盘面板或按键测试器等键盘交互组件的根容器，并配合按钮/开关的原生 bindKey 或作用域宿主上的 jam.bindKey，替代全局 window keydown 监听。

嵌套的 keyScope 相互独立，仅包含焦点的最内层作用域处理按键。未处于任何 keyScope 内的 bindKey 控件仍保持原有的全局 document.body 焦点行为。

位置参数顺序: `autoFocus` → `allowEditable` → `ring`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `autoFocus` | `boolean` | `false` | 挂载重绘后自动聚焦作用域宿主（默认 false）。多面板或对话流中的内联视图应保持 false。 |
| `allowEditable` | `boolean` | `false` | 允许焦点位于作用域内的可编辑控件时仍触发 bindKey 快捷键（默认 false）。 |
| `ring` | `boolean` | `true` | 当焦点位于作用域内时，在作用域宿主上显示主题 focus-within 激活轮廓（默认 true；提供自定义焦点提示时可设为 false）。 |

## `interact.selectable`

<a id="entry-interact-selectable"></a>

空间与元素选择

通过原生的 .selected（.jam-selected）状态，在容器匹配元素上统一管理点击选择、可选框选、成组拖动与成组缩放。

挂载时安装 SatsumaSelectable 控制器，在匹配元素上切换 AbstractElement.selected（.jam-selected 类与 selectedchange 事件）并在宿主派发 selectionchange。支持单击、Shift/Cmd/Ctrl 增量多选（multiple:true 时）、可选单击反选、Escape 取消，以及跨 interact.movable 与 DamsonDragNDrop.delegate 元素的成组拖动。框选接管空白处拖动时会调用 claimPanZoomEvent 防止与外层 PearPanNZoom 冲突；当 marquee 为 false 或需要修饰键时，普通空白拖动直接透传给平移缩放。

挂载时安装 SatsumaSelectable 并添加 .jam-selectable（marquee:false 时同时标记 jam-selectable-marquee='false' 以保留触摸滚动）。卸载、移除样式或销毁宿主时会取消进行中的手势、清理缩放手柄与监听器，并恢复宿主属性。

适用于二维画布、图谱、时间轴及多选元素区域。可通过 --jam-selected-outline、--jam-selected-outline-offset、--jam-selected-focus-outline 与 --jam-selected-focus-outline-offset 定制选中外观。分段筛选请优先使用 buttongroup-ghostradio + check.accent，虚拟化列表/树请使用 tree-radio/table，独立开关请使用 switch-button。

基于 querySelectorAll 作用于已连接且可见的 DOM 元素；虚拟化或超过千级节点的集合应在数据模型层维护选择（如 tree-radio 或 table）。SantolSortable 多选卡片的批量拖拽重排暂缓支持。

位置参数顺序: `enabled` → `selector` → `hit` → `marquee` → `multiple` → `toggle` → `move` → `resize` → `avoid` → `acceptItem` → `syncAria` → `rovingTabIndex` → `change`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 启用或禁用宿主上的选择手势（默认 true）。 |
| `selector` | `string` | `:scope > *` | 可选后代元素的 CSS 选择器（默认 ':scope > *'）。 |
| `hit` | `string` | `touch` | 框选命中模式：'touch'（相交即选中，默认）或 'contain'（完全包含）。<br>选项: `contain`, `touch` |
| `marquee` | `booleanOrString` | `true` | 空白处框选手势模式：true（默认）、false（仅点击）、'shift' 或 'meta'（Cmd/Ctrl），用于平移优先的画布。 |
| `multiple` | `boolean` | `true` | 允许通过框选或 Shift/Cmd/Ctrl+点击进行多选（默认 true；设为 false 启用单选）。 |
| `toggle` | `boolean` | `false` | 允许普通点击当前唯一选中项将其取消选中（默认 false）。 |
| `move` | `boolean` | `true` | 拖动选中项时同步移动其余选中的可拖动或委托拖动元素（默认 true）。 |
| `resize` | `dictionaryOrBoolean` | `false` | 显示多选边界框与组缩放手柄（布尔值或 SelectionResizeOption，默认 false）。 |
| `avoid` | `string` | 未提供 | 保留原有交互的后代控件选择器。 |
| `acceptItem` | `function` | 未提供 | 可选的 (element, event) => boolean 判定函数，用于过滤项点击（如排除不可见邻近热区）。 |
| `syncAria` | `booleanOrString` | `false` | 将选中状态同步至 ARIA 属性：false（默认）、true（按角色自动选择）、'aria-selected' 或 'aria-pressed'。 |
| `rovingTabIndex` | `boolean` | `false` | 维护游走 tabIndex（当前/首个选中项为 0，其余为 -1；默认 false）。 |
| `change` | `function` | 未提供 | 选择提交后的回调，接收 { selected, added, removed, originalEvent }。 |
