# MandarinMarkdown — Markdown 转 JAML 渲染器

[English](markdown.md)

`MandarinMarkdown`（在全局作用域中暴露为 `jamd`）是一个 Markdown 解析器与 JAML 文档渲染器。它可将 Markdown 文本转换为 `ModelOption` 结构，并交由 `Model.render()` 进行渲染。支持的语法与能力包括标题、段落、列表、表格、代码块（带语法高亮）、演练场（可编辑 + 预览）、引用块、数学公式（KaTeX）、Mermaid 图表、原生 `mindnode` 思维导图、脚注、复选框、行内格式以及目录生成。

生成的文档根节点使用运行时渲染器配置 `stylize: 'markdown'`，该配置会应用 `.jam-markdown-style`。调用方无需单独提供 `Styles.stylize.markdown` 条目。

完整文档与流式片段共用同一套解析器。它支持缩进代码块与围栏代码块、嵌套列表与引用块、引用式链接以及显式语法配置。兼容性测试覆盖全部 CommonMark 0.31.2 示例以及固定的 GFM 扩展示例。

## 全局 API：`jamd`

<a id="global-api-jamd"></a>

```typescript signature
jamd(container: string | HTMLElement, markdown: string, option?: Partial<MarkdownOption>): Model
jamd(container: string | HTMLElement, components: ComponentOption, option?: Partial<MarkdownOption>): Model
```

全局 `jamd` 函数是 `MandarinMarkdown.render()` 的别名。

## MarkdownOption

