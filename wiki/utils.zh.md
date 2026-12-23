# `jam.*` 工具 API

[English](utils.md)

`jam` 全局对象是主运行时命名空间。它汇总了 JAML、Elements、Plugins、Styles、Constants、Types 以及 Spoon（实用工具）的所有导出。本文档涵盖最常用的命令式 API。

---

## 运行时就绪状态

<a id="runtime-readiness"></a>

### `jam.themeReady`

在更新后的开发运行时中，加载 Jam-UI 后即可同步访问 `jam.themeReady`。当文档仍在加载时，初始化会在 `DOMContentLoaded` 触发；若文档已处于 interactive/complete 状态，则在下一个微任务中启动。该稳定的 Promise 会保留初始化过程中的拒绝状态，并在 Jam-UI 完成内置令牌初始化、恢复已保存主题状态、发现主题并应用初始主题后兑现。Rambutan 路由渲染会在调用渲染钩子前自动等待该 Promise。

已声明的[主题语言字典](Theme/structure.zh.md#theme-and-swatch-labels)、字体和图片独立于 `jam.themeReady` 加载。在本地化标签加载期间，选择器可先使用内置英文标签。

较早的构建产物可能仅在 `DOMContentLoaded` 时才赋值该 Promise。在将 `await jam.themeReady` 作为就绪屏障前，请先确认其存在：对 `undefined` 执行 `await` 不会等待初始化。在更新后的运行时中，早期的全局深色模式写入会等待 body 色彩配置文件就绪，并合并为最后一次请求。在分配 `colors`/`colorScheme` 调色板前请等待该 Promise。该屏障不保证组件渲染、几何尺寸或字体已经就绪。

### 经典脚本嵌入的主题资源

<a id="theme-assets-for-classic-script-embedding"></a>

在支持 `jam-theme-assets-path` 的运行时中，请在经典运行时脚本执行前在该 `<script>` 上设置此属性。其去除首尾空白后的非空值会在自动初始化开始前成为 `jam.Theme.assetsPath`。缺失或空白值会保持现有路径不变。请托管 `themes.json`、其引用的主题模块和共享 chunk，以及所有[配套资源目录](Theme/structure.zh.md#build-and-discovery)。相对路径会相对于文档基准 URL 解析；若嵌入在应用专属资源路由下，请使用绝对 URL。

动态加载经典运行时的示例：

```javascript
const script = document.createElement('script');
script.src = new URL('jam-ui.js', assetBaseURL).href;
script.setAttribute('jam-theme-assets-path', new URL('themes', assetBaseURL).href);
script.onload = async () => {
    await jam.themeReady;
    // Render the application with its existing mount owner.
};
document.head.append(script);
```

同一属性也适用于 HTML 解析器加载的经典 `<script>` 标签。自动初始化可能在动态脚本的 `load` 回调之前就已启动，因此在该回调中再设置 `Theme.assetsPath` 对初始主题发现来说为时已晚。该属性在初始化前仍可配置。脚本求值后再修改此属性不会重新启动发现流程。此钩子不会配置 ES 模块导入或重复加载运行时，且保留现有的 `jam.themeReady` Promise 与初始化时机。

### `jam.defaultStyleOverrides`

赋值一个选择器到样式的字典，以**最高优先级**覆盖、扩展或屏蔽全局样式配方——优先级同时高于框架默认样式映射和当前主题自身的 `styles` 配方（生效顺序：框架默认样式 → 主题 `styles` → `jam.defaultStyleOverrides`）。

覆盖规则在每次应用主题（`jam.setTheme(...)`、`jam.applyTheme(...)` 或 `theme.apply(el)`）以及启动注册默认主题时动态解析，不会修改主题自身的原始配方。既可以在初始主题发现前设置，也可以在应用或切换主题前更新；若在主题已生效后修改，变更会在下一次应用主题时生效。赋值为 `null` 或 `undefined` 会将其重置为 `{}`。

-   **替换与屏蔽：** 数组值会完整替换匹配的基线或主题条目，而非合并插件数组。将选择器设为 `[]` 可屏蔽该配方（包括屏蔽整个嵌套块，如 `'map-standard': []`）。值为 `undefined` 的条目会被忽略。
-   **嵌套覆盖：** 普通对象值会递归合并到匹配的嵌套基线/主题块中，便于仅覆盖单个子选择器而保留同级配方。
-   **选择器匹配与层叠顺序：** 覆盖项同时支持原始选择器键和等价的精炼/扁平选择器写法（例如 `'jam-table[jam-variant="standard"]'` 可替换 `'table-standard'`，`'map-standard item-line'` 可替换嵌套的 `'map-standard': { 'item-line': [...] }`）；被覆盖的条目会在主题配方（含 `document.header`）之后输出，使 `defaultStyleOverrides` 中的 CSS 规则同样在层叠顺序中胜出。

```javascript
jam.defaultStyleOverrides = {
    'tile > section': ['group.gridline'],
    'table-standard': [Styles.table.stripy],
    'app > header-1': [],
    'map-standard': {
        'item-external': ['text.muted']
    }
};
```

---

## 渲染

<a id="rendering"></a>

### `jam.render(container, option)` / `jaml(container, option)`

将 JAML 对象渲染到 DOM 容器中。对于单个定义，同步返回一个 `Model` 实例。加上 `await` 并不会将其变成就绪 Promise：[渲染完成](./JAML/binder.zh.md#binding-lifecycle)、选项加载、可见几何尺寸和动画稳定属于不同的条件。关于外部初始数据，请参阅[在运行时写入 `vars` 与渲染之前构造模型](./JAML/binder.zh.md#runtime-data-and-authored-definitions)。

```javascript
const model = jam.render('#app', {
    type: 'container',
    vars: { title: 'Hello' },
    components: [{ type: 'indicator', cap: '{{title}}' }]
});
// model.vars.title = 'Updated' — reactive
```

`container` 支持：元素 ID 字符串、CSS 选择器或 `HTMLElement`。

### `jamd(container, markdown, option?)`

将 Markdown 渲染为带目录（TOC）、章节导航和代码工具栏的样式化文档。
生成的文档根节点使用运行时渲染器配置 `stylize: 'markdown'`。

```javascript
jamd(
    '#docs',
    `
# Getting Started

Install and write your first JAML:

\`\`\`javascript
jaml('#app', { type: 'button', cap: 'Hello' })
\`\`\`
`
);
```

### `jam.renderFromString(container, str, option?)`

自动检测语言（JSON、JavaScript、Markdown、Mermaid、HTML）并按对应方式渲染。

对于 JavaScript，若默认导出的对象包含 `jaml` 以及至少一个 CC 定义标记（`showType`、`desc`、`size` 或 `variants`），则会临时注册并通过 CC 变体预览进行渲染。识别采用内容优先策略；`.cc.mjs` 是语言工具链使用的显式文件名约定，而非运行时要求。

```javascript
jam.renderFromString('#app', '{"type":"button","cap":"Hello"}');
jam.renderFromString('#app', 'export default { type: "button", cap: "Hi" }');
jam.renderFromString('#app', '# Hello World');
```

### `jam.renderJSON(container, data)`

将任意 JS 对象自动可视化为 JAML 组件树。数组会呈现为表格或标签，对象会呈现为嵌套包装器。
生成的根节点使用运行时渲染器配置 `stylize: 'json'`。

```javascript
jam.renderJSON('#app', { name: 'Alice', scores: [88, 91, 76] });
```

### `jam.parseJSONAsJAML(data)`

将 JS 对象转换为 `ComponentOption` 而不执行渲染。
返回的根节点使用 `stylize: 'json'`。

```javascript
const option = jam.parseJSONAsJAML(myData);
```

### `jam.renderMindMap(container, data, options?)`

将交互式思维导图直接渲染到容器中，并返回 `MindMapView` 控制器（提供 `element`、`getData`、`toMindNode`、`setData`、`getDirection`/`setDirection`、`getAlignLevels`/`setAlignLevels`、`getHoverToolbar`/`setHoverToolbar`、`getGrid`/`setGrid`、`getAutoHeight`/`setAutoHeight`、`getPath`/`setPath`、`getSelectedId`、`select`、`toggleCollapse`、`expandAll`、`collapseAll`、`addChild`、`addSibling`、`rename`、`beginEdit`、`removeNode`、`reparent`、`relayout`、`fit`、`zoom`、`focusNode` 与 `destroy`）。

`jam` 上同时暴露配套辅助函数：`jam.renderMindMapFromSource(container, source, fenceInfo?, options?)`、`jam.parseMindMapSource(source, fenceInfo?)`、`jam.normalizeMindMapData(input)`、`jam.layoutMindMap(root, options?, measuredSizes?, manualOffsets?)`、`jam.chooseAutoMindMapLayout(root, options?, sizing?, measuredSizes?, manualOffsets?)`、`jam.computeMindMapAutoHeight(bounds, sizing)` 与 `jam.toMindNodeJson(root)`。另见[思维导图构建器](JAML/component.zh.md#mind-map-builder)与 [MindNode 围栏](Plugins/markdown.zh.md#mindnode-fences)。

```javascript
const view = jam.renderMindMap(
    '#mindmap',
    {
        'Release Plan': {
            Build: { Types: 'Zero errors', Bundle: 'Fresh IIFE' },
            Verify: { Unit: 'Pure layout checks', Live: 'Browser inspection' }
        }
    },
    { direction: 'balanced', alignLevels: true }
);
```

### 对话框与弹窗所有权

<a id="dialog-and-popup-ownership"></a>

先选择[交互与呈现方式](JAML/purpose-and-composition.zh.md#choose-interaction-and-presentation)，再对比具体的构造与生命周期契约。定义对象、响应式 `Model` 以及其构建出的元素是不同的输入。

| API                                                                         | 输入与结果                                           | 响应式数据所有者                                                                                        | 决策与关闭行为                                                                       |
| --------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `jaml.yesNoDialog(prompt, onYes?, onNo?, styles?, options?, jamlOverride?)` | 提示内容 → 可编辑的 JAML 定义                        | 由后续渲染路径提供                                                                                      | 调用所选回调；既不挂载也不关闭呈现层，且没有仅结算一次（once-only）的保护机制。      |
| `jam.popup(target, content, option?, type?)`                                | 支持的内容，包括 JAML 定义或已构建元素 → `undefined` | 定义会直接作为组件内容构建。若需响应式 `vars`，调用方应先构造 `Model`、灌入数据并传入 `model.build()`。 | 使用共享弹窗所有者；调用方负责管理其内容模型以及响应与生命周期策略。                 |
| `jam.popupYesNo(target, prompt, onYes, onNo, option?)`                      | 提示内容 → `undefined`                               | 构建组件内容，不包含响应式 `Model`                                                                      | 在调用任一回调前先请求关闭弹窗；不等待 Promise，也没有模态框辅助函数的单次结算保护。 |
| `jam.renderModal(container, option, config?)`                               | JAML 定义或定义数组 → `Model` 或对应的 `Model[]`     | 创建并渲染对应模型                                                                                      | 负责模态框挂载与所配置的关闭方式；应用回调负责异步完成流程与操作状态管理。           |
| `jam.modalYesNo(container, prompt, onYes, onNo, styles?, option?)`          | 提示内容 → `undefined`                               | 在内部创建模态框的模型                                                                                  | 仅结算一次决策并在执行回调前触发关闭；不等待 Promise。                               |

决策回调会接收所在根组件/根模型：经由模型/模态框路径时接收响应式 `Model`，经由直接弹窗辅助路径时接收组件根节点。嵌套的 `yesNoDialog` 接收的是外层根节点，而不是单独的对话框模型。将回调参数命名为 `model` 并不会自动建立响应式 `vars`。

若需要响应式弹窗，请使用[显式 `Model`/构建配方](JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)。对于模态框，请将**定义对象**传给 `renderModal` 并在返回的模型上写入运行时数据，不要将 `Model` 实例或 `model.build()` 传给该参数。无论是回调返回 Promise 还是按钮外观禁用，都不会改变辅助函数的生命周期。请为进行中、失败、取消和迟到结果应用[异步操作契约](JAML/purpose-and-composition.zh.md#own-asynchronous-operations)。

### `jam.renderModal(container, option, config?)`

将 JAML 对象渲染为模态对话框。位置和尺寸由调用方的宿主/布局与内容样式决定，此辅助函数不会自动居中内容。原生 `card` 搭配 `cap` 已自带标题栏。请先选择[交互与呈现方式](JAML/purpose-and-composition.zh.md#choose-interaction-and-presentation)；局部编辑可以直接内联或紧邻触发器展示。对于是/否（Yes/No）决策，在合适场景下优先使用[确认辅助函数](choosing-native-capabilities.zh.md#confirmations-and-editing-dialogs)及其托管生命周期。

第三个参数可传 `click2Close`（布尔值，默认 `true`），或包含 `click2Close`、`onclose`、`curtainCSS`、`blur`、`dimmer`、`curtainMode`、`presentation` 与 `drawerBreakpoint` 的配置对象。`click2Close` 在打开时决定是否允许 Escape/遮罩层关闭；后续修改原配置对象不会更新已打开的模态框。它也不会拦截可编辑构建器的保存/取消回调；请在这些回调中自行设置进行中拦截门控，并在打开时选择兼容的关闭策略。

`curtainMode: 'active'` 为默认值：复用的单个遮罩层会阻挡下层兄弟模态框，同时保持顶层模态框可交互。`'shared'` 会让兄弟模态框都位于共享遮罩层之上。第一个模态框决定该容器的模式，直到最后一个模态框被移除。遮罩层的效果强度也保持首个遮罩层的设置；后续打开的模态框不会叠加暗度或替换其效果。

只要容器中仍有物理存在的模态框，该容器会禁止用户滚动；当最后一个模态框卸载完成（包含退出动画）后，恢复其先前的 overflow 样式。其他祖先元素不会被锁定，程序化滚动仍然可行，且模态框内容自行管理其滚动区域。滚动锁定独立于[模态框焦点与背景契约](#modal-focus-and-background)。另见[遮罩层效果](#jamshowcurtainel-option)与[确认框所有权](#jammodalyesnocontainer-prompt-onyes-onno-styles-option)。这些堆叠与效果契约需要更新后的开发运行时，请核对所用构建产物。

```javascript
const model = jam.renderModal(
    '#app',
    {
        type: 'card',
        cap: 'Confirm',
        components: [
            { type: 'label', cap: 'Are you sure?' },
            { type: 'button-cta', cap: 'OK', onclick: 'jam.closeTopModal()' }
        ]
    },
    { click2Close: true, onclose: (m) => nutmeg.info('Closed') }
);
```

#### 在退出动画结束后关闭指定模态框

<a id="close-a-specific-modal-after-its-exit-animation"></a>

异步操作结束时，仅应关闭拥有该操作的模态框实例。先立即停用该操作的回调和订阅，然后对捕获到的模型元素调用 `jam.removeAnimatedly(element.parentNode, element)`。这会触发其原生退出动画并在动画结束后将其移除，随后原生卸载流程会销毁模型。不要先调用 `model.destroy()` 或先移除外层宿主，也不要在可能有新模态框位于顶层时调用 `closeTopModal()`。请保留应用的单次关闭和当前实例守卫。

对于移除后必须执行的应用清理（包括通过 Escape/遮罩层关闭），请使用定义上的 `onunmount` 钩子。在当前运行时中，当 `renderModal` 添加自身卸载处理器时，定义上标量形式的 `on: { unmount: callback }` 不会被保留；请优先使用 `onunmount`。配置中的 `onclose` 是关闭交互回调，并非通用的程序化移除钩子。若最终清理需要移除应用自有的外层宿主或恢复应用焦点，请使用 `queueMicrotask` 延迟该部分逻辑，以确保原生卸载清理先完成，并在执行前确认没有替代实例接管该宿主或焦点。

下面的集成片段假设 `model` 是 `renderModal` 返回并捕获的结果，`retireOperation` 是应用幂等的状态/订阅清理函数：

```javascript
function closeOwnedModal() {
    retireOperation();
    const element = model.element;
    if (element?.parentNode) {
        jam.removeAnimatedly(element.parentNode, element);
    }
}
```

#### 模态框焦点与背景

<a id="modal-focus-and-background"></a>

支持原生模态框无障碍能力的开发构建会自动管理初始焦点、键盘焦点限制、宿主范围内的背景惰性（inertness）以及按条件将焦点返回触发元素。活动模态框及其拥有的原生弹窗链共同构成焦点区域；在共享遮罩层模式下，活跃的兄弟模态卡片同样保持可达。背景惰性会保留所传入模态宿主内兄弟节点原有的状态；对于任意宿主容器，这并不等同于整页级保证。

仅当卸载后捕获的触发元素仍连接在文档中，且在剩余模态框约束下仍符合聚焦条件时，才会尝试归还焦点。当未被处理且不处于输入法组合态的 Escape 到达模态框监听器时，会先关闭该模态框拥有的弹窗，再关闭模态框本身。`yesNoDialog` 构建器可能会更早处理 Escape、阻止默认事件并调用 No，因此其决策路径优先于上述弹窗回退顺序。组合使用两者时请验证预期顺序。应用负责提供无障碍名称，并验证所需的键盘与辅助技术操作流程。

较早的构建缺少此集成。请核对实际使用的运行时并保留其原生所有权；现有适配器仅用于填补已验证的缺口。单独的弹窗或 `yesNoDialog` 定义本身不会自动获得模态框行为。

### 自适应模态呈现

<a id="adaptive-modal-presentation"></a>

`jam.configureModalPresentation({ presentation: 'auto', drawerBreakpoint: 48 })` 为后续模态框调用设置默认呈现方式。`presentation` 可选 `'auto' | 'dialog' | 'drawer'`；`drawerBreakpoint` 为有限非负 `rem` 数值。默认值分别为 `'auto'` 和 `48`。

`jam.renderModal` 支持按单次调用传入这些选项。自动模式下，当传入的宿主宽度小于或等于断点时使用底部抽屉，否则使用对话框。宿主宽度或根 `rem` 变化时，已挂载的模型会被保留。强制抽屉呈现始终从底部边缘弹出。更改全局默认值不会影响已打开的模态框，它们会保留各自已解析的选项。

带 `stylize: "modal"` 的对话框卡片通过内边距偏移（insets）在宿主内居中，从而将 `transform` 留给动画使用。可通过设置 `--jam-modal-inset-top`、`--jam-modal-inset-inline` 或 `--jam-modal-inset-bottom` 覆盖 `--jam-space-xl`。浮动卡片和预览器保持各自原有的定位方式。

呈现方式不会取代模态框的生命周期、遮罩层、关闭回调或焦点/背景所有权。与保留态的 [`jaml.drawer`](JAML/drawer-and-previewer.zh.md#retained-drawers) 不同，关闭模态框会将其销毁。`jam.modalYesNo(container, prompt, onYes, onNo, styles?, options?)` 的第六个参数除 `dimmer` 和 `blur` 外，也接受 `presentation` 和 `drawerBreakpoint`。对于文件内容，请通过 `renderModal` 挂载 [`jaml.previewer` 定义](JAML/drawer-and-previewer.zh.md#file-preview-definitions)。

### `jam.closeTopModal()`

关闭最顶层的模态弹窗。

### `jam.popupYesNo(target, prompt, onYes, onNo, option?)`

当操作需要用户做出决策时，在目标元素旁显示是/否确认弹窗。两个决策回调都会在调用传入函数前先请求关闭弹窗；该辅助函数不会等待异步保存。对于失败时需保持打开的编辑器，请使用可编辑定义与自有弹窗生命周期，详见[重命名示例](JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)。第五个参数是弹窗选项对象；此辅助函数返回 `undefined`。回调接收对话框根组件；该函数不会构造响应式 `Model`，也不会提供单次决策结算保护。重复触发的业务动作仍需放在应用自身的操作门控之后。点击外部隐藏弹窗不会触发 No 回调；请同样在呈现层的替换、关闭和销毁路径中释放自有资源。该函数使用[共享弹窗所有者](JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing)，请勿将其返回值当作弹窗句柄保存。

```javascript
jam.popupYesNo(
    someElement,
    'Delete this item?',
    () => nutmeg.warn('Deleted'),
    () => nutmeg.info('Cancelled')
);
```

---

## 通知

<a id="notifications"></a>

### `jam.notify(content, option?)`

显示一条通知，返回 `NutmegNotify` 实例。对于纯文本结果，请直接传入消息字符串；传入可识别的 JAML 内容对象会切换为自定义模式并采用不同的默认级别。关于纯文本与交互式内容、外部字面文本、稳定 ID 与生命周期所有权，请参阅[选择通知内容](JAM-UI/notify.zh.md#choose-the-notification-content)。

```javascript
jam.notify('File saved', { level: 'success', duration: 3000 });
jam.notify('Upload failed', { level: 'error', type: 'card', pinnable: true });
```

### `nutmeg.*` — 级别快捷方式

<a id="nutmeg--level-shortcuts"></a>

```javascript
nutmeg.info('Processing...');
nutmeg.success('Done!');
nutmeg.warn('Session expiring');
nutmeg.error('Connection lost');
nutmeg.hurray('Level up!');

// Custom color notifications
nutmeg.gold('Special event!');
nutmeg.coral('Custom highlight');
```

### `NutmegNotify.config(option)`

配置全局通知默认项。

```javascript
NutmegNotify.config({
    position: 'right', // 'left' | 'center' | 'right'
    defaultDuration: 4000,
    defaultType: 'card' // 'banner' | 'card'
});
```

> **简写：** `nutmeg.config(option)` 等价于 `NutmegNotify.config(option)`，可直接通过代理进行全局配置。

### `NutmegNotify.clear()`

移除所有当前活跃的通知。

---

## 弹窗与模态框

<a id="popups--modals"></a>

### `jam.popup(target, content, option?, type?)`

显示锚定在元素或鼠标事件上的弹窗。可选的第 4 个参数 `type` 接受 `PopupType` 键（例如 `'dropDown'`、`'tip'`、`'contextMenu'`）以套用预定义配置。

JAML 定义会作为组件内容直接构建。若需要响应式模型数据，请传入显式构造的模型所构建的元素并保留其清理所有者；详见[弹窗内容与焦点](JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing)和[重命名示例](JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)。

```javascript
jam.popup(buttonElement, 'Click me for details');
jam.popup(mouseEvent, 'Tooltip text', { showDelay: 200 });
jam.popup(target, content, {}, 'dropDown'); // dropdown-styled popup
```

### `jam.closePopup(delay?)`

关闭当前弹窗。

```javascript
jam.closePopup(); // immediate
jam.closePopup(200); // after 200ms
```

### `jam.dropDown(target, content, option?)`

显示下拉弹窗。是 `jam.popup(target, content, option, 'dropDown')` 的便捷封装。

```javascript
jam.dropDown(this, this.ref.menu, { position: 'bottom' });
```

### `jam.closeDropDown()`

`jam.closePopup()` 的别名。关闭当前打开的下拉弹窗。

<a id="jamopenmenuanchor-items-options"></a>

### `jam.openMenu(anchor, items, options?)`

打开由 [`jaml.menu()`](JAML/component.zh.md#declarative-action-menus-jamlmenu) 构建的声明式 WAI-ARIA 动作菜单，可锚定至触发元素 `HTMLElement` 或指针事件 `MouseEvent`（当 `anchor.type === 'contextmenu'` 时自动选用 `PopupType.contextMenu`，否则选用 `PopupType.dropDown`）。

-   **返回值 `MenuHandle`：** `{ close: () => void, popup: PapayaPopup, model: IModel }`。弹窗触发 `contentretire`（隐藏、替换或销毁）时，辅助函数会自动销毁菜单的 `Model`。
-   **`options`（`OpenMenuOptions`）：** 合并 `MenuOptions`（`ariaLabel`、`dense`、`minWidth`、`closeOnSelect`、`onSelect`）与 `Partial<ShowPopupOption>` 覆盖项。默认配置 `role: 'menu'`、`fitViewport: 'shrink'`、`initialFocus: true`、`restoreFocus: true`、`dismissOnEscape: true`、`dismissOnFocusOut: true`、`syncAriaExpanded: !isContext`、`showArrow: false` 与 `click2Hide: false`。

```javascript jaml-playground
export default {
    type: 'button-ghost',
    icon: '⋯',
    styles: ['icon.chars'],
    attrs: { 'aria-label': 'Item actions' },
    onclick() {
        jam.openMenu(
            this,
            [
                { type: 'section', cap: 'Actions' },
                { cap: 'Rename', shortcut: 'F2', onclick: () => nutmeg.info('Rename') },
                '---',
                { cap: 'Delete', danger: true, onclick: () => nutmeg.warn('Delete') }
            ],
            { ariaLabel: 'Item actions', align: ['right'] }
        );
    }
};
```

### 上下文操作按钮

<a id="contextual-action-buttons"></a>

需要具备完整键盘导航、Escape/焦点恢复与自动模型销毁的无障碍 WAI-ARIA 菜单时，优先使用 `jam.openMenu(anchor, items, options)` + `jaml.menu()`。对于轻量级临时按钮组，仍可在 `jam.dropDown` 中直接放置原生按钮（`jam.dropDown` 不返回弹窗句柄，`jam.closeDropDown()` 关闭当前共享弹窗）：

```javascript jaml-playground
function actions() {
    return {
        type: 'container',
        styles: ['layout.flex(direction:column)'],
        components: ['Pin', 'Archive'].map((action) => ({
            type: 'button-ghost',
            cap: action,
            styles: ['align(left-middle)', 'cap.text(align:left)'],
            onclick() {
                console.log(action);
                jam.closeDropDown();
            }
        }))
    };
}
export default {
    type: 'button-ghost',
    icon: '⋯',
    styles: ['icon.chars'],
    attrs: { 'aria-label': 'Chat actions' },
    onclick() {
        jam.dropDown(this, actions(), { position: 'bottom', align: 'right' });
    },
    oncontextmenu(event) {
        event.preventDefault();
        jam.popup(event, actions(), {}, 'contextMenu');
    }
};
```

即使支持右键菜单，也应保留普通的点击/键盘入口。该辅助函数不会自动阻止浏览器默认右键菜单，需由应用事件处理器调用 `preventDefault()`。原生弹窗配置负责定位和点击外部关闭。这个基础示例并未实现完整的无障碍菜单：应用仍需自行管理初始焦点、Escape/焦点恢复行为、展开状态以及菜单专用的键盘语义；在未实现这些交互前不要随意添加 menu 角色。请将回调限定在所选记录作用域内，在激活时重新检查操作资格，并在视图失效时关闭自有弹窗。

在此辅助路径中，弹窗内容定义顶层的 `onafterrender` 回调不是可见就绪钩子：内容是直接构建而非经由该 Model 钩子渲染的。请监听弹窗自身的 `showing` 事件并校验聚焦条件，在所有权结束时取消延迟聚焦。使用 `hidestart` 进行即时交互清理，使用匹配的 `contentretire` 快照完成最终呈现销毁；`hiding` 会在退出动画结束后触发。在实现初始焦点或展开状态同步前，请参阅[弹窗内容、焦点与关闭时机](JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing)。

<a id="jamlyesnodialogprompt-onyes-onno-styles-options"></a>

### `jaml.yesNoDialog(prompt, onYes?, onNo?, styles?, options?, jamlOverride?)`

构建完整的可编辑确认对话框 JAML 定义。请单独选择[交互与呈现方式](JAML/purpose-and-composition.zh.md#choose-interaction-and-presentation)；此构建器并不隐含必须使用模态表面。该函数只创建定义而不挂载，请使用现有的弹窗或模态框所有者来呈现。`jam.yesNoDialog` 仍是同一函数的别名，参数顺序相同。

`prompt` 可以是文本、已有 DOM 元素、JAML 定义或 JAML 定义数组。Yes/No 回调接收外层根组件/根模型；嵌套此定义不会创建新的根节点。响应式模型数据需要拥有模型的渲染路径，见[重命名集成](JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)。可选的第五个参数接受 `yesCap`、`noCap` 和 `actions`；省略或为 nullish 的标题会使用现有的确认（Confirm）和取消（Cancel）翻译。标题值遵循标准 JAML `cap` 契约，包括翻译字符串、绑定与显式空文本。仍传四个参数的现有调用方保持原有默认行为。在支持[最终 JAML 覆盖](JAML/component.zh.md#final-jaml-overrides)的运行时中，第六个参数可在保留提示、操作区和键盘处理器的前提下定制返回的对话框根节点。请将可编辑内容放在 `prompt`，操作按钮标题放在第五个参数，根节点 ID/样式/调用方钩子放在第六个参数。这与 `jam.modalYesNo` 的呈现选项参数不同。

在支持 `options.actions` 的开发运行时中，传入 `actions: {}` 可获得靠末对齐、紧凑且等宽的操作区。传入 `actions: { variant: 'stacked' }` 可获得全宽垂直堆叠且 CTA 在视觉上排在首位的效果。Cancel 在 DOM 顺序中仍排在第一位；呈现所有者仍负责决定初始焦点，且对于破坏性操作应有意将初始焦点放在 Cancel 上。操作区支持共享的 [JAML 覆盖](JAML/component.zh.md#final-jaml-overrides)契约以配置样式、属性和钩子，但不能替换或追加其生成的 `components`。第六个参数仍用于定制整个对话框，而非操作区。省略 `actions` 将保留早期的直接 prompt/divider/Cancel/CTA 兄弟节点结构。启用此可选项前请核对所用构建产物。

该构建器选用共享的 [`actions` 紧凑变体](Theme/stylize.zh.md#compact-actions)，不附加私有操作区布局 CSS。在对话框之外请直接使用该样式角色，在对话框中则使用此选项而非手动重组构建器返回的子节点。纯 `variant: 'stacked'` 选用全宽堆叠角色。堆叠优先于紧凑，因此 `variant: 'compact stacked'` 依然为全宽；紧凑尺寸仅适用于非堆叠组。请将提示/表单布局与操作区分开：`layout.autoalign` 可让提示占满全宽，同时保持操作区紧凑。破坏性按钮配色使用现有的语义色 `danger`；颜色不会决定初始焦点，也不会改变决策回调。

```javascript
const dialog = jaml.yesNoDialog(
    'Apply these changes?',
    (model) => applyChanges(model),
    () => cancelChanges(),
    [],
    { yesCap: 'Apply', noCap: 'Keep editing', actions: {} },
    { id: 'apply-changes', attrs: { 'aria-label': 'Apply changes' } }
);
```

获得焦点的原生按钮保留各自的 Enter 激活行为。在对话框其他位置按 Enter 会确认，按 Escape 会取消；已被阻止默认行为或处于输入法组合态的按键事件不会触发决策。该构建器本身不会关闭宿主、限制焦点或保证回调只执行一次：这些仍由弹窗/模态框呈现所有者负责。如果你需要托管的模态生命周期而非可编辑定义，请使用 [`jam.modalYesNo`](#jammodalyesnocontainer-prompt-onyes-onno-styles-option)。

### `jam.modalYesNo(container, prompt, onYes, onNo, styles?, option?)`

显示带是/否按钮的确认模态框。可选的第六个参数用于配置布尔值或数值形式的 [`dimmer` 与 `blur` 效果](#jamshowcurtainel-option)；第五个参数仍为样式数组。若需要无模糊的变暗背景，可使用 `jam.modalYesNo(container, prompt, onYes, onNo, [], { dimmer: true, blur: false })`。省略效果时保留现有遮罩默认设置。通过按钮或构建器键盘触发的决策会在调用对应回调前启动关闭。点击遮罩层或全局按 Escape 关闭时，会在卸载完成后通过模态框关闭回调触发 No。两条路径共享单次决策守卫，且均不等待返回的 Promise。这些呈现选项无法替换其关闭回调。当失败的异步保存必须让对话框保持打开时，请使用可编辑的 `jaml.yesNoDialog` 定义，搭配应用自有的提交控制与合适的呈现生命周期；详见[可编辑操作配方](JAML/purpose-and-composition.zh.md#choose-the-whole-operation-before-its-parts)。获得焦点的原生 Cancel 和 Confirm 按钮保留各自的 Enter 行为。对话框会忽略已阻止或输入法组合态的按键事件；在对话框其他位置按 Enter 会确认。焦点与背景交互遵循所用运行时的[模态框所有者契约](#modal-focus-and-background)。

```javascript
jam.modalYesNo(
    '#app',
    'Are you sure you want to delete this item?',
    () => nutmeg.success('Deleted'),
    () => nutmeg.info('Cancelled')
);
```

### `jam.closeTopModal()`

关闭最顶层的模态框。

### `jam.showCurtain(el, option?)`

在元素上显示模糊/变暗遮罩层。返回新建的遮罩层元素；若已存在遮罩层或目标缺失，则返回 `undefined`。重复调用会保留已有遮罩层的效果。

`blur` 和 `dimmer` 均接受布尔值或数字。`blur: true` 选用 10 像素半径；数值型 `blur` 为非负像素半径（该 API 接收几何数值而非 CSS 长度字符串）。`dimmer: true` 选用 `hsl(0 0% 0% / 0.2)`；数值型 `dimmer` 为夹紧到 0–1 范围的不透明度。两种效果可以叠加。负的 `blur` 会夹紧为 0，非有限数值效果会被禁用。`css` 用于覆盖计算出的遮罩层声明；模态框使用 `curtainCSS` 实现相同用途。

两者都省略时默认启用模糊。仅禁用 `blur` 时启用默认变暗；仅禁用 `dimmer` 时启用默认模糊。两者都设为 `false`（或 `0`）会得到透明遮罩层。移除遮罩层后会释放这些设置。`resetCurtain` 仅更改内容和点击处理，不改变效果强度。

```javascript
const curtain = jam.showCurtain('#app', {
    blur: true,
    onclick: () => jam.removeCurtain('#app')
});
```

### `jam.removeCurtain(el)`

移除遮罩层。

---

## 定位与高亮

<a id="locating--highlighting"></a>

### `jam.locate(el, option?)`

滚动至目标元素并用定位框高亮显示。

```javascript
jam.locate('#email-field'); // scroll + highlight
jam.locate('#email-field', { color: 'red', width: 4 }); // custom locator
```

---

## 浏览器代理（`jam.agent`）

<a id="browser-agent-jamagent"></a>

`AgentUtil` 暴露了一套与传输层无关的浏览器检查与交互 API。JAM-UI 在加载时会自动创建 `jam.agent`；浏览器工具链可直接调用，无需依赖 Playground 桥接层。

### 配置与导出

<a id="setup-and-exports"></a>

| 导出项                               | 类型                                | 说明                                         |
| ------------------------------------ | ----------------------------------- | -------------------------------------------- |
| `jam.agent`                          | `JamAgentApi`                       | 默认代理实例。                               |
| `jam.DEFAULT_AGENT_STYLE_PROPERTIES` | `string[]`                          | 快照与样式查询中默认采集的计算样式属性列表。 |
| `jam.createAgentUtil(options?)`      | `(AgentUtilOptions) => JamAgentApi` | 创建一个独立实例。                           |
| `jam.installAgentUtil(options?)`     | `(AgentUtilOptions) => JamAgentApi` | 创建一个实例、赋值给 `jam.agent` 并返回。    |

对应的 TypeScript 导出为 `AgentLocator`、`AgentSnapshotOptions`、`AgentUtilOptions` 和 `JamAgentApi`。`AgentUtilOptions` 当前仅接受 `defaultStyleProperties`。

```javascript
const compactAgent = jam.createAgentUtil({
    defaultStyleProperties: ['display', 'width', 'height', 'color']
});

// Replace the global instance when every integration should use this profile.
jam.installAgentUtil({
    defaultStyleProperties: ['display', 'visibility', 'width', 'height']
});
```

### 定位器与快照作用域

<a id="locators-and-snapshot-scope"></a>

`AgentLocator` 支持以下字段：

| 字段           | 匹配方式                                                    |
| -------------- | ----------------------------------------------------------- |
| `jid` / `jam`  | 按元素的 `[jam="..."]` 属性直接查找。该查找优先于其他字段。 |
| `jno`          | 数字型 JAM 元素编号。                                       |
| `id`           | 精确匹配的 DOM `id`。                                       |
| `cap`          | 精确匹配的元素 `cap` 值。                                   |
| `type`         | 不含 `jam-` 前缀的 JAM 标签名。                             |
| `text`         | 去除首尾空白后精确匹配的 `innerText`/`textContent`。        |
| `textIncludes` | `innerText`/`textContent` 的子串匹配。                      |

`AgentSnapshotOptions` 支持 `selector`、`scope`、`maxDepth` 和 `rootLocator`。默认情况下，代理检查 `#result, #result-card`（即 Playground 渲染作用域）。可使用 `selector` 指定特定应用根节点，或用 `scope: 'body'` 覆盖整个页面。`maxDepth` 限制序列化的子节点深度，而 `rootLocator` 用于过滤 `getAgentSnapshot()` 返回的根节点。

序列化后的 JAM 节点包含身份信息、type/subtype、cap、文本、取整后的矩形边界、计算样式以及适用状态（如 `value`、`data`、`checked`、`disabled`、`readOnly` 与 `checkType`）。

### 检查与操作方法

<a id="inspection-and-action-methods"></a>

| 方法                            | 用途                                                                                                                                            | 主要载荷字段                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `getAgentSnapshot(options?)`    | 同步返回当前页面快照。                                                                                                                          | `selector`, `scope`, `maxDepth`, `rootLocator`                                                              |
| `runElementSnapshot(payload)`   | 返回带请求关联 ID 的快照结果。                                                                                                                  | `requestId`, `options`                                                                                      |
| `runElementQuery(payload)`      | 查找所有匹配的 JAM 元素并序列化每个匹配项。                                                                                                     | `requestId`, `locator`, `options`                                                                           |
| `runElementStyles(payload)`     | 读取单个 JAM 元素的选定计算样式。                                                                                                               | `requestId`, `locator`, `properties`, `options`                                                             |
| `runElementProperties(payload)` | 读取属性路径，并可选返回成员列表或快照。                                                                                                        | `requestId`, `target` 或 `locator`, `property`/`properties`, `includeMembers`, `includeSnapshot`, `options` |
| `runElementMethod(payload)`     | 调用 DOM/JAM 元素上的方法路径。                                                                                                                 | `requestId`, `target` 或 `locator`, `method`/`path`, `args`, `settleMs`, `includeSnapshot`, `options`       |
| `runRuntimeMethod(payload)`     | 调用 `jam` 或其他 `window` 命名空间上的方法路径。                                                                                               | `requestId`, `namespace`, `method`/`path`, `args`, `settleMs`, `options`                                    |
| `runAgentAction(payload)`       | 对单个 JAM 元素执行 `click`、`set_value` 或 `set_data`。                                                                                        | `actionId`, `locator`, `action`, `value`/`data`, `settleMs`, `options`                                      |
| `runAgentBatchAction(payload)`  | 按顺序执行 `actions` 数组，并为每个动作返回一条结果。                                                                                           | `actionId`, `actions`, `settleMs`, `options`                                                                |
| `runElementRects(payload)`      | 读取一个或多个 DOM/JAM 目标的精确矩形区域，可选包含 JAM 快照。                                                                                  | `target`/`targets`, `snapshot`/`includeSnapshot`, `maxDepth`, `settleMs`, `options`                         |
| `runPointerMove(payload)`       | 在显式页面坐标或相对目标左上角的位置派发 `mousemove`。未提供 `position` 的目标默认取其中心点。                                                  | `target`, `x`/`y`, `position`, `settleMs`, `options`                                                        |
| `runBrowserCommand(payload)`    | 分发 `pointer_move`、`element_rects`、`element_properties`、`element_method`、`runtime_method`、`controllable_snapshot` 或 `operate_controls`。 | `requestId`, `command`，以及所选命令的对应字段                                                              |

`set_value` 会同时派发 `input` 和 `change` 事件；`set_data` 会派发 `change` 事件。动作与方法调用在返回前默认等待 `50ms`，而矩形查询默认无延迟。

元素目标可以是 CSS 选择器字符串、`{ selector }`、`{ locator, options? }` 或裸 `AgentLocator`。方法参数还支持 `{ $target: ... }`、`{ $locator: ... }` 和 `{ $selector: ... }`；代理会在调用前将这些包装解析为实时 DOM 元素。点分属性与方法路径会拒绝包含 `__proto__`、`prototype` 和 `constructor` 的分段。

### 可控元素快照与语义操作

<a id="controllable-elements-snapshot-and-semantic-operations"></a>

除了 `getAgentSnapshot()`（面向 QA 的完整 DOM/样式快照）外，Jam-UI 2.0 还在 `jam.agent` 上提供了面向 LLM 的紧凑控制界面（面向旧版构建时请先校验 `typeof jam.agent?.getControllableSnapshot === 'function'`）：

| 方法                                                       | 用途                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | 主要参数                                                                               |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `getControllableSnapshot(options?)` / `describe(options?)` | 返回经适配器匹配的可控元素紧凑快照（包含 `cap`、`valueKey`、`group`、`help`/`tip`、含 `min`/`max`/`step`/`minLength`/`maxLength`/`pattern`/`required`/`nullable`/`clearable` 的输入 `rules`、`select`/`radio`/`checkbox`/`tags` 的 `options`、带 `usage`/`confirm` 的动作 `button`/`buttongroup`、`table`/`tree` 的可排序/可筛选列、`drawer`/`foldable`/`tabs`，以及针对 `indicator`/`progress`/非默认容器 `state` 的独立只读 `readouts`）。不包含任何 CSS 样式或布局矩形。 | `scope`, `selector`, `includeReadouts`, `includeHidden`, `waitOptionsMs`, `maxOptions` |
| `execute(ops, options?)`                                   | 通过原生元素契约（`setValue(val, el.jid, true)`、`sortTable` 等）执行一项或多项语义操作（`set`、`clear`、`reset`、`validate`、`click`、`select`、`sort`、`filter`、`reset_filter`、`select_rows`、`toggle_row`、`switch_tab`、`toggle_fold`、`open`、`close`），并返回逐项结果、校验错误以及操作后 `diff`（`changed`、`added`、`removed`、`readouts`）。                                                                                                                    | `ops`, `scope`, `selector`, `confirmed`, `settleMs`, `highlight`                       |
| `validateControls(options?)`                               | 校验作用域内活跃的输入/选项控件，返回 `{ valid, items }`。                                                                                                                                                                                                                                                                                                                                                                                                                  | `scope`, `selector`                                                                    |
| `registerAdapter(adapter)`                                 | 注册自定义控件适配器（返回清理函数）。                                                                                                                                                                                                                                                                                                                                                                                                                                      | `{ name, priority?, matches, describe, execute? }`                                     |
| `subscribeSurface(cb, options?)`                           | 监听所有匹配 `selector`/`scope` 的根节点（回退到 `document.body`）的防抖变更，并返回清理所有观察器与监听器的函数。                                                                                                                                                                                                                                                                                                                                                          | `cb`, `scope`, `selector`, `debounceMs`                                                |

**发现范围与声明式 `agent` 参数：**

-   发现机制基于适配器。内置适配器覆盖可见的 `input`（text、number、password、file 等）、`switch`、`datepicker`/`daterangepicker`/`timepicker`、`select`/`radio`/`checkbox`/`tags`、`button`/`buttongroup`、`table`/`tree`、`drawer`/`foldable` 与 `[role="tablist"]` `tabs`，以及只读的 `indicator`/`progress`/非默认容器 `state` 读数（readouts）。
-   **适配器前排除规则：** 常规遍历会在复合控件叶子处停止（因此不会遍历表格、按钮组或选项列表内部的嵌套子控件），并在调用任何适配器之前跳过未显式配置 `agent` 的内部框架/工具栏按钮（例如清除/重置图标和标签页按钮）。
-   **未内置适配的可发现微件：** 独立的 `calendar`、`chart` 和 `map` 元素会在发现过程中被遍历，但没有内置适配器；可通过 `jam.agent.registerAdapter()` 注册自定义适配器以暴露它们。
-   在任意元素或容器上设置 `agent: false`，即可将该元素及其整个子树从发现和执行中排除（包括 `selector` 或嵌套 `scope` 查询）。
-   设置 `agent: { label?, hint?, aliases?, confirm?, scope?, readOnly?, redact? }` 可添加口语/LLM 同义词、标记具名作用域、通过 `{ confirmed: true }` 拦截高风险操作，或向适配器传递 `readOnly`/`redact` 元数据。
-   内置适配器强制执行 `agent: { redact: true }`（且 `input-password` 默认启用，除非显式设置 `agent: { redact: false }`）：省略所有由值派生的字段（包括 `value`、`defaultValue`、`checked`、`selectedValues` 和表格列的 `filterOptions`）且不暴露任何操作；同时也强制执行 `agent: { readOnly: true }`。自定义适配器自行负责其返回的描述符，并应在适用处遵循 `ctx.meta.redact` 和 `ctx.meta.readOnly`。`input-file` 的值无法以编程方式设置。

### 嵌入式 iframe 桥接（`connectFrame`）与 WebMCP

<a id="embedded-iframe-bridge-connectframe-and-webmcp"></a>

当 Jam-UI 2.0 应用运行在 iframe 中（`window.parent !== window`）时，运行时会自动被动挂载一个专用的 `PostMessenger` 响应器（`prefix: 'jam-agent'`、`format: 'structured'`、`allowedSources: [window.parent]`、`responderTopics: [/^jam\.agent\./]`），仅暴露受限的语义主题（`jam.agent.hello`、`jam.agent.describe`、`jam.agent.execute`、`jam.agent.validate` 以及按需启用的 `jam.agent.surface`）。原始 DOM/运行时逃逸接口（`runRuntimeMethod`、`runElementMethod`）绝不会通过 `postMessage` 暴露。

-   **默认安全的源策略（Origin Policy）：**
    -   **未配置嵌入时默认仅限同源**（`allowedOrigins: [location.origin]`）。除非显式授权，跨源父页面在解码前就会被拒绝。
    -   当启动引导解析为同源策略（未配置或设置 `jam-agent-bridge="same-origin"`）时，会检查 `location.origin`：如果 `location.origin` 缺失或为 `'null'`，引导将采用失败关闭（fail-closed）策略，不挂载桥接。
    -   显式父源白名单（`jam-agent-origins`）独立于 `location.origin` 进行评估：即使 `location.origin` 缺失或为 `'null'`，有效的显式父源列表仍会挂载桥接。
-   **通过脚本属性、`<meta>` 标签（用于 ESM/打包应用）或运行时 API 配置显式跨源白名单或退出桥接**（脚本属性优先于 `<meta>`）：
    -   通过脚本配置白名单：`<script src="jam-ui.js" jam-agent-bridge="allowlist" jam-agent-origins="https://host.example.com">`（提供 `jam-agent-origins` 时也可省略 `jam-agent-bridge`）。
    -   通过 `<meta>` 配置白名单：`<meta name="jam-agent-bridge" content="allowlist">` 搭配 `<meta name="jam-agent-origins" content="https://host.example.com">`。
    -   `jam-agent-origins` 接受逗号分隔的显式源（例如 `https://dock.example.com, https://admin.example.com:8443`）。通配符（`*`）、`'null'`、凭据以及带路径、查询字符串或哈希的 URL 都会被拒绝；若过滤后无有效源，引导会失败关闭。
    -   模式说明：`jam-agent-bridge="same-origin"` 严格限制为 `location.origin` 并忽略任何 `jam-agent-origins` 列表；`"allowlist"` 要求提供有效的 `jam-agent-origins` 列表；`"off"` 禁用启动挂载；无法识别的值将失败关闭。
    -   运行时 API：`jam.agent.configureBridge({ enabled, allowedOrigins, allowedSources })` / `jam.agent.disableBridge()`。
    -   注意：敏感的生产应用还应使用 `CSP frame-ancestors` / `X-Frame-Options` 强制执行嵌入边界，或设置 `jam-agent-bridge="off"`。`confirm: true` 是宿主协作式的确认门控，而非抵御不可信父页面的密码学屏障。
-   **从 JAML 宿主页面（如停靠式 iframe）连接：**

```javascript
const session = await jam.agent.connectFrame(iframe, {
    allowedOrigins: ['https://remote.example.com'],
    timeoutMs: 8000,
    retries: 20,
    retryIntervalMs: 200
});
const snapshot = await session.getControllableSnapshot();
const result = await session.execute([
    { handle: 'device-threshold', op: 'set', value: 0.5 },
    { handle: 'sales-table', op: 'sort', column: 'Revenue', direction: 'desc' }
]);
const unsub = session.onSurfaceChange((next) => console.log(next.controls.length));
// Later:
unsub();
session.destroy();
```

-   **WebMCP 渐进增强：** 当浏览器暴露 `navigator.modelContext` 或 `document.modelContext` 时，调用 `jam.agent.registerWebMcp()` 可注册 `jam_get_controllable_snapshot` 和 `jam_operate_controls`。

```javascript
const options = { selector: '#app', maxDepth: 2 };
const snapshot = jam.agent.getAgentSnapshot(options);

const query = await jam.agent.runElementQuery({
    requestId: 'find-save',
    locator: { type: 'button', cap: 'Save' },
    options
});

const action = await jam.agent.runAgentAction({
    actionId: 'click-save',
    action: 'click',
    locator: { type: 'button', cap: 'Save' },
    options
});
```

### 底层辅助方法

<a id="direct-helpers"></a>

该实例同时暴露请求方法内部使用的底层辅助函数：

| 辅助方法                                                                               | 说明                                                                              |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `getRenderedJamElements(options?)`                                                     | 收集所选作用域内的 JAM 元素。                                                     |
| `findAgentElements(locator?, options?)` / `findAgentElement(locator, options?)`        | 查找全部匹配或首个匹配。空定位器仅在复数形式下返回所有元素。                      |
| `matchesAgentElement(el, locator?)`                                                    | 使用非 `jid` 的定位器字段检测元素是否匹配。                                       |
| `findDomTarget(target, options?)` / `findElementAccessTarget(payload)`                 | 解析选择器和定位器形式的目标。                                                    |
| `getAgentStyles(el, properties?)`                                                      | 读取计算样式，必要时回退到 `window.getComputedStyle()`。                          |
| `getRect(el)` / `getPreciseRect(el)`                                                   | 返回取整的 `{x, y, width, height}` 或完整精度的边/尺寸几何信息。                  |
| `toAgentNode(el, elements?, options?, depth?)`                                         | 序列化单个 JAM 元素及其 JAM 子元素。                                              |
| `describeDomTarget(el)`                                                                | 返回紧凑的 DOM/JAM 身份摘要。                                                     |
| `getElementMembers(el)`                                                                | 列出继承和自有的属性/方法名称。                                                   |
| `safeValue(value, seen?)` / `safeResultValue(value)`                                   | 将浏览器值转换为可序列化数据；后者会将 `undefined` 保留为 `{type: 'undefined'}`。 |
| `getJamParent(el)` / `isJamElement(el)` / `isInputElement(el)` / `isOptionElement(el)` | JAM 层级与类型判断谓词。                                                          |
| `getSnapshotSelector(options?)`                                                        | 解析 `selector`、`scope: 'body'` 或默认的 Playground 选择器。                     |
| `getPathParts(path)` / `getPathValue(target, path)` / `getPathContext(target, path)`   | 解析并求值安全属性路径。                                                          |
| `getRuntimePathContext(path, namespace?)`                                              | 从 `jam` 或其他 `window` 命名空间解析可调用路径。                                 |
| `getPropertyPaths(payload)`                                                            | 将 `property` 和 `properties` 规整为单个列表。                                    |
| `getRuntimeArg(value, options?)` / `getRuntimeArgs(args?, options?)`                   | 解析特殊的 DOM 目标参数包装。                                                     |
| `applyAgentAction(el, payload)`                                                        | 不经请求/结果包装直接执行单项受支持的操作。                                       |
| `dispatchMouseEvent(target, type, x, y)`                                               | 派发可穿透组合边界的鼠标事件，带旧式事件回退。                                    |

---

## DOM 工具

<a id="dom-utilities"></a>

### `jam.findElement(arg)`

查找 DOM 元素。支持 ID 字符串、CSS 选择器或 `HTMLElement`（原样透传）。

```javascript
const el = jam.findElement('#my-button');
const option = jam.findElement('.jam-option');
const body = jam.findElement(document.body); // pass-through
```

### `jam.applyStyle(el, styles)`

应用内联 CSS 样式。

```javascript
jam.applyStyle(el, { color: 'red', fontSize: '1.2rem' });
jam.applyStyle(el, 'display:none;opacity:0.5');
```

### `jam.findScrollableParent(el)`

查找最近的可滚动祖先元素。

### `jam.bindKey(el, key, callback, event?)` / `jam.unbindKey(el, key?, event?)`

为单个元素绑定或解除组合键。修饰键组合使用 `+` 连接（如 `'ctrl+k'`、`'shift+='`、`'meta+s'`）；逗号分隔的条目可一次注册多个别名（如 `'Enter,='`、`'Escape,c'`、`'*,x'`）。

-   **数字、标点与符号可直接绑定：** `'0'`–`'9'`（同时匹配主键盘与小键盘数字）、单独的 `'+'`（已做特例处理，同时匹配 Shift+`=` 与小键盘 `+`）、`'-'`、`'*'`（同时匹配 Shift+`8` 与小键盘 `*`）、`'/'`、`'.'`、`'='`、`'%`'，以及具名按键（`'Enter'`、`'Escape'`、`'Backspace'`、`'Space'`）与物理 `KeyboardEvent.code` 名称（`'Digit0'`、`'Equal'`、`'Minus'`、`'Period'`、`'Slash'`、`'Comma'`、`'NumpadAdd'`、`'NumpadEnter'`）。由于 `,` 用作别名分隔符，绑定字面逗号请使用其键码名 `'comma'`（例如 `'.,comma'`）。
-   **焦点隔离：** 当 `el` 位于（或本身就是）[`interact.keyScope`](./Styles/interact.zh.md#entry-interact-keyscope) 宿主内时，仅在焦点位于该作用域内且目标非可编辑控件（通过 `composedPath()` 判断）时触发；未处于任何作用域内时，仅在 `document.body` 获焦时全局触发。

### `jam.bindKeySequence(el, sequence, callback)` / `jam.unbindKeySequence(el, sequence?)`

绑定或解除字符序列（如 `'edit'`）。在 `interact.keyScope` 内按作用域隔离并在焦点离开该作用域时重置进度；在作用域外则于焦点离开 `document.body` 时重置；省略 `sequence` 会移除该元素拥有的所有序列。

### `jam.attachKeyScope(el, options?)` / `jam.isEditableKeyTarget(event, stopAt?)`

[`interact.keyScope`](./Styles/interact.zh.md#entry-interact-keyscope) 的编程式辅助函数。`attachKeyScope(el, { autoFocus?, allowEditable?, ring? })` 在 `el` 上注册焦点隔离的键盘作用域（自带主指针 `pointerdown` 点击获焦与 `ring !== false` 时的 `:focus-within` 激活轮廓）并返回清理函数；`isEditableKeyTarget(event, stopAt?)` 通过遍历 `event.composedPath()`（支持 `<jam-input>` 等开放 Shadow DOM 控件）判断事件是否源自可编辑输入框、文本域、选择框或 `contenteditable` 区域。

如需自定义的激活/未激活视觉提示（例如在作用域失焦时显示半透明遮罩或状态徽标，替代默认轮廓），可搭配 `interact.keyScope(ring:false)` 并在作用域内子元素上监听 `focuschange`：

```javascript
on: {
    focuschange() {
        const scope = this.closest('[jam-key-scope]');
        this.state = scope?.matches(':focus-within') ? 'active' : 'default';
    }
}
```

### 选中态与分组辅助函数

<a id="checked-state-and-group-helpers"></a>

当选择状态由选项元素自身管理时，优先使用带 `data` 的现有[选项元素](./JAM-UI/options.zh.md)或其文档化的自定义子项用法。仅在由应用代码自行管理分组的控件上使用这些 `jam.*` 辅助函数。它们仅返回选项对象或选中状态，不会替你给外层选项元素赋值或写入模型状态。

> **开发兼容性：** 下文使用的 `updateCheckedState`、`updateSiblingsCheckedState`、感知开关的 `toggleCheck` 以及开关点击行为需要更新后的运行时。较早的 1.6.0 构建可能缺少这些函数或具有不同的分组语义。请核对实际消费的运行时；仅凭包版本号文本一致不足以证明支持这些开发变更。

传入显式的 `HTMLElement[]` 或 `NodeListOf<HTMLElement>` 时，分组成员直接采用该列表；否则分组辅助函数会根据目标元素的 `group` 属性在整篇文档范围内查询 `[group="..."]` 成员，`checkAll` 则使用控制器的 `check-all` 属性。请为每个分组实例使用唯一的分组名，或传入限定范围的列表。若希望目标自身出现在返回的选中集合中，请将其包含在该列表内。这些辅助函数会读取每个成员的 `element.option`；请通过 [`props.option`](./JAML/jaml-format.zh.md#props) 在不冲突的元素成员名上声明它。缺失的选项数据不会被自动合成或过滤掉。

| API                                                                    | 结果与行为                                                                                                                                                                                           |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.updateCheckedState(el, checked?, indeterminate?)`                 | 返回新的选中布尔值。省略 `checked` 时切换 `jam-checked`；传入显式布尔值时直接设定。更新 `jam-indeterminate`，并在启用 `autoState` 时同步 JAM 元素状态。这是底层视觉/状态操作，不会更新开关的布尔值。 |
| `jam.toggleCheck(el, checked?, indeterminate?)`                        | 返回新的选中布尔值。对于 `JAM-SWITCH`，委托给 `toggle(checked)` 并透传不确定态标记，使值与选中态保持同步。其他元素则调用 `updateCheckedState`。                                                      |
| `jam.check(target, type = 'checkbox', siblings?)`                      | 先更改目标状态，再协调兄弟节点并返回所有选中的选项对象。复选模式会切换状态；单选模式对普通元素为选中，对开关则为切换（从而允许取消选择）。                                                           |
| `jam.updateSiblingsCheckedState(target, type = 'checkbox', siblings?)` | 读取目标**已经更新过**的选中类名而不再次切换它。单选模式下，目标选中时会清空已选中的兄弟节点；目标未选中时不会强制产生选择。返回所有已选中成员的选项对象。未提供列表或分组时，成员默认为目标自身。   |
| `jam.checkAll(target, siblings?)`                                      | 切换全选控制器，将其新状态应用到全部成员，并返回选中的选项对象。未提供显式列表时，根据控制器的 `check-all` 属性解析成员。                                                                            |
| `jam.toggleAll(target, siblings?)`                                     | 逐个反转每个成员的选中状态，并返回反转后选中的选项对象。其含义是反选，而非“全选”。未提供显式列表时，根据目标的 `group` 属性解析成员。                                                                |
| `jam.getOptions(groupOrSiblings, checkedOnly = false)`                 | 从分组名字符串或显式数组/NodeList 读取选项对象。传 `true` 时仅包含带有 `jam-checked` 的成员。不改变状态。                                                                                            |
| `jam.getDomsByGroup(group, checkedOnly = false)`                       | 返回文档级分组对应的 `HTMLElement[]`，可选仅限已选中成员。不改变状态。                                                                                                                               |

在复选协调中，`updateSiblingsCheckedState` 还会同步更新匹配的 `[check-all="..."]` 控制器：全部选中时为选中态，非空部分选中时为不确定态，全未选中时为未选中态。`check` 继承此行为；`toggleAll` 也会更新该聚合状态。显式列表控制参与统计的成员范围，而全选控制器仍通过 `group` 属性定位。

#### 可取消的单选开关组

<a id="cancelable-switch-group"></a>

下面这个完整示例面向上述更新后的运行时。依次点击 **Fixed**、**Ignore**、再点击 **Ignore** 会依次产生 `fixed`、`ignore` 和 `null`。对于重复实例，请为每个分组分配独立名称，或从实例所有者派生限定范围的列表。

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        disposition: null,
        choices: [
            { value: 'fixed', name: 'Fixed' },
            { value: 'ignore', name: 'Ignore' }
        ]
    },
    components: [
        {
            type: 'switch-button',
            buildFor: 'choice in choices',
            key: 'value',
            cap: '{{choice.name}}',
            autoState: true,
            attrs: { group: 'wiki-review-disposition' },
            props: { option: '{{choice}}' },
            onclick(event) {
                event.preventDefault();
                jam.toggleCheck(this);
                const _siblings = this.parentElement.querySelectorAll('jam-switch[group="wiki-review-disposition"]');
                const _selected = jam.updateSiblingsCheckedState(this, 'radio', _siblings);
                this.vars.disposition = _selected[0]?.value ?? null;
            }
        },
        {
            type: 'indicator',
            cap: 'Disposition',
            value: "{{disposition || 'None'}}"
        }
    ]
};
```

声明的点击钩子在开关内置的点击处理器之前执行。`preventDefault()` 阻止内置处理器再次切换；`toggleCheck` 执行唯一一次预期更新，随后 `updateSiblingsCheckedState(..., 'radio', ...)` 对已更新的目标执行兄弟协调。如果在此次切换后再调用 `check`，会导致开关被再次切换回去。请勿在同一控件上将该点击所有权与 `usage: 'option'` 混用。

开关的 `onvaluechange` 钩子在其选中类名同步之前运行。清空兄弟节点也同样会触发该兄弟节点的值变更回调。本示例将分组协调保留在点击钩子内，因此这些通知不会递归触发分组操作。如果你的应用还会通过绑定、快捷键或其他程序化路径修改这些控件，请将这些修改统一经由同样显式的状态/分组所有者处理；该点击配方不会监听所有外部值写入。

### `jam.basicallyStable(el)`

合并该元素及其当前后代的就绪检查。每个选项元素的等待会将其首次 `optionReady` 与超时进行竞速；容器则贡献其 `isStable` Promise。选项超时不会限制所有容器等待，且可能在选项加载完成前就到期。

该 Promise 兑现不保证最终几何尺寸、可见性、字体/图片、后续新增子节点或动画已经完成。请等待操作所需的具体控件/资源信号，然后再校验所依赖的几何信息或交互状态。此辅助函数并非通用的就绪屏障。

```javascript
await jam.basicallyStable(myElement);
// Limited waits have settled; verify the specific readiness/geometry you need.
```

针对首次选项渲染，范围更窄的 [`optionReady`](./JAM-UI/JAM-UI.zh.md#optionready) 契约仍可使用；它同样不保证后续所有数据更新或动画均已结束。

---

## 存储

<a id="storage"></a>

在当前开发运行时中，存储区域会在运行时加载时一次性解析。如果访问某个存储区域或其首次读取抛出异常（例如在不透明的 `sandbox="allow-scripts"` iframe 中），或者该区域不存在，Jam-UI 会为该执行域（realm）使用独立的内存存储区域。重新加载或替换该 frame 会丢失其中的数据。可用的原生存储会保留其原有标识与行为。Jam-UI 不会替换浏览器全局对象、合成 storage 事件，也不会创建跨 frame 持久化或桥接。会话 ID（Session-ID）的创建也使用同一个已解析的 session 区域。

该回退机制仅覆盖初始缺失或不可读的情况。原生写入/配额错误以及初始化之后被撤销的访问权限仍保留原有错误行为。它既不会放宽 CSP，也不会改变序列化方式：现有的反序列化器会对序列化表达式求值；当反序列化失败（包括 CSP 阻止求值）时，`getFromStorage` 会返回原始存储字符串。存储回退并非应用级的动作或状态桥接机制。

`STORAGE_TYPE.SESSION_ONLY`、`LOCAL_ONLY` 和 `BOTH` 用于选择存储区域。保存默认使用本地存储（local）；读取默认采用 session 优先的 `BOTH`。请使用 `jam.STORAGE_TYPE` 常量，而非 `'session'` 这类字符串。

### `jam.save2Storage(key, value, type?)`

将数据保存到 localStorage（默认）或 sessionStorage。

```javascript
jam.save2Storage('user-preferences', prefs);
jam.save2Storage('session-data', data, jam.STORAGE_TYPE.SESSION_ONLY);
```

### `jam.getFromStorage(key, defaultValue?, storageType?)`

从存储中读取数据。

```javascript
const prefs = jam.getFromStorage('user-preferences', {});
```

---

## 文件工具

<a id="file-utilities"></a>

### `jam.downloadAsFile(name, content)`

在浏览器中触发文件下载。

```javascript
jam.downloadAsFile('data.json', JSON.stringify(myData));
jam.downloadAsFile('export.csv', csvString);
```

### `jam.addResource(url)`

动态加载 JS/CSS 模块，返回一个 Promise。

```javascript
const module = await jam.addResource('/assets/my-component.mjs');
```

对于 CSS，该函数会加载样式表链接并缓存其 Promise。打包配套字体资源后，可等待 `jam.addResource('/assets/fontawesome/css/all.min.css')`。单个加载器在资源失败时会拒绝（reject）；`jam.addResources` 会捕获单条资源的失败。字体就绪与字形可用性需要应用另行检查。参见[字体图标组合](JAM-UI/button.zh.md#sidebar-icons-and-left-aligned-captions)。

---

## 类型与值辅助函数

<a id="type--value-helpers"></a>

### `jam.toEval(str, context?)`

对受信任的 JavaScript 表达式求值。可选的 `context` 用于提供命名变量及 `this`；它并非沙箱。切勿将外部输入作为表达式传入。求值可能抛出异常，阻止动态求值的内容安全策略（CSP）也可能阻止其执行。解析外部 JSON 数据请使用 `JSON.parse()`。

```javascript
const fn = jam.toEval('(a, b) => a + b');
fn(1, 2); // → 3

jam.toEval('this.value * 2', { value: 5 }); // → 10
```

### `jam.serialize(value)`

将受支持的值转换为 JavaScript 表达式字符串，或使用其可序列化表示。这不是无损的对象图格式：循环引用会产生不可恢复的标记，数组中的 `undefined` 项可能被省略，且不会保留原型或共享引用标识。可选的 `encodeURI` 和 `base64` 会对结果编码，但不会使其可安全求值。

### `jam.deserialize(str)`

解码所请求的 `encodeURI`/`base64` 编码层，并对得到的受信任 JavaScript 表达式求值。这不是 JSON 解析器，也不是沙箱。无效表达式、循环标记和被策略阻止的求值都会抛出异常；任意值不保证能够无损往返。解析外部 JSON 请使用 `JSON.parse()`。

### `jam.random(start?, end?)`

返回 `start + Math.round(Math.random() * (end - start))`，默认 `start = 0`、`end = start + 100`。当端点为整数时，结果为整数且可能取到两端端点。仅传入单个参数时设置的是起始值而非最大值。四舍五入采样在端点处并非均匀分布。

```javascript
jam.random(); // integer from 0 through 100
jam.random(100); // integer from 100 through 200
jam.random(10, 20); // integer from 10 through 20
```

### `jam.isJamElement(el)`

检查元素是否为 JAM-UI 自定义元素。

### `jam.isComponentOption(value)`

检查值是否为有效的 JAML 组件选项。

### `jam.camelCase(str)` / `jam.kebabCase(str)` / `jam.flatCase(str)`

字符串命名风格转换工具。

---

## 运行时配置

<a id="runtime-config"></a>

| 属性               | 类型                                       | 说明                                                                                   |
| ------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------- |
| `jam.version`      | `string`                                   | 库版本号                                                                               |
| `jam.sessionId`    | `string`                                   | 唯一会话标识符                                                                         |
| `jam.debugMode`    | `boolean`                                  | 启用详细日志                                                                           |
| `jam.logLevel`     | `Level`                                    | 日志级别阈值                                                                           |
| `jam.defaultTheme` | `string`                                   | 默认主题名称                                                                           |
| `jam.shellGutter`  | `boolean`（读）/ `'auto' \| boolean`（写） | 生效中的外壳留白状态（读），或偏好设置（写：`'auto'` 跟随当前主题，或 `true`/`false`） |

`jam.Theme.assetsPath` 控制初始主题发现所使用的目录，默认为 `assets/themes`。请在自动初始化开始之前设置该属性；对于经典脚本，请使用[预加载主题资源属性](#theme-assets-for-classic-script-embedding)。`jam.Theme.reload()` 默认重新加载当前页面，可被自行管理重载生命周期的宿主（例如 IDE webview）覆盖。

### `jam.setTheme(name | theme | option)` vs `jam.applyTheme(el, target)`

按名称选择已注册的主题（例如 `'Studio'`）时，请使用 `jam.setTheme(name)`；它会在 `jam.Theme.registry` 中查找并委托给 `applyTheme(document.body, theme)`。使用非 URL 字符串调用 `jam.applyTheme(document.body, 'Studio')` 会失败，因为 `applyTheme` 会将字符串参数当作模块 URL（`addResource(url)`），而非注册表名称——请仅在传入显式模块 URL、`Theme` 实例或原始 `ThemeOption` 对象时使用 `applyTheme(el, target)`。在未使用 `stylize: 'app'` 的独立宿主中，根页面表面样式同样依赖 `themes.json` 可访问（或显式的根表面样式配置）。

### 外壳留白控制

<a id="shell-gutter-control"></a>

启用了 `'auto'` 模式的外壳（例如默认状态的 `jaml.application` 或 `layout.gutter('auto')`）会在贴边（flush）与留白（guttered）布局之间切换：未设置覆盖项时跟随当前主题的 `shellGutter` 默认值，设置后则遵循已保存的用户偏好（`jam-shell-gutter`）。

| API                         | 签名与行为                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.shellGutter`           | 读取返回当前生效的 `boolean`；赋值接受 `'auto' \| boolean`（`ShellGutterMode`）并持久化该偏好。                                       |
| `jam.setShellGutter(value)` | 持久化 `'auto'` 或布尔覆盖值（`null`、`undefined` 或任何非布尔值都会归一化为 `'auto'`），同步 `body[jam-theme-gutter]` 并通知监听方。 |
| `jam.unsetShellGutter()`    | 将保存的偏好重置为 `'auto'`，恢复跟随当前主题的 `shellGutter` 默认值。                                                                |
| `jam.getShellGutter()`      | 返回当前在 `document.body` 上生效的布尔留白状态。                                                                                     |
| `jam.syncShellGutter(el?)`  | 根据已保存偏好与当前主题重新计算并同步 `el`（默认 `document.body`）上的 `jam-theme-gutter` 属性，并返回生效的布尔值。                 |

```javascript
// Follow the active theme's shellGutter default
jam.unsetShellGutter();

// Override globally to guttered or flush
jam.shellGutter = true;
jam.setShellGutter(false);

// Read the effective boolean active on document.body
const isGuttered = jam.getShellGutter();
```

容器级 `'auto'`/`'on'`/`'off'` 覆盖请参阅[可切换的外壳留白布局](JAML/component.zh.md#switchable-shell-gutter-layout)，主题样式配方请参阅[可切换的贴边与留白外壳](Theme/stylesheets.zh.md#switchable-flush-and-guttered-shells)。

### 独立环境的 i18n 与主题资源托管

<a id="standalone-i18n-and-theme-asset-serving"></a>

在 Playground 之外，只要 `themes.json` 托管在 `jam.Theme.assetsPath`（默认 `assets/themes`）下，Jam-UI 就会自动初始化主题（`jam.themeReady`）；而 i18n 不会在启动时自动加载文件语言目录（`jam.i18nReady` 初始即处于已兑现状态，仅包含内置英文默认值）。如需加载基于文件的翻译目录（例如 `assets/i18n/<lang>/common.json`），请托管这些目录并在渲染前显式启动并等待 `jam.initI18n(...)`：

```javascript
jam.initI18n({ rootPath: 'assets/i18n', catalogs: ['common'] });
await Promise.all([jam.themeReady, jam.i18nReady]);
```

省略 `catalogs` 时默认为 `['common']`，也可包含自定义目录名（例如 `catalogs: ['common', 'app']`）。仅在通过 `messages`（或后续 `registerTranslations`）提供内联翻译且无需请求文件目录时才传入 `catalogs: []`；在未提供内联消息的情况下调用 `jam.initI18n({ rootPath, catalogs: [] })` 只会更新 `locale` 而不会加载 `common.json`，内置框架文案仍会保持英文。启用文件目录时，每个已配置的目录会并发请求当前活动语言回退链上的所有标签以及 `fallbackLocale`（例如 `zh-CN`、`zh` 和 `en`，或 `en-US` 和 `en`），只要至少一个路径解析成功即视为成功。由于随框架发布的资源只包含基础 `en` 和 `zh` 目录而非区域子目录，除非额外托管区域目录或使用 `catalogs: []` 搭配内联 `messages`，否则带区域后缀的浏览器语言会按预期对缺失的区域文件发出回退请求。

---

## 日志记录（`lime.*`）

<a id="logging-lime"></a>

`lime.*` 用于向开发者控制台输出诊断日志。当需要向用户展示可见反馈时，请改用 `nutmeg.info`、`nutmeg.success`、`nutmeg.warn` 或 `nutmeg.error`。

```javascript
lime.log('General log');
lime.info('Information');
lime.warn('Warning');
lime.error('Error message');
lime.debug('Debug detail');
lime.prompt('Development-only log (debug mode required)');

// Color-named console logging
lime.red('Error in red');
lime.green('Success in green');
```

---

---

## 更多实用工具

<a id="additional-utilities"></a>

### DOM 创建与遍历

<a id="dom-creation--traversal"></a>

| 方法                                     | 说明                                                          |
| ---------------------------------------- | ------------------------------------------------------------- |
| `jam.dom(tagName, children?, attrs?)`    | 创建带子节点与属性的 DOM 元素。别名：`jam.buildDom`。         |
| `jam.appendChild(parent, children)`      | 向父元素追加单个或多个子节点，支持可选索引或前置插入。        |
| `jam.el(selector)`                       | `jam.findElement` 的简写——支持 ID、CSS 选择器或 HTMLElement。 |
| `jam.findChild(el, selector)`            | 查找匹配选择器的首个直接子元素。                              |
| `jam.findParent(el, selector?)`          | 查找匹配选择器的最近祖先元素（或直接返回 `parentElement`）。  |
| `jam.closest(el, selector)`              | 通过 `el.closest()` 查找匹配选择器的最近祖先元素。            |
| `jam.findScrollableParent(el)`           | 查找最近的可滚动祖先元素。                                    |
| `jam.addClass(el, className)`            | 为元素添加类名。以 `-` 开头则改为移除。                       |
| `jam.removeClass(el, className)`         | 从元素移除类名，支持字符串或 RegExp。                         |
| `jam.hasClass(el, className)`            | 检查元素是否包含指定类名（字符串或 RegExp）。                 |
| `jam.toggleClass(el, className, force?)` | 切换元素上的类名。                                            |
| `jam.removeAllChildren(el)`              | 移除元素的所有子节点。                                        |
| `jam.removeChild(parent, child?)`        | 按引用、选择器移除子节点，或清空所有子节点。                  |
| `jam.html(htmlString)`                   | 将 HTML 字符串解析为 Node（或多个 Node）。                    |

### DOM 查询与几何计算

<a id="dom-queries--geometry"></a>

| 方法                                                          | 说明                                                                                    |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `jam.getIdentity(el)`                                         | 获取元素的可读 `tag#id.class` 标识字符串。                                              |
| `jam.diagonal(el)`                                            | 计算元素对角线长度（`sqrt(w² + h²)`）。                                                 |
| `jam.area(el)`                                                | 计算元素的像素面积。                                                                    |
| `jam.basicallyStable(el)`                                     | 合并当前后代的就绪检查并为每次选项等待附加超时；参见[限制说明](#jambasicallystableel)。 |
| `jam.getCentroid(el)`                                         | 获取元素边界矩形的 `{x, y}` 中心点。                                                    |
| `jam.isOverflow(el, bias?)`                                   | 检查元素内容是否超出其边界。                                                            |
| `jam.ellipsify(text, clazzes?)`                               | 返回在中间以省略号截断文本的 HTML 字符串。                                              |
| `jam.checkVisibility(el)`                                     | 检查元素是否实际可见（非隐藏/非 `display:none`）。                                      |
| `jam.isHidden(el)`                                            | 检查元素是否带有 `.jam-hide` 类名。                                                     |
| `jam.setHide(el, value)`                                      | 切换可见性——对 Jam 元素调用 `.hide()/.show()`，否则切换 `.jam-hide` 类名。              |
| `jam.holdSpace(el, option?)` / `jam.unholdSpace(el, option?)` | 锁定/释放元素尺寸以防止布局抖动。                                                       |
| `jam.keepSize(el, type?)` / `jam.releaseSize(el, type?)`      | 通过设置 CSS 自定义属性保持/释放元素尺寸。                                              |
| `jam.syncSize(el, option?)`                                   | 将元素尺寸同步到 CSS 自定义属性以便后续使用。                                           |
| `jam.observeIntersection(root, callbacks, option?)`           | 通过 `IntersectionObserver` 监听元素可见性；传入 `root: null` 表示以文档视口裁剪。      |

### 布局失效通知

<a id="layout-invalidation"></a>

`jam.invalidateLayout(container)` 会向订阅了该精确容器的所有者发布外部布局变更通知。在应用自行执行的 DOM 或 CSS 事务影响了测量布局（例如修改自定义类名或重排子节点）之后调用此方法。框架原生的变更操作已经会自动发布各自的失效通知。

该通知会调度所有者现有的几何计算工作；它并非同步刷新、不会向后代广播尺寸变更，也不能替代就绪检查。它不会向父级冒泡：请逐一通知每个受影响的布局容器。容器缺失或无订阅者时为空操作。参见[尺寸监听与布局通知](JAM-UI/JAM-UI.zh.md#resize-observation-and-layout-notification)。

### 样式与 FLIP 动画

<a id="styling--flip-animation"></a>

| 方法                                                             | 说明                                                                                                                 |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `jam.applyStyle(el, styles)`                                     | 应用内联 CSS 样式（对象或字符串）。                                                                                  |
| `jam.getStyle(el, prop)`                                         | 获取指定属性的计算样式值。                                                                                           |
| `jam.parseCSSVariable(el, value)`                                | 对元素作用域内的 `var()` / `calc()` 表达式执行单次遍历解析。若替换后引入新表达式，请使用有界且带循环保护的重复解析。 |
| `jam.switchStyle(el, style1, style2, force)`                     | 当 `force` 为 true 时应用 `style1`，否则应用 `style2`。                                                              |
| `jam.removeStyle(el, ...keys)`                                   | 移除内联样式属性。                                                                                                   |
| `jam.hasStyle(el, key)`                                          | 检查元素是否包含指定键的内联样式。                                                                                   |
| `jam.getAppliedStyles(el)`                                       | 返回元素样式扩展属性中记录的已应用声明式样式路径。                                                                   |
| `jam.styleApplied(el, path)`                                     | 检查是否有已应用的声明式样式路径以 `path` 开头。                                                                     |
| `jam.styleFlip(el, style, options?)`                             | FLIP 动画——记录初始布局、应用样式并平滑过渡到新布局。别名：`jam.applyStyleAnimatedly`。                              |
| `jam.flip(target, style?)`                                       | 初始化一次 FLIP 测量（稍后调用 `.play()`）。                                                                         |
| `jam.positionFlip(action, elements, options?)`                   | 执行动作，然后通过 FLIP 动画将所有元素平滑过渡回原位置。                                                             |
| `jam.applyTransform(el, transform, method?, varName?, prepend?)` | 应用 CSS transform，并与现有 transform 合成。                                                                        |
| `jam.compositeTransform(oldValue, newValue, method?, prepend?)`  | 合并两个 transform 字符串（add/replace/accumulate）。                                                                |
| `jam.convert2Px(value, el?)`                                     | 将任意 CSS 单位转换为像素值。                                                                                        |
| `jam.convert2Rem(value, rootFontSize?)`                          | 将 CSS 长度或 px 值转换为 rem 数值。可传入可选的 `rootFontSize`（px）以复用已测量的根字号。                          |
| `jam.rem(n)`                                                     | 将 `n` rem 转换为像素值。                                                                                            |
| `jam.convert2Pct(value, denominator?)`                           | 将值转换为百分比数值。                                                                                               |
| `jam.getRootFontSize()`                                          | 获取计算后的根元素 `font-size`（像素）。                                                                             |

### 数值工具

<a id="number-utilities"></a>

| 方法                                                    | 说明                                                                                                                                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.random(start?, end?)`                              | 从 `start` 起经四舍五入的随机偏移值。默认 `start=0`、`end=start+100`；整数端点返回闭区间整数。                                                                                            |
| `jam.randomValue(start?, end?)`                         | `jam.random` 的别名——范围内的随机整数。                                                                                                                                                   |
| `jam.randomIn(...args)`                                 | 从参数列表中随机选取一项。                                                                                                                                                                |
| `jam.toNumber(value, parsePct?)`                        | 从任意值（字符串、CSS 单位、百分比）中提取数值。                                                                                                                                          |
| `jam.isNumber(value)`                                   | 严格类型检查——判断值是否为有效数字（非 NaN、非前导零字符串）。                                                                                                                            |
| `jam.clamp(value, min, max)`                            | 将数值限制在 `min`–`max` 闭区间内。                                                                                                                                                       |
| `jam.round(number, decimalPlace?)`                      | 将数值四舍五入到指定小数位数。                                                                                                                                                            |
| `jam.toInteger(value)`                                  | 四舍五入为整数。                                                                                                                                                                          |
| `jam.toFixed(number, decimalPlace?)`                    | 四舍五入并返回定点表示字符串。                                                                                                                                                            |
| `jam.toGrouped(number, decimalPlace?, fixed?, locale?)` | 四舍五入并返回按区域设置分组的文本。默认：`decimalPlace: 0`、`fixed: false`、环境区域设置。`fixed: true` 保留小数末尾的零；格式化精度限制在 0–20 之间。四舍五入后的非有限值会转为字符串。 |
| `jam.toPercent(value, decimalPlace?)`                   | 转换为百分比字符串（例如 `0.5` → `"50.00%"`）。                                                                                                                                           |
| `jam.seq(end)` / `jam.seq(start, end)`                  | 生成连续整数数组。                                                                                                                                                                        |

### 日期与时间工具

<a id="date--time-utilities"></a>

| 方法                                                                                                  | 说明                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.parseDate(value)` / `jam.parseTime(value)`                                                       | 将日期、时间戳、紧凑 `yyyyMMdd` 字符串及类时间字符串解析为 `Date`。                                                                                      |
| `jam.toDate(value)`                                                                                   | 将 `Date`、时间戳或字符串输入转换为 `Date`。                                                                                                             |
| `jam.formatTime(value, pattern)` / `jam.formatDate(value, pattern)`                                   | 使用 `yyyy`、`yy`、`MMM`、`MM`、`M`、`dd`、`d`、`HH`、`H`、`hh`、`h`、`a`、`mm`、`m`、`ss`、`s`、`SSS`、`w`、`W` 和 `星期几` 等占位符格式化日期/时间值。 |
| `jam.truncToDay(date)` / `jam.truncToWeek(date)` / `jam.truncToMonth(date)` / `jam.truncToYear(date)` | 返回截断到对应时间边界的新 `Date`。                                                                                                                      |
| `jam.getRelativeTimeStr(time, format?)`                                                               | 将今天/昨天/近期日期格式化为中文相对时间标签。                                                                                                           |

`hh` / `h` 用于格式化补零/不补零的 12 小时制时间；`a` 输出 `am` 或 `pm`。例如，`jam.formatTime(date, 'hh:mm a')` 会渲染为 `09:05 am`。现有的大写 `HH` / `H` 保持 24 小时制行为。这些占位符需要更新后的开发运行时。

`jam.formatDuration(milliseconds)` 将有限非负耗时按整天、小时、分钟和秒格式化，例如 `1m 6s` 或 `1d 1h 1m 1s`。不足 1 秒的间隔返回 `0s`；无效值或负值返回空字符串。做差前请先校验缺失或无效的时间戳。持续时间的起止点、标签、日期/天/年策略及提示文案均由应用自行决定。

### 字符串工具

<a id="string-utilities"></a>

| 方法                                                                            | 说明                                                                    |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `jam.extract(str, pattern)`                                                     | 使用正则从字符串中提取文本。若存在捕获组 1 则返回之，否则返回匹配项 0。 |
| `jam.titleCase(str)`                                                            | 将字符串转换为首字母大写标题格式（Title Case）。                        |
| `jam.camelCase(str)` / `jam.kebabCase(str)` / `jam.flatCase(str)`               | 字符串命名风格转换（上文已说明）。                                      |
| `jam.pascalCase(str)` / `jam.snakeCase(str)` / `jam.camelSnakeCase(str)`        | 更多命名风格转换。                                                      |
| `jam.format(str, values)`                                                       | 带 `{key}` 占位符的模板字符串格式化，支持从字典或位置参数填充。         |
| `jam.splitString(str, ...args)`                                                 | 按索引、分隔符或感知 emoji 的字符拆分字符串。                           |
| `jam.squeeze(str, char?)`                                                       | 将连续重复的字符折叠为单个字符。                                        |
| `jam.isHTMLString(str)` / `jam.isJSONString(str)` / `jam.isMarkdownString(str)` | 语言检测辅助函数。                                                      |
| `jam.guessLanguage(str, fallback?)`                                             | 推测 `HTML`、`JSON`、`JavaScript`、`Mermaid`，或返回给定的回退值。      |
| `jam.randomString(length, option?)`                                             | 按可配置字符集生成可发音的随机字符串。                                  |
| `jam.strip(text, ...replaced?)`                                                 | 去除首尾空白及指定包裹字符。                                            |
| `jam.randomEmoji(type?)`                                                        | 随机选取一个 emoji（可选指定分类）。                                    |

### 对象与数组工具

<a id="object--array-utilities"></a>

| 方法                                                | 说明                                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `jam.cloneDeep(value)`                              | 通过内置逻辑或已注册的构造函数处理器执行深克隆；参见下文注册与导入边界说明。                          |
| `jam.registerCloner(Constructor, handler)`          | 注册或替换针对精确构造函数的克隆处理器。                                                              |
| `jam.clone(source, deep?)`                          | 浅克隆或深克隆。                                                                                      |
| `jam.nullOrUndefined(value)`                        | 检查值是否为 `null` 或 `undefined`。                                                                  |
| `jam.notNullOrUndefined(value)`                     | 反向检查。                                                                                            |
| `jam.isEmpty(value)`                                | 检查值是否为 `null`、`undefined`、空数组、空对象或空字符串。                                          |
| `jam.isValid(value)`                                | 非 `null`、非 `undefined` 且非 `NaN`。                                                                |
| `jam.isSame(a, b)`                                  | 深度相等比较（递归，支持 `Date`、`RegExp`、数组）。                                                   |
| `jam.isDictionary(o)`                               | 检查值是否为普通对象（非数组、非包装对象）。                                                          |
| `jam.isArrayLike(o)`                                | 检查对象是否为类数组（数字键）。                                                                      |
| `jam.isPrimitive(value)`                            | 检查是否为原始类型。                                                                                  |
| `jam.findIndex(array, item, compare?)`              | 使用深度相等查找元素索引。                                                                            |
| `jam.indexOf(array, item)`                          | 使用默认深度比较的 `jam.findIndex` 别名。                                                             |
| `jam.removeFirstFromArray(array, target, inplace?)` | 移除数组中首个匹配元素。                                                                              |
| `jam.removeAllFromArray(array, target, inplace?)`   | 移除数组中全部匹配元素。                                                                              |
| `jam.dedupArray(array, compare?, inplace?)`         | 去除数组中的重复值。                                                                                  |
| `jam.mergeArrays(target, source, compare?)`         | 无重复合并两个数组。                                                                                  |
| `jam.diffArray(target, source)`                     | 获取两个数组之间的新增与移除元素。                                                                    |
| `jam.flattenArray(arr)`                             | 将任意深度的嵌套数组展平。                                                                            |
| `jam.groupBy(array, keyFn)`                         | 按键函数对数组元素分组。                                                                              |
| `jam.merge(target, source, option?)`                | 支持合并模式控制的对象深度合并。                                                                      |
| `jam.assign(target, source, option?)`               | 将源对象属性分配到目标对象（支持合并模式控制）。                                                      |
| `jam.omit(o, ...keys)` / `jam.pick(o, ...keys)`     | 返回排除或仅保留指定键的新对象。                                                                      |
| `jam.getByPath(obj, path, fallback?)`               | 通过点分隔路径字符串访问嵌套属性。                                                                    |
| `jam.setByPath(obj, path, value)`                   | 设置嵌套属性，按需创建中间对象或数组。                                                                |
| `jam.findDescriptor(target, property)`              | 查找自有或继承的属性描述符。                                                                          |
| `jam.flattenObject(o, flattenArray?, parent?)`      | 将嵌套对象展平为点分隔键。                                                                            |
| `jam.unFlattenObject(o)`                            | 将展平的对象还原为嵌套普通对象容器；忽略不安全的路径段键（`__proto__`、`constructor`、`prototype`）。 |
| `jam.prune(o)`                                      | 移除对象中值为 `undefined` 的键。                                                                     |
| `jam.proxy(target, overrides)`                      | 创建带属性覆盖的 Proxy。                                                                              |

#### 克隆注册与导入

<a id="clone-registration-and-imports"></a>

`jam.registerCloner(Constructor, handler)` 会替换该精确 `value.constructor` 对应的处理器；不同的子类构造函数需要各自注册。`handler(value)` 返回最终克隆结果，并负责内部的所有克隆与引用处理。注册机制仅参与现有的可克隆值路径，不会扩大 `cloneDeep` 判定为可克隆的值范围。

标准 Jam 运行时及其色彩入口（`ColorSet`、`ColorProfile` 及色彩工具）会自动注册 Chroma 色彩克隆，将颜色与透明度保留在独立的色彩实例中。若将底层 `cloneDeep` 导入与单独导入的 `chroma-js` 构造函数搭配使用，则必须加载 Jam 色彩集成模块或显式注册该构造函数。克隆工具不会通过全局 `jam` 对象查找处理器。

该注册 API 属于开发运行时能力；使用前请确认所安装版本是否提供该接口。

### 类型工具

<a id="type-utilities"></a>

| 方法                                       | 说明                                                           |
| ------------------------------------------ | -------------------------------------------------------------- |
| `jam.toArray(value, separator?, type?)`    | 将字符串按分隔符拆分为数组，或将单个值包装为数组。             |
| `jam.toBoolean(value)`                     | 将值强制转换为布尔值。                                         |
| `jam.toFunction(value, context?, ...args)` | 将字符串或值转换为 Function。                                  |
| `jam.toEval(str, context?)`                | 对受信任的 JavaScript 求值；无沙箱、不吞错。参见上文求值契约。 |
| `jam.toDictionary(value)`                  | 将键值对数组或字符串转换为字典对象。                           |
| `jam.toString(value)`                      | 将任意值转换为字符串。                                         |
| `jam.toLiteral(value, replacer?)`          | 将任意值序列化为 JavaScript 字面量表达式字符串。               |
| `jam.castTo(value, type)`                  | 将值转换为目标类型。                                           |

### 运行时与异步

<a id="runtime--async"></a>

| 方法                                                                                                          | 说明                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.Runtime.env`                                                                                             | 运行时环境信息：`os`、`browser`、`build`、`mode`、`laterThan()`、`earlierThan()`。                                                                                                 |
| `jam.Constants`                                                                                               | 内部常量：`a2Z0`、`jamlogo`、`jamuilogo`、`State` 枚举等。                                                                                                                         |
| `jam.asyncCall(fn, context?, ...args)`                                                                        | 在 `Runtime.syncMode` 下立即调用，否则调度微任务。不会等待返回的 Promise。                                                                                                         |
| `jam.riskCall(fn, context?, ...args)`                                                                         | 捕获并记录同步调用错误；不会捕获返回 Promise 的拒绝。                                                                                                                              |
| `jam.safeCall(fn, context?, ...args)`                                                                         | 当目标为函数时执行调用（不捕获错误）。                                                                                                                                             |
| `jam.beforeNextRepaint(callback?)`                                                                            | 在下一次重绘前调度回调（rAF）。                                                                                                                                                    |
| `jam.batchBeforeNextRepaint(task)`                                                                            | 将并发的 `{ key?, prepare?, read, cleanup?, apply? }` 任务合并到单次 `beforeNextRepaint` 读/写帧中，提供帧内共享的 `context.getRootFontSize()`、可选对象键去重以及逐任务错误隔离。 |
| `jam.createBeforeNextRepaintBatcher(schedule?, readRootFontSize?)`                                            | 使用自定义调度器或根字号读取器创建隔离的帧测量批处理器。                                                                                                                           |
| `jam.afterNextRepaint(callback?)`                                                                             | 在下一次重绘后调度回调（双重 rAF）。                                                                                                                                               |
| `jam.sleep(ms)`                                                                                               | 异步休眠（基于 Promise 的定时器）。                                                                                                                                                |
| `jam.until(fn, interval?, retryCount?, check?)`                                                               | 轮询函数直到其返回真值。                                                                                                                                                           |
| `jam.windowLoaded`                                                                                            | 在 `window.load` 触发时兑现的 Promise。                                                                                                                                            |
| `jam.getSessionId()`                                                                                          | 获取或生成唯一会话 ID。                                                                                                                                                            |
| `jam.isBrowser()` / `jam.isNode()` / `jam.isElectron()` / `jam.isMac()` / `jam.isSafari()` / `jam.isChrome()` | 运行环境检测辅助函数。                                                                                                                                                             |
| `jam.makeThrottle(fn, delay, finish?, context?)`                                                              | 创建节流函数包装器。                                                                                                                                                               |
| `jam.rafThrottle(fn, context?, withLock?)`                                                                    | 创建基于 rAF 的节流函数包装器。                                                                                                                                                    |
| `jam.makeDebounce(fn, delay, context?)`                                                                       | 创建防抖函数包装器。                                                                                                                                                               |
| `jam.bindInterval(el, callback, interval, fixedRate?, alignToInterval?)`                                      | 启动与元素生命周期绑定的定时器（卸载时自动清除）。                                                                                                                                 |

### 缓动函数

<a id="easing"></a>

| 方法                                                                 | 说明                                                                                                                                       |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `jam.easeProgress(progress, iteration, easing?, direction?, scale?)` | 计算缓动进度值。`easing` 可为字符串名称、cubic-bezier 数组或函数。`direction` 支持 `normal`、`reverse`、`alternate`、`alternate-reverse`。 |
| `jam.getEasingCSS(easing)`                                           | 将缓动名称解析为 `cubic-bezier(...)` 字符串。                                                                                              |

### 文件与网络工具

<a id="file--network-utilities"></a>

| 方法                                                               | 说明                                                             |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `jam.ajaxCall(url, onsuccess?, onerror?)` / `jam.ajaxCall(option)` | 通过 `raspberry.request()` 发起 AJAX 请求。                      |
| `jam.downloadAsFile(filename, content)`                            | 触发浏览器文件下载。                                             |
| `jam.makeFileDroppable(el, handler, prompt?, accept?)`             | 将元素设为文件拖放区域。                                         |
| `jam.attachFiles(handler, multiple?)`                              | 打开文件选择对话框。                                             |
| `jam.viewFileInWindow(fileInfo, option?)`                          | 在新浏览器窗口中打开 `FileInfo` 对象。                           |
| `jam.buildFileInfo(file)`                                          | 将 `File` 对象读取为 `FileInfo` 结构（文本或 base64 data URL）。 |
| `jam.addResource(url, attributes?)`                                | 动态加载 JS/CSS 模块，返回一个 Promise。                         |

### 复制与存储

<a id="copy--storage"></a>

| 方法                                                   | 说明                                           |
| ------------------------------------------------------ | ---------------------------------------------- |
| `jam.copyText(text)` / `jam.copy2Clipboard(text)`      | 将文本复制到剪贴板。                           |
| `jam.save2Storage(key, value, storageType?)`           | 保存到 localStorage（默认）或 sessionStorage。 |
| `jam.getFromStorage(key, defaultValue?, storageType?)` | 从存储读取（自动反序列化）。                   |
| `jam.removeFromStorage(key)`                           | 从存储移除键。                                 |
| `jam.serialize(value, options?)`                       | 将受支持的值序列化为表达式；受往返限制约束。   |
| `jam.deserialize(str, options?)`                       | 对受信任的序列化表达式求值；可能抛错且非沙箱。 |

### Web 工具

<a id="web-utilities"></a>

| 方法                               | 说明                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jam.parseParams(url)`             | 按 `URLSearchParams` 语义将 URL 查询参数或 hash 参数（`#/route?a=1`）解析为字典，再通过自有普通对象容器反展平点分隔键，同时忽略不安全的路径段键。 |
| `jam.paramsToString(params)`       | 使用 `encodeURIComponent` 对键与字符串化后的值编码，将参数字典序列化为 `?key=value` 查询字符串。                                                  |
| `jam.removeUrlParams(url)`         | 移除 URL 中的查询部分（仅当 `#` 位于 `?` 之后时才在 `#` 处截断，因此会剥离 hash 路由查询参数而保留 hash 本身）。                                  |
| `jam.getUrlParams()`               | 以 `EasyGet` 对象获取当前 URL 参数（优先 hash 参数）。                                                                                            |
| `jam.mergeParam2Url(url, params)`  | 将参数合并到 URL 中，保留既有参数。                                                                                                               |
| `jam.removeParamFromUrl(url, key)` | 从 URL 中移除指定参数。                                                                                                                           |
| `jam.popNewWindow(url, option?)`   | 按指定窗口特性打开新浏览器窗口。                                                                                                                  |

`parseParams` 提取 `?` 之后的查询字符串（仅当 `#` 出现在 `?` 之后时在 `#` 处停止），并使用 `URLSearchParams` 解码键值对：`+` 与 `%20` 均解码为空格，组件保留转义符（`%23`、`%26`、`%3D`、`%2B`、`%2F` 等）可干净解码，值内部的 `=` 得以保留，无值标志（`?flag`）解析为 `''`，格式错误的 `%` 序列不会抛错，重复键会提升为数组。`jam.unFlattenObject`（以及因此连带的 `parseParams`）会通过自有普通对象容器展开点分隔路径（将从零开始索引的对象分支转为数组），任何层级包含 `__proto__`、`constructor` 或 `prototype` 段名的路径都会被忽略。`paramsToString` 使用 `encodeURIComponent` 与其配对，使路由导航、`mergeParam2Url`、`removeParamFromUrl` 及网络请求都能安全往返特殊字符。

### 其他工具

<a id="miscellaneous-utilities"></a>

| 方法                                       | 说明                                                    |
| ------------------------------------------ | ------------------------------------------------------- |
| `jam.genUUID()` / `jam.genGUID()`          | 生成随机 UUID 或 GUID 字符串。                          |
| `jam.hashCode(value)`                      | 为任意值计算一致的哈希码。                              |
| `jam.autoReplace(value)`                   | 将 `JAML` 和 `JAM-UI` 标记替换为带样式的 logo HTML。    |
| `jam.getNextOption(arr, curr)`             | 从当前元素起循环获取数组中的下一项。                    |
| `jam.pipe(...fns)` / `jam.compose(...fns)` | 函数组合辅助函数。                                      |
| `jam.parseVars(str, context?)`             | 使用上下文中的变量解析模板字符串（内部调用 `toEval`）。 |
| `jam.normalizeSelector(selector)`          | 将字符串清理为合法的 CSS 类名/ID 名。                   |

## 示例：常见模式

<a id="example-common-patterns"></a>

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'button',
            cap: 'Show notification',
            onclick() {
                nutmeg.success('Hello from JAML!', { duration: 2000 });
            }
        },
        {
            type: 'button',
            cap: 'Confirm action',
            onclick() {
                jam.modalYesNo(
                    this,
                    'Delete this item?',
                    () => nutmeg.warn('Deleted'),
                    () => nutmeg.info('Cancelled')
                );
            }
        },
        {
            type: 'button',
            cap: 'Download',
            onclick() {
                jam.downloadAsFile('export.json', JSON.stringify({ status: 'ok' }));
            }
        }
    ]
};
```

## 样式恢复与宿主主题集成

<a id="style-restoration-and-host-theme-integration"></a>

| API                                           | 说明                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `jam.replaceStyle(el, style, { important? })` | 应用临时内联样式并返回备份。保留受影响的简写属性族及优先级；使用 `jam.applyStyle(el, backup)` 恢复。`important: true` 会强制应用临时声明。 |
| `jam.playFlips(flips, animationOption?)`      | 批量播放捕获的 `Flip` 对象，将进行中的布局动画统一重定向到新目标。`jam.flipAnimate()` 内部使用该批处理路径。                               |
| `jam.SystemTheme.getDarkMode()`               | 读取宿主的系统深色模式偏好。                                                                                                               |
| `jam.SystemTheme.getAccentColor()`            | 以 Chroma 色彩对象读取宿主的系统强调色。                                                                                                   |
| `jam.refreshSystemAccentColor()`              | 当当前保存的强调色选择为 `system` 时重新应用系统色彩。                                                                                     |

参见[系统主题集成](./color.zh.md#system-theme-and-saved-choices)。

## 外部订阅所有权与跟随滚动

<a id="owned-external-subscriptions-and-follow-scrolling"></a>

`jam.mount(mountCallback, unmountCallback)` 返回一个插件构建器；从 `mountCallback` 返回函数并不是它的清理契约。请通过插件局部的元素数据配对资源的获取与释放，并遵循[挂载与共享应用生命周期](Styles/styles.zh.md#mount-and-shared-application-lifetime)。当外部订阅不会重放初始状态时，请显式写入初始值。请为每次初始化保留其回调标识：同步触发的订阅回调可能在 `subscribe` 返回前就卸载所有者，因此对于延迟返回的释放函数（disposer）应立即释放，并忽略来自已过期初始化的回调。

在更新后的开发运行时中，`jam.followScrollToBottom(scrollElement, options?)` 返回 `{ following, reserveBottom(space?), update(), pause(), resume(), notifyScrollIntent(intent), destroy() }`。单参数形式仍为手动更新：在内容增长后调用 `update()`，销毁时调用 `destroy()`。在没有活动或剩余底部预留空间的情况下，内容变更监听仅用于识别浏览器钳制（clamp），而不会调度滚动写入。已有预留空间也会在内容变更时得到维护；除非启用 `content` 监听，否则其他布局变更仍需手动调用 `update()`。`update()` 同样能够识别调用方自管尺寸监听在后续增长前观察到的底部钳制；待处理的阅读者意图优先。传入 `content` 的形式会自动调度更新。可选的 `{ content: HTMLElement, onChange(following, controller), chain: false }` 会同时监听视口与一个稳定且无高度封顶的后代元素，并监听内容树/文本变更，以在布局收缩时识别浏览器的底部钳制（避免在后续内容重新增长和延迟滚动事件送达时误判）。这可以防止此类布局变化错误地暂停跟随；真实的向上输入仍会暂停跟随。对于已完成的历史记录，请在展开显示前先暂停控制器；插件形式可在首次调度更新前的 `connect` 阶段初始化该策略。向上输入或文本选区会暂停跟随；`resume()` 显式重新跟随最新内容。用户在活跃滚动手势中向下滚到底部也会重新跟随。后续的程序化移动并不代表阅读者同意跟随。隐藏视口不会收到滚动写入；重新显示时会保留原先的跟随/暂停状态。

已注册的嵌套跟随所有者默认会隔离输入，即使其内容较短。显式开启 `chain: true` 后，在顶部向上、底部向下或非溢出内容上的垂直滚轮输入可传递至外层所有者。原生 overscroll 必须允许该移动；此辅助函数不会修改宿主 CSS。普通滚动容器在未被自身 overscroll 策略阻止时会传递匹配的边界滚轮事件。溢出容器内部的滚动以及嵌套所有者内部的文本选择仍由局部接管。已被取消的输入、缩放输入与水平滚轮输入会被忽略。此滚轮传递机制不等同于触摸链式滚动（touch chaining）验证。

非发起方主动触发的向上移动会立即暂停跟随并取消排队任务，即使延迟的外部意图尚未到达。显式 `resume()` 仅在有界稳定窗口（bounded settlement）内修正排队中的移动：底部必须在至少一次渲染机会内保持静止；仅触发 `scrollend` 不代表稳定完成。无操作的 resume 不会产生持续的修正许可。新的向上意图、隐藏/断连状态或销毁操作会终止该稳定窗口。正常的内容增长仍会继续跟随，但其自身的写入和报告所属位置的事件不会延长前一次手势的修正许可。稳定完成后到达的移动会被视为新的阅读移动。该稳定机制在不支持 `scrollend` 的宿主上同样会正常结束。

对于受信任的外部输入（例如应用自管的 iframe 桥接），`notifyScrollIntent('up')` 会暂停跟随并取消待处理工作。`notifyScrollIntent('down')` 仅在实际位于底部时立即或在现有已调度的渲染机会内恢复跟随；绝不会把已暂停的阅读者从中间位置拉到底部。即便未发生滚动，该许可也会在该渲染机会后过期。延迟到来的移动需要再次发出信号或显式调用 `resume()`。重复信号会续期该渲染机会。可选的 `notifyScrollIntent('end')` 会取消意图许可而不改变跟随状态；并不要求必须有 wheel-end 事件。原生手势保留各自独立的 `scrollend` 生命周期。应用负责来源/通道校验、最终取消输入过滤与桥接销毁；不需要跨文档访问，也不需要子文档选定的绝对滚动位置。

如需声明式管理所有权，请使用 [Plugins.followScroll](Plugins/follow-scroll.zh.md)。它为每次挂载连接一个控制器、监听尺寸变化，并在卸载时释放资源。它默认临时将垂直 overscroll 设为 `contain`，在 `chain: true` 时设为 `auto`，并在清理时恢复先前的内联策略（除非已被其他所有者修改）。CSS `auto` 也会允许原生触摸链式滚动，需要针对目标设备单独验证。应用自行负责“最新”按钮文案、上限大小与折叠策略。每个视口仅使用一个跟随所有者；请勿将其与同一视口上的其他位置写入器或保存位置恢复机制混用。该辅助函数不会虚拟化消息、拉取历史记录或保留行锚点。较早的打包产物可能缺少 `reserveBottom()`、`resume()`、监听选项、`chain` 或 `notifyScrollIntent`；请核对实际消费的运行时。

`jam.makeFileDroppable(target, onDrop, prompt?, accept?, beginRead?)` 默认保留常规的逐次拖放投递行为。可选的 `beginRead(files)` 会在异步读取之前接收原始 `File[]` 快照。精确返回 `false` 将否决这些读取。返回谓词函数则会保留现有的仅投递校验：谓词返回假值会在读取完成后抑制过期的投递，但不会取消读取。当需要替换语义时，可使用该谓词捕获由消费者维护的代次（generation）。原生 `input-file` 通过其文档化的 `onfileselect` 钩子暴露同一边界。

`jam.renderModal` 会将 Escape 与遮罩关闭动作路由到顶层模态框自身的 `onclose` 回调，并遵循 `click2Close`。已取消或处于输入法组合态的 Escape 以及普通打字不会关闭模态框。程序化调用 `closeTopModal()` 不会触发该关闭回调。`modalYesNo` 只会结算一次是/否决定，并在退出动画期间关闭自身模态框。参见依赖具体运行时的[模态框焦点与背景契约](#modal-focus-and-background)。

### 为流式内容预留空间

<a id="reserving-space-for-streaming-content"></a>

在支持空间预留的运行时中，`controller.reserveBottom(space = 12)` 会为即将到来的内容预留一段可消耗的尾部空间，并返回一个幂等的释放函数。`space` 是以 **rem** 为单位的正有限数值，而非 CSS 字符串；无效值会抛出异常。请复用视口现有的控制器。在宿主调用此方法前不会预留任何空间，且该方法不会恢复已暂停的阅读者。

-   处于可见且正在跟随状态的视口会获取一份租约（lease）。在暂停、隐藏、打印或已销毁状态下调用会返回空操作释放函数，而不会获取租约。
-   增长的内容会消耗预留的尾部空间，而不会持续将底部越推越远。当仍在跟随状态且预留耗尽时，会按当前最大活动租约的尺寸补充一段空间。重叠的租约共享同一预留区域，而不是将各自尺寸相加。
-   当该流式块结束时调用返回的释放函数。它会停止该租约后续的补充，并**保留剩余空间**供后续内容继续消耗；不会在围栏闭合时立刻塌陷尾部。当最后一个租约释放且剩余空间被消耗完毕后，预留区域即消失。
-   暂停跟随会取消移动并阻止补充；新到的内容仍可消耗剩余空间。现有跟随器会对新增滚动范围做缓动处理；减弱动态效果（reduced motion）下则立即跟随。打印时会临时隐藏预留空间。`destroy()` 会移除预留区域并使所有租约失效；旧租约不会转移到替换控制器上。

预留区域是位于跟随器 `options.content` 内部（或省略 `content` 时位于视口内部）的一个非组件尾部节点。该宿主必须采用常规的起始对齐垂直流布局，不能包含 transform、反向/分散布局或子项间 `gap`。请让预留节点始终处于最后且位于组件列表之外。在配合惰性保留内容使用时，请选择**位于现有保留范围内部**、紧跟其尾部占位节点之后的稳定宿主；将预留区域作为惰性宿主的兄弟节点放在其外部不符合此契约。预留区域会保留调用方的内边距与最小尺寸。它不会替代用于显式行导航的独立视口预留机制。

对于原生 JAMLL 流式输出，请将 [Markdown 的 `onJamllStream` 钩子](Plugins/markdown.zh.md#streaming-space-and-scroll-ownership) 桥接到该方法。Markdown 负责在块闭合、流结束或销毁时释放租约；应用负责维护当前视口控制器、阅读者意图策略及清理工作。流式器不会自动安装该桥接。

### 准备延迟滚动目标位置

<a id="preparing-deferred-scroll-destinations"></a>

`await jam.prepareScrollTop(target, top, signal)` 会在应用现有的滚动所有者写入位置之前预先准备好组件视口内容。请使用修正后的开发运行时，并在所属 JAML 模型已挂载且具备可测量滚动根节点之后调用。

-   非负有限值 `top` 会为每个已注册视口准备足够覆盖该偏移量的已加载前缀，或在内容耗尽时停止。
-   `Infinity` 会准备当前提供的所有惰性行。它不会拉取历史记录；请保持所提供的数据窗口有界。
-   必需的 `AbortSignal` 用于取消过时工作。遇到取消或所有者断开连接时，该 Promise 返回 `false`；无效偏移量会触发拒绝（reject）。在同一惰性所有者上启动新的准备会取代其待处理的准备任务。
-   该辅助函数不会写入 `scrollTop`、持久化位置、恢复跟随或解析消息 ID。就绪之后，由应用自行写入保存的有限偏移量，或在跳转到最新位置时写入当前的 `scrollHeight`。原生视口刷新随后会在该位置恢复暂存（parked）的行。

```javascript
const controller = new AbortController();
const destination = savedTop ?? Infinity;
const ready = await jam.prepareScrollTop(scrollRoot, destination, controller.signal);
if (ready && !controller.signal.aborted && scrollRoot.isConnected) {
    scrollRoot.scrollTo({
        top: destination === Infinity ? scrollRoot.scrollHeight : destination,
        behavior: 'instant'
    });
}
// The owning task calls controller.abort() on conversation changes,
// teardown or user navigation that should cancel restoration.
```

当复用的已连接滚动根节点切换会话时，请同时保留请求标识校验。隐藏的根节点可能会等待直至可见或被中止。此操作只准备框架层的行构造，不覆盖任意 Markdown 流、字体、图片或后续布局增长。立即调用 `measureScrollRow` 只是一次同步快照；构造冷启动的富文本内容之后仍可能改变几何尺寸。它既不是隐藏元素的 `scrollIntoView`，也不是按行键查找的 API。后续测量请通过应用的单一位置所有者协调。当应用已经自行持久化偏移量时，请勿叠加像素模式的 `auto.keepScrollPosition` 作为第二个所有者；下文的委托书签模式可将恢复权保留给应用。

### 直达目标的语义导航

<a id="semantic-navigation-through-arrival"></a>

提供 `jam.navigateScrollPosition(scrollRoot, request, signal, behavior = 'auto')` 的开发运行时，也会通过委托书签存储暴露 `store.navigate(request, signal, behavior)`。`request` 采用下文所述的语义行或 `edge: 'end'`、所有者、偏移量及可选加载契约。`behavior` 支持 `'auto'` 或 `'instant'`。

该操作适用于显式的小地图跳转或“最新”导航。它统一负责准备与移动；调用后请勿再额外执行滚动写入。仅当目标位置及整个行进区间都已挂载、测量且稳定时，`auto` 才会执行平滑滚动；否则只构造目标邻域并直接跳转，而不会构造中间的冷内容。正向行偏移量会在已挂载路径检查中纳入前序可见内容。减弱动态效果偏好会选择立即移动。移动过程中发生几何变化时也可能切换为立即到达。如果语义目标发生变化（包括新追加的最新行），导航会准备新目标并直接跳转，而不会重复调用历史加载器。

该 Promise 返回 `{ status, mode, top }`。`status` 为 `'reached'`、`'cancelled'` 或 `'unavailable'`；`mode` 为 `'smooth'`、`'instant'`，若尚未开始移动则为 `null`。`top` 为最终实际偏移量。远离目标位置的静止帧不会被视作已到达。初始准备完成后，有界的停滞移动看门狗会报告 `'unavailable'`；该看门狗不会限制应用侧的加载过程。请仅在收到 `'reached'` 后再恢复最新跟随意图；对不可达的目标请保留应用侧的重试策略。

新的导航或准备操作会取代挂起中的任务。中止信号、存储销毁、原生所有者分离/销毁以及打印准备都会取消导航。滚轮移动、触摸、可编辑控件之外的滚动按键、滚动条按压以及指针拖拽都会取消移动；仅悬停不会取消。请保持单一的应用意图所有者，并在切换会话时中止任务。框架负责惰性几何与锚点协调，而应用负责历史加载、数据标识与书签内容。现有的 `prepare` API 仍可用于即时书签恢复。使用此开发 API 前，请先在实际运行时上检查能力是否可用。

### 定向惰性滚动准备

<a id="targeted-lazy-scroll-preparation"></a>

包含 `jam.prepareScrollPosition` 的开发运行时支持按语义行或最新位置定向准备，无需构造整个已加载前缀。消费较早打包产物时，请先检查该辅助函数（或委托存储上的 `prepare`）是否存在。这是 `Styles.layout.lazyload` 的按需启用能力，不构成全版本范围的兼容性承诺。

`await jam.prepareScrollPosition(scrollRoot, request, signal)` 与委托存储的 `store.prepare(request, signal)` 共享以下契约：

-   对于已保存的行，请传入 `{ owner, row, offset, estimatedHeight }`。`owner` 为原生惰性容器元素；`row` 为其直接逻辑组件或用于选择直接逻辑组件的同步谓词函数。谓词会在待处理的行发布以及逻辑引用/可见性工作稳定后接收原始组件；在准备前紧接着发布分页或展开折叠内容时可使用谓词。一旦选中，原生准备会保留该组件标识。虚拟/数据包装节点以及重定向子节点不能作为目标行。`offset` 默认为 0，表示行顶边相对于滚动根内部视口顶边的距离；负值表示该行顶部被部分裁剪。
-   对于最新位置，请传入 `{ owner, edge: 'end', estimatedHeight }`。它会准备当前已加载的末尾，不会拉取下一页，也不会恢复跟随模式。此时请勿同时传入 `row`。
-   `estimatedHeight` 为必填项，须为以 CSS 像素为单位的正有限数值。无效高度或非有限偏移量会触发拒绝（reject）。未构造的行会预留估算空间；已访问的行保留 DOM 与局部状态。宽度变化会使既有高度权威值失效。DOM 构造范围限定在目标邻域内；不过元数据账本仍随提供的行数线性增长，请保持已加载历史有界。
-   当必须先补齐较早分页时，可添加可选回调 `load: (signal: AbortSignal) => void | Promise<void>`。支持的运行时会在单次调用该回调前安装原生构造挂起锁（construction hold）。请在该回调内发布分页与折叠可见性；待处理的逻辑发布可照常继续，但延迟行构造与目标谓词选择会等待回调完成。随后才会执行常规逻辑就绪与目标邻域准备。数据发布完成后请尽快结束该回调；在回调内部等待被挂起的行 DOM 或 Markdown 就绪会造成死锁。应用负责拉取/分页上限，并在发布前同时校验传入的 `signal` 以及当前会话/请求标识。
-   当前加载阶段的错误会以该错误拒绝本次准备。中止、被新任务取代、精确像素准备、打印或节点移除会以 `undefined` 迅速取消准备，并中止回调信号（即便回调永不结束）。回调的延迟完成或拒绝无法复活已取消的准备；应用仍必须停止过时工作与发布。非函数的 `load` 会触发拒绝。请确认运行时已支持加载阶段：较早的辅助函数可能已存在但会忽略这一新字段。
-   滚动根与所有者必须已连接且可测量。首批支持的布局要求每个滚动根对应一个活动原生惰性所有者，且滚动根为该所有者本身或其祖先。隐藏的兄弟所有者可以共存。嵌套子视口以及多个活动所有者会返回 `undefined`；网格、横向、换行及任意嵌套布局不在本契约范围内。
-   返回结果为 `{ top, provisional }`。实际目标行及其可见邻域会在返回的位置准备就绪，并钳制在可滚动范围内。只要仍有其他活动行未构造、处于暂存状态或保留着旧宽度的测量值，`provisional` 即为 `true`。它并不承诺未来的字体、图片、流式输出或交互内容已经稳定。由于总范围基于估算，随着各行被访问，绝对偏移量与滚动条仍可能变化。
-   被中止、被取代、隐藏/断连、缺失、折叠或已移除的目标会返回 `undefined`。请传入调用方必需的 `AbortSignal`，在用户导航或会话切换时中止，并在 `await` 之后重新校验应用请求标识。渲染高度为零的行不符合目标条件。这两个辅助函数都不会写入恢复位置，也不会解释存储的消息 ID。请由应用的单一滚动所有者立即写入返回的 `top`。

```javascript
const controller = new AbortController();
// Rows declare a static ref: 'transcript-row'. The predicate receives a raw component.
const row = (component) => !component.isVirtual && component.matchRef('transcript-row') && component.getVarData('row')?.id === saved.id;
const prepared = await jam.prepareScrollPosition(scrollRoot, { owner: lazyOwner, row, offset: saved.offset, estimatedHeight: 160 }, controller.signal);
if (prepared && !controller.signal.aborted && currentRequest === requestId) {
    scrollRoot.scrollTo({ top: prepared.top, behavior: 'instant' });
}
// The application owns controller.abort() on wheel/touch/scrolling keys,
// navigation, content replacement and teardown.
```

带 `showIf`/`buildIf` 的冷 `buildFor` 行需要已修正逻辑绑定的运行时；仅存在该准备辅助函数并不足以证明该修正已安装。逻辑标志与绑定引用（bound refs）独立于行 DOM 解析。`getVarData('row')` 会求值循环别名；原始 `component.props.row` 保存的是其声明。在嵌套循环中保留带键标识时，请在拥有共享集合的模型上使用键映射（key map）。绑定引用可使用显式表达式，例如 `ref: "{{'row-' + row.id}}"`；混合字符串不保证按字面插值处理。对于冷分页，请在发布分页前提供加载回调。对于已提供的行，请在发布可见性或分页状态后立即调用准备并等待其结果。它会等待现有的原生发布、排队中的可见性/构建回调及其当前异步结果以及延迟显现；谓词查找还会等待绑定引用。它不会主动刷新或重算绑定，也不会等待无关的元素/用户监听或未来内容。当前尚未解析的控制绑定会保持挂起，直至完成、中止、被取代或移除；当前绑定失败会以 `undefined` 结束准备。最终结算为假/折叠或零高度的行仍不符合目标条件。请保持谓词同步且无副作用变更。

在请求定向准备之前，常规惰性渲染仍保持基于前缀的模式。启用定向准备后，离屏占位符支持稀疏遍历，而已访问组件继续保持留存。旧版 `prepareScrollTop` 与打印准备会将该所有者切回精确前缀构造，这可能会构造先前跳过的行。`measureScrollRow` 仍要求精确的全量已加载准备，并不会变成廉价的稀疏快照。在修正后的开发运行时中，原生局部锚定会在邻近行构造或尺寸变化时保持已测量行的位置，并计入观察到的用户移动。依赖该行为前请先在消费运行时中验证此修正。补偿机制锚定的是行顶部，而非增长行内部的某处文本位置；估算总高度与滚动条比例仍可能变化。在分别观察到输入与收缩范围边界钳制之前，两者叠加的情形仍可能存在歧义。应用仍负责后续的异步接入、跟随、分页及最终语义恢复；请避免对同一原生布局变化重复施加第二次补偿。

#### 释放保留的滚动锚点

<a id="release-a-retained-scroll-anchor"></a>

更新后的开发运行时提供 `jam.releaseScrollAnchor(scrollRoot)`。当先前执行过的最新位置或语义准备必须停止保留其目标位置时，请在发布手动展开/折叠变更之前调用该方法。请先取消应用侧待处理的恢复任务，并暂停独立的底部跟随器。

该辅助函数会同步清除该滚动根上保留的原生锚点快照，并取消待处理的原生像素/语义准备。它不会写入滚动位置、修改浏览器锚定样式、恢复或暂停跟随器，也不会恢复被点击的行。在没有已注册视口所有者的节点上调用无副作用。释放操作会通过辅助函数的完成校验使进行中的准备失效。调用方在 `await` 之后、写入之前仍须校验自身的请求标识，即使该 Promise 在释放之前就已经兑现。

这是一次性释放操作。常规惰性视口锚定仍保持启用，并可在下一次遍历（包括延迟模型发布之前）捕获当前可见行。后续的前置插入与尺寸变化仍保留正常补偿。折叠仍可能导致浏览器被钳制到更短的文档范围。它既不是暂停租约，也不承诺未来任意内容变更都不会移动视口。

#### 委托书签存储

<a id="delegated-bookmark-storage"></a>

`Styles.auto.keepScrollPosition({ bookmark: { connect, capture } })` 在稳定宿主 ID 下管理存储，而由应用掌控语义位置。请勿将 `bookmark` 与像素模式的 `selector` 或 `delay` 混用。

`connect(store, element)` 接收 `{ read(key), save(key, value), prepare(request, signal) }`，并可返回一个断开连接的函数。`read` 返回 JSON 快照或 `undefined`；`save` 返回是否成功，并在宿主的存储命名空间内使用非空的应用键。`capture(element)` 在路由变更、卸载及销毁时返回 `{ key, value }`，或返回 `undefined` 以保留先前的书签。普通滚动不会触发保存。切换语义标识前如需保存，请显式调用 `save`。存储或捕获失败会保留先前的值。

委托句柄上的 `prepare` 以宿主作为滚动根，会取消其前一次请求，并在卸载/销毁时自动中止。已过期的句柄无法执行 `read`、`save` 或 `prepare`。应用负责用户输入取消、已加载行标识解析、可见性与分页处理，并自行写入返回的 `top`；该存储插件不会新增第二个恢复写入器。普通像素模式仍保留其自动输入取消与偏移量写入。仅当应用的跟随意图保持激活时，才将后续内容增长与现有的跟随辅助函数配合使用。
