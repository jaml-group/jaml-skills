# JAML® 组件层

[English](component.md)

组件层是负责解析 JAML 对象、创建元素以及管理生命周期、响应式更新与消息通信的引擎。

```mermaid
graph LR
    A[BaseComponent<br>build / render] --> B[Component<br>+ messenger]
    B --> C[Model<br>+ vars / broker]
```

纯元素构建可从 `BaseComponent` 入手；需要消息驱动的响应式 UI 时升级到 `Component`；任何由 JAML 渲染的 UI 均以 `Model` 作为顶层根节点。

> **另见：**[JAML 格式参考](./jaml-format.zh.md)（了解控制键与元素参数），以及[绑定器与消息通信](./binder.zh.md)（了解绑定器语法与消息代理系统）。

---

## 全局入口

<a id="global-entry-points"></a>

启动时会注册三个全局入口：

| 全局入口 | 签名                                 | 返回值                  | 适用场景                           |
| -------- | ------------------------------------ | ----------------------- | ---------------------------------- |
| `jaml`   | `jaml(container, option)`            | `Model` easyAccess 代理 | 渲染响应式 JAML UI                 |
| `jame`   | `jame(option)`                       | `HTMLElement`           | 构建静态元素——无响应式、无消息通信 |
| `jamd`   | `jamd(container, markdown, option?)` | `Model`                 | 渲染 Markdown 文档                 |

关于保留状态的标签页工作区，请参阅 [`jaml.tabs`](tabs.zh.md)。关于辅助面板与文件预览，请参阅 [`jaml.drawer` 与 `jaml.previewer`](drawer-and-previewer.zh.md)。这些构建器返回的都是定义对象；挂载与生命周期仍归其所属组件或模态框管理。

### 核心 `jaml.*` API

<a id="core-jaml-api"></a>