| 选项                   | 类型                                           | 默认值       | 说明                                                                                                                           |
| ---------------------- | ---------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `margin`               | `string`                                       | `undefined`  | 文档外边距。当 `buildToc` 为 `false` 时默认为 `'12.5%'`；为 `true` 时默认为 `'4.4rem'`。                                       |
| `lineBefore`           | `string`                                       | `'0.5em'`    | 每个块级元素的上外边距（margin-top）。                                                                                         |
| `lineAfter`            | `string`                                       | `'0.5em'`    | 每个块级元素的下外边距（margin-bottom）。                                                                                      |
| `lineHeight`           | `number`                                       | `1.6`        | 段落文本的行高（单位为 `em`）。                                                                                                |
| `firstLine`            | `string`                                       | `''`         | 段落首行文本缩进。                                                                                                             |
| `buildToc`             | `boolean`                                      | `false`      | 启用目录导航、标题栏、滚动进度条以及“返回顶部”按钮。                                                                           |
| `style`                | `Dictionary`                                   | `{}`         | 应用到根容器的附加 CSS 样式。                                                                                                  |
| `styles`               | `StyleOption[]`                                | `[]`         | 附加的 `StyleOption` 条目。                                                                                                    |
| `dialect`              | `'commonmark' \| 'gfm' \| 'mandarin'`          | `'mandarin'` | 选择 CommonMark、GFM 扩展，或 GFM 加 Mandarin 扩展。                                                                           |
| `contentPolicy`        | `'trusted' \| 'safe'`                          | `'trusted'`  | 限制源自 Markdown 的内容；详见下文内容策略契约。                                                                               |
| `resolveImage`         | `(destination: string) => string \| undefined` | `undefined`  | 同步映射已解析的图片目标地址；详见[宿主图片目标路径解析](#host-image-destination-resolution)。                                 |
| `resolveReference`     | `(request) => target \| undefined`             | `undefined`  | 供受信任 Markdown 使用的同步宿主引用查找；需配合 `onReferenceActivate` 使用。详见[宿主引用激活](#host-reference-activation)。  |
| `onReferenceActivate`  | `(reference, request) => void`                 | `undefined`  | 由宿主拥有的引用激活回调。                                                                                                     |
| `annotations`          | `MarkdownAnnotation[]`                         | `undefined`  | 静态安全模式 Markdown 中的精确源码范围标注；初始传入 `[]` 即可启用后续更新。详见[静态安全模式标注](#static-safe-annotations)。 |
| `onAnnotationActivate` | `(annotation) => void`                         | `undefined`  | 针对显式标记为 `actionable: true` 的标注所触发的宿主回调。                                                                     |
| `playground`           | `MarkdownPlayground`                           | `undefined`  | 供符合条件的演练场围栏使用的应用自有执行器与上下文。                                                                           |
| `eagerEditor`          | `boolean`                                      | `false`      | 立即请求初始化代码编辑器，包括视口之外的代码块。                                                                               |
| `printMode`            | `boolean`                                      | `false`      | 面向打印场景的文档，启用即时代码编辑器与表格渲染（`deferRender: false`）。                                                     |

## 宿主图片目标路径解析

<a id="host-image-destination-resolution"></a>

在传入 `MandarinMarkdown.render()`、`MandarinMarkdown.stream()`、`MandarinMarkdown.parse()` 或 `jaml.md()` 的宿主 `MarkdownOption` 上配置 `resolveImage`。编写回复时仍使用普通 Markdown 图片语法。在渲染器执行既有的 URL 编码和 HTML 属性转义之前，该回调会同步接收已解析并解码后的图片目标路径。返回替换后的目标路径，或返回 `undefined` 以保留原始地址；不要返回 Promise。

渲染过程可能会重复调用该解析器。请基于宿主已持有的资源提供确定性映射；资源的获取与清理应保留在宿主侧管理，而不要在每次回调时临时执行。该回调不会改写 Markdown 源码或其引用定义。

此映射适用于静态与流式 Markdown 中所有经解析的图片，包括嵌套内容与引用式图片。原生图片预览也会使用渲染后的图片源地址。`contentPolicy: 'safe'` 永远不会调用该解析器，而是继续直接显示字面 alt 文本且不发起图片请求。普通链接目标、原始 HTML 以及手写的 JAML 组件不受影响。

## 宿主引用激活

<a id="host-reference-activation"></a>

对于受信任的 Markdown，需同时提供 `resolveReference(request)` 与 `onReferenceActivate(reference, request)`。解析器接收 `{ kind: 'link' | 'code', value: string }`：分别对应解析后的链接目标或非链接内部的行内代码文本。同步返回 `{ id: string, label?: string, title?: string }`，或返回 `undefined` 以维持普通渲染。无效返回值或解析器抛出的异常同样会回退为普通链接或无交互代码。原始 HTML 与图片目标不参与解析；安全模式 Markdown 不会调用这些钩子。

可选的 `label` 会作为字面文本替换原内容；若省略，则保留原有格式。可选的 `title` 为字面提示文本，`id` 为宿主不透明数据。经识别的引用在未按修饰键的主键点击、按下 Enter 或 Space 时触发宿主回调。宿主全权负责鉴权、导航、资源标识及每个 ID 的业务语义；渲染器自身不执行任何文件系统或技能发现逻辑。

静态文档会在内容物化时立即激活引用。流式渲染则将引用激活推迟到终结阶段：需等待 `finish()` 完成。延迟加载的内容在物化后落定，重复调用 `finish()` 会保留现有组件。文档销毁时会释放所有激活监听器。当来源或会话身份变化时，应使用新的回调闭包或文档实例。

## 静态安全模式标注

<a id="static-safe-annotations"></a>

可通过宿主提供的标注描述符，在通过 `render`、`parse` 或 `jaml.md` 渲染的**静态** `contentPolicy: 'safe'` Markdown 中装饰已知源码范围。受信任文档与流式渲染会忽略标注。每条描述符的结构如下：

```typescript signature
type MarkdownAnnotation = {
    from: number;
    to: number;
    raw: string;
    id: string;
    label: string;
    icon?: string;
    actionable?: boolean;
};
```

`[from, to)` 为原始 Markdown 字符串中的 UTF-16 偏移量，且必须满足 `raw === source.slice(from, to)`。范围必须完整落入单个符合条件的已解析文本节点内。标题、代码、链接/图片、原始 HTML 令牌/块以及围栏块均被排除；位于经转义的行内 HTML 标签之间的普通文本仍可参与标注。无效、过期、重叠或不精确的范围会保留为普通 Markdown。完整的已解码/转义原子可以被选中；半个原子、代理对半边以及跨越格式边界的范围均不被允许。

标签文本、原文悬停提示以及图标类名令牌均为宿主提供的字面展示数据。触发激活需同时满足 `actionable: true` 且配置了 `onAnnotationActivate`；普通点击、Enter 与 Space 会调用该回调。宿主保留业务权限控制以及资源/会话身份的所有权。

若后续需要更新标注，请在初次渲染时传入 `annotations: []`。更新时调用 `MandarinMarkdown.updateAnnotations(model.element, nextDescriptors)`，必须传入确切的已渲染文档根节点，而非其挂载宿主或后代节点。若目标不是符合条件的已挂载静态文档所有者，该方法返回 `false`。更新过程会保留原文档源码与模型，按范围和 ID 匹配标注身份；当标签与图标未变化时，会保留原有原生标签节点及符合条件的焦点状态。清除描述符或将其设为不可交互会移除激活能力。若源码或会话身份发生变化，需创建新的文档所有者。文档销毁时会释放全部标签与监听器。

## 嵌入父级滚动视口中的文档

<a id="embedded-documents-in-a-parent-scroll-viewport"></a>

当对话记录流或信息流容器统一拥有其内部所有 Markdown 片段的纵向滚动时，请采用此组合方式。父级容器负责跟随滚动、暂停/恢复以及保存滚动位置策略；每个片段则随内容自然增高。请移除片段外层包裹上的固定高度/最大高度限制以及内部跟随控制器，并保持文档导航处于禁用状态。需要独立滚动视口的单独文档应保留默认布局。

目前尚无专用的 Markdown 选项用于声明父级自有滚动。`style` 仅作用于外层渲染器容器，因此只修改它的 `overflow` 并不会改变内部文档容器。可以通过公开的 `styles` 扩展为两者同时应用[作用域 CSS](../Styles/common/css.zh.md)。在渲染前注册一次可复用的应用样式即可：

```javascript
Styles.registerPlugin('app.markdown-flow', {
    desc: 'Markdown flowing in its parent viewport',
    plugins: [
        Styles.css({ height: 'auto', overflow: 'visible' }),
        Styles.css({
            selector: '& > .jam-md-doc',
            height: 'auto',
            overflow: 'visible',
            scrollBehavior: 'auto'
        })
    ]
});

const markdownOptions = {
    contentPolicy: 'safe',
    buildToc: false,
    buildEof: false,
    keepScrollPosition: false,
    styles: ['app.markdown-flow']
};
```

将这些选项传给 `MandarinMarkdown.render(target, source, markdownOptions)` 或 `MandarinMarkdown.stream(target, markdownOptions)`。目标容器必须已经挂载在应用的父级滚动视口内。将该样式合并进现有的选项 `styles` 数组中。每个活跃片段应保持唯一一个流会话；完成时终结它，卸载时按后文契约销毁它。应用仍然拥有父级视口的控制器及其清理职责；该样式本身不会创建任何跟随控制器。

这是一种通用的样式组合，**而非语义化的 Markdown 滚动选项**：`.jam-md-doc` 属于内部渲染器选择器。请将该覆写集中维护，并在升级运行时版本时重新验证。仅修改外层容器及其直接文档子节点，切勿对所有后代节点设置 `overflow`。代码块、表格与编辑器仍保留各自的横向滚动。若只设置 `overflowY: 'visible'` 而保持 `overflowX: 'hidden'` 是不够的：该组合会使纵向溢出计算值变为 `auto`。上述配方会将文档节点的两个方向均设为 `visible`，但不会移除嵌套控件自身的尺寸或滚动策略。

请重点验证以下场景：流式输出期间父级滚动高度的增长、在推理与回答内容上方向上滚动滚轮、内容继续增长时保持暂停阅读状态，以及完成时文档节点身份保持不变；同时检查目标布局中的宽代码块与宽表格。仅观察到 `overflowY: auto` 计算值且 `clientHeight` 与 `scrollHeight` 相等并不足以证明存在滚轮截留；排查偶发问题时应核查实际溢出量与事件输入目标。

## 静态方法

<a id="static-methods"></a>

| 方法                                                            | 说明                                                                                                             |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `MandarinMarkdown.render(container, markdown, option?)`         | 解析 Markdown 文本并将其渲染到指定容器中。                                                                       |
| `MandarinMarkdown.render(container, components, option?)`       | 将预先构建好的组件渲染到指定容器中。                                                                             |
| `MandarinMarkdown.parse(markdown, option?)`                     | 将 Markdown 解析为 `ModelOption` 而不执行渲染。                                                                  |
| `MandarinMarkdown.stream(container, option?)`                   | 挂载文档并返回 `MarkdownStream` 流式会话实例。                                                                   |
| `MandarinMarkdown.updateAnnotations(documentRoot, annotations)` | 替换符合条件的静态安全模式文档上的标注描述符；返回 `boolean`。详见[静态安全模式标注](#static-safe-annotations)。 |
| `MandarinMarkdown.prepareForPrint(container)`                   | 发布已排队的流式片段，并等待作用域内的代码编辑器、延迟表格与增强能力就绪；返回 `Promise<void>`。                 |

## 流式渲染

<a id="streaming"></a>

```ts
const reply = jam.MandarinMarkdown.stream('#answer', { buildToc: false });

for await (const fragment of decodedFragments) {
    reply.append(fragment);
}
await reply.finish();
```

传入已解码的字符串片段。`append()` 默认通过 `requestAnimationFrame` 调度批量渲染，传入 `{ immediate: true }` 则同步立即发布；当应用需要等待当前内容落盘时可调用 `flush()`。语法尚未完整时，格式呈现保持临时态。后续到达的引用定义可回溯更新先前的链接。已完成的块级元素与未受影响的行内元素会保留其 DOM 节点；代码输入保留其编辑器实例，表格则直接更新现有行。

| 成员                                                        | 契约                                                                                                                                                                         |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `append(fragment, options?: { immediate?: boolean }): this` | 将源码片段加入队列并返回当前会话。默认按 `requestAnimationFrame` 合批渲染，当 `options.immediate` 为 `true` 时同步立即发布；拒绝非字符串输入，也拒绝在完成或销毁后继续追加。 |
| `flush(): Promise<void>`                                    | 发布已接收的片段，并等待当前渲染与增强任务完成。不会结束文档。当前渲染失败时 Promise 会拒绝。                                                                                |
| `finish(): Promise<Model>`                                  | 立即封口源码、解析最终语法并等待渲染完成。重复调用返回同一个完成 Promise。                                                                                                   |
| `completeMessage(): Promise<boolean>`                       | 在宿主显式确认整条消息成功后，终结并启用所有有效的 JAMLL 块。消息被中断时切勿调用。                                                                                          |
| `destroy(): void`                                           | 取消待发布任务并销毁所拥有的模型。释放正在等待的 `flush()`；未完成的结束 Promise 会拒绝。销毁 `model` 也会同步停止该会话。                                                   |
| `source: string`                                            | 已接收的完整精确源码（含已排队片段）；销毁后仍可读。                                                                                                                         |
| `finished: boolean`                                         | 表示会话是否已封口且尚未销毁。渲染仍可能处于进行中；需等待 `finish()` 才代表完全就绪。                                                                                       |
| `model: Model`                                              | 当前会话挂载的模型实例。                                                                                                                                                     |

如需将中断的回答作为完整文档保留展示，请调用 `finish()`；如需将其移除，请调用 `destroy()`。最终语法结果与片段切分边界无关。通过 `jamd()` 进行的普通静态渲染继续走一次性渲染路径。

公开的 `jam.MarkdownParser` 不依赖 DOM：`new jam.MarkdownParser({ dialect })` 暴露 `append()`、`finish()` 与 `document`；`jam.MarkdownParser.parse(source, option?)` 则一次性解析完整文档。返回结果包含块级/行内节点及精确源码。请将返回的节点与引用映射视为只读。`parsedCharacters` 与 `parsedInlineCharacters` 度量的是块级与行内扫描器的输入字符数，而非总处理工作量。

## JAMLL：渐进式原生元素

<a id="jamll-progressive-native-elements"></a>

在段落间穿插内容时使用 `text jamll-content`，呈现独立面板时使用 `text jamll-artifact`，提供可编辑记录与结果面板时使用 `text jamll-playground`。第一个令牌标识源码语法，第二个令牌选择呈现形式。详见[精确围栏配对](#playground-presentation)以及[回复工作流](../JAML/conversational-ui.zh.md#progressive-replies-with-jamll)。

### 记录语法与组合

<a id="record-grammar-and-composition"></a>

-   每条元素行会同步求值为一个产出元素对象的 JavaScript 表达式。支持单引号、行内事件处理器以及返回单个元素对象的公开构建器调用（包括将构建器调用作为首条记录）。每条记录都是可执行 JAML，而非 JSONL 或纯静态子集。
-   每条记录仅输出一个对象，不得包含 `export default`、`import`、裸 `const`/`let`/`function` 声明语句、末尾记录逗号或分号。为获得最低流式延迟，建议每个物理行写完一条完整表达式；同时也支持缩进配平的多行 `{ ... }`、`[...]` 或 `(...)` 表达式（包括 `@set` 与 `@vars`），条件是所有续行缩进均严格深于起始行（闭合定界符行可与起始行对齐）且不得在第 1 列以 `@` 开头。数组、原始值、`null`、纯注释行或裸未闭合的单/双引号字符串均不构成合法元素记录。缩进的 `| ` JSON 数据行始终保持单行。编辑器视觉自动换行不会引入新的记录边界。
-   首个非空记录从第 1 列开始。使用空格缩进：缩进更深即成为前一条记录的子元素，缩进相同即为兄弟元素，退回缩进则返回至已存在的祖先层级。不强制固定步长，但拒绝制表符（Tab）；支持空行与 CRLF 换行。
-   元素记录彼此独立求值，因此共享的响应式 UI 状态应放在依赖子元素之前的父级 `vars` 上，或在围栏顶部首条元素之前的第 1 列声明 `@vars { ... }`（直接初始化该块隐式根模型的响应式状态，使同级微组件无需额外包裹容器），而非依赖裸 JavaScript 声明。当同一 JAMLL 块中的多条记录或事件处理器需要复用同步常量或辅助函数时，可在第 1 列使用 `@declare const <name> = <expr>`、`@declare let <name> = <expr>` 或 `@declare [async] function <name>(...) { ... }`（支持单行或括号配平的多行写法）。`@declare` 要求同步求值（`const`/`let` 拒绝 Promise 值，`function` 必须求值为函数），禁止声明保留/全局标识符（`agui`、`__jamll_scope`、`window`、`document`、`globalThis` 与 JS 关键字），并将绑定放入该块独立的词法作用域中，支持通过 `text jamll-patch` 热更新并触发响应式重算。常规 UI 元素行通过缩进直接表达组件树结构；在矢量分镜叙事场景下，允许一项明确的例外：`@declare` SVG 母题工厂函数可返回 `{ type: 'graph-g', 'jam-motif': '<name>', components: [...] }`（在第一幕前声明角色设定表），使重复出场的角色、道具或图标在各分镜中展开一致的多图元 `<g jam-motif>` 分组并自动逐笔交错绘制。在可编辑演练场中，同时包含行内子元素与缩进子元素的父级应使用静态 `components` 数组。
-   支持多个顶层记录。每个围栏块拥有独立的模型，并在销毁时释放它。原生元素仍自行管理数据获取与清理；记录格式本身既不提供持久化存储，也不提供跨围栏共享状态。

下方示例中，首条记录是一个构建器调用。其返回的 wrapper 拥有供两个子元素共享的计数器，而缩进记录则成为它的原生子元素：

````text
```text jamll-content
jaml.wrapper({ cap: 'Counter', vars: { count: 7 } })
    { type: 'indicator-number', cap: 'Count', value: '{{count}}' }
    { type: 'button', cap: 'Increment', onclick() { this.model.vars.count++; } }
```
````

构建器必须同步返回单个元素对象，不能返回函数、数组或 Promise。带标记的围栏已经显式选定了 JAMLL 渲染器；该契约并不意味着未标注语言的演练场源码探测器会识别构建器调用。前序行中的裸变量声明依然不受支持；共享响应式状态请使用模型 `vars`（或围栏顶部的 `@vars`），需要跨记录复用的同步常量或辅助函数则使用第 1 列 `@declare` 声明。

对于内容块（content）和产物面板（artifact），完整到达的记录行会通过原生组件插入方式渐进挂载，保留先前已挂载的元素与状态。已被消费的源码不可回写；重复 ID 也不会更新早期记录。这种只追加的源码规则并不妨碍正常的模型写入或响应式更新。常规 JAML 能力均可正常使用；应在消费子元素到达前初始化所属模型的共享状态，数据获取逻辑也可保留在原生元素自身。默认情况下，遇到格式错误的记录会中止该块并保留此前有效前缀；当执行器显式启用 `resilient: true` 且已挂载至少一个有效元素时，后续行错误仅跳过失败记录下更深缩进的子树，保留先前与同级元素在 `jam-jamll-degraded` 状态下继续显示、调用 `onPartialError`，并保持 `valid` 为 `false` 以确保宿主提交维持故障关闭（fail-closed）。尚未结束的行会等待后续源码，闭合围栏则会在无末尾换行的情况下刷出最后一条记录。

### JAMLL 数据行

<a id="jamll-data-lines"></a>

在支持数据行的宿主上，对于下方原生元素所拥有的扁平集合，应默认使用数据行。按常规配置声明元素（可直接使用原生 `type`、已注册的 L2 CC 如 `zestTrend`、`zestTable`、`zestChoices-checkbox`、`zestTabs`、`zestTodo`、`zestChips`、`zestSparkline`，或提供默认类型的已注册 `usage` 预设如 `sparkline`），并省略该集合对应的 `data`、`dataUrl` 与 `dataWatcher`。在元素下方缩进书写，每条物理行以 `| ` 开头并紧跟一个严格的 JSON 数组或对象。直接包裹它的上级元素拥有该数据行。数据行是 JAMLL 树中的叶子记录（不能再挂载缩进子行），其值可为任意严格 JSON 值（字符串、有限数字、布尔值、`null`、数组或普通对象）。在任意嵌套层级中，非有限数字及保留原型键（`__proto__`、`constructor`、`prototype`）均会被拒绝。

| 原生元素                                                                                        | 行结构                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`、`radio`、`checkbox`、`buttongroup`、`select`、`tags`                                 | `[name, value]` 或 `{"name":"Email","value":"email","checked":true,"disable":false,"color":"blue"}`。可选项会从已启用且带 `"checked": true` 的行获取初始选中状态。普通选项键（`color`、`icon`、`tip`、`title`、`group`、`hide`、`class`、`styles` 等）会原样透传。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `table`                                                                                         | 按所声明 `dataDef` 列顺序排列的元组。单元格可为标量或字面单元格对象（`value` 加上安全展示键 `color`、`icon`、`tip`、`title`、`unit`、`class`、`style`），当 `value` 为标量键时也可用于主键列；请将 `styles` 以及可执行的 `formatter`/`modifier`/`accessor` 钩子保留在所编写的 `dataDef` 列定义上。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tree`、`list`、`list-todo`、`steps`                                                            | `{"id":"review","name":"Review"}` 记录。内置选项字段分别为树上的 `value`、列表上的 `finish` 以及步骤条上的 `status`；其余纯数据键（以及树/列表中的嵌套 `children`）会原样透传。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `chart`                                                                                         | 第一行为互不相同的维度名数组，随后的每一行包含一个标量类目以及若干数值或 `null` 系列单元格。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `map`                                                                                           | `[name, value]` 或 `{"name":"West","value":4}`，需提供数值型 `value` 及与地图资源匹配的区域名；其他纯数据键（例如 `itemStyle` 或提示框字段）会原样透传。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `calendar`                                                                                      | `[date, name]` 或 `{"date":"2026-11-19","name":"Ship","color":"green"}`，使用合法的 `YYYY-MM-DD` 日期。标签展示键（`color`、`icon`、`tip`、`title`、`class`、`style`、`styles`）会透传至渲染后的日历标记。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `graph`、`stage-scene`、`graph-g`/`defs`/`clipPath`/`mask`/`symbol`/`pattern`/`marker`/`filter` | 严格 JSON 位置元组，展开为原生 `graph-*` SVG 子元素：`["rect"\|"circle"\|"ellipse"\|"line"\|"path"\|"polygon"\|"polyline"\|"text"\|"use"\|"arrow", ..., paintOrOpts?]`、批量 `dots`/`lines`、宏 `diamond`/`diamonds`/`star`/`stars`/`scatter`（确定性 Mulberry32，上限 200）/`mirror`/`mirrorY`（及内联 `mirrorX`/`mirrorY`）、单行 `clip`、紧凑 `linearGradient`/`radialGradient`（支持扁平 `"0%:color 100%:color"` 色标串）/`blur`，以及白名单通用 `["<tag>", paintOrOpts?]`。支持 `"fill[@op]\|stroke[@op]\|sw"` 画笔串、短 `opts` 键（`f`/`s`/`sw`/`p` 等）、`ref`/`id`/`enter: "draw"`/`tone`、与 `@say`/`@cam` 混排、`@data <ref> append\|replace`，以及在面向图形容器的 `@replace` / `@insert` 下直写 `\| [...]` 元组。详见 [`graph` 数据行](../JAM-UI/graph.zh.md#compact-jamll-graph-data-lines)。 |
| `showcase`                                                                                      | 严格 JSON 过程式 3D 元组（`kind: 'showcase'`），逐行流式注入 `<jam-showcase>`（须省略 `sceneRows`）：`mat`、`group`、`box`、`cylinder`、`cone`、`sphere`、`ring`、`torus`（默认位于 XY 平面，水平平放需传 `"rot": [90, 0, 0]`）、`capsule`、`extrude`、`lathe`、`tube`、`shot`、`callout`、`set` 与 `remove`，支持 `repeat`/`spacing`/`rotStep`/`mirror` 宏以及 `@data <ref> append\|replace`。强制安全预算（最多 64 材质、256 部件、128 阵列/顶点、96 分段）。详见 [`showcase` 流式过程式 3D](../JAM-UI/showcase.zh.md#streamed-procedural-3d-jamll-data-lines)。                                                                                                                                                                                                                                          |

````text
```text jamll-content
{ type: 'tags', showCount: false, styles: ['tags.chip', 'tags.wrapped'] }
    | {"name":"fast","value":"fast","color":"blue"}
    | {"name":"cite","value":"cite","color":"green"}
    | {"name":"trust","value":"trust","color":"yellow"}
```
````

#### 禁止与不支持的数据行键

<a id="denied-and-unsupported-data-line-keys"></a>

为确保数据行严格保持字面纯数据语义、防止行数据注入事件处理器或覆写元素内部状态，以下键**不受支持**于数据行对象（包括行内嵌套对象）：

-   **所有对象行及嵌套对象**：匹配 `/^on/i` 的事件键（如 `onclick`）、`attrs`、`components`、`plugins`、以 `_` 开头的键以及 `Object.prototype` 上的键。
-   **选择类元素**（`options`、`radio`、`checkbox`、`buttongroup`、`select`、`tags`）：内部选项/分组字段与方法（`key`、`dom`、`input`、`optionGroup`、`rootGroup`、`inputName`、`autoGen`、`valueType`、`depth`、`checkType`、`indeterminate`、`target`、`autoExpand`、`click2Expand`、`children`、`bindChecked`、`bindIndeterminate`、`reset` 及内部分组方法）。
-   **步骤条**（`steps`）：`children`（步骤条只接受扁平序列）。
-   **表格单元格对象**（`table`）：除 `value`、`color`、`icon`、`tip`、`title`、`unit`、`class` 与 `style` 之外的任何键（包括 `styles`、可执行的格式设置钩子如 `formatter`、`modifier`、`accessor`，或不兼容的展示值类型）。
-   **日历**（`calendar`）：除 `date`、`name`、`color`、`icon`、`tip`、`title`、`class`、`style` 与 `styles` 之外的任何键（或展示值类型不兼容的字段）。
-   **图形**（`graph`、`stage-scene` 及 SVG 容器）：`graph` 元组行对禁止键（`on*`、原型/生命周期键、未知命名空间）、非白名单 SVG 标签、不安全 `href`/外部 `url(...)` 引用、错误元组长度及非有限/负尺寸直接抛出 `JamllDataError` 拒绝，不做静默剥离。
-   **3D 展示**（`showcase`）：`showcase` 元组行对未知操作码、非法或非白名单选项键（含 `on*` 与颜色中的 `url(...)`）、无效尺寸/坐标以及超出安全预算（> 64 材质、> 256 部件、> 128 阵列/顶点、> 96 分段）直接抛出 `JamllDataError` 拒绝；使用 `| ` 数据行时必须省略 `sceneRows`。

当数据行包含禁止或不支持的键时，运行时会**剥离该键、输出带有 JAMLL 行号的警告并继续渲染**，而不会抛出运行时错误或中止整个围栏块。但结构性与必填契约错误——如格式错误的 JSON、非有限数字、原型键、缺少必填字段（`name`、`value`、`id`、`date`）、重复键、元组长度不匹配，或内置字段类型错误（`checked`、`disable`、`finish`、`status`、数值型 `map`/`chart` 值）——仍会中止该块（启用 `resilient: true` 时则仅降级该条记录及其子树）。

内容块与产物面板的宿主元素会先以空状态挂载，并随完整数据行的到达逐行填充。仅有表头的图表会保持空白绘图区。整条消息成功后，宿主会启用宿主绑定的交互动作。可编辑预览与已保存消息的重放均复用同一批数据行。数据行作为字面 JSON 直接解析，绕过宿主的 JavaScript 求值器。若需要事件处理器、接入既有数据源，或运行在仅支持元素记录的宿主上，请改用元素的常规数据契约。

### JAMLL 导演提示

<a id="jamll-director-cues"></a>

在包含 [`stage`](../JAM-UI/stage.zh.md)（`StarfruitStage`）的 `text jamll-content`、`text jamll-artifact` 或 `text jamll-patch` 围栏块中，四条导演提示可编排流式镜头聚焦、元素/连线揭晓与同步旁白，且不会影响补丁计数或元素缩进层级：

| 提示                                                                   | 用途                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `@say "旁白文案..."`                                                   | 开启带字幕的演讲节拍（提供 `audioClock` 时同步朗读，并自动显示字幕 HUD）。 |
| `@beat [id] [ms=<n>] [focus=<ref1,ref2>]`                              | 开启静默或定时的编排节拍（AI 演讲者关闭时同样适用）。                      |
| `@cam follow` / `@cam overview` / `@cam focus <ref1,ref2> [scale=<n>]` | 在用户未手动接管镜头时平滑移动舞台视角。                                   |
| `@reveal <ref1,ref2,...>`                                              | 揭晓隐藏/淡显元素或声明式 Lychee 连接 ID，并播放其绘制或入场动画。         |

导演提示归属于目标 `<jam-stage>` 的 `JamllDirector` 节拍队列（在 `complete()` 及 `resultMount` / 外部面板转移后仍保持连续）。当 `<jam-stage>` 在未开启 `liveInteract: true` 的情况下流式渲染时，`JamllBlock` 会对 `stageWorld` 的直接 `HTMLElement` 子元素（不含 `<jam-graph>`）以及作者声明的 `slot="hud"` 子元素设置 DOM `inert`——同时保留 `stageWorld` 的平移缩放、原生 `JamllDirector` 字幕/进度条 HUD 以及 Shadow DOM 中 **Re-follow Camera** 按钮在流式播放期间可交互——并跳过舞台子元素的通用 `jam-jamll-entry` / `ChildFlip` 包装，确保镜头测算零抖动。

-   **无需节拍的简单绘图：** 若矢量绘图无需节拍、字幕或镜头编排，请直接在 `text jamll-content` 或 `text jamll-artifact` 中输出独立 [`graph`](../JAM-UI/graph.zh.md#choosing-standalone-graph-vs-stage)（`{ type: 'graph', viewBox: '0 0 W H' }`，通过 `--jam-graph-aspect` 自动按比例铺满宽度，零 HUD）；若希望保留交互式平移缩放但隐藏控制条与字幕，则使用无节拍 `stage` 并设置 `hud: false`（`subtitleInset === 0`；与之相对，`presenter: false` 仅隐藏字幕条，在存在节拍时仍保留播控栏）。
-   **以字幕作为校验契约与 CJK 卡拉 OK 高亮：** 当未传入外部 `audioClock`（或 TTS 静音/不可用）时，`JamllDirector` 会回退到确定性的 CJK 加权字幕校验时钟（按 `Math.max(1200, Math.min(cjkCount > 0 ? 8000 : 6000, Math.round(cjkCount * 185 + otherCount * 48)))` 计算阅读时长：CJK 字符按 `185 ms/字`、非 CJK 字符按 `48 ms/字符`，下限 `1200 ms`，上限在含 CJK 文本时为 `8000 ms`、纯非 CJK 文本时为 `6000 ms`，并受 `stageSpeed` / `director.speed` 缩放）。卡拉 OK 逐词高亮对 CJK 文本采用原生 `Intl.Segmenter('zh', { granularity: 'word' })`（附标点合并回退），并在 TTS 语音不触发 `onBoundary` 事件时通过看门狗自动将停滞在首词的高亮平滑降级为 `spoken`。调用 `director.getValidationReport()` 可返回 `{ ok, totalBeats, completedBeats, cameraMode, presenter, settled, maxReflowDeltaPx, unresolvedRefs, beats }`，其中每个节拍均包含 `{ beatId, subtitle, targetRefs, unresolvedRefs, animMs, beatMs, syncOk, framing, reflowDeltaPx }`。
-   **进度跳转、时间轴水合与历史重放：** `director.jumpToBeat(index)` 可恢复截至第 `index` 个节拍的累计揭晓状态并取消当前朗读。`jamllToJaml` 会在解析后的 `stage` 定义上保留导演提示时间轴，确保批量/静态重放自动水合完整节拍队列。历史 `replay: true` 会话会跳过朗读与逐拍播放、直接落定为完整可见的总览视图；当时间轴以静默 `@cam overview` 结尾时，HUD 会保留最近一条带旁白节拍的字幕（以及在结尾总览无目标时保留其引用胶囊）。

### 消息结果与宿主所有权

<a id="message-outcome-and-host-ownership"></a>

默认情况下，渐进式控件在**整条消息成功完成**之前均保持非激活状态（受信任宿主可显式启用 `liveInteract: true`，以在流式过程中解锁本地 DOM 交互，同时继续通过 `request.canInteract()` 门控宿主绑定的动作提交）。仅调用 `finish()` 不会启用宿主提交，因为 `finish()` 也用于将中断的回答定格展示。当宿主确认整条消息成功完成后，再调用 `await reply.completeMessage()`。该方法会终结流会话，且仅当所有渐进式 JAMLL 块都已正确闭合且有效时返回 `true`，否则返回 `false`。执行器会话的 `finalize` 若失败，会使对应块失效、保留非激活前缀并返回 `false`；其他流渲染故障则可能导致 Promise 拒绝。只要存在任意一个无效或未闭合的渐进式块，宿主绑定的 `canInteract()` 都会保持门控锁定。成功完成即验证了渐进式源码与生命周期。此调用属于宿主适配器职责，不应写在生成的元素记录中。静态重放时，仅在已保存消息确认成功时传入 `messageComplete: true`；对中断或失败的历史重放请省略该项。

新到达的流式记录默认应用子元素入场动画 `animation.entry.zoom(scale:0.8;duration:240)`。父级布局会立即更新，不依赖渲染器自有的 FLIP 或整体缩放，既有元素保持节点身份不变。静态重放、打印模式及减弱动态效果（reduced-motion）偏好会自动跳过默认入场动画；作者显式编写的样式仍按常规覆写规则生效。

JAMLL 依赖受信任的原生 Mandarin 渲染，或通过 `playground.openJamll` 显式启用的应用执行器。未启用该选项的安全模式 Markdown、引用块中的围栏、其他方言以及未提供 `openJamll` 的执行器都会将其保持为字面代码块。设置 `jamll: 'literal'` 也可将失败或中断的历史记录保持为字面文本而不重新触发初始化。仅当渲染与整条消息结果集成均已就绪时，才应向编写代理宣告支持 JAMLL；否则应使用宿主支持的完整定义格式。JAMLL 不会自动获得宿主的持久化、动作提交或准入 API。交互门控覆盖原生子树及锚定的原生弹窗，但它并非执行沙箱。初始化、绑定器、定时器与请求均遵循正常的执行与清理语义。任何不相关的外部界面由宿主自行管理。

### 应用执行器显式启用

<a id="application-executor-opt-in"></a>

在既有完整定义 `render` 回调之外补充 `playground.openJamll(request)`。它可直接返回一个会话对象，也可返回 Promise；记录求值会等待该会话就绪。原生 Markdown 仍负责内容块与产物面板围栏的记录解析、父子插入、交互门控以及模型销毁。宿主则通过该会话提供词法 API 及其状态/响应边界。同一显式启用开关同时解锁可编辑 JAMLL，其完整预览修订会交由 [render 回调](#content-policy-and-playground-ownership)处理。

请求对象包含 `container`、原生自有的 `mount`、可选的 `resultMount`、`controller`（`{ applyPatch, listRefs }`）、`blockId`、`generation`、`presentation`、`source`、`rawSource`、`closed`、`replay`、应用 `context`、生命周期 `signal` 以及 `canInteract()`。`generation` 标识此次出现实例，而非每次源码追加。`source` 是经 Markdown 规范化后的求值文本；`rawSource` 则以解码文本形式保留原始主体字节，包括缩进与行尾符。校验精确源码身份时请使用 `rawSource`。`mount` 可附加自带清理机制的原生宿主控件，但不会转移共享结果容器的所有权。当宿主启用 `retainResultMounts` 时，`resultMount` 通过 `moveTo(target)` / `returnToOrigin()`（以及会话级 `target` / `stageTo` 流式暂存）提供可移植 DOM 重挂能力：优先调用 `Element.prototype.moveBefore`，不支持时优雅回退至带 `isReparenting` 生命周期守卫的 `appendChild`，并自动恢复活动焦点与后代容器滚动位置。

| 会话成员                                                                  | 契约                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `evaluate(expression, { line, depth, kind, scope, evaluateWithGlobals })` | 同步求值每条元素或 `@declare` 表达式（`kind` 为 `'element' \| 'set' \| 'vars' \| 'declare'`），并通过 `scope` / `evaluateWithGlobals` 接入当前块的 `@declare` 绑定。生成新结果时必填；对元素记录而言，返回数组、原始值、`null` 或 Promise 都会导致该条记录失败。 |
| `retainedResult: true`                                                    | 用于带有 `resultMount` 的已闭合重放：该确切出现实例与原始源码已拥有存活结果视图，宿主直接提供保留视图。原生侧校验源码结构并完成该来源，不再重新求值或挂载行数据。                                                                                                |
| `resilient`                                                               | 可选布尔值。为 `true` 且已挂载至少一个有效元素时，后续行错误会标记 `jam-jamll-degraded`，保留先前与同级元素、跳过失败父节点下更深缩进的子树、保持 `valid` 为 `false`，并通过 `onPartialError` 上报。                                                             |
| `onPartialError(detail)`                                                  | 可选的宿主诊断回调，在 `resilient: true` 触发局部降级失败时调用（与致命错误 `onError` / `jam-jamll-error` 区分）。                                                                                                                                               |
| `liveInteract`                                                            | 可选布尔值。在受信任的实时流块中解锁本地 DOM 交互（流式期间的用户编辑会记录在各 `Model` 的 `userDirtyVars` 中得以保留），同时继续由 `request.canInteract()` 门控宿主动作提交，直至整条消息完成。                                                                 |
| `audioClock`                                                              | 可选的 `JamllAudioClock`（`{ speak(beatId, text, callbacks), pause?(), resume?() }`），用于驱动 `<jam-stage>` 块的实时 `@say` 朗读；`replay: true` 时忽略。                                                                                                      |
| `stageSpeed`                                                              | 可选的正数倍速因子，透传给 `<jam-stage>` 的 `JamllDirector`（适用于加速自动化校验）。                                                                                                                                                                            |
| `maxSourceBytes`                                                          | 可选非负整数，用于在每批求值前限制 UTF-8 原始主体字节数（包含空行增长）。                                                                                                                                                                                        |
| `finalize({ source, rawSource, closed, valid })`                          | 可选，用于终结显式闭合的围栏块，支持异步。整条消息成功流程会等待其完成；若该块发生局部降级，传入的 `valid` 为 `false`。                                                                                                                                          |
| `complete()`                                                              | 可选，在原生侧因整条消息成功而启用全部有效块之后收到通知。                                                                                                                                                                                                       |
| `dispose()`                                                               | 可选，用于清理会话资源；必须能容忍未完成即被回收的场景。                                                                                                                                                                                                         |

宿主必须使用 `request.canInteract()` 守卫程序化的提议提交；仅靠 DOM inert 无法阻止所编写的代码直接调用词法 API。围栏闭合与 `finalize` 成功本身并不独立授予响应准入权限。宿主负责验证助手消息成功完成、数据持久化、审核以及任何外层发送操作。所编写的表达式始终属于受信任执行，即使是在配合此显式执行器启用的安全渲染器下亦然。

销毁操作会中止 `signal`、禁用交互，并释放原生模型与会话资源。在回收之后才返回的会话会被立即销毁；迟到的异步打开或终结不会启用替代视图。清理逻辑只能释放其自身资源，切勿清空共享结果容器。求值错误、超出源码字节限制或执行器异常都会中止该块，并令其保留前缀维持非激活状态。

对于历史流式重放，设置 `jamllReplay: true` 可抑制入场动效以及流式预留空间申请。执行器会等待源码闭合后再打开会话，使宿主可在记录求值前恢复状态。重放仍以已保存的成功消息结果为前提。仅在成功的静态重放时传入 `messageComplete: true`，对失败或中断的历史则使用 `jamll: 'literal'`。仅凭源码哈希既不能证明执行成功，也不代表具备提交权限。

### 流式预留空间与滚动所有权

<a id="streaming-space-and-scroll-ownership"></a>

`MarkdownOption.onJamllStream?: (element: HTMLElement) => void | (() => void)` 是一个可选的宿主回调。当开放中的内容块或产物面板首次在增量流中开始渲染时，该回调会接收一次对应的原生 JAMLL 块元素。返回一个清理函数即可释放该块的呈现资源。Markdown 会在围栏闭合、传输结束或会话销毁（包括无效或被中断的内容）时恰好调用一次该清理函数。如果回调内部销毁了自身的流，其返回的清理函数会立即被释放。清理过程抛出的错误会被上报，但不会中断整体卸载流程。

该钩子不会在静态重放、历史 `jamllReplay`、打印渲染或字面围栏上触发。首次渲染前已经闭合的块不会申请流式空间租约；若首次渲染前传输已经结束，即便围栏未闭合也会抑制该钩子。该钩子遵循前述相同的 JAMLL 准入规则：应用执行器仍需提供 `openJamll`，仅添加此呈现回调并不会启用 JAMLL。

如需为即将到达的元素预留可视空间，可从视口**已有的**[跟随滚动控制器](../utils.zh.md#reserving-space-for-streaming-content)返回一段空间租约：

```javascript
// follow is the application's current viewport FollowScrollController.
const reply = jam.MandarinMarkdown.stream(answerElement, {
    dialect: 'mandarin',
    contentPolicy: 'trusted',
    onJamllStream() {
        return follow.reserveBottom(); // default 12rem
    }
});
// The host appends fragments and finalizes or destroys this stream normally.
```

此桥接机制需显式接入；Markdown 不会自行查找或创建跟随控制器。请按所链接的流式/保留高度契约配置其预留内容宿主，保留跟随器常规的更新路径，并在每个块启动时解析当前的控制器实例。当消息或视口所有者退役时，请及时销毁过时的流。切勿为每个块单独创建跟随器、强行调用 `resume()`、额外插入应用占位块或引入第二个滚动写入者。处于暂停阅读状态的用户应继续保持暂停。释放租约会停止继续补足空间，但保留尾部余量供后续正文自然消费。该回调仅管理呈现效果：既不表示消息成功，也不能替代 `completeMessage()`。

## 打印

<a id="printing"></a>

```ts
await jam.MandarinMarkdown.prepareForPrint('#answer');
window.print();
```

打印准备会初始化代码编辑器、水合并落定延迟渲染的 Markdown 表格（通过 `table.prepareForPrint()`），并等待指定容器内当前的数学公式与图表渲染完成。它会发布已排队的流式片段，但不会终结流会话。若找不到目标容器则会拒绝 Promise。重复调用会保留编辑器实例身份与选区。

在非 `printMode` 模式下，视口外的 Markdown 表格会自动启用 `deferRender: true`，并在接近视口、触发 `beforeprint` 或调用 `prepareForPrint()` 时水合，同时在完成水合后落定宿主引用与标注。懒加载代码块基于文档视口（`root: null`）进行相交观察，因此即使在按内容自适应高度的嵌入式文档中，视口外的代码块（包括流式输出的非 `autoFormat` 块）仍会保持延迟初始化。

浏览器的普通打印流程还为延迟加载的代码编辑器提供了同步源码回退机制。由于浏览器打印事件无法等待异步资源包加载，该回退会在编辑器加载期间保留全部字面代码，并在 `afterprint` 后自动移除。显式调用打印准备才是获得完全初始化编辑器与表格输出的正规路径。`eagerEditor: true` 或 `printMode: true` 会请求尽早初始化，但选项本身不返回就绪 Promise。

## 语法配置与内容所有权

<a id="syntax-profiles-and-content-ownership"></a>

-   `commonmark` 使用标准 Markdown 规则，包括四空格缩进代码块以及列表与引用块内的上下文感知缩进。
-   `gfm` 增加表格、任务列表、删除线以及扩展自动链接。
-   `mandarin` 增加徽章、表情符号、高亮/下标/上标、脚注、数学公式、Mermaid、原生 `mindnode` 思维导图、目录导航以及显式样式/演练场指令。来自 Markdown 的代码块保留字面源码并呈只读状态。

语法配置仅选择解析文法，而非信任等级。默认的受信任策略会保留原始 HTML、求值 Mandarin 样式以及原生演练场执行。对于由应用传入的不受信任 Markdown，必须显式选择安全策略。

## 内容策略与演练场所有权

<a id="content-policy-and-playground-ownership"></a>

`contentPolicy: 'safe'` 同时作用于静态字符串渲染与 `stream()`。它会转义原始 HTML；仅允许相对链接及 `http:`、`https:`、`mailto:` 协议链接，拒绝其他协议、协议相对链接以及包含控制字符或反斜杠的目标地址；并将图片替换为字面 alt 文本而不发起请求。它还会抑制动态求值的文档样式、行内自动替换、交互式徽章/脚注提示框以及数学公式/Mermaid/`mindnode` 增强。常规文本格式、列表、表格与字面代码块仍正常可用。选项、预构建组件对象与回调函数属于受信任的应用输入，此策略不会清洗任意 JAML 对象。

在安全模式 Markdown 中，除非宿主为符合条件的 [Mandarin 围栏配对](#playground-presentation)提供执行器，否则均按字面代码展示。`render` 钩子负责完整的 JSON 与 JavaScript 定义。[JAMLL 显式启用](#application-executor-opt-in)通过 `openJamll` 处理流式内容块与产物面板，并在整条消息成功后通过 `render` 准入可编辑 JAMLL。引用块内的围栏不进入这些钩子。工具输出与示例围栏应放在独立且不挂载执行钩子的安全渲染器中处理。

完整定义钩子在静态与流式输入中都要求存在实际匹配的闭合分隔符。解析器的 `closed` 标记独立于 `open` 记录该分隔符：EOF 与 `finish()` 可以结束未闭合块而不会将 `closed` 置为真，因此被中断的完整定义源码不会触发该钩子执行。JAMLL 内容块与产物面板可在闭合前渐进渲染记录，并在整条消息成功前保持交互门控；可编辑 JAMLL 则需要显式闭合，并对完整的预览修订进行求值。未提供钩子时的受信任原生 `jaml-playground` 仍沿用既有的 EOF 行为；完整定义的产物面板与内容块围栏则始终要求显式闭合分隔符。符合条件的结果仍通过正常可见性或显式打印准备来激活，完成事件不会强行运行不可见块。

```typescript signature
type MarkdownPlaygroundRequest = {
    container: HTMLElement;
    mount<T extends ModelOption | ModelOption[]>(content: T): (T extends ModelOption[] ? IModel[] : IModel) | undefined;
    source: string;
    language?: string;
    format?: 'json' | 'javascript' | 'jamll';
    rawSource?: string;
    blockId: string;
    revision: number;
    mode: 'source' | 'result';
    presentation: 'playground' | 'artifact' | 'content';
    context: unknown;
    signal: AbortSignal;
};
type MarkdownPlayground = {
    context?: unknown;
    render(request: MarkdownPlaygroundRequest): void | (() => void) | Promise<void | (() => void)>;
    openJamll?(request: MarkdownJamllRequest): MarkdownJamllSession | Promise<MarkdownJamllSession>;
};
```

通过 `format` 为显式围栏选择源码解析器，`language` 携带 Markdown 语言令牌。对于可编辑 JAMLL，当修订版与原始源码一致时会提供 `rawSource`，保留原始主体与行尾符以便进行精确源码校验。流式会话 API 详见[应用执行器显式启用](#application-executor-opt-in)。

`context` 按引用身份透传。`blockId` 与单调递增的 `revision` 仅用于标识当前文档/围栏块内的渲染轮次，并非持久化的应用或会话标识。`container` 即跨修订共享的实际原生结果面板，作者编写的 JAML 根节点直接挂载在其下方，不再套一层中间修订包裹容器。

在异步源码准备完成后调用 `request.mount(definition)`。它接受单个原生 JAML 模型定义或定义数组，返回对应的模型或模型数组，并自动接管其销毁生命周期。若当前修订已经退役（包括挂载过程同步触发的退役），则返回 `undefined`。同一修订内允许调用多次，例如按需补充响应操作控件。支持提前调用返回模型的 `destroy()`，最终清理能妥善容忍。钩子本身仍返回 `void` 或清理函数（可选通过 Promise 返回）；模型数组由 `mount` 返回，而非由钩子返回。

源码编辑或组件卸载会立即中止上一次的 `signal` 并销毁其已挂载模型，即便该钩子的 Promise 尚未兑现。退役后才返回的清理函数依然会被执行，可用于释放不受 `mount` 托管的订阅及其他外部资源。清理逻辑必须仅释放自身资源，绝不可清空或移除共享的结果容器。渲染失败会走 Markdown 既有的错误与就绪路径，并回收该失败修订所拥有的挂载模型。

该直接挂载契约要求运行时支持 `request.mount`，并取代了旧版的按修订独立包裹容器模式。现有直接操作 `container` 的钩子必须重新审视：缓存的原始 DOM 引用无法阻止迟到的写入污染更新后的修订。异步工作完成后应检查 `signal.aborted`，原生 JAML 优先使用 `mount`，并将任意 DOM 修改及其清理严格限定在活跃修订期内。钩子需自行取消其发起的请求、订阅与外部资源；`signal` 无法替它取消任意 JavaScript 执行。

对于受信任且已预先准备好的定义，推荐集成形态如下：

```javascript
async function renderPreparedView(request) {
    const definition = await loadTrustedDefinition(request.source);
    if (request.signal.aborted) return;
    const models = request.mount(definition);
    if (!models) return; // Retired during mounting.
    // The framework owns these models; return cleanup only for other resources.
}
```

`loadTrustedDefinition` 由应用自行提供。`mount` 会执行原生 JAML，它并不会让不受信任的定义变得安全。

该钩子用于替换内置执行器。它是一条所有权边界接缝，而非沙箱或状态桥接层。隔离机制、能力校验、具名动作、状态同步与持久化均归应用所有。切勿对不受信任源码执行同页求值。下方集成示例依赖应用自行提供的隔离渲染器：

```javascript
const markdown = new jam.MandarinMarkdown({
    contentPolicy: 'safe',
    playground: {
        context: { conversationId, messageId },
        render: (request) => isolatedRenderer.mount(request)
    }
});
// Refuse an older runtime that does not implement this additive policy.
if (markdown.contentPolicy !== 'safe') {
    throw new Error('Safe Markdown runtime required');
}
const model = jaml(container, markdown.parse(source));
```

移除消息时请销毁所属的模型或流会话。源码编辑通过原生演练场的文档消息代理（broker）流转，不会自动发布应用动作或持久化状态。

### 演练场呈现形式

<a id="playground-presentation"></a>

使用第一个令牌指定实际源码语法，第二个令牌指定呈现形式。

| 源码类型        | 段落间嵌入式内容          | 独立产物面板               | 可编辑源码与结果             |
| --------------- | ------------------------- | -------------------------- | ---------------------------- |
| JAMLL 记录      | `text jamll-content`      | `text jamll-artifact`      | `text jamll-playground`      |
| 严格 JSON 定义  | `json jaml-content`       | `json jaml-artifact`       | `json jaml-playground`       |
| JavaScript 模块 | `javascript jaml-content` | `javascript jaml-artifact` | `javascript jaml-playground` |

JAMLL 每条元素行使用单个同步表达式，配合缩进子元素以及供受支持选择类元素使用的[数据行](#jamll-data-lines)。JSON 以严格 JSON 语法解析单个 JAML 定义对象或扁平数组。JavaScript 应编写为默认导出 JAML 定义对象或扁平数组的模块。裸标记、已退役标记、经编码或不匹配的围栏标记都会作为普通代码块显示。

嵌入式内容（content）按元素固有尺寸换行并与块起始边对齐；产物面板（artifact）提供独立的结果表面；演练场（playground）则依据可用宽度在结果旁侧或上方展示编辑器。原生所有者统一负责挂载、懒激活与修订清理。每个元素保留各自的样式与语义部件。图表需要挂载运行时中具备 ECharts，并显式指定非零高度。

对于完整定义的嵌入式内容，可选的第三个 info 令牌 `layout=grid` 会启用等宽响应式轨道布局，单轨最小宽度为 `12rem` 且上限受限于可用宽度。省略、传入 `layout=wrap` 或未知值则使用固有尺寸自动换行。其他呈现形式会忽略该布局提示。网格布局保持源码顺序；子元素可通过 `style: { gridColumn: '1 / -1' }` 跨满整行。显式设置的子元素宽度在宿主最大宽度范围内保持优先权威。请使用整行跨度，而非无条件固定列数跨度，以免在窄表面上挤出多余列。详见[紧凑原生选择与面板示例](../JAML/conversational-ui.zh.md#native-elements-without-an-outer-wrapper)。

公开构建器接受 `playground(code, indent?, presentation?, lang?, blockId?, layout?)`。其中 `presentation` 可取 `false`（默认，可编辑演练场）、`true` 或 `'artifact'`（产物面板），或 `'content'`；`layout` 可取 `'wrap'`（默认）或 `'grid'`，且仅对嵌入式内容生效。布尔形式的旧构建器调用仍继续兼容。执行器在保留 `mode: 'source' | 'result'` 的同时，也会收到显式的 `presentation`。呈现形式与布局提示不会创建新的执行器、持久化机制或权限层级。

已保存的 `text jamll` 与 `jaml-playground-result` 围栏会显示为字面代码，且不具备响应准入资格。请保留其原始源码。修改围栏可能偏移后续块的位置，从而破坏持久化的源码证明，因此迁移逻辑必须妥善处理这些身份标识。

渲染器不提供面向已保存源码的“显示源码”切换按钮。可编辑预览保留其高度上限，请在已安装宿主中确认较长控件仍可触达。执行器可调整其所接收结果容器及后代的尺寸，但并不拥有同级的编辑器。既有的状态、取消、打印与信任契约同样适用于全部三种呈现形式。

## MindNode 围栏

<a id="mindnode-fences"></a>

在受信任的 `mandarin` 模式下，语言标识为 `mindnode` 的围栏代码块会直接使用 Jam-UI 原生思维导图渲染器渲染（无需依赖外部 Mermaid）。流式输出期间自动防抖，并保留上一次成功渲染的视图直至新内容解析成功；块替换或卸载时会自动释放全部连接线、平移缩放监听与观察器。

围栏头除 `mindnode` 外还可附带可选布局标识：

-   **布局方向：** `auto`（`mindnode` 围栏默认——依据实测节点尺寸与容器宽高预算在 `right` 与 `balanced` 之间自动择优，绝不自动选择 `left`）、`right`、`left`、`balanced`、`down`，或 `direction=<dir>`。
-   **自适应高度：** `autoheight` / `auto-height` / `autoheight=true`（`mindnode` 围栏默认——在 `--jam-mindmap-min-height` 与 `--jam-mindmap-max-height` 区间内按图幅自适应高度，默认 `16rem` 至 `clamp(24rem, 80vh, 56rem)`），或 `fixedheight` / `fixed-height` / `autoheight=false`（回退至 `--jam-mindmap-height`，默认 `24rem`）。
-   **连接线路径：** `path=smooth`（默认）、`path=orthogonal`、`path=polyline` 或 `path=catmullRom`。
-   **同级对齐：** `aligned` / `alignLevels=true` / `align=true`（默认——同一深度的节点沿列/行边缘对齐），或 `unaligned` / `alignLevels=false` / `align=false`。
-   **工具栏显隐：** `toolbar=hover` / `hoverToolbar=true`（默认——悬停、键盘聚焦或触控设备上显示控制栏），或 `toolbar=always` / `hoverToolbar=false`。
-   **背景网格点：** `grid` / `grid=true`（默认）或 `nogrid` / `no-grid` / `grid=false`（隐藏画布网格点，适合外层宿主已自带点阵背景的场景；宿主也可设置 `--jam-mindmap-grid-image: none`）。
-   **可编辑性：** 默认为只读交互查看器（`readonly` / `editable=false`；支持平移缩放、适配视图、锚定式展开/折叠、选区与拖拽复位）；传入 `editable` / `editable=true` 可开启行内编辑。

围栏内容支持**缩进 Markdown 大纲**（`# 根节点`、`- `/`+`/`*` 项目符号或纯缩进、`标签: 备注` 或 `标签 :: 备注`、`[collapsed]` 折叠标记，以及可选顶部 `@direction`、`@path`、`@alignLevels`、`@hoverToolbar`、`@grid`、`@autoHeight`、`@editable` 指令）与**严格 JSON**（旧版嵌套 `{ Root: { Branch: { Leaf: "note" } } }`、结构化 `{ id, label, note, collapsed, color, side, children }`，或带选项的包装对象 `{ direction, path, alignLevels, hoverToolbar, grid, autoHeight, editable, root }`）。围栏头标识优先于正文指令。

````text
```mindnode path=smooth
# Product Launch
- Research
  - Interviews: 12 sessions
  - Benchmarks
- Delivery [collapsed]
  - Core Runtime
  - Docs
```
````

## 实例构建器方法

<a id="instance-builder-methods"></a>

这些方法用于构建文档内部使用的 `ComponentOption` 对象。

| 方法                                                                 | 签名                                                                                                                                                                | 说明                                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `doc(components)`                                                    | `(components: ComponentOption[]) => ComponentOption`                                                                                                                | 将一组组件包裹在文档容器中。                                                              |
| `header(header, level?)`                                             | `(header: string, level?: number) => ComponentOption`                                                                                                               | 创建标题（`<h1>`–`<h6>`）。支持通过 `{#id}` 指定自定义 ID，通过 `(subtitle)` 指定副标题。 |
| `quote(quotes, indent?)`                                             | `(quotes: string \| ComponentOption[], indent?: number) => ComponentOption`                                                                                         | 创建引用块容器。                                                                          |
| `code(code, indent?, lang?)`                                         | `(code: string, indent?: number, lang?: string) => ComponentOption`                                                                                                 | 创建带语法高亮的代码块。支持 `'math'`（KaTeX）、`'mermaid'` 与 `'mindnode'`。             |
| `playground(code, indent?, presentation?, lang?, blockId?, layout?)` | `(code: string, indent?: number, presentation?: boolean \| 'artifact' \| 'content', lang?: string, blockId?: string, layout?: 'wrap' \| 'grid') => ComponentOption` | 创建可编辑演练场、产物面板或轻量嵌入式内容块。                                            |
| `para(content, indent?)`                                             | `(content: string, indent?: number) => ComponentOption`                                                                                                             | 创建段落。                                                                                |
| `img(src, alt?, indent?)`                                            | `(src: string, alt?: string, indent?: number) => ComponentOption`                                                                                                   | 创建图片。                                                                                |
| `hr(indent?)`                                                        | `(indent?: number) => ComponentOption`                                                                                                                              | 创建水平分隔线。                                                                          |
| `newline(height?, eof?)`                                             | `(height?: string, eof?: boolean) => ComponentOption`                                                                                                               | 创建空白占位行。                                                                          |
| `list(rows, indent?)`                                                | `(rows: string[], indent?: number) => ComponentOption[]`                                                                                                            | 创建有序、无序或待办列表项。                                                              |
| `table(rows, indent?)`                                               | `(rows: any[][], indent?: number) => ComponentOption`                                                                                                               | 创建表格（支持可选斑马纹与悬停高亮）。                                                    |
| `vanilla(content)`                                                   | `(content: string) => ComponentOption[]`                                                                                                                            | 插入原始 HTML 内容。                                                                      |
| `footnote(key, content)`                                             | `(key: string, content: string) => void`                                                                                                                            | 注册一条脚注定义。                                                                        |
| `eof()`                                                              | `() => ComponentOption`                                                                                                                                             | 创建文档末尾占位器。                                                                      |
| `btt()`                                                              | `() => ComponentOption \| undefined`                                                                                                                                | 创建“返回顶部”按钮（当启用 `buildToc` 时）。                                              |
| `titleBar()`                                                         | `() => ComponentOption \| undefined`                                                                                                                                | 创建吸顶标题栏（当启用 `buildToc` 时）。                                                  |
| `navigator()`                                                        | `() => ComponentOption \| undefined`                                                                                                                                | 创建目录导航器（当启用 `buildToc` 时）。                                                  |
| `parseString(value)`                                                 | `(value: string) => string`                                                                                                                                         | 将行内 Markdown 格式解析为 HTML。                                                         |
| `escapeHtml(text)`                                                   | `(text: string) => string`                                                                                                                                          | 转义 HTML 特殊字符。                                                                      |
| `unescapeMd(value)`                                                  | `(value: string) => string`                                                                                                                                         | 反转义已转义的 Markdown 字符。                                                            |

## 行内格式

<a id="inline-formatting"></a>

在段落与行内文本中，`parseString` 支持以下语法：

| 语法                    | 输出                          |
| ----------------------- | ----------------------------- |
| `**bold**`              | `<strong>bold</strong>`       |
| `*italic*` / `_italic_` | `<em>italic</em>`             |
| `~~strike~~`            | `<del>strike</del>`           |
| `==highlight==`         | `<mark>highlight</mark>`      |
| `` `code` ``            | `<code>code</code>`           |
| `~subscript~`           | `<sub>subscript</sub>`        |
| `^superscript^`         | `<sup>superscript</sup>`      |
| `[link](url)`           | `<a href="url">link</a>`      |
| `![alt](src)`           | `<img src="src" alt="alt" />` |
| `[x]` / `[ ]`           | 禁用状态的复选框              |
| `[^key]`                | 脚注引用                      |
| `【badge】`             | `<jam-badge>`                 |
| `:emoji_name:`          | 表情符号字符                  |
| `$$math$$`              | KaTeX 行内数学公式            |
| `$math$`                | KaTeX 行内数学公式            |

## 示例

<a id="examples"></a>

### 基础 Markdown 渲染

<a id="basic-markdown-rendering"></a>

```ts
jamd(
    '#app',
    `
# Hello World

This is a **paragraph** with *formatting*.

- Item 1
- Item 2
- Item 3
`
);
```

### 目录导航

<a id="table-of-contents"></a>

```ts
jamd('#doc', markdownContent, {
    buildToc: true,
    lineBefore: '0.8em',
    lineHeight: 1.7
});
```

### 带演练场的代码块

<a id="code-block-with-playground"></a>

在 Mandarin 方言中，显式的 `jaml-playground` 修饰符会启用带实时预览的可编辑演练场。`jaml-artifact` 会创建独立的结果面板；`jaml-content` 则创建轻量级的段落间结果。产物面板与嵌入式内容均要求显式闭合围栏。未识别的呈现标记仍作为普通代码块展示。

    ```javascript jaml-playground
    jaml('#preview', { type: 'text', value: 'Hello' });
    ```

### 编程式文档构建

<a id="programmatic-document-building"></a>

```ts
const md = new MandarinMarkdown({ buildToc: true, lineHeight: 1.8 });

const doc = md.doc([
    md.header('API Documentation', 1),
    md.para('This document describes the public API surface.'),
    md.header('Authentication', 2),
    md.para('All requests require a valid API key passed in the Authorization header.'),
    md.code(`curl -H "Authorization: Bearer <token>" https://api.example.com/v1/users`, 0, 'bash'),
    md.header('Endpoints', 2),
    md.table([
        ['Method', 'Path', 'Description'],
        ['GET', '/users', 'List all users'],
        ['POST', '/users', 'Create a user'],
        ['DELETE', '/users/:id', 'Delete a user']
    ])
]);

Model.render('#app', doc);
```

### 数据中的行内 Markdown

<a id="inline-markdown-in-data"></a>

```ts
const md = new MandarinMarkdown();
const html = md.parseString('Visit the **docs** at [example.com](https://example.com) for :rocket: fast setup.');
// => 'Visit the <strong>docs</strong> at <a href="https://example.com">example.com</a> for 🚀 fast setup.'
```

### 脚注

<a id="footnotes"></a>

```ts
const md = new MandarinMarkdown();
md.footnote('src', 'See the official documentation at https://docs.example.com');

const rendered = md.parseString('This is a statement with a footnote[^src].');
```

### 数学公式与图表

<a id="math-and-diagrams"></a>

```ts
md.code('E = mc^2', 0, 'math');
md.code('graph TD; A-->B;', 0, 'mermaid');
```