| 方法                                        | 说明                                              | 参阅                                                                |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------- |
| `jaml(container, option)`                   | 渲染响应式 JAML UI                                | 下文                                                                |
| `jaml.<type>(...)`                          | 任意元素类型的快捷构建器                          | [快捷构建器](#easy-builders--jamltype)                              |
| `jaml.json(data, options?, jamlOverride?)`  | 将任意 JS 对象转换为组件树                        | [`jaml.json()`](#jamljson--render-json-as-jaml)                     |
| `jaml.md(content, options?, jamlOverride?)` | 将 Markdown 解析为组件选项                        | [`jaml.md()`](#jamlmd--markdown-as-component-option)                |
| `jaml.register(name, option)`               | 注册自定义组件（CC）                              | [自定义组件（CC）](#custom-components-cc)                           |
| `jaml.register(definition)`                 | 注册完整的 CC Definition 及其变体样式             | [CC Definition](#cc-definitions)                                    |
| `jaml.registerChart(name, option)`          | 注册自定义图表系列预设或工厂（`chart-<name>`）    | [`jaml.registerChart()`](#jamlregisterchart--custom-charts)         |
| `jaml.cc.*(...)`                            | 为 CC Definition 构建约定式标题、副标题与指标节点 | [CC 构建器](#cc-builders)                                           |
| `jaml.registerUsage(name, option)`          | 注册可复用的动作预设                              | [`jaml.registerUsage()`](#jamlregisterusage--custom-usages)         |
| `jaml.var(key, cb?)`                        | JS 优先的响应式绑定器构建函数                     | [绑定器语法](./binder.zh.md#jamlvar-programmatic-binder)            |
| `jaml.bunch(target, builder)`               | JS 优先的循环构建器（等价于 `buildFor`）          | [`buildFor`](./jaml-format.zh.md#buildfor)                          |
| `jaml.res(fn)`                              | 将函数标记为惰性参数解析器                        | [元素参数](./jaml-format.zh.md#jamlres--lazy-param-resolver)        |
| `jaml.pre(value)`                           | 保护值不参与绑定器求值                            | [绑定器语法](./binder.zh.md#jamlpre--preserve-a-value-from-binding) |

---

## 末尾 JAML 覆盖项

<a id="final-jaml-overrides"></a>

在支持统一构建器覆盖契约的开发版运行时上，结构化构建器支持传入一个可选的末尾参数 `jamlOverride`，用于定制所返回的根节点。构建器常规输入描述内容与行为；末尾覆盖项则负责提供根节点 ID、属性、绑定、样式、插件与调用方钩子。在迁移较旧安装环境前，请先确认运行时是否支持。

| 构建器                             | 签名                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------- |
| Page、application、sidebar、drawer | `jaml.<builder>(layout, jamlOverride?)`                                 |
| 主题面板                           | `jaml.themePanel(options?, jamlOverride?)`                              |
| 标签页                             | `jaml.tabs(items, options?, jamlOverride?)`                             |
| 动作菜单                           | `jaml.menu(items, options?, jamlOverride?)`                             |
| 预览器                             | `jaml.previewer(resource, options?, jamlOverride?)`                     |
| Git diff                           | `jaml.gitdiff(content, options?, jamlOverride?)`                        |
| 思维导图                           | `jaml.mindmap(data?, options?, jamlOverride?)`                          |
| 确认对话框内容                     | `jaml.yesNoDialog(prompt, yes?, no?, styles?, options?, jamlOverride?)` |
| CC 辅助构建器                      | `jaml.cc.<helper>(options?, classOrStyles?, jamlOverride?)`             |
| Markdown                           | `jaml.md(content, options?, jamlOverride?)`                             |
| JSON                               | `jaml.json(content, options?, jamlOverride?)`                           |

请严格遵守文档规定的参数位置：系统不会仅仅因为某个对象是最后一个参数就将其识别为覆盖项。例如，使用 `jaml.previewer(resource, {}, override)` 可将预览选项保留为默认值，而 `jaml.previewer(resource, override)` 会把 `override` 当作预览选项传入。省略选项参数时请传 `{}` 或 `undefined`，省略样式参数时请传 `[]` 或 `undefined`。原有的位置参数保持各自语义不变。Markdown/JSON 仍支持在 `options` 中传入旧版根节点定制项，末尾覆盖项会在其之后生效。旧版 JSON 的深度/标题参数仍按 `jaml.json(content, options, depth, cap?, jamlOverride?)` 兼容；常规组合中无需使用它们。通用元素构建器本身已接受末尾 JAML 对象，且没有需要保护的独立生成结构。

在编写覆盖项前，先明确要定制的目标位置：

| 预期修改                                      | 应放置的位置                                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 内容、业务行为或某个生成区域                  | 构建器的具名输入：例如抽屉的 `content`/`drawer`、侧边栏的 `nav`/`footer` 或预览器的 `actions`。                                                                    |
| 返回根节点的 ID、属性、样式、绑定或调用方钩子 | 末尾 `jamlOverride`。将其传给构建器以执行合并与钩子组合。直接对返回定义展开覆盖或在事后直接赋值钩子会绕过这些保护机制。                                            |
| 该根节点的额外子元素                          | 末尾覆盖项中的顶层 `components` 数组。它会追加到生成的子元素之后，不会递归修补某个生成区域。当返回的宿主支持原生插槽且新增元素契合其用途时，也可借助原生插槽定位。 |

下面这份文档保留了渲染后的 Markdown 内容，在其后追加了一条草稿说明，并在现有生命周期之外运行调用方诊断日志，无需为了设置根节点 ID 或高度而额外包裹一层容器：

```javascript jaml-playground
export default jaml.md(
    '# Notes\n\nThe renderer retains its own content and lifecycle.',
    { buildToc: false },
    {
        id: 'notes-document',
        attrs: { 'aria-label': 'Notes' },
        styles: ['css(height:16rem;flexDirection:column)'],
        components: [{ type: 'label', cap: 'Local draft' }],
        onafterrender() {
            console.info('Notes rendered');
        },
        onunmount() {
            console.info('Notes unmounted');
        }
    }
);
```

合并过程不会就地修改调用方传入的选项。在所有结构化构建器中，顶层末尾覆盖项的 `components` 数组会与已生成的子元素拼接为一个新数组；传入空数组会保留原有生成子元素。即便不存在生成子元素，传入的子元素也会被复制到新数组中。请提供显式数组，不要传入绑定、加载器或函数。`params.components`、反射组件属性与带后缀的组件属性仍会被拦截，因为它们会绕过拼接逻辑。值为 `undefined` 的属性会保持默认不变。普通属性替换默认值；受支持的映射表按键合并，而样式/插件会追加在必需条目之后。`watchers` 接受原生数组或回调映射表形式，并追加到已有监听器之后。选择器样式映射会保留必需条目。原有类名会与调用方类名一并保留。内部方法/属性/变量键以及框架自有属性不可被替换，但允许新增其他键。

生成的结构归属仍由构建器持有：`type`、`element`、`buildFor`、`dataUrl` 与 `bunchBuilder` 不能改变该归属关系。允许传入相同的 `type`，且已有的语义角色可以选择兼容变体。渲染器自有的消息代理/绑定设置、预览资源方法/属性以及主题面板标识均受保护。通过嵌套 `params`、反射属性或带后缀属性名等旁路途径，同样不能替换受保护状态或必需的样式/插件集合。请将受支持的定制项写在顶层末尾覆盖项中；发生冲突时错误信息会指明冲突属性。任意自定义 CSS 与回调代码仍由调用方自行负责。

覆盖机制不会引入新的构建器生命周期。若构建器没有对应的钩子，调用方钩子会直接透传；若构建器已经拥有该钩子，请传入函数：构建器原有处理器会先以相同的接收者与参数运行，随后再运行调用方处理器。既有的同步分发行为保持不变，返回的 Promise 不会引入等待。对于原生卸载/销毁钩子，调用方通知通过 `finally` 予以保留；调用方出错不会跳过先运行的构建器清理逻辑。初始化失败时不会执行调用方的成功钩子。对话框键盘行为同样在追加的调用方处理器之前运行。构建器安装的原生挂载/卸载/销毁订阅保持挂载状态。

定制既有内部区域时请使用构建器的具名输入。末尾覆盖项不会搜索后代节点，也不会从追加的子元素推断出新区域。空的 `components` 数组只会保留生成的子元素，并不是清空操作。如果所需结构超出了构建器的契约范围，请选择其他组合方式，而不是试图绕过保护报错。尤其要注意，[侧边栏覆盖项](#sidebar-builder-and-application-integration)针对的是侧边栏根节点，独立于应用的末尾根覆盖项。

## 思维导图构建器

<a id="mind-map-builder"></a>

`jaml.mindmap(data?, options?, jamlOverride?)` 构建基于主题令牌、由 `LycheeLine`、`PearPanNZoom` 与 `DamsonDragNDrop` 驱动的交互式思维导图。支持结构化树（`{ id?, label, note?, collapsed?, color?, side?, children? }`）、旧版嵌套 `MindNode` 对象（`{ Root: { Branch: { Leaf: 'note' } } }`）以及原始大纲/JSON 字符串。

可用选项包括 `direction: 'auto' | 'right' | 'left' | 'balanced' | 'down'`（默认 `'right'`；`'auto'` 会依据实测尺寸在 `'right'` 与 `'balanced'` 间择优，绝不自动选择 `'left'`）、`alignLevels`（默认 `true`，使同层级节点沿列/行边缘对齐）、`path: 'smooth' | 'orthogonal' | 'polyline' | 'catmullRom'`（默认 `'smooth'`）、`editable`（默认 `true`）、`draggable`（默认 `true`）、`panZoom`（默认 `true`）、`toolbar`（默认 `true`）、`hoverToolbar`（默认 `true`，悬停、键盘聚焦或触控时显示控制栏）、`grid`（默认 `true`，设为 `false` 可隐藏画布网格点）、`autoHeight`（默认 `false`，设为 `true` 时在 `minHeight`/`--jam-mindmap-min-height` 与 `maxHeight`/`--jam-mindmap-max-height` 区间内按图幅自适应高度）、`minHeight`、`maxHeight`、`fitOnMount`（默认 `true`）、`height`（默认 `'var(--jam-mindmap-height, 26rem)'`，开启 `autoHeight` 时默认为 `'auto'`），以及回调 `onReady(view)`、`onSelect(node)`、`onChange(data)` 与 `onDirectionChange(direction)`。

展开或折叠分支时，被切换节点会在任意缩放比例下保持在当前屏幕位置不跳动。内置键盘快捷键支持方向键导航、`Space` 展开/折叠、`Tab` 新增子节点、`Enter` 新增同级节点、`F2`/双击重命名、`Delete`/`Backspace` 删除，以及 `0`/`f` 适配视图。拖拽节点会连同可见子树一起移动并实时重绘连线；可编辑模式下拖放到另一节点上可重新挂载父级。

```javascript
jaml.mindmap(
    {
        id: 'root',
        label: 'Architecture',
        children: [
            { id: 'core', label: 'Core', children: [{ label: 'Bindings', note: 'Reactive vars' }] },
            { id: 'ui', label: 'UI', children: [{ label: 'Themes', note: 'Light & dark tokens' }] }
        ]
    },
    { direction: 'balanced', alignLevels: true, height: '24rem' },
    { id: 'arch-map' }
);
```

## 只读 Git diff 构建器

<a id="read-only-git-diff-builder"></a>

`jaml.gitdiff({ before, after, language? }, options?, jamlOverride?)` 通过可选的 input-code 包展示单文件对比。两份文档均为字面量字符串。Git 访问、文件/版本选择、结果校验以及陈旧源码策略均归调用方所有。独立源码预览属于另一项能力。

可用选项包括 `mode: 'unified' | 'split'`（默认 `unified`）、`lineWrapping`（默认 `true`）、`syncScroll`（默认 `true`）、`collapseUnchanged: false | { margin?, minSize? }`（默认 margin 为 3 / minSize 为 4）以及 `scrollToChange`（默认 `true`）。同步分栏模式共用一个垂直滚动视口；设为 `false` 时两侧窗格独立滚动。统一模式的装订线并列显示旧/新行号，每列至少四位宽。`beforeLabel`、`afterLabel` 与 `unchangedLabel` 支持本地化；未变更标签中使用 `$` 代表行数占位符。

如需按内容自适应高度的对比视图，可设置 `--jam-git-diff-height: auto`，并通过 `--jam-git-diff-max-height` 限制原生滚动视口上限，同时移除外层容器中与之冲突的固定高度或 flex 填充尺寸。内容较短时自然贴合高度；内容较长时会在统一模式与两种分栏模式的查看器内部滚动。加载中或失败状态的查看器不会预留固定高度空间。这些属于 CSS 自定义属性，而非构建器选项；省略它们会保持默认 `24rem` 高度。对于高度折行的外部传入 hunk，在字体或宽度变化后仍存在已知的末行可达性限制（包括固定高度场景）。

```javascript jaml-playground
jaml.gitdiff({ before: 'const count = 1;', after: 'const count = 2;', language: 'JavaScript' }, { mode: 'unified' }, { styles: ['css(--jam-git-diff-height:auto;--jam-git-diff-max-height:min(22rem,calc(100vh - 7rem)))'] });
```

对于仅提供变更区域的对比，请使用 `{ hunks, language? }` 替代完整文档字符串。每个 hunk 形如 `{ oldStart, oldLines, newStart, newLines, lines }`；`lines` 中的每一项是一条物理行，以空格（上下文）、`-`（删除）或 `+`（新增）作为前缀。行数计数必须与这些行严格匹配，且两侧的区间必须有序且互不重叠。起始行号与行数必须为安全整数；非空区间起始行号必须大于等于 1，而零行区间锚定在非负起始位置之后。可选的 `\ No newline at end of file` 条目用于标注紧邻的前一行。不要将 `hunks` 与 `before`/`after` 字段混用。

传入的变更标记具有权威性。Hunk 视图保留原始行号，并显示带有省略上下文提示的常驻标题头；`omittedLabel` 可自定义该提示文案。缺失的行无法展开，且 `collapseUnchanged` 不会隐藏已提供的上下文。不会推断尾部省略。空 `hunks` 表示未提供任何内容，并不证明两份文件完全相同。文件是否存在、二进制/超大文件状态以及单侧布局策略均归调用方负责。Hunk 高亮仅标识变更行，不保证词级高亮。

在 hunk 模式下，`selectRange` 使用原始源码行号，并拒绝缺失行或跨越省略间隙的范围。统一模式下的选区面向变更后（after）文本；已删除行单独展示。当 hunk 行/坐标与模式保持不变时，偏好设置更新会保留已挂载的编辑器实例；变更输入类型、hunk 内容或模式则会重新创建编辑器。

`fontSize` 接受正有限 rem 数值（例如 `1.125`）。未提供该选项时，排版从宿主继承 `--jam-git-diff-font-size`，回退值为 `0.875rem`。将 `fontSize` 更新为 `undefined` 可移除显式覆盖。语言支持涵盖 Python（`py`）、JSX（`javascriptreact`）、TSX（`typescriptreact`）、JavaScript、TypeScript 以及其他 input-code 支持的语言。语言名称不区分大小写；未知名称会回退到纯文本。文件名到语言的映射仍由调用方负责。

挂载完成后，`onReady(view)` 会提供公开句柄；`onError(error)` 负责处理挂载/加载失败。句柄支持以下方法：

-   `update(content, options?)`：合并选项并更新对比内容。
-   `selectRange(range, { reveal? }?)`：选中指定范围，并返回该请求是否被接受。
-   `destroy()`：释放此查看器；重复销毁无副作用。

范围对象形如 `{ side?: 'before' | 'after', from: { line, column? }, to: { line, column? } }`。行号从 1 开始，列号为从 0 开始的 UTF-16 偏移量。起始列默认为 0；开区间结束列默认为该行末尾。空范围与文档末尾光标均有效。默认侧为 `after`；选择 `before` 侧需要分栏模式。无效、起止倒置或越界的范围，以及不可用/已退役句柄，都会返回 `false` 且不改变当前选区。就绪前的调用不会排队缓存。与选区相交的已折叠未变更上下文会在两侧对齐窗格中一并展开。`reveal` 默认为 `'center'`，即使对于跨多行的范围也会将起始行居中；`'start'` 将其对齐到顶部，而 `false` 仅选中/展开而不触发显式滚动定位。程序化滚动定位仅作用于查看器内部，不会抢夺焦点。

```javascript jaml-playground
jaml.gitdiff(
    { before: 'const value = 1;\nexport { value };', after: 'const value = 2;\nexport { value };', language: 'JavaScript' },
    {
        fontSize: 0.875,
        onReady(view) {
            view.selectRange({ from: { line: 1 }, to: { line: 1 } });
        }
    },
    { id: 'example-diff', styles: ['css(height:18rem)'] }
);
```

在 `before`/`after` 字符串相同、模式不变且生效折叠配置不变的情况下，偏好更新会保留编辑器实例、选区与已展开的上下文。字体、折行、同步滚动、语言与标签变更会尽量保持顶部逻辑代码块及其偏移位置；重新排版可能会改变数值滚动位置。在仍然可达的范围内，水平滚动偏移也会保留。从独立滚动切换为同步滚动时，采用 `after` 窗格的位置；从同步滚动切换为独立滚动时，两侧窗格各自保留对应位置。后续的导航或用户输入优先于待执行的滚动恢复。

文档内容变化、统一/分栏模式切换以及折叠配置变更会重置选区、已展开上下文与初始滚动位置。`scrollToChange` 控制构造/重置时的定位行为，而非在每次偏好更新时重新跳转。卸载后重新挂载会基于最新的文档与选项重建编辑器，不会保留瞬态的选区/滚动/上下文状态。显式重渲染会使旧句柄退役。面向审查场景的源码校验应在调用 `selectRange` 之前完成；接受某个范围仅代表其坐标有效。

## DOM 构建前的逻辑组件查找

<a id="logical-component-lookup-before-dom"></a>

`model.findComponent(predicate)` 用于搜索逻辑组件，可在延迟构建行的 DOM 元素尚未创建之前查找到它。断言函数接收原始组件对象。该同步查找不会等待待处理的发布队列。若需在插入行或展开工作后立即恢复滚动位置，请将该断言作为 `prepareScrollPosition` 的 `row` 请求传入，由原生准备流程在发布完成后再解析。静态 ref 请使用 `component.matchRef('transcript-row')`，读取循环别名请使用 `component.getVarData('row')?.id`；原始 `component.props.row` 只是其声明。选择实际行时应排除虚拟包装器。修复后的开发版运行时会在延迟 DOM 构造之前激活 `showIf`、`buildIf` 与绑定 ref；关于稳定时机与兼容性限制，请参阅[绑定生命周期](./binder.zh.md#binding-lifecycle)与[定向延迟滚动准备](../utils.zh.md#targeted-lazy-scroll-preparation)。

## `jaml` — 渲染 JAML UI

<a id="jaml--render-jaml-ui"></a>

`jaml(container, option)` 是最主要的入口函数。它解析 JAML 选项、构建元素树、渲染到 `container` 中，并同步返回 `Model` 实例。`await jaml(...)` 或 `await jam.render(...)` 并不会提供就绪 Promise。请参阅[渲染完成](./binder.zh.md#binding-lifecycle)与[受限稳定性等待](../utils.zh.md#jambasicallystableel)。如需在渲染前注入外部初始数据，请采用[构造 → 写入 vars → 渲染模式](./binder.zh.md#runtime-data-and-authored-definitions)。

当视图被替换或取消时，请调用 `model.destroy()` 销毁所拥有的视图；在 `render()` 返回后同步销毁不需要人为延迟。在修复后的开发版运行时中，选项值发布仍会立即存储值，随后仅在发起元素/组件及其消息总线仍存活时，在就绪后广播已选中的选项。已销毁或已被替换的控件不会从该待执行续体中继续发布。已从 DOM 脱离但仍存活的控件仍然具备资格。就绪失败会针对存活控件上报，并在销毁后忽略。宿主仍负责取消其外部请求与订阅；原生清理不会替宿主取消这些任务。关于接收者与卸载顺序，请参阅[元素销毁钩子](../JAM-UI/JAM-UI.zh.md#lifecycle-hooks)，并在依赖这些修复前验证已更新的运行时。

`container` 接受元素 ID 字符串、CSS 选择器或 `HTMLElement`。

### 独立应用根节点

<a id="standalone-application-root"></a>

对于独立的整页 Jam 应用，请将 `jaml.application({ viewport: true, ... })` 直接渲染到 `document.body`。构建器会创建 `app` 根节点并接管其布局；直接挂载其返回值即可，不要再套一层 `app`。

```javascript
const model = jaml(
    document.body,
    jaml.application(
        {
            viewport: true,
            main: { components: [{ type: 'label', cap: '{{title}}' }] }
        },
        { vars: { title: 'Hello' } }
    )
);
model.vars.title = 'Updated'; // reactive — updates all bound {{title}} elements
```

单独的 `app` 角色仅提供视觉呈现，不负责整页几何尺寸。未使用应用构建器的自定义外壳必须显式管理自身的显示模式与尺寸。`size.fullsize` 提供相对于父级的宽高，但要求宿主自身具备确定尺寸和恰当的显示模式，并不会建立视口归属。嵌入式应用构建器通常保持 `viewport: false`，使用宿主提供的尺寸。

`jam.render(document.body, view)` 遵循相同的挂载契约。避免在独立应用外层添加多余的静态 `<main id="app">` 或 `<div id="app">` 包装元素：主题配方可能会匹配 `body > .jam-app-style`，多出一层宿主会破坏这一边界。`main` 描述的是应用内部的主语义内容；Electron 并不要求静态 `<main>` 挂载元素。启动页或其他刻意独立存在的 `body` 兄弟节点无需给应用加包装层。

请在 JAML 定义中设置 `stylize`，以便框架对其进行处理并施加 `.jam-app-style`。在静态元素上直接写原始 HTML `stylize="app"` 属性并不等同于渲染该 JAML 定义。独立外壳只保留一个 `app` 角色，并在其下保留内容角色；请参阅[布局自有的 stylize 配置](../Theme/stylize.zh.md#layout-owned-stylize-profiles)。若在所选布局之外确有合理的并列区域需求，请采用下文的显式[复合应用宿主模式](#composite-application-hosts)，而不要随意套用无意义的挂载包装层。

### 应用标题栏高度

<a id="application-header-height"></a>

在支持 `cmpt.header.height` 的运行时上，应选择能妥善容纳标题与控件的高度，尤其是在桌面外壳与原生窗口控制按钮共享同一行时。例如，在 `jaml.application` 中使用 `header: { cap: 'Workspace', style: { '--jam-header-height': '3rem' } }`。请结合目标字号、主题与窄屏布局检查贴合度。原生窗口控件的定位与拖拽区域归桌面宿主所有。

该令牌控制应用标题栏的 border-box 高度，包括位于 `frame` 内部的情况。主题外边距留白（gutter）位于该盒模型之外。将其设在 `header` 上可实现局部控制；设在应用根节点上则可让嵌套外壳继承。内置默认值为 `initial`，在主题或应用显式指定长度前保持主题默认尺寸。侧边栏与检查器标题行各自独立定高。请参阅[组件令牌](../Theme/tokens.zh.md#cmpt)。

### 可切换的外壳留白布局

<a id="switchable-shell-gutter-layout"></a>

每个 `jaml.application` 外壳以及使用 `Styles.layout.gutter(...)` 的独立分栏外壳，均支持在所有内置主题下实时切换**贴边（flush）**（边到边分割线）与**留白（guttered）**（独立浮动岛式面板）布局。

-   **单外壳控制（`jaml.application`）**：在应用布局描述中传入 `gutter: 'auto' | true | false`（默认 `'auto'`）。`'auto'` 跟随当前主题偏好及用户全局外壳布局覆盖；`false` 将外壳锁定为贴边（建议用于承载嵌套路由或嵌套分栏的外层外壳，避免外层留白叠加）；`true` 将外壳锁定为留白，不受主题默认值影响。
-   **独立分栏外壳**：在 `jaml.application` 之外直接承载外壳角色（`sidebar`、`header`、`footer`、`frame`、`main`、`panel-inspector`）的容器，可挂载 `Styles.layout.gutter('auto' | 'on' | 'off')`。
-   **留白模式下的主区表面**：未包裹 `frame` 的 `main` 在留白模式下默认保持透明画布，使瓦片仪表盘可直接落在背景上。若希望 `main` 呈现为带边框和圆角的独立卡片表面，请使用 `stylize: 'main-surface'`（或包裹在 `frame` 中）。
-   **全局用户切换与令牌**：用户可通过主题面板中的「外壳布局（Shell layout）」（在锁定外壳间距的应用中可传入 `jaml.themePanel({ shellLayout: false })` 隐藏该项）实时切换 `贴边`、`留白` 或 `自动`，也可通过 `jam.setShellGutter('auto' | true | false)` / `jam.shellGutter` 编程控制。主题通过 `cmpt.shell.gutter`（`--jam-shell-gutter`）与 `cmpt.shell.radius`（`--jam-shell-radius`）控制间距和圆角，并在主题定义中通过 `shellGutter: true | false` 声明默认偏好。

### 侧边栏构建器与应用集成

<a id="sidebar-builder-and-application-integration"></a>

在支持 `jaml.sidebar` 的开发版运行时上，使用 `jaml.sidebar(layout, jamlOverride?)` 组合侧边栏。其末尾参数用于定制侧边栏根节点。`jaml.application(layout, jamlOverride?)` 同样支持末尾应用根覆盖项。旧版运行时可能尚未包含侧边栏构建器，使用前请确认支持情况。

| 侧边栏布局输入     | 契约                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `nav`              | 必填 JAML 选项。默认 `stylize: 'nav'`；保留传入的元素类型、数据、事件及兼容变体（如 `nav-tree`）。不额外套用导航包装器。  |
| `rail`             | 可选 JAML 选项。默认 `nav-rail`；其内部内容（包括辅助控件与底部区域）仍归调用方所有。                                     |
| `header`、`footer` | 可选 JAML 选项，用于上下文导航区域的头部与底部。                                                                          |
| `section`          | 可选 JAML 覆盖项，用于生成的 `section`。仅在提供 `rail` 时可用；其 `components` 数组追加在生成的 header/nav/footer 之后。 |

不带 `rail` 时，侧边栏直接包含可选的 `header`、`nav` 与可选的 `footer`。带 `rail` 时，侧边栏包含 `rail` 以及一个将上述上下文区域分组的 `section`。宽度、响应式显隐以及 `rail` 内部内容均由调用方决定。布局会将 `rail` 与 `section` 并排排列，使上下文 `header`/`footer` 留在导航滚动区域之外，并为 `rail` 提供独立的溢出滚动。`rail` 内部的粘性或固定控件需由其自身编写布局实现。

```text
sidebar                    sidebar
  header?                    nav-rail
  nav                        section
  footer?                      header?
                               nav
                               footer?
```

当希望由应用自动构建侧边栏时，请使用显式的 `{ layout, jamlOverride? }` 描述符。应用会以这两个参数调用侧边栏构建器。普通的侧边栏 JAML 选项仍然受支持，包括已经构建好的 `jaml.sidebar(...)` 结果。该描述符保留 `layout` 键，除 `jamlOverride` 外不接受其他键。

```javascript jaml-playground
jaml.application(
    {
        sidebar: {
            layout: {
                rail: {
                    styles: ['css(width:3rem;display:flex;flex-direction:column)'],
                    components: [
                        { type: 'button', cap: 'Home' },
                        { type: 'container', stylize: 'footer', styles: ['css(margin-top:auto)'], components: [{ type: 'button', cap: 'Me' }] }
                    ]
                },
                section: { styles: ['css(width:14rem)'] },
                header: { components: [{ type: 'label', cap: 'Projects' }] },
                nav: {
                    type: 'tree',
                    stylize: 'nav-tree',
                    data: [{ id: 'project', name: 'Project', children: [{ id: 'chat', name: 'Chat' }] }]
                },
                footer: { components: [{ type: 'label', cap: 'Workspace' }] }
            },
            jamlOverride: { id: 'workspace-sidebar' }
        },
        main: { components: [{ type: 'label', cap: 'Work area' }] }
    },
    { styles: ['css(height:24rem)'] }
);
```

根节点与 `section` 覆盖项会保留原生容器类型、语义角色与生成的组件树。根节点、侧边栏 `section` 以及应用 `frame` 的 `components` 数组都会追加在各自生成的子元素之后；若要在区域内部定位内容，请使用具名区域。冲突的 `element`、`buildFor`、`dataUrl` 或 `bunchBuilder` 字段（包括字面量 `params` 内部的）会被拒绝。允许使用兼容的角色变体。调用方的根样式排在必需的布局样式之后；其他普通属性与既有生命周期回调正常透传。覆盖项不会引入额外的生命周期体系；构建器自有的钩子（包括响应式应用初始化）会在同名调用方钩子之前运行。传入选项不会被就地修改。自定义 CSS 与回调代码仍归调用方负责。

`rail` 与上下文导航输入都是完整的组件选项，而不是由构建器生成的树：在导航区域内部组合底部栏时，请使用支持编排子元素的组件。树组件（`tree`）保留其自身的数据/节点契约。请参阅[侧边栏导航组合](../Theme/stylize.zh.md#sidebar-navigation-composition)。

### 嵌入式应用宿主

<a id="embedded-application-hosts"></a>

嵌入在另一个页面中的小部件、预览区或 Jam 应用可以有意识地渲染到已有宿主中，例如 `jaml('#widget-host', view)`。请保持该宿主的尺寸、生命周期与所有权边界，并对照实际嵌入结构检查主题选择器。直接挂载于 `body` 的外壳配方不会自动在此生效。这是一种显式的集成选择；普通内容组合仍应使用常规 JAML 容器。

### 应用检查器区域

<a id="application-inspector-region"></a>

在支持 `inspector` 的开发版运行时上，可将普通 JAML 选项传入 `jaml.application({ main, inspector, ... }, rootOptions)`。构建器会将其放置在整个应用外壳（含标题栏与底栏）的最右侧，作为单一应用根节点的直接子元素。它位于可选 `frame` 之外，且可与左侧 `sidebar` 共存。直接将构建器结果挂载到现有集成宿主即可，无需额外的原生或 HTML 包装层。

```js
jaml.application({
    sidebar: { components: [{ type: 'label', cap: 'Navigation' }] },
    header: { components: [{ type: 'label', cap: 'Workspace' }] },
    main: { components: [{ type: 'label', cap: 'Document' }] },
    scroll: 'regions',
    inspector: {
        stylize: 'panel',
        styles: ['css(width:20rem;overflow:auto)'],
        components: [{ type: 'label', cap: 'Inspector' }]
    }
});
```

如需带主题风格的检查器标题行，可在检查器上设置 `stylize: 'panel-inspector'`，并在其直接标题子节点上设置 `stylize: 'header-inspector'`。面板负责外框，主题负责局部标题样式。如果需要与主应用标题行对齐，请显式指定检查器标题行高度。

检查器会保留其声明的角色、类名绑定、子元素与插件；布局层只附加其定位类。应用负责管理宽度、响应式行为、可见性、缩放交互与检查器自身滚动。使用常规可见性绑定或 `display:none` 即可释放占用宽度并保留模型状态；调整其声明宽度会重新分配外壳宽度。布局会将检查器拉伸至整个应用高度。`scroll: 'content'` 与 `scroll: 'regions'` 保留各自原有的主体滚动归属，不会接管检查器滚动。请根据视口提供合适的宽度；此处没有自动断点或默认面板宽度。

省略 `inspector` 时保持原有布局不变。该能力依赖开发版运行时，请核验目标运行时而非仅看包版本号。旧版运行时会拒绝该输入。请勿通过手动追加或重排构建器自有子元素来模拟此区域。

### 响应式应用面板

<a id="responsive-application-panels"></a>

在支持 `application.responsive` 的开发版运行时上，应用构建器统一负责桌面端折叠与移动端模态呈现。当应用外壳同时具备常驻导航轨（rail）、上下文导航与右侧检查器时适用此模式。它要求使用无 `frame` 的应用、复合 `{ layout: { rail, nav, ... } }` 侧边栏描述符以及检查器。在较旧运行时上使用前需先核验支持。

宽屏呈现包含四条轨道：导航轨、可折叠导航、弹性主区域与可折叠检查器。标题栏横跨前三条轨道；检查器贯通全高（当未注册时，例如处于视口浮层模式，其轨道会收起为 `0rem`）。停靠态侧边栏与检查器的过渡会直接在文档流中动画化外壳已解析的网格轨道，因此 `header`、`main`、`footer` 及子网格子项保持自然的 `1×` 比例而不会产生 FLIP 缩放畸变；开启减少动态效果（reduced motion）时会立即就位。导航折叠后，导航轨依然保持可交互。在宿主宽度小于等于断点时，导航轨与导航合并为一个由外部汉堡按钮打开的模态面板，检查器则变为移动端底部模态面板。点击遮罩层或按 Escape 可关闭；其拥有的弹窗会优先消费 Escape。打开任一移动端面板会自动关闭另一个。触发控件应放在可见的应用标题栏中，而非位于可折叠区域内部。

| `responsive` 选项 | 契约                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `breakpoint`      | 非负 rem 数值；默认 `48`。由宿主宽度（含根字号变化）决定当前模式。                                                                            |
| `saveState`       | 布尔值；默认 `false`。跨页面刷新保存已提交的展开态导航/检查器尺寸。要求应用根节点具有显式、稳定且字面量的 `id`。折叠/打开意图仍归调用方管理。 |
| `railSize`        | 非负 CSS 长度；默认 `'3rem'`。                                                                                                                |
| `sidebar`         | `{ size?, minSize?, maxSize? }` CSS 长度对象；默认 `'16rem'`、`'10rem'`、`'28rem'`。                                                          |
| `inspector`       | 同上尺寸对象；桌面端默认 `'24rem'`、`'12rem'`、`'36rem'`。移动端面板占满宿主宽度，高度为宿主的 75%。                                          |
| `sidebarFolded`   | 布尔值或 JAML 绑定；默认 `false`。桌面端导航折叠偏好。                                                                                        |
| `navigationOpen`  | 布尔值或 JAML 绑定；默认 `false`。移动端汉堡菜单打开状态，独立于桌面端折叠状态。                                                              |
| `inspectorOpen`   | 布尔值或 JAML 绑定；默认 `false`。跨模式共享的检查器打开意图。                                                                                |

根节点对外暴露可绑定的 `applicationSidebarFolded`、`applicationNavigationOpen` 与 `applicationInspectorOpen`，以及只读属性 `applicationNarrow`。原生意图事件包括携带 `{ folded }` 的 `applicationsidebarchange`，以及携带 `{ open }` 的 `applicationnavigationchange` 与 `applicationinspectorchange`；请将这些事件写回所绑定的模型。`applicationmodechange` 上报 `{ narrow }`。`applicationsidebarresize` 上报 `{ size, folded }`，其中 `size` 为不含导航轨的逻辑导航轨道尺寸（单位为 CSS 像素）。仅可将其用于应用内部联动（如标题栏分隔线），切勿反向修改外层网格几何尺寸。根节点的 `applicationLayout` 控制器还暴露了 `setSidebarFolded(boolean)`、`setNavigationOpen(boolean)` 与 `setInspectorOpen(boolean)`。

```javascript jaml-playground
jaml.application(
    {
        responsive: { saveState: true, sidebarFolded: '{{folded}}', navigationOpen: '{{navigation}}', inspectorOpen: '{{inspecting}}' },
        header: {
            components: [
                {
                    type: 'button',
                    cap: 'Navigation',
                    onclick() {
                        this.model.vars[this.model.element.applicationNarrow ? 'navigation' : 'folded'] = !this.model.vars[this.model.element.applicationNarrow ? 'navigation' : 'folded'];
                    }
                },
                {
                    type: 'button',
                    cap: 'Inspector',
                    onclick() {
                        this.model.vars.inspecting = !this.model.vars.inspecting;
                    }
                }
            ]
        },
        sidebar: { layout: { rail: { components: [{ type: 'button', cap: 'Home' }] }, nav: { components: [{ type: 'input', value: 'Retained navigation' }] } } },
        main: { components: [{ type: 'label', cap: 'Main content' }] },
        inspector: { components: [{ type: 'input', value: 'Retained inspector' }] }
    },
    {
        id: 'persistent-application',
        vars: { folded: false, navigation: false, inspecting: false },
        styles: ['css(height:32rem)'],
        onapplicationsidebarchange(event) {
            this.model.vars.folded = event.detail.folded;
        },
        onapplicationnavigationchange(event) {
            this.model.vars.navigation = event.detail.open;
        },
        onapplicationinspectorchange(event) {
            this.model.vars.inspecting = event.detail.open;
        }
    }
);
```

启用 `saveState` 后，未命名的导航区与检查器区会获得由根节点派生的稳定 ID；已声明的子元素 ID 保持不变。无效的已存尺寸或不可用的存储会回退到声明尺寸。取消的拖拽以及移动端几何尺寸不会覆盖已提交的桌面偏好。切换模式时，构建器会保留已挂载的内容、编辑状态以及桌面宽度偏好。关闭面板不会销毁面板内容。请勿将该选项与第二个抽屉管理方、应用自定义的绝对定位、同一区域上的通用缩放插件或额外的焦点陷阱混用。对于单个非阻塞的停靠/浮层区域，普通的 `jaml.drawer` 依然适用；此处的应用模式专用于接管移动端模态导航与检查器行为。

### 应用预设与 `panelControls`

<a id="application-presets-and-panelcontrols"></a>

在无 `frame` 且未启用 `responsive` 的 `jaml.application(...)` 上使用 `preset: 'workspace' | 'stage'`，即可由应用外壳开箱即用地托管 `sidebar` 与 `inspector` 的停靠/浮层切换：

| 预设选项        | 类型                     | 默认值  | 契约                                                                                                                          |
| --------------- | ------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `preset`        | `'workspace' \| 'stage'` | —       | `'workspace'` 在面板打开时默认同时固定侧边栏与检查器；`'stage'` 默认固定侧边栏、以浮层方式呈现检查器。                        |
| `sidebarOpen`   | `boolean`                | `true`  | 侧边栏面板的初始展开状态，需配合 `preset` 使用。                                                                              |
| `inspectorOpen` | `boolean`                | `false` | 检查器面板的初始展开状态，需配合 `preset` 使用。                                                                              |
| `panelControls` | `boolean`                | `true`  | 是否向预设面板注入内置的固定与关闭按钮。当应用标题栏自行承载面板开关时设为 `panelControls: false`，以避免预留内置控件栏空间。 |

预设应用会在应用根节点暴露面板控制器（`rootEl.applicationLayout`），提供 `togglePanel(name)`、`setPanelOpen(name, open)` 与 `setPanelPinned(name, pinned)` 方法（`name` 为 `'sidebar' | 'inspector'`）；注意这些预设面板方法与 `application.responsive` 的 `setSidebarFolded`、`setNavigationOpen`、`setInspectorOpen` 不同。当在 `header` 中放置自定义面板开关（例如配合 `panelControls: false`）时，请为按钮添加 `attrs: { 'jam-application-toggle': 'sidebar' | 'inspector' }`，应用外壳会自动同步 `aria-controls` 与 `aria-expanded`、在关闭面板时将焦点归还给该触发按钮，并在提供 `'sidebar'` 触发器时隐藏默认的侧边栏边缘浮动按钮。

### 声明式动作菜单（`jaml.menu`）

<a id="declarative-action-menus-jamlmenu"></a>

`jaml.menu(items, options?, jamlOverride?)` 用于构建符合 WAI-ARIA 规范的 `role="menu"` 动作菜单，内置 `ArrowUp`/`ArrowDown`/`Home`/`End` 游走聚焦、500 ms 首字母输入检索、分隔线（`'---'` 或 `{ type: 'divider' }`）、分组标题（`{ type: 'section', cap }`）、快捷键提示、勾选状态、危险项样式与嵌套 `submenu` 子菜单。

-   **`MenuActionItem`：** `{ cap, icon?, description?, shortcut?, value?, danger?, disabled?, checked?, role?: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio', submenu?, onclick?(item, event), attrs?, styles? }`。`onclick` 返回 `false` 时可阻止自动关闭弹窗。
-   **`MenuOptions`：** `{ ariaLabel?, dense?: boolean, minWidth?: string, closeOnSelect?: boolean（默认 true）, onSelect?(item, event) }`。
-   若需将菜单锚定到按钮或右键指针事件并自动管理弹窗聚焦生命周期与退役时的 `Model` 销毁，请调用 [`jam.openMenu(anchor, items, options?)`](../utils.zh.md#jamopenmenuanchor-items-options)。

### 复合应用宿主

<a id="composite-application-hosts"></a>

当应用需要一个所选布局未提供的并列区域（例如超出受支持检查器区域的自定义并列排布）时，可以使用一个普通的原生 `container` 同时承载一个 `jaml.application(...)` 结果和该并列区域。这使得并列区域可以位于整个应用布局（含标题栏）之旁。全页仍只保留唯一一个 `app` 角色；复合宿主本身不应再设置 `stylize: 'app'`。末尾根覆盖项虽然可以追加子元素，但不会创建受管布局区域，也不会提供其尺寸、滚动或响应式行为。受支持区域请使用具名输入；当并列区域需要独立的布局契约时，应选择显式的复合宿主，同时保留构建器原有区域与生命周期。

复合宿主负责自身的可用尺寸、外层 flex/grid 排布、响应式并列定位以及整体生命周期。为子布局提供有界区域，并保持 `viewport: false`（应用构建器默认值），使其在宿主范围内自适应尺寸，而不是固定到浏览器视口。将其内部区域标识、滚动与生命周期继续交由布局归属方管理。当仅改变并列区域的可见性或宽度时，保持两个子项均存活；在宿主销毁时通过所属模型一并释放。受管区域请使用受支持的布局选项；若刻意覆写其网格定位，属于需单独验证的应用布局配方，而非单纯的主题外观调整。

对于普通的独立外壳，请继续遵守前文的直接挂载 `body` 约定。复合宿主应当基于明确的并列区域需求；嵌入式应用也需遵守既有宿主的尺寸与生命周期契约。请对照实际层级验证主题选择器：`body > .jam-app-style` 无法匹配嵌套在复合宿主或集成宿主中的应用。语义角色与继承令牌并不意味着装饰层完全一致。请实测所选主题与明暗模式、有界尺寸、并列区/标题栏几何对齐、窄屏布局与状态保留，切勿默认其自动等价于直接挂载 `body` 的独立外壳。

---

<a id="easy-builders--jamltype"></a>

### 快捷构建器 — `jaml.<type>()`

<a id="easy-builders--jaml"></a>

在 JavaScript 中编写 JAML 时，可以使用 `jaml.<type>()` 直接构建组件选项，省去手写 `{ type: '...' }` 样板代码。参数依据其 JS 类型按位置解析：

| 参数类型                                  | 解析目标         |
| ----------------------------------------- | ---------------- |
| 第一个原始值（string / number / boolean） | `cap`            |
| 第二个原始值                              | `value`          |
| 组件选项数组                              | `components`     |
| 其他任意数组                              | `data`           |
| 普通对象                                  | 合并到选项对象中 |

```javascript
jaml.indicator('Score', 100);
// → { type: 'indicator', cap: 'Score', value: 100 }

jaml.input('Age', { rules: { min: 18 }, onvaluechange: () => {} });
// → { type: 'input', cap: 'Age', rules: { min: 18 }, onvaluechange: ... }

jaml.wrapper([jaml.label('A'), jaml.label('B')]);
// → { type: 'wrapper', components: [{ type: 'label', ... }, ...] }

jaml.select('Options', [
    { name: 'One', value: 1 },
    { name: 'Two', value: 2 }
]);
// → { type: 'select', cap: 'Options', data: [...] }
```

**元素特化类型**通过点号访问：

```javascript
jaml.input.number('Age');
// creates an input-number

jaml.button.cta('Submit', { submitURL: '/api' });
// creates a button-cta
```

```javascript jaml-playground
export default jaml.wrapper(
    {
        styles: ['wrapper.vertical'],
        vars: { code: 'jaml.indicator.number("foo",1234)' }
    },
    [
        jaml.code({ value: '{{code}}', lineWrapping: true }),
        jaml.divider({ value: 'is actually' }),
        jaml.code({
            lineWrapping: true,
            style: 'height:12rem',
            watchers: {
                code(v) {
                    this.value = jam.toEval(v);
                }
            }
        })
    ]
);
```

```javascript jaml-playground
export default jaml.wrapper('New User', { styles: ['layout.autoalign'] }, [
    jaml.input('Name', {
        valueKey: 'name',
        placeholder: 'Enter name',
        rules: { required: true }
    }),
    jaml.input.number('Age', 18, {
        valueKey: 'age',
        rules: { min: 18, max: 99 }
    }),
    jaml.wrapper({ styles: ['layout.flex(gap:1rem)'] }, [jaml.button.cta('Create Account', { submitURL: '/api/users' }), jaml.button('Cancel', { usage: 'cancel' })])
]);
```

`jame` 支持完全相同的快捷构建器语法，但它直接构建并返回 `HTMLElement` 而非选项对象（见 [`jame`](#jame--build-elements)）。

---

### `jaml.json()` — 将 JSON 渲染为 JAML

<a id="jamljson--render-json-as-jaml"></a>

将任意 JavaScript 对象或数组转换为用于可视化检视的 JAML 组件树。

```typescript signature
jaml.json(content: Dictionary, options?: Partial<BaseComponentOption>, jamlOverride?: Partial<BaseComponentOption>): BaseComponentOption
```

末尾参数遵循[根覆盖契约](#final-jaml-overrides)；`options` 中的旧版定制仍作为第一层生效。输出元素类型取决于 `content` 的数据结构：

| 输入形态                        | 输出元素                      |
| ------------------------------- | ----------------------------- |
| 同构行对象数组 / 原始值二维数组 | 带网格样式的 `table`          |
| 原始值数组                      | `tags`                        |
| 混合对象数组                    | 带递归子元素的 `wrapper-list` |
| 普通对象                        | 带递归子元素的 `wrapper`      |
| 类 Markdown 字符串              | 按 Markdown 解析              |
| 其他任意原始值                  | 只读 `input-textarea`         |

嵌套对象会自动递归展开；相邻的 `wrapper` 之间由分隔线隔开。根容器使用运行时渲染器配置 `stylize: 'json'`，并应用悬停与动画样式。请参阅[主题 Stylize](../Theme/stylize.zh.md#renderer-profiles)。

```javascript jaml-playground
export default jaml.json({
    name: 'Alice',
    scores: [88, 91, 76],
    friends: {
        bob: {
            score: 95
        },
        charlie: {
            score: 88
        }
    }
});
```

---

### `jaml.md()` — 作为组件选项的 Markdown

<a id="jamlmd--markdown-as-component-option"></a>

解析 Markdown 字符串并返回 `ComponentOption`（该文档的 JAML 选项对象）。当需要将 Markdown 文档作为子组件嵌入更大的 JAML 组件树时使用。

```typescript signature
jaml.md(content: string, options?: Partial<MarkdownOption>, jamlOverride?: Partial<BaseComponentOption>): BaseComponentOption
```

```javascript jaml-playground
export default jaml.md(`
# Hello World
## Section 1
This is a section with a list:
- Item 1
- Item 2
- Item 3
`);
```

使用 `options` 配置 Markdown 解析器设置，使用末尾[根覆盖项](#final-jaml-overrides)定制根节点；旧版根选项仍在其之前生效。覆盖项会保留渲染器自有的绑定/消息代理设置，并组合既有钩子。如需渲染完整独立文档，请改用 [`jamd`](#jamd--markdown-renderer)。

---

## `jame` — 构建元素

<a id="jame--build-elements"></a>

`jame(option)` 即 `BaseComponent.build(option)`——直接构建元素树并返回根 `HTMLElement`。当需要手动插入独立的 DOM 元素时使用。

```javascript
const el = jame({ type: 'button', cap: 'Click me' });
document.querySelector('#toolbar').appendChild(el);
```

`jame` 支持与 `jaml` 相同的快捷构建器语法：

```javascript
const button = jame.button('Click me');
const input = jame.input.number('Age');
const wrapper = jame.wrapper([jame.label('A'), jame.label('B')]);
```

`jame.json()` 与 `jame.md()` 会从 JSON / Markdown 构建等价元素：

```javascript
const jsonElement = jame.json({ name: 'Alice', age: 30 }); // builds HTMLElement from JSON
const markdownElement = jame.md('# Title\nContent'); // builds HTMLElement from Markdown
```

> **`jame` 仅构建静态元素。** 由于不存在 `Model` 与消息总线，所有依赖消息系统的功能均不受支持：`vars`、绑定器字符串（`{{key}}`）、`watchers`、`valueWatcher`、`stateWatcher`、`dataWatcher` 以及 `broker` 都会静默失效。凡需响应式能力时请使用 `jaml`。

---

## `jamd` — Markdown 渲染器

<a id="jamd--markdown-renderer"></a>

`jamd(container, markdown, option?)` 将 Markdown 渲染为带完整样式的文档，可选提供目录（TOC）、章节导航与代码块工具栏。

```typescript signature
// Signature
jamd(container: string | HTMLElement, markdown: string, option?: Partial<MarkdownOption>): Model
jamd(container: string | HTMLElement, components: ComponentOption, option?: Partial<MarkdownOption>): Model
```

当第二个参数是 `ComponentOption` 而非字符串时，会跳过 Markdown 解析，直接将其包裹在相同的 Markdown 文档外壳（滚动条、目录等）中。

```javascript
jamd(
    '#docs',
    `
# Getting Started

Install the library and write your first JAML:

\`\`\`javascript
jaml('#app', { type: 'button', cap: 'Hello' })
\`\`\`
`
);
```

**`MarkdownOption` 字段：**

| 字段         | 默认值     | 说明                               |
| ------------ | ---------- | ---------------------------------- |
| `margin`     | `'1rem'`   | 块级元素之间的垂直间距             |
| `lineBefore` | `'0.5rem'` | 每个块之前的间距                   |
| `lineAfter`  | `'0.5rem'` | 每个块之后的间距                   |
| `lineHeight` | `1.6`      | 文档行高                           |
| `firstLine`  | `''`       | 首行文本缩进                       |
| `buildToc`   | `false`    | 根据标题构建浮动目录               |
| `style`      | `{}`       | 应用于文档根节点的行内 CSS 对象    |
| `styles`     | `[]`       | 应用于文档根节点的 `StyleOption[]` |

在 Markdown 源码任意位置添加 `[toc]` 即可自动启用目录。

---

## 自定义组件（CC）

<a id="custom-components-cc"></a>

**自定义组件（Custom Component，简称 CC）**是注册在某个 `type` 名称下的可复用具名 JAML 选项模板。一旦注册，`{ type: 'myCC' }` 便可在任意 JAML 树中使用。

### 注册 — 对象形式

<a id="registering--object-form"></a>

传入一个普通 JAML 选项对象。注册表在每次使用时都会对其进行深拷贝，确保各个实例彼此独立。

```javascript
jaml.register('userCard', {
    type: 'card',
    components: [
        { type: 'label', icon: '👤', cap: '{{name}}' },
        { type: 'indicator', cap: 'Score', value: '{{points}}' }
    ]
});
```

### 注册 — 函数工厂形式

<a id="registering--function-factory-form"></a>

传入一个无参工厂函数。每次实例化时都会重新调用该函数——适合需要动态构造选项对象，或包含不应在实例间共享的引用时使用。

```javascript
jaml.register('randomBadge', () => ({
    type: 'badge',
    color: ['red', 'green', 'blue'][Math.floor(Math.random() * 3)]
}));
```

### 将调用方参数合并到 CC

<a id="merging-caller-params-into-a-cc"></a>

使用 CC 时，调用点传入的额外参数会**深度合并**到已注册的选项中（数组会拼接，`class` 值会取并集）。这使得调用方无需修改注册定义即可覆写或扩展 CC：

```javascript
// Registration
jaml.register('pill', { type: 'badge', styles: ['shape.pill'] });

// Usage — caller adds more styles; they are merged with the registered ones
const pill = { type: 'pill', styles: ['color.accent'], cap: 'New' };
// Effective option: { type: 'badge', styles: ['shape.pill', 'color.accent'], cap: 'New' }
```

### 将 Props 用作响应式别名

<a id="props-as-reactive-aliases"></a>

当 CC 内部使用变量（例如 `{{name}}`、`{{points}}`）时，调用方传入匹配的 `props` 键，即可与外层 `vars` 命名空间建立桥接：

```javascript jaml-playground
jaml.register('userCard', {
    type: 'card',
    components: [
        { type: 'label', icon: '👤', cap: '{{name}}' },
        { type: 'indicator', cap: 'Score', value: '{{points}}' }
    ]
});

export default {
    type: 'container',
    vars: { data: { username: 'Alice', score: 88 } },
    components: [
        {
            type: 'userCard',
            props: {
                // alias: {{name}} inside the CC → {{data.username}} in outer scope
                name: '{{data.username}}',
                points: '{{data.score}}'
            }
        },
        {
            type: 'input',
            cap: 'Change Name',
            value: '{{data.username}}',
            placeholder: 'Enter new name'
        },
        {
            type: 'input-number',
            cap: 'Change Score',
            value: '{{data.score}}',
            placeholder: 'Enter new score'
        }
    ]
};
```

在 `userCard` 内部，`{{name}}` 的行为与外层作用域中的 `{{data.username}}` 完全一致。CC 由此与外层 `vars` 的具体结构彻底解耦。

> 带有字面量原始值的 props（`{ foo: 1 }`）是可写的局部值，其自身不会主动发布响应式更新。单键绑定器（`{ foo: '{{key}}' }`）则会创建别名：对暴露的 prop 赋值会写入目标键，而不会改动别名声明本身。关于自动元素属性绑定、表达式/对象读取及生命周期时机，请参阅 [props](./jaml-format.zh.md#props)。

若需由嵌套控件编辑同一条记录（包含嵌套字段修改与整条记录替换），请参考[每个 CC 实例持有一条调用方自有记录示例](#one-caller-owned-record-per-cc-instance)。请保持 CC 输入名与可能解析回自身的非限定别名目标区分开；单纯注册并不会提供逃逸到外层作用域的机制。请参阅[避免自引用别名与作用域](./jaml-format.zh.md#avoid-self-referencing-aliases)。

### 每个 CC 实例持有一条调用方自有记录

<a id="one-caller-owned-record-per-cc-instance"></a>

单键记录别名会保留所属模型的响应式代理，同时支持嵌套属性写入与整条记录替换，无需为每个叶子字段单独建立别名。这不同于计算表达式或由多个绑定器拼装出的对象——后两者返回的是派生数据，而非可回写目标。

```javascript jaml-playground
jaml.register('recordEditor', {
    type: 'container',
    share: true,
    props: { record: null },
    components: [
        { type: 'input', cap: 'Name', value: '{{record.name}}' },
        {
            type: 'button',
            cap: 'Rename',
            on: {
                click() {
                    this.shared.record.name = 'Renamed';
                }
            }
        },
        {
            type: 'button',
            cap: 'Replace record',
            on: {
                click() {
                    this.shared.record = { name: 'Replacement' };
                }
            }
        }
    ]
});
export default {
    type: 'container',
    vars: { left: { name: 'Left' }, right: { name: 'Right' } },
    components: [
        { type: 'recordEditor', props: { record: '{{left}}' } },
        { type: 'recordEditor', props: { record: '{{right}}' } },
        { type: 'label', cap: '{{left.name}} + " / " + {{right.name}}' }
    ]
};
```

第一个编辑器仅修改 `left`，第二个仅修改 `right`。后代组件通过 `this.shared.record` 访问最近的 `share: true` 归属者。通过调用方的模型 API 替换 `left` 同样会更新对应编辑器；经由别名进行不可变替换也同样有效。CC 保持稳定的内部名称，不依赖调用方的 `vars` 命名。创建嵌套模型作用域是另一项隔离决策，并非共享调用方记录的前提。字面量原始值 props 仍是可写局部值，但仅对其赋值不会发布响应式更新。关于命名冲突、派生值与字面量数据边界，请参阅 [prop 值分类与时机](./jaml-format.zh.md#props)。

### CC 状态所有权

<a id="cc-state-ownership"></a>

CC 不应自行定义 `vars`，也不应直接引用调用方未来可能使用的 `vars` 名称。已注册的 CC 拥有稳定的内部 prop 名称；由各个调用方决定将这些 prop 别名映射到哪些外层 `vars`。

请使用 `props` 声明 CC 的公开输入与局部状态句柄：

-   字面量配置：`props: { step: 2 }`
-   响应式别名：`props: { count: '{{firstCount}}' }`

当嵌套子组件需要读写 CC 根节点的 props 时，在 CC 根节点上设置 `share: true`，并在子组件钩子中通过 `this.shared` 访问。这可让事件处理器面向 CC 自身契约，而非耦合到根模型的 `vars`。

定义在共享根节点上的方法会通过其 `methods` 字典暴露。子组件可以调用 `this.shared.methods.methodName()` 来触发最近共享祖先节点上的方法。不冲突的方法名也会直接挂载为快捷方式，因此 `this.shared.methodName()` 同样可用。

```javascript jaml-playground
jaml.register('counterControl', {
    type: 'wrapper',
    share: true,
    props: {
        count: 0,
        step: 1
    },
    methods: {
        increment() {
            this.count += this.step;
        }
    },
    styles: ['layout.autoalign'],
    components: [
        {
            type: 'input-number',
            cap: 'Count',
            value: '{{count}}',
            step: '{{step}}'
        },
        {
            type: 'button',
            cap: '+',
            onclick: function () {
                this.shared.methods.increment();
            }
        }
    ]
});

export default {
    type: 'container',
    vars: {
        firstCount: 1,
        secondCount: 10
    },
    components: [
        {
            type: 'counterControl',
            props: {
                count: '{{firstCount}}',
                step: 1
            }
        },
        {
            type: 'counterControl',
            props: {
                count: '{{secondCount}}',
                step: 5
            }
        }
    ]
};
```

在子按钮中，`this.shared.methods.increment()` 调用了最近共享 CC 根节点的 `increment` 方法。由于 `increment` 不与既有元素成员冲突，直接别名 `this.shared.increment()` 同样可用。该方法写入根节点的 `count` prop；因为调用方传入了 `count: '{{firstCount}}'`，该写入会同步更新 `vars.firstCount`。请避免在 CC 子组件内使用 `this.vars.count`——`this.vars` 指向根模型 vars 代理，会使 CC 与具体的外层变量名产生耦合。

如果某个 prop 名称与内置元素属性冲突，请显式通过 `this.shared.props.count` 访问，而不要使用快捷属性。

### CC Definition

<a id="cc-definitions"></a>

面向组件库编写场景，`jaml.register()` 也接受完整的 CC Definition 对象。它会以原子方式注册组件主体及其具名样式变体，并返回一个可释放的注册句柄。JavaScript 默认导出也可由 `jam.renderFromString()` 自动识别并渲染为变体预览。

```typescript
type CCDefinition = {
    type: string;
    desc: string;
    showType: 'indicator' | 'table' | 'chart' | 'list' | 'menu' | 'layout';
    size: [number, number];
    variants: CCVariant[];
    jaml: BaseComponentOption;
    props: Dictionary;
    mocks: Dictionary;
    tag?: string;
    number?: number;
    propsDesc?: Dictionary[];
};
```

| 字段                         | 说明                                            |
| ---------------------------- | ----------------------------------------------- |
| `type`                       | 不含下划线的 camelCase 已注册组件名             |
| `desc`                       | 面向阅读者的组件说明                            |
| `showType`                   | 预览分类                                        |
| `size`                       | 默认预览尺寸，以正数 `[columns, rows]` 系数表示 |
| `variants`                   | 非空的具名呈现变体数组                          |
| `jaml`                       | 注册在 `type` 下的组件主体                      |
| `props`                      | 声明的公开 prop 结构及预览使用的默认值          |
| `mocks`                      | 预览使用的默认示例可变数据                      |
| `tag`、`number`、`propsDesc` | 可选的目录元数据                                |

每个变体必须提供 `name`，并可提供 `desc`、`size`、`styles`、`descStyles`、`props` 与 `mocks`。在预览中，变体 `props` 会合并覆盖定义默认值，而变体 `mocks` 会替换默认预览 mocks，并在渲染预览实例时作为 JAML 的 `vars` 传入。实际调用已注册组件时，调用方仍传入各自的运行时 `props` 与 `vars`。当多变体定义包含名为 `basic` 的变体时，其样式会作为共享样式层生效，并且不会作为单独的预览选项展示。旧版顶层 `styles` 字段（已改为 `variants`）以及顶层或变体内的 `vars` 字段（已改为 `mocks`）均已失效；原生 JAML 样式描述符仍放在各变体的 `styles` 字段中，嵌套 JAML 的模型状态仍使用 `vars`。

注册过程会为组件根节点添加 `jam-cc` 与 `jam-cc-type-[showType]` 类，开启 `share`，并在未提供根节点 ref 时默认使用 `ref: 'cc'`。这使得嵌套事件处理器可以通过 `this.shared` 访问稳定的组件契约。

```javascript
const definition = {
    type: 'outputCard',
    desc: 'Output indicator',
    showType: 'indicator',
    size: [2, 1],
    variants: [
        {
            name: 'basic',
            styles: ['size.fullsize']
        },
        {
            name: 'warning',
            desc: 'Warning',
            styles: ['border.primary'],
            props: { color: 'warning' }
        }
    ],
    jaml: {
        type: 'card',
        components: [jaml.cc.title(), jaml.cc.indicator()]
    },
    props: {
        title: 'Output',
        unit: 'MW',
        color: 'primary',
        data: { id: 'output', value: 86 },
        overwrite: {}
    },
    mocks: {}
};

const registration = jaml.register(definition);
// registration.dispose() restores the registration that preceded this one.
```

### 在 CC 中选择样式方式

<a id="choose-styles-inside-a-cc"></a>

请根据选择器复杂度与复用需求，在[行内 CSS、局部规则与共享 CC 样式](../Styles/styles.zh.md#choose-inline-css-local-rules-or-shared-cc-styles)之间作出选择。CC 可以将简单声明保留为行内样式，将一次性状态/部件规则保留为局部样式。CC Definition 变体中的 `descStyles` 会自动走共享 `clazz` 注册路径；其普通 `styles` 则保持常规插件行为。对于简单的 `jaml.register(name, body)` 组件，如需共享重复使用的呈现配方，请显式使用 `Styles.clazz({ clazz, descStyles })`。

请保持每条共享配方稳定：同一类选择器的首次注册生效。业务/资源值应按实例绑定；当共享规则在不同实例上需要不同数值时，请使用实例级 CSS 变量。

### CC 构建器

<a id="cc-builders"></a>

`jaml.cc` 提供一组遵循约定式 CC 属性契约的小型构建器：

| 构建器                                                    | 输出                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| `jaml.cc.title(option?, classOrStyles?, jamlOption?)`     | 绑定到 `title`、`icon` 与 `overwrite` 的标题 `label`                 |
| `jaml.cc.subtitle(option?, classOrStyles?, jamlOption?)`  | 绑定到 `subtitle` 与 `overwrite` 的副标题 `label`                    |
| `jaml.cc.indicator(option?, classOrStyles?, jamlOption?)` | 绑定到 `data`、格式化字段、`unit`、`color` 与 `overwrite` 的指标元素 |

第一个参数可以是数字形式的 `dataDef` 索引，或包含 `dataDef`、`capType`、`valueType`、`hasCap`、`hasIcon`、`hasUnit` 的选项对象。第二个参数为字符串时追加类名，为数组时追加样式。末尾的 JAML 选项最后合并，可用于插槽、额外样式、事件处理器及其他组件参数。

`jam` 上还面向工具链与自定义宿主提供了一组底层辅助函数：

| 方法                                       | 用途                                           |
| ------------------------------------------ | ---------------------------------------------- |
| `jam.isCCDefinitionCandidate(value)`       | 内容优先识别：检查 `jaml` 以及任一 CC 标记字段 |
| `jam.getCCDefinitionIssues(value)`         | 返回结构化校验问题列表而不抛出异常             |
| `jam.validateCCDefinition(value)`          | 当严格 CC Definition 不合法时抛出异常          |
| `jam.isCCDefinition(value)`                | 校验完整的严格定义契约                         |
| `jam.prepareCCDefinition(value)`           | 规范化并编译定义但不执行注册                   |
| `jam.registerCCDefinition(value)`          | 注册组件与变体样式并返回可释放句柄             |
| `jam.buildCCPreview(registration)`         | 构建变体预览用的 JAML 选项                     |
| `jam.renderCCDefinition(container, value)` | 临时注册并渲染完整预览                         |

### 检视注册表

<a id="inspecting-the-registry"></a>

`jaml.registry` 是组件注册表的持有者。可使用它检视或以编程方式检查已注册项：

```javascript
lime.log(Object.keys(jaml.registry.registry)); // ['userCard', 'randomBadge', ...]
jaml.registry.has('userCard'); // → boolean
jaml.registry.entry('userCard'); // → current registered option or factory
```

`jaml.registry.unregister(name, option?)` 用于移除注册条目并返回是否实际移除了条目。当提供 `option` 时，仅在当前已注册值与该引用相同时才会移除，从而防止较旧的可释放句柄误删较新的替换注册。

---

### 内置已注册组件

<a id="built-in-registered-components"></a>

JAM-UI 内置了一组精简的组件注册表，其名称可直接作为 JAML 的 `type` 值使用。

| 类型                        | 说明                                                                             | Props                                                                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notifycntr`                | 通知容器，在构建前应用 `NutmegNotify.config()`                                   | —                                                                                                                                                                                                                       |
| `themebutton`、`themepanel` | [主题与配色方案面板](#theme-panel-composition-and-readiness)                     | —                                                                                                                                                                                                                       |
| `composablebuttons`         | 可组合仪表盘的工具栏操作按钮                                                     | `addPageModalPath`、`registerModalPath`                                                                                                                                                                                 |
| `breadcrumb`                | 基于最近已安装路由器或 `rambutan` 构建的路由面包屑                               | `separator`、`subpath`、`scoped`、`items`、`onactivate`                                                                                                                                                                 |
| `minimap`                   | [支持多项同时可见的有序导航轨](#minimap-navigation)                              | `items`、`orientation`、`tickAlign`、尺寸与回调                                                                                                                                                                         |
| `mindnode`                  | [交互式思维导图包装组件](#mind-map-builder)（亦可通过 `jaml.mindmap(...)` 构建） | 顶层选项（非 `props`）：`data`/`value`、`direction`、`alignLevels`、`path`、`editable`、`draggable`、`panZoom`、`toolbar`、`hoverToolbar`、`grid`、`fitOnMount`、`onReady`、`onSelect`、`onChange`、`onDirectionChange` |
| `dropdown`                  | 基于标签的多选控件，通过 `jam.dropDown()` 打开复选框菜单；支持可选实时筛选       | `value`、`data`、`searchable`、`searchPlaceholder`、`optionTextPolicy`、`disabled`、`readOnly`、`ariaLabel`、`onchange`                                                                                                 |
| `combobox`                  | 由输入框风格按钮触发器、`input-search` 与 `radio` 选项组合而成的可搜索单选下拉框 | `value`、`data`、`placeholder`、`searchPlaceholder`、`searchable`、`optionTextPolicy`、`disabled`、`readOnly`、`ariaLabel`、`onchange`                                                                                  |

与上方通过 `props` 配置的组件不同，`mindnode` 直接从组件配置的顶层字段读取参数（`{ type: 'mindnode', data, direction, ... }`），而不会读取嵌套在 `props` 中的字段。`combobox` 与 `dropdown` 的 `props` 均支持响应式 `{{...}}` 绑定（`value` 为双向绑定）或普通字面量值，且相邻实例之间不会冲突。`optionTextPolicy` 默认为 `'trusted'`；当选项文本来自不可信或用户输入数据时，请传入 `'literal'`。在 `combobox` 上，外层 `cap` 会通过 `aria-labelledby` 为触发按钮提供无障碍名称；当未渲染可见 `cap` 时，可通过 `props.ariaLabel` 覆写该无障碍名称。

**可用性：**`combobox` 与可搜索 `dropdown` 需要包含这些 CC 的运行时。较旧的构建包可能未注册 `combobox` 或 `dropdown` 的 `searchable` 属性；仅凭包版本号不足以判定是否支持。

#### 响应式自定义组件 `setters`

<a id="reactive-custom-component-setters"></a>

已注册的组件配置（或任意 JAML 组件定义）均可声明顶层 `setters` 映射，在渲染出的元素上暴露扁平、响应式的根级参数：

```javascript
jaml.register('statusTile', {
    type: 'indicator-number',
    badge: 'READY',
    setters: {
        badge(value, prevValue) {
            this.connected.run(() => {
                const _current = this.badge;
                this.applyStylesSync('status-tile-badge', _current ? [`layer.ribbon.corner(${_current})`] : []);
            });
        }
    }
});
```

每个条目可以是 `(value, prevValue) => void` 或 `{ get?(), set(value, prevValue) }`，调用时 `this` 指向渲染元素。由于 `setters` 位于 JAML 层，`{{...}}` 响应式绑定（含计算表达式与动态主题模板）、`jaml.res()`/`jaml.pre()`、`*URL` 后缀异步加载（`badgeURL`）以及 `el.<key>` 属性读写对**任意** `HTMLElement`（包括 `vanilla-*` 元素）均通用；在 Jam-UI 元素上，setter 键还会进一步接入基于 `getParam(key)` 的 `states` / `valueStates` 快照与回滚、`el.setParams(...)` 以及 `jam-*` 属性反射。setter 键**严禁**与保留控制键（明确包含 `variant`）、组件成员、事件/后缀模式（`on*`、`*Styles`、`*Plugins`、`*URL`）或元素及其 `agent` 上已有的属性冲突。

#### 内置 `zest*` L2 CC

<a id="built-in-zest-l2-ccs"></a>

JAM-UI 在 `jaml.registry` 中内置了 32 个驼峰命名的 `zest*` L2 自定义组件，用于紧凑的便当盒仪表盘、图表、表格、对话式交互流与 Keynote 幻灯片。CC 的 `type` 仅表示纯粹的组件身份——切勿在 `type` 字符串中书写 `(...)` 调用参数。真实的底层元素子类型使用 `<ccBase>-<subType>`（如 `zestKpi-percent`、`zestDelta-number`、`zestChoices-checkbox`、`zestFigure-percent`），视觉变体使用原生 `variant`，元素自有选项使用原生参数（`color`、`lang`、`folded`、`slot`），CC 专属扁平选项则使用响应式 `setters`（`ribbon`、`stamp`、`tier`、`better`、`multi`、`barMode`、`dualAxis`、`leftUnit`、`rightUnit`、`top`、`rankOrder`、`legendWidth`、`itemWidth`、`backdropHeight`、`endDot`、`heading`、`surface`、`desc`、`prose`、`badge`、`avatar`、`avatarSize`、`iconSize`、`tags`、`tone`、`highlight`、`compact`、`watermark`、`rule`、`note`、`quote`、`mark`、`author`、`source`、`marker`、`dividers`、`shape`、`reverse`）。调用方 `style`/`styles` 会平滑叠加，JAMLL `| ` 数据行会自动推断底层集合类型，`jaml.<cc>(...)` / `jaml.<cc>.<subType>(...)` 快捷构建器亦可正常使用（例如 `jaml.zestKpi('MRR', 48200)`、`jaml.zestKpi.percent('On time', 0.94)`）。

| 类型（`jaml.registry`） | 默认原生 `type`                | 允许的 `-subType`                          | 原生 `variant` / 参数与响应式 `setters`                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zestBento`             | `container`                    | —                                          | 响应式便当盒容器（`layout.autoalign`、`group.bento`）；`variant: 'stack'` 切换为全宽单列 `minmax(0,1fr)` 堆叠并置顶换行子项标题                                                                                                                                                                                  |
| `zestKpi`               | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | KPI 指标磁贴（`indicator.trailingIcon`、`indicator.vertical`、`indicator.lefted`、`value.major()`、`cap.main(0.75)`、`value.grouped`、`l` 内边距）；`variant: 'neutral'` 将数值从主色切换为中性前景色                                                                                                            |
| `zestSub`               | `label`（`layer`）             | —                                          | 指标辅助说明行（`['indicator.sub', 'cap.sub']`）；`variant: 'above'` 将说明行置于标题与数值之间                                                                                                                                                                                                                  |
| `zestDelta`             | `indicator-percent`（`layer`） | `-number`、`-text`、`-default`、`-percent` | 带符号与方向箭头的增减胶囊（`indicator.delta`、`color.stateMap(good:success;bad:error)`）；setter `better: 'up' \| 'down' \| 'lower'`（默认 `'up'`）动态翻转 `good`/`bad` 阈值；带单位差值使用 `zestDelta-number`                                                                                                |
| `zestVerdict`           | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 带印章空间的门禁/审批结论卡片（`min-width:15rem;min-height:9.5rem;align-content:end;overflow:visible`）；搭配原生 `color`（`'success'`、`'error'`、`'warn'`）与 setter `stamp`（字符串或 `{ content, tilt, ... }`）                                                                                              |
| `zestNote`              | `label`（`layer`）             | —                                          | 图表顶部结论摘要（`style: { order: -1 }`、`cap.sub(0.75)`，默认居中自动换行）；`variant: 'left' \| 'right'` 同步对齐容器与换行文本                                                                                                                                                                               |
| `zestTrend`             | `chart-line`                   | —                                          | 标准全宽 `16rem` 折线趋势图（`variant: 'standard'`），默认启用渐变面积与拐点标记；setters `multi: true`（`echarts.legend` + 拐点标记）、`dualAxis: true`、`leftUnit` 与 `rightUnit`（`echarts.axis.dual`）                                                                                                                                    |
| `zestBars`              | `chart-bar`                    | —                                          | 标准全宽 `16rem` 柱状图（`variant: 'standard'`）；setters `barMode: 'grouped' \| 'stack' \| 'stacked' \| 'leader'`（默认 `'grouped'`）、`dualAxis: true`、`leftUnit` 与 `rightUnit`（`echarts.axis.dual`）                                                                                                                                         |
| `zestRank`              | `chart-bar`                    | —                                          | 标准全宽 `16rem` 水平基准排名图（`variant: 'standard'`、`echarts.bar.benchmark`）；setters `top`（如 `top: 3` 为前三根柱条应用金/银/铜配色）与 `rankOrder: 'asc' \| 'desc'`（默认 `'asc'`；`'desc'` 反转 Y 类目轴使首行居顶）                                                                                                                    |
| `zestRing`              | `chart-pie`                    | —                                          | 标准全宽 `16rem` 环形占比图（`variant: 'standard'`、`echarts.pie.ring`、`innerR:45%;outerR:68%;cX:30%`），可搭配右侧 `zestLegend` 图层                                                                                                                                                                           |
| `zestLegend`            | `container`（`layer`）         | —                                          | 环形图右侧停靠的图例列（`indicator.inline`、`value.color.primary`、不换行数值，默认 `12rem`、`maxWidth: '48%'`）；setter `legendWidth`（如 `legendWidth: '14rem'`）调整宽度                                                                                                                                      |
| `zestTable`             | `table`                        | —                                          | 标准全宽表格（`variant: 'standard'`、`['table.stretchrow', 'table.xscrollable']`），将斑马纹、网格线、表头与悬停标记交由当前主题托管；`variant: 'presentation'` 提供幻灯片专用水平线表格、随列对齐表头与 `pill: true` 语义状态列                                                                                                               |
| `zestCallout`           | `label`                        | —                                          | 全宽语义提示横幅（默认 `color: 'info'`）；使用原生 `color` 设置 `'info'`、`'success'`、`'warn'` 或 `'error'`                                                                                                                                                                                                     |
| `zestKv`                | `container`                    | —                                          | 全宽对齐的键值事实列表（`stylize: 'item'`，响应式键列与左对齐换行值列、细分隔线，窄容器 `<= 20rem` 自动纵向堆叠）；可选 setter `itemWidth`（如 `itemWidth: '15rem'`）限制行宽；数值型事实用 `indicator-number`/`indicator-percent`，文本或标识类值用 `indicator`                                                 |
| `zestHero`              | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 居中焦点大号指标（`indicator.bigicon`）；`variant: 'neutral'` 将数值从主色切换为中性前景色                                                                                                                                                                                                                       |
| `zestStat`              | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 独立大图标指标（`indicator.bigicon`）；`variant: 'neutral'` 将数值从主色切换为中性前景色                                                                                                                                                                                                                         |
| `zestPick`              | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 带 `layer.ribbon.corner` 推荐角标的中性对比卡片（`min-height:9rem`、`5.625rem` 避让尺寸）；setter `ribbon`（默认 `'TOP PICK'`，9–12 字符如 `'RECOMMENDED'`/`'BEST VALUE'` 自动缩放，亦支持 `{ label, onclick }`）                                                                                                |
| `zestMedal`             | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 带倾斜 `layer.ribbon.medal` 奖牌装饰的领奖台卡片；setter `tier`（默认 `'gold'`，支持 `'silver'`、`'bronze'` 或配置对象）；支持 `variant: 'neutral'`                                                                                                                                                              |
| `zestChips`             | `tags`                         | —                                          | 隐藏计数的胶囊标签组（`showCount: false`、`['tags.chip']`）；置于指标卡片内时设置原生 `slot: 'layer'` 即可自动按辅助行排布。仅展示 `tuple[0]`（`["Label","val"]` → `"Label"`），键值对请改用 `zestKv` 或 `zestTable`                                                                                             |
| `zestForm`              | `container`                    | —                                          | 适配窄容器的单列响应式表单（`stylize: 'form'`、`minmax(0,1fr)` 网格、`gap:m`、置顶换行标题）                                                                                                                                                                                                                     |
| `zestPills`             | `container`                    | —                                          | 左对齐自动换行的胶囊按钮操作行（`layout.flex(wrap:wrap)`、`childStyles: ['button.pill']`）                                                                                                                                                                                                                       |
| `zestTabs`              | `buttongroup-ghostradio`       | —                                          | 嵌入式分段页签切换条（`['check.accent(track:true)', 'hover.shade']`，轨道贴合页签宽度而不强制 `width: '100%'`），同级面板配合 `showIf: '{{tab}} === "..."'` 切换显隐                                                                                                                                             |
| `zestFold`              | `wrapper-foldable`             | —                                          | 全宽纵向可折叠面板（默认 `folded: true`）；设置原生 `folded: false` 即可默认展开                                                                                                                                                                                                                                 |
| `zestChoices`           | `options-radio`                | `-checkbox`、`-radio`                      | 适配窄宽度的纵向换行选项组；`zestChoices-checkbox` 切换为 `options-checkbox`                                                                                                                                                                                                                                     |
| `zestTodo`              | `list-todo`                    | —                                          | 圆形勾选框交互清单（`['options.disc']`）                                                                                                                                                                                                                                                                         |
| `zestCode`              | `input-code`                   | —                                          | 全宽只读代码或差异查看器（`readOnly: true`）；通过原生 `lang` 指定语言（`'diff'`、`'ts'`、`'js'`、`'json'`、`'sql'` 等）                                                                                                                                                                                         |
| `zestSparkline`         | `chart-line`（`layer`）        | —                                          | 开箱即用的 KPI 背景迷你趋势图（`52%` 底部区域，存在 `zestDelta`/`zestSub` 时自动预留避让空间、渐变面积、左侧渐隐与发光尾点）；setter `backdropHeight` 与 `endDot`（布尔值，默认 `true`）                                                                                                                         |
| `zestTile`              | `card`                         | —                                          | 仪表盘与幻灯片共用的特性/支柱卡片（`icon.solid`、柔色图标徽章）；使用原生 `icon` 与 `cap`（或 `heading`），配 setters `surface: 'card' \| 'hairline' \| 'rail' \| 'accent'`、`desc`/`prose`、`badge`、`avatar` + `avatarSize: 'sm' \| 'md' \| 'lg'`、`iconSize: 'sm' \| 'md' \| 'lg'`、`tags`、`tone`、`highlight: true`、`compact: true` 与 `watermark: true` |
| `zestFigure`            | `indicator-number`             | `-percent`、`-number`、`-text`、`-default` | 顶部/左侧细线大号数字与标题指标块；setters `tone`、`rule: 'top' \| 'left' \| 'none'` 与 `note`（底部等宽注释）                                                                                                                                                                                                                                     |
| `zestQuote`             | `card`                         | —                                          | 编排引语块；setters `quote`（`cap` 别名）、`mark: 'auto' \| 'rail' \| 'none'`（自动中英文引号或竖向色条）、`author`、`source` 与 `tone`                                                                                                                                                                                                            |
| `zestList`              | `list`                         | —                                          | 编排要点列表，接收原生 JSON 数据行（`id`、`name`、`detail`、`tag`）；setters `marker: 'slash' \| 'dash' \| 'index' \| 'check' \| 'cross' \| 'none'`、`tone` 与 `dividers: true`，支持 `variant: 'fade' \| 'compact'`                                                                                                                               |
| `zestBands`             | `list`                         | —                                          | 渐进层级横带，接收原生 JSON 数据行（`id`、`name`、`detail`、`tag`）；setters `shape: 'stack' \| 'pyramid' \| 'funnel'`、`tone` 与 `reverse: true`                                                                                                                                                                                                  |

```javascript jaml-playground
export default {
    type: 'wrapper',
    vars: {
        provider: 'deepseek',
        scopes: ['read']
    },
    styles: ['layout.autoalign'],
    components: [
        { type: 'breadcrumb', props: { separator: '/', scoped: false } },
        {
            type: 'combobox',
            cap: 'Provider',
            props: {
                value: '{{provider}}',
                data: [
                    { name: 'DeepSeek', value: 'deepseek' },
                    { name: 'OpenAI', value: 'openai', group: 'External' },
                    { name: 'Anthropic', value: 'anthropic', group: 'External' }
                ],
                optionTextPolicy: 'literal',
                searchPlaceholder: 'Search providers…'
            }
        },
        {
            type: 'dropdown',
            cap: 'Permissions',
            props: {
                value: '{{scopes}}',
                searchable: true,
                optionTextPolicy: 'literal',
                data: [
                    { name: 'Read', value: 'read' },
                    { name: 'Write', value: 'write' }
                ]
            }
        }
    ]
};
```

---

### 缩略图导航（Minimap）

<a id="minimap-navigation"></a>

`type: 'minimap'` 渲染一条紧凑的键控导航轨，支持按指针距离放大（鱼眼效果）及可选浮动预览，并支持纵向与横向布局。适用于总览大量有序条目（含多条同时可见的场景）；若展示层级路径，请改用面包屑组件。

**可用性：**需要包含 `minimap` CC 的运行时。较旧的构建包可能未注册该类型；仅凭包版本号不足以判定是否支持。

调用方负责条目数据、标识、视口观测、导航跳转与持久化。每条记录需提供唯一的 `key`、用作无障碍名称的 `label` 以及布尔值 `visible`。允许多个条目同时 `visible: true`——它表示视口可见状态，而非单选状态。其余附加字段会原样透传给回调函数。该 CC 不会自动扫描文档章节，也不会自动监测其可见性。

**键编码：**`key` 会参与原生循环绑定路径解析。切勿直接把原始序列化的复合 ID（如 `JSON.stringify([sessionId, rowId])`）用作 `key`：方括号会被解析为路径语法，可能导致刻度已渲染，但条目字段、标签与可见性均无法解析。请使用稳定的路径安全键；对于任意外部 ID，请采用[键控循环指南](./jaml-format.zh.md#buildfor)中的定宽 UTF-16 编码方案。请始终对完整的复合标识执行一致编码，并将原始 ID 保留为独立条目字段供导航使用。编码必须保持唯一性，而不能将标点符号简单替换为公共分隔符。

| Prop            | 默认值       | 契约                                                                                                                                                                 |
| --------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`         | `[]`         | 有序的键控条目记录数组。                                                                                                                                             |
| `orientation`   | `'vertical'` | `'vertical'` 或 `'horizontal'`。                                                                                                                                     |
| `tickAlign`     | `'start'`    | `'start'`、`'center'` 或 `'end'`。纵向导航轨中 `start` 为左、`end` 为右；横向导航轨中 `start` 为上、`end` 为下。独立于整条导航轨的对齐方式，控制刻度位置与放大基点。 |
| `tickLength`    | `0.5`        | 静止状态刻度长度（rem）。                                                                                                                                            |
| `tickThickness` | `0.125`      | 刻度粗细（rem）。                                                                                                                                                    |
| `tickRadius`    | `0.03125`    | 圆角半径（rem）。                                                                                                                                                    |
| `spacing`       | `0.75`       | 刻度命中区域步距（rem）：纵向为高度，横向为宽度。                                                                                                                    |
| `fisheyeRadius` | `3.5`        | 指针影响半径（rem）。                                                                                                                                                |
| `fisheyeScale`  | `4`          | 最大长度放大倍数；设为 `1` 可关闭放大效果。                                                                                                                          |
| `getTip`        | `null`       | `(item, index, tick) => content`；提供函数时启用预览。返回原生浮动提示支持的内容。                                                                                   |
| `tipOptions`    | `null`       | 原生浮动提示的定位与选项覆写；导航轨保留其委托刻度选择器与内容回调。                                                                                                 |
| `onhover`       | `null`       | 指针进入刻度时触发 `(item, index, tick, event)`；离开悬停时传入 `null` 调用。                                                                                        |
| `onactivate`    | `null`       | 激活刻度时触发 `(item, index, tick, event)`；由调用方执行导航。                                                                                                      |

以上输入均通过 `props` 传入。所有数值尺寸均为 **rem 值**，而非像素值。绑定输入时请使用互不冲突的调用方别名，例如 `items: '{{sections}}'` 与 `tickAlign: '{{railAlignment}}'`。回调函数会显式接收 `tick` 参数，请勿假设回调内的 `this` 指向元素。

```javascript jaml-playground
export default {
    type: 'wrapper',
    vars: {
        sections: [
            { key: 'overview', label: 'Overview', visible: true },
            { key: 'details', label: 'Details', visible: true },
            { key: 'references', label: 'References', visible: false }
        ]
    },
    styles: ['css(display:flex;flex-direction:column;align-items:center;gap:1rem)'],
    components: [
        {
            type: 'label',
            cap: 'Hover for a preview. Two sections are marked visible.'
        },
        {
            type: 'minimap',
            props: {
                items: '{{sections}}',
                orientation: 'horizontal',
                tickAlign: 'center',
                getTip(item) {
                    const _content = document.createElement('div');
                    _content.textContent = item.label;
                    return _content;
                }
            }
        }
    ]
};
```

上述示例显式给出了可见性。在实际应用中，应依据内容视口更新各条目的 `visible`，并针对调用方的导航目标实现 `onactivate`。例如在对话总览场景下，调用方可为每条用户消息提供一条记录；这种映射并未内置在 CC 中。书签控件与持久化同样属于调用方构建的预览内容与数据，而非导航轨本身。

**布局与外观：**父容器负责整条导航轨的定位与居中。若需将横向导航轨放在内容下方，可在纵向列布局中将其置于内容之后。刻度放大仅改变视觉刻度线，按钮命中区域保持固定。指针更新按 50ms 节流，配合 80ms 的 `transform` 过渡；颜色与透明度过渡时长为 150ms。当前的节流策略可能会略过时间窗口内的最后一次指针更新，因此放大位置可能会停留在上一次被接受的位置，直至指针再次移动。

CSS 自定义属性 `--jam-minimap-color` 与 `--jam-minimap-visible-color` 分别覆盖普通刻度与可见刻度的颜色，默认使用主题前景令牌。在 `type: 'minimap'` 上，可通过 `props.tipOptions` 自定义原生浮动提示，并通过 `childStyles` 附加刻度样式。

**预览所有权：**每条导航轨共用一个位于 `body` 边界内的原生浮动提示，支持自动翻转与边界约束。纵向默认定位为右/上，横向默认定位为下/左。`tipOptions` 可覆写原生定位选项；导航轨保留其委托刻度选择器与内容回调。移入预览浮层的交互由原生弹窗行为接管。滚动导航轨会重置放大状态与提示挂载；卸载时会将其释放。该 CC 未实现额外的方向键导航模型。

**隐藏路由：**隐藏导航轨或其父节点并不会卸载它，因此不会自动释放已打开的 `body` 归属预览。当路由切换隐藏视图时，请在视图非活动期间将 `getTip` 绑定为 `null`。`getTip` 变更会重置原生提示挂载并关闭先前的预览；待视图重新激活时再恢复回调。这同样可以处理键盘或浏览器后退导航未触发 `pointerleave` 事件的情况。例如，以下 prop 片段假定已存在响应式 `route` 值及调用方提供的 `makePreview` 回调：

```javascript
getTip: jaml.var('route', (route) => (route === 'chat' ? makePreview : null));
```

---

### 面包屑导航（Breadcrumb）

<a id="breadcrumb-navigation"></a>

`type: 'breadcrumb'` 是内置 CC。请根据现有的导航归属方式选择对应模式：

| Prop         | 默认值  | 契约                                                                                       |
| ------------ | ------- | ------------------------------------------------------------------------------------------ |
| `separator`  | `'/'`   | 取传入值的首个 Unicode 字符；空值回退为 `/`。                                              |
| `subpath`    | `''`    | 仅路由模式：从匹配的规范化路由路径开始展示。未匹配到时保留完整链路。                       |
| `scoped`     | `false` | 仅路由模式：为 `true` 时排除已匹配的 `subpath` 自身节点。                                  |
| `items`      | `null`  | 更新版开发运行时：有序的显式条目数组；`[]` 渲染空路径，`null`/`undefined` 回退为路由模式。 |
| `onactivate` | `null`  | 显式模式回调 `(key) => void`；导航跳转与权限校验归应用自身负责。                           |

**路由模式**从最近的已安装路由器读取当前活动路由链，若未找到则回退到 `rambutan`。点击某一级面包屑会打开原生的同级路由选项菜单，选中后调用 `switchTo`；隐藏的路由选项会被排除。路由标签依次取标题、名称、路径，最后回退为 `Home`。路由元数据遵循编排标题/选项约定，并非外部文本安全边界。默认刷新订阅监听全局路由通知；组合局部路由器时请单独核验其刷新行为。请参阅[路由数据](../Plugins/router.zh.md)。

**显式模式**适用于由应用自主管理的路径，例如「工作区 → 父对话 → 当前对话」或「设置 → 插件」。每条记录包含唯一的非空字符串 `key`、字符串 `label` 以及可选的布尔值 `current`。`key` 是不透明的回调标识符，既不是路由 URL 也不是 DOM ID。当前项渲染为带 `aria-current="page"` 的不可点击标签；其余项渲染为原生键盘可访问按钮。`label` 按纯字面量文本渲染，包括类标签标记与形似绑定的花括号。显式模式不创建路由状态、主页图标或同级下拉菜单。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { breadcrumbItems: [] },
    components: [
        {
            type: 'breadcrumb',
            attrs: { role: 'navigation', 'aria-label': 'Workspace path' },
            props: {
                items: '{{breadcrumbItems}}',
                onactivate(key) {
                    console.log('Open breadcrumb item', key);
                }
            }
        }
    ],
    onmount() {
        this.model.vars.breadcrumbItems = [
            { key: 'workspace:1', label: 'Workspace' },
            { key: 'chat:2', label: '<Current chat>', current: true }
        ];
    }
};
```

请将外部条目存放在运行时模型数据中，并在受信任定义构造完成后再赋值，切勿拼接到 JAML 源码中。为 `items` prop 别名选用独立的模型变量名（如 `breadcrumbItems`）。更新路径时请替换整个数组；就地修改数组不属于更新契约。`key` 保持的是操作标识，而非子 DOM 节点复用标识：重新渲染会替换子节点。替换到达 prop 后或组件销毁后，被保留的旧按钮将无法再触发激活；模型发布与绑定稳定均为异步过程。无效的条目结构或重复 `key` 属于契约错误。`subpath` 与 `scoped` 不会过滤显式条目。应用导航后的焦点恢复仍由应用所有者负责。

显式模式需要更新版开发运行时；带有相同框架版本号的旧构建包可能仅支持路由模式。采用前请核验实际交付的运行时包。

---

### `jaml.registerUsage()` — 自定义用法

<a id="jamlregisterusage--custom-usages"></a>

以名称注册一个可复用的动作或呈现预设。组件通过 `usage` 键应用它。一个 usage 本质上是部分组件选项——可定义默认 `type`（使调用方及 JAMLL `|` 数据行可省略 `type`）、事件处理器（`onclick`、`onmount`）、元素参数、`styles`、`watchers`、`autoState` 以及嵌套 `components`。

```typescript signature
// Signature
jaml.registerUsage(name: string, option: Dictionary | ((...args: any[]) => Dictionary))
```

```javascript jaml-playground
// Register a custom usage
jaml.registerUsage('confirmReset', {
    onclick() {
        const confirmed = confirm('Are you sure?');
        if (confirmed) this.model.resetAll();
    }
});

// Use it
export default {
    type: 'wrapper',
    components: [
        { type: 'input', cap: 'Name', defaultValue: 'John' },
        { type: 'button', cap: 'Reset', usage: 'confirmReset' }
    ]
};
```

与已注册组件类似，usage 也可以是接受参数的**函数**：

```javascript
jaml.registerUsage('notify', (msg, level = 'info') => ({
    onclick() {
        nutmeg[level](msg);
    }
}));
```

**内置用法：**

| 值                                  | 效果                                                                                                                                                                                                                   |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"reset"`                           | 调用 `model.resetAll()` — 将所有输入项重置为 `defaultValue`                                                                                                                                                            |
| `"clear"`                           | 调用 `model.clearAll()` — 将所有输入项清空为 `null`                                                                                                                                                                    |
| `"cancel"`                          | 关闭最近的 `.jam-closable` 祖先节点                                                                                                                                                                                    |
| `"dateBadge(year?)"`                | 将类日期值格式化为日期标题加 `HH:mm:ss`；无效值渲染为空。`year` 可为 `true`、`false` 或 `'auto'`                                                                                                                       |
| `"backdropChart(height?,opacity?)"` | 将 `components` 中的图表（`slot: 'layer'`，默认 `chart-line`）转为无外框底图，锚定在宿主卡片背后                                                                                                                       |
| `"sparkline(height?,endDot?)"`      | 开箱即用的 KPI 背景迷你趋势图（`slot: 'layer'` 中的 `chart-line`），底部占 `52%` 高度（存在 `zestDelta`/`zestSub` 时自动预留底部避让空间）、平滑渐变面积、左侧渐隐及发光尾点（亦可使用 L2 CC `type: 'zestSparkline'`） |

**检视用法注册表：**

```javascript
jaml.usageRegistry.has('reset'); // → boolean
Object.keys(jaml.usageRegistry.registry); // ['reset', 'clear', 'cancel', 'dateBadge', ...]
```

---

### `jaml.registerChart()` — 自定义图表

<a id="jamlregisterchart--custom-charts"></a>

以简短名称注册可复用的自定义 ECharts 图表预设或工厂。运行时可通过 `type: 'chart-<name>'`、带参数的 `type: 'chart-<name>(args)'` 或 `jaml.chart.<name>(...)` 使用。

```typescript signature
// Signature
jaml.registerChart(name: string, option: BaseComponentOption | ((...args: any[]) => BaseComponentOption))
```

-   **内置根类型：**注册条目默认使用 `type: 'chart-custom'`（也可指向其他 `chart-*` 基础类型）。内置 ECharts 图表类型（`bar`、`line`、`pie`、`scatter`、`radar`、`map`、`custom` 等）不可被覆盖。
-   **`data` 覆盖：**与数组型的 styles/watchers 不同，调用方传入的 `data` 或 `dataURL` 会**替换**已注册图表上的默认 `data`，而不会拼接数组。`styles`、`watchers`、`on`、`once` 与 `class` 仍按常规合并。
-   **官方 `CashewChart` 钩子：**直接在注册图表选项中使用 `prepare` 与 `renderItem`，既可保持系列声明式，又能与主题配方（`variant: 'standard'`、`name: 'shadow-target'`）配合工作。请参阅[自定义系列](../JAM-UI/chart.zh.md#custom-series-prepare-and-renderitem)。

```javascript jaml-playground
jaml.registerChart('pillMeter', ({ barHeight = '1.25rem' } = {}) => ({
    redrawOnResize: true,
    styles: [Styles.eopts({ tooltip: { trigger: 'item', confine: true }, series: { coordinateSystem: 'none' } })],
    prepare({ el, option, data, width, height }) {
        const rows = (option.dataset?.[0]?.source ?? data).slice(1);
        const max = Math.max(...rows.map((r) => Number(r[1]) || 0), 1);
        const barH = jam.convert2Px(barHeight, el);
        const padX = jam.rem(1);
        const labelW = jam.rem(5);
        const trackW = Math.max(0, width - padX * 2 - labelW - jam.rem(3));
        const rowGap = Math.max(barH + jam.rem(0.75), (height - jam.rem(1.5)) / Math.max(rows.length, 1));
        const startY = (height - rowGap * rows.length) / 2 + rowGap / 2;
        return { rows, max, barH, padX, labelW, trackW, rowGap, startY };
    },
    renderItem(params, _api, { el, option, state }) {
        const row = state?.rows?.[params.dataIndex];
        if (!row || state.trackW <= 0) return null;
        const value = Number(row[1]) || 0;
        const fill = option.color[params.dataIndex % option.color.length];
        const fg = getComputedStyle(el).getPropertyValue('--jam-color-fg-default').trim() || 'hsl(210 15% 20%)';
        const y = state.startY + params.dataIndex * state.rowGap;
        const x = state.padX + state.labelW;
        return {
            type: 'group',
            children: [
                { type: 'text', silent: true, style: { text: String(row[0]), x: state.padX, y, textAlign: 'left', textVerticalAlign: 'middle', fill: fg, fontSize: jam.rem(0.8125) } },
                { type: 'rect', name: 'shadow-target', shape: { x, y: y - state.barH / 2, width: Math.max(state.barH, (state.trackW * value) / state.max), height: state.barH, r: state.barH / 2 }, style: { fill } }
            ]
        };
    }
}));

export default {
    type: 'chart-pillMeter(barHeight:1.125rem)',
    cap: 'Feeder Load',
    variant: 'standard',
    styles: ['css(height:14rem;width:24rem)'],
    data: [
        ['Feeder', 'Load'],
        ['North', 84],
        ['Central', 62],
        ['South', 45]
    ]
};
```

**内置已注册图表：**

| 类型                  | 说明                                                                          | 参阅                                                                        |
| --------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `chart-bubble`        | 带居中自动对比度数值标签的紧凑比例气泡图                                      | [`chart-bubble`](../JAM-UI/chart.zh.md#built-in-chart-bubble)               |
| `chart-duvalTriangle` | IEC 60599 杜瓦尔三角形 1 型油中溶解气体故障分区图（`%CH4`、`%C2H4`、`%C2H2`） | [`chart-duvalTriangle`](../JAM-UI/chart.zh.md#built-in-chart-duvaltriangle) |

**检视与注销：**

```javascript
jaml.chartRegistry.has('duvalTriangle'); // → true
Object.keys(jaml.chartRegistry.registry); // ['bubble', 'duvalTriangle', ...]
jaml.chartRegistry.unregister('pillMeter'); // → boolean
```

---

### 结合动画使用 `jaml.bunch`

<a id="jamlbunch-with-animations"></a>

使用 `jaml.bunch()` 渲染数据数组，并为每一项附加入场动画、视差悬停与图层特效：

```javascript jaml-playground
jam.registerCustomColors({
    '220kv': 'hsl(300.00 100.00% 25.10%)',
    '110kv': 'hsl(353.14 85.37% 59.80%)',
    '35kv': 'hsl(60.00 100.00% 50.00%)',
    '10kv': 'hsl(3.03 47.41% 49.22%)'
});

export default jaml.wrapper(
    {
        styles: ['layout.autogrid(minHeight:15rem)', 'size.fullsize', 'css(padding:1rem;gap:1rem)'],
        vars: {
            items: [
                { name: '220kV', color: 'hsl(300.00 100.00% 25.10%)' },
                { name: '110kV', color: 'hsl(353.14 85.37% 59.80%)' },
                { name: '35kV', color: 'hsl(60.00 100.00% 50.00%)' },
                { name: '10kV', color: 'hsl(3.03 47.41% 49.22%)' }
            ]
        }
    },
    [
        jaml.bunch('items', (item, idx) => ({
            type: 'indicator',
            icon: ['🏭', '⚡', '💡', '🔧'][idx % 4],
            cap: jam.getColorName(item.color),
            value: item.name,
            unit: 'kV',
            color: item.name,
            styles: ['background.crystal', 'hover.parallax(inward:true)', 'layer.glare.light', 'animation.entry.zoom(scale:0.9;delay:random(0,400);duration:random(400,600))']
        }))
    ]
);
```

### 确认对话框构建器

<a id="confirmation-dialog-builder"></a>

使用 [`jaml.yesNoDialog(prompt, onYes?, onNo?, styles?, options?)`](../utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options) 构建完整的可编辑确认对话框。其可选字段 `yesCap` 与 `noCap` 用于配置操作按钮文案，无需依赖子组件位置。`jam.yesNoDialog` 保持同一可调用函数以兼容既有集成。构建器仅返回 JAML 定义；展示与关闭由调用方负责。

### 主题面板组合与就绪契约

<a id="theme-panel-composition-and-readiness"></a>

`jaml.themePanel(options)` 返回一份完整的可编辑 JAML 面板定义。请在主题就绪后调用它，并在构建前按需定制其样式或子组件。返回的定义默认以内联方式占满父容器可用宽度，并采用 `border-box` 盒模型；可用宽度归父容器管理。若需要标准的调色板按钮及其自带的延迟展开面板，请使用 `themebutton` CC。下游名称 `themepanel` 只是同一个触发按钮的别名，并不会返回可编辑面板；需要面板定义时请使用 `jaml.themePanel()`。

请在应用完成常规框架启动与主题就绪之后再构建该组合。对于此组合，请按[运行时就绪契约](../utils.zh.md#jamthemeready)等待 `jam.themeReady`。更新后的开发版入口会同步暴露该 Promise，并在文档加载中时于 `DOMContentLoaded` 启动初始化，或在文档已就绪时于微任务中启动初始化。较旧的构建包赋值较晚，在启动前 `await` 一个 `undefined` 并不会真正等待主题就绪。嵌入式应用应遵循其宿主的初始化契约。这是主题面板的前提条件，并非所有 CC 工厂都要求存在 DOM 或主题。

构建器默认设置 `build: true` 以便内联使用。以下可运行示例假设运行在 Playground 已初始化完成的运行时中：

```javascript jaml-playground
export default {
    type: 'container',
    components: [jaml.themePanel()]
};
```

面板读取并发布框架保存的主题偏好，包括 `jam-darkmode@milo`（`true`、`false` 或 `'auto'`）。请将其与应用中既有的偏好所有者集成；打开面板不应成为用第二套默认值覆盖已保存浅色/深色或跟随系统偏好的理由。请参阅[系统主题与已保存选择](../color.zh.md#system-theme-and-saved-choices)。整页挂载仍遵循[独立应用根节点](#standalone-application-root)；嵌入式表面保留其[宿主边界](#embedded-application-hosts)。

`popupEdgePadding` 用于在不暴露弹窗实例的前提下配置原生容器边距留白。对主题应用/重置确认弹窗可使用 `jaml.themePanel({ popupEdgePadding: '0.5rem' })`；`themebutton` 工厂同样接受该选项，并同时作用于其外层面板弹窗与这些确认弹窗。省略时保留原生 `bias / 2` 回退，传入 `0` 则明确表示零留白。该选项不改变锚点间距、关闭逻辑、焦点归属或模态 `confirmation` 分支。原生弹窗确认内容继承既有弹窗 CSS 宽度，不会强制 `width: auto` 或 `20rem` 宽度；调用方应在需要时显式选择自动宽度。外层 `themebutton` 面板保持其自身宽度契约。请参阅[弹窗间距与宽度](../JAM-UI/popup.zh.md#anchor-spacing-container-clearance-and-width)。此选项需要支持主题弹窗边距转发的运行时。

工厂还接受可选的 `confirmation` 对象，同时作用于主题切换与主题重置对话框。主题就绪后，可使用 `jaml.themePanel({ confirmation: { dimmer: true, blur: false } })` 启用遮罩变暗但不模糊的效果。它可与 `icons` 及 `iconStyles` 组合使用；请保留模态确认依赖的原生 `theme-config` 引用。传入 `confirmation` 即选择模态呈现；传入 `{}` 则使用默认幕布效果。确认时由面板负责应用已保存主题，取消时由面板恢复先前选项。共享呈现选项请参阅 [`jam.modalYesNo`](../utils.zh.md#jammodalyesnocontainer-prompt-onyes-onno-styles-option)。此选项需要支持确认配置转发的运行时。

在支持弹窗式主题确认的开发版运行时上，省略 `confirmation` 会使用带「Cancel」与「Proceed」的锚点弹窗。当其所属元素或任一祖先被隐藏、卸载或销毁时，待处理确认弹窗也会同步关闭。在点击 Proceed 之前当前主题保持选中状态；点击 Cancel、按 Escape 或点击外部都会关闭弹窗且不更改已保存主题。点击 Proceed 会触发既有的主题偏好写入与页面重载流程。对于支持确认转发但早于弹窗式确认的运行时，省略该选项时会使用带默认幕布效果的模态框。请核验目标运行时的确认行为；仅凭包版本号无法识别该变更。

对于打包后的运行时，请确认其产物身份与注册状态（例如 `typeof jaml.themePanel === 'function'`），再实际验证所需的打开、模式与偏好行为。仅凭版本标签或在压缩包中找不到可读符号都不足以判定支持情况。缺少注册或就绪契约属于明确的集成缺口，切勿自行伪造替代 API。

标准打开按钮请使用 `{ type: 'themebutton' }`。其可选工厂参数接受相同的 `icons`、`iconStyles`、`popupEdgePadding`、`confirmation` 与 `shellLayout` 面板选项。当应用已锁定外壳间距（例如 `jaml.application({ ..., gutter: false })`）且不需要展示全局外壳布局开关时，可传入 `shellLayout: false`。每个按钮管理自身的延迟构建面板及紧凑弹窗宽度（`20rem`，受视口约束）。

请在标题栏与编辑器工具栏中统一使用同一 CC，使弹窗尺寸与打开行为保持单一所有者：

```javascript jaml-playground
export default {
    type: 'container',
    components: [{ type: 'themebutton', cap: 'Appearance' }]
};
```

在其所有者存活期间请复用该面板；关闭面板并非重置已保存偏好的请求。销毁该所有者之前，请先关闭其持有的弹窗，并释放应用自有的焦点/监听器逻辑。共享弹窗的[就绪与所有权契约](../JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing)仍然适用。[自动模式持久化与 Studio](../color.zh.md#automatic-mode-persistence-and-studio) 详细说明了持久化、系统变化以及主题选择器的页面重载边界。
