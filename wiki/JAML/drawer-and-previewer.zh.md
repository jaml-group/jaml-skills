# 状态保留抽屉与文件预览器

[English](drawer-and-previewer.md)

## 选择折叠能力的归属方

<a id="choose-the-folding-owner"></a>

对于需要在停靠（docked）和浮层（overlay）两种呈现方式间切换、且状态需保留的单个宿主边缘面板，使用 `jaml.drawer`。对于需要各自独立折叠的多个网格区域，在显式模板父容器上使用 [layout.accordion](../Styles/common/layout.zh.md#entry-layout-accordion)，并在每个单轨道区域上使用 [interact.foldable](../Styles/interact.zh.md#entry-interact-foldable)。旧版成对同级展开机制使用 [interact.expandable](../Styles/interact.zh.md#entry-interact-expandable)；其手风琴适配器会将状态与尺寸控制委托给相邻的可折叠区域。请将常驻导航栏控件放在可折叠宿主之外，因为即便折叠后仍保留可见的非零细条，该区域也处于不可交互（inert）状态。

如果要在同一区域内承载多个保留状态的视图页，请在该区域内组合[原生标签页](tabs.zh.md)。标签页所有者负责面板切换与生命周期管理，而外层抽屉或布局继续负责尺寸与呈现方式。

## 状态保留抽屉

<a id="retained-drawers"></a>

`jaml.drawer(layout, jamlOverride?)` 返回一个容器定义，要求传入 `content` 和 `drawer` 两个组件定义。它适用于希望在关闭后仍保留组件实例身份与滚动位置的检查器面板。构建器自身掌控区域结构：`jamlOverride` 不能替换生成的子区域、替代渲染输入或更改容器类型。面板的标题、图标、样式和面板子元素应写在 `layout.drawer` 中；末尾的覆盖参数作用于包含两个区域的宿主容器，其中的 `components` 数组会把子节点追加到生成的区域之后，而非面板内部。关于合并方式和既有钩子组合规则，请参阅[末尾覆盖契约](component.zh.md#final-jaml-overrides)。

```javascript
export default jaml.drawer(
    {
        content: { type: 'label', cap: 'Main content' },
        drawer: { type: 'label', cap: 'Inspector' },
        open: true,
        edge: 'right',
        mode: 'auto',
        size: 24
    },
    { style: { height: '32rem' } }
);
```

| 选项                 | 默认值     | 含义                                             |
| -------------------- | ---------- | ------------------------------------------------ |
| `open`               | `false`    | 布尔值或普通 JAML 绑定字符串                     |
| `edge`               | `'right'`  | `'left'`、`'right'`、`'top'`、`'bottom'`         |
| `mode`               | `'auto'`   | `'auto'`、`'docked'`、`'overlay'`                |
| `breakpoint`         | `48`       | 宿主宽度断点阈值（单位 rem），对四条边均适用     |
| `size`               | `24`       | 首选面板尺寸（单位 rem）                         |
| `minSize`、`maxSize` | `12`、`36` | 面板尺寸上下限（单位 rem）                       |
| `minContentSize`     | `16`       | 主内容区最小尺寸（单位 rem）                     |
| `escapeToClose`      | `true`     | 面板内未处理且非输入法组合态的 Escape 键关闭抽屉 |
| `resizable`          | `true`     | 在展开且停靠模式下允许拖拽调整尺寸               |

所有尺寸都必须是非负有限数值，且 `minSize` 不能大于 `maxSize`。`auto` 模式在宿主宽度小于等于断点时采用浮层（overlay），否则采用停靠（docked）。顶部/底部抽屉同样根据宿主宽度选择模式，而 `size` 控制的是其高度。

面板内容在首次打开时构建，关闭后保持保留状态。宿主最多拥有一个抽屉；宿主销毁时会一并销毁面板内容。普通浮层不带遮罩幕布、不使背景失活、不设焦点陷阱，也不支持点击外部关闭。如果需要阻止背景交互，请使用[模态呈现](../utils.zh.md#adaptive-modal-presentation)。

渲染后的宿主暴露 `drawerOpen` 和 `drawer`。可以通过设置 `host.drawerOpen`，或调用 `host.drawer.setOpen(boolean)` 与 `host.drawer.configure(options)` 进行控制；读取 `host.drawer.open` 及解析后的 `mode` 可获取当前状态。冒泡事件 `draweropenchange` 携带 `{ open }`，`drawersizechange` 携带以 rem 为单位的 `{ size }`。如果绑定了 `open`，请将原生关闭操作同步回应用状态。停靠态下的拖拽调宽会独立保存首选尺寸，不受临时宿主夹紧约束覆盖。持久化、路由切换关闭与数据拉取仍归应用自身管理。

## 文件描述

<a id="file-descriptions"></a>

内置的 `file` 组件通过 `props.description` 接受字面次要文本。非空白字符串会在 `list` 和 `inline` 呈现形式中显示，`tile` 和 `thumbnail` 则会省略它。它复用原生标题区域并跟随描述更新，不会新增独立的标签或操作控件。形似标记语言的文本保持按字面显示。

```javascript
const file = {
    type: 'file',
    props: {
        presentation: 'list',
        resource: { id: 'notes', name: 'notes.txt', kind: 'text', resolve: () => ({ text: 'Meeting notes' }) },
        description: 'Updated today'
    }
};
```

## 文件缩略图

<a id="file-thumbnails"></a>

需要独立文件缩略图时，使用 `props.presentation: 'thumbnail'` 的 `file` 组件。其默认图片适应模式为 `contain`。在包含缩略图适应修正的开发版运行时上，可设置 `props.fit: 'cover'` 使图片填满并裁剪在缩略图画框内；显式 `fit` 同样作用于原生加载缩略图部件，并支持响应式更新。在支持原生 cover 展开预览的开发版运行时上，cover 缩略图复用 file 构建器的动画尺寸机制：悬停时展示完整图片，指针移出后即使关闭预览后焦点仍在，也会恢复为 cover 模式。应用中只需保留现有的 `presentation`、`fit` 和尺寸配置，无需额外编写图片部件的悬停 CSS 或指针状态。默认/`contain` 缩略图始终完整可见；凡是需要始终完整展示图片的场景，省略 `fit` 即可。此行为不影响磁贴（tile）的悬停效果，也不改变单独打开的预览器适应模式。

```javascript
const thumbnail = {
    type: 'file',
    props: {
        presentation: 'thumbnail',
        fit: 'cover',
        resource: { id: 'photo', name: 'photo.jpg', mime: 'image/jpeg', src: '/photo.jpg' }
    }
};
```

## 源码行预览

<a id="source-line-preview"></a>

在预览器的第二个参数中传入正安全整数 `line`，即可将初始文本资源以源码模式打开并定位到该 1 起始行号。这同样适用于原本会走富文本渲染的 Markdown/JAML 文本。该行号与初始资源的 `id` 和 `revision` 绑定；导航切换到其他资源身份或修订版本时不会复用。非文本资源保留其原生呈现形式。源码行定位底层使用 [input.revealLine](../JAM-UI/input.zh.md#source-line-reveal)，遵循其编辑器就绪与取消规则。

```javascript
const preview = jaml.previewer(resource, { line: 12 }); // resource is supplied by the application
```

## 文件预览定义

<a id="file-preview-definitions"></a>

渲染器依赖与资源加载规则仍然适用，请参阅 [Markdown 与图表渲染](../Plugins/markdown.zh.md)。

`jaml.previewer(resource, options?, jamlOverride?)` 返回的是组件定义，本身不会挂载模态框。根级自定义配置请通过第三个参数传入；若省略预览选项，请用 `{}` 占位。定制预览操作和底部扩展内容应使用 `options.actions` 和 `options.mountBottom`；追加到根节点的子元素不会获得这些能力。末尾根覆盖遵循[受保护构建器契约](component.zh.md#final-jaml-overrides)：资源方法、属性、生成内容以及既有清理逻辑仍归预览器所有。原生渲染器支持图片、视频、文本/代码、Markdown/JAML、Mermaid 和 PDF；不支持的格式会展示元数据与显式操作入口。

```javascript
const definition = jaml.previewer({
    id: 'release-notes',
    revision: 1,
    name: 'release-notes.txt',
    kind: 'text',
    resolve: () => ({ text: 'Release notes are ready.' })
});
const model = jam.renderModal(document.body, definition, {
    presentation: 'dialog',
    click2Close: true
});
```

资源对象必须包含 `id` 和 `name`，可选字段包括 `revision`、`mime`、`kind`、`src`、`thumbnailSrc`、`size`、`modified` 以及 `resolve(signal)`。显式 `kind` 取值为 `'image' | 'video' | 'text' | 'pdf'`；未指定时根据 MIME 类型和文件名选择渲染器。`modified` 为毫秒级纪元时间戳。

`resolve(AbortSignal)` 返回一个对象或 Promise，可包含 `src`、`text`、`blob`、`bytes`、`width`、`height` 和 `release()`。鉴权与获取策略归调用方所有。调用方传入的 URL 仍由调用方管理；预览器创建的资源以及解析器清理归当前预览会话所有。不要在相互竞争的会话之间共享独占清理所有权。

选项包括 `presentation`（默认为 `'modal'`，可选 `'inline'`）、`fit`、`lang`、`markdown`（对象或 `(resource) => Partial<MarkdownOption>` 回调）以及 `actions`；每项操作的结构为 `{ name, icon?, run(resource), disabled? }`。`budgetBytes` 默认为 64 MiB，`concurrency` 默认为 3，`cancelOnSwitch` 默认为 `false`。预算估算的是保留资源的占用，而非整个浏览器的内存占用；当前选中的资源允许超出预算。

`navigation` 接受包含 `navigate(request)` 和可选 `subscribe(refresh, detach)` 的活跃所有者。源视图负责成员列表、顺序和当前选中项，详见[导航](../Plugins/navigation.zh.md)。`preload` 接受 `false` 或 `{ previous?, next? }`，在启用导航时默认前后各预加载一个候选。`mountBottom(host)` 用于挂载调用方自有的 DOM，并可返回一个同步的恢复清理函数。在模态呈现下，页脚空白区域及底部停靠区周围空白会通过原生模态幕布触发关闭，并遵循其 `click2Close` 策略；媒体内容、控件、挂载内容及滚动条槽仍保持可交互。预览器不会把调用方挂载内容内部的空白当成自身的关闭区域。

使用 `unsupportedReason(resource)` 说明文件为何无法预览。返回非空字符串时会展示“不支持的文件”卡片并跳过预览解析；若原始文件可用，卡片仍可提供下载操作。使用 `downloadDisabledReason(resource)` 可在无法下载时保持工具栏的下载按钮可见并展示原因说明。两个回调都返回本地化的字面文本；返回空字符串、`null` 或 `undefined` 则走常规处理。既无 `src` 又无 `resolve` 的资源会进入内置的不可用状态。设置 `download: false` 可隐藏下载按钮。

使用 `renderStage(resource, context)` 可在原生预览器外壳内挂载自定义舞台组件（例如 Office PDF iframe、沙箱化 HTML 查看器或电子表格），无需重复实现顶部栏、元数据徽章、下载控件、`toolbarActions`、`extra` 插槽或模态布局。返回 `null` 或 `undefined` 会回退到内置渲染器；当 `unsupportedReason` 返回非空时仍以其优先。`context.setSize(bytes)`（以及 `host.updateSize(bytes)`）可在得知原始字节数后更新原生文件大小徽章（传入 `undefined` 保持隐藏），`context.refreshDownload()` 会重新评估下载可用性。原生文件描述和两段式预览类型徽章能够识别图片、视频、音频、压缩包、PDF、文本、Word 文档（`.doc`、`.docx`、`.odt`、`.rtf`）、演示文稿（`.ppt`、`.pptx`、`.odp`、`.key`）、电子表格（`.xls`、`.xlsx`、`.ods`、`.csv`、`.tsv`）以及 HTML 文档（`.htm`、`.html`）。

### 内联预览

<a id="inline-previews"></a>

在支持内联预览的开发版运行时上，当需要将预览嵌入标签页、检查器或其他由调用方控制尺寸的容器时，设置 `presentation: 'inline'`。默认的 `'modal'` 会保留面向 `jam.renderModal` 的视口定位；该选项仅控制预览器自身的几何形态与外壳装饰，而不决定挂载方式或模态策略。

```javascript jaml-playground
export default jaml.tabs(
    [
        {
            id: 'notes:1',
            label: 'notes.txt',
            content: jaml.previewer({ id: 'notes', revision: 1, name: 'notes.txt', kind: 'text', resolve: () => ({ text: 'A retained inline preview.' }) }, { presentation: 'inline' })
        }
    ],
    { label: 'Files' },
    { style: { height: '24rem' } }
);
```

使用 `inlineToolbar: 'top'` 可将文件名、元数据、纯图标下载按钮及调用方操作放到内联预览上方。当工具栏容器宽度小于等于 36rem 时，会自动隐藏文件类型和大小徽章，仅保留文件名和操作按钮。默认 `'bottom'` 会将工具栏放在内容下方。模态预览始终使用底部工具栏。

内联预览会填满父容器，采用不带模态底部渐暗幕布的原生表面，并将元数据/下载按钮与扩展操作自动换行排布。它不提供独立关闭按钮、幕布事件转发或内部水平页面缩放手柄。请为父容器提供非零尺寸；关闭、缩放与焦点约束由外层所有者决定。可选的 `mountBottom` 停靠区最大高度限制在父容器高度的 40%，并统一为舞台和操作区预留空间；模态下的停靠区高度限制仍相对于视口计算。

隐藏保留状态的面板不等于销毁：其预览会话与进行中的读取仍保持活跃。移除面板、销毁其所有者或卸载预览器才会取消进行中的解析并释放会话资源。迟到的解析结果无法复活已移除的视图，并且仍会触发清理。如果希望关闭后重新打开创建全新会话，请使用新的标签页实例身份。若要放大展开查看文件，可通过现有模态 API 挂载一个独立的默认/模态预览；调用方负责该会话及任何编排交接。

### 自定义预览操作

<a id="custom-preview-actions"></a>

简单的命名回调使用 `actions`；更丰富的原生控件（包括由按钮和弹出层组合而成的拆分按钮）使用 `extra: BaseComponentOption[]`。预览器会将这些定义复制到其 `extra` 插槽中：模态模式下位于右上角，内联模式下位于所选工具栏行内。不要通过直接修改返回的 `components` 数组来添加控件。

`extra` 控件会继承只读属性 `currentResource`。可通过 `jaml.var('currentResource', callback)` 或字符串路径别名进行绑定；需要响应目标变化时监听 `currentResource`。在原生事件处理器中，读取 `this.shared.currentResource`；`this` 即触发事件的控件，可直接作为弹出层锚点。该值会随初始选择、导航切换和 `selectResource` 同步更新，即使内容正在加载或加载失败也同样反映当前目标。当前激活资源失效时它会清空为 `null`。在模型仍存活的前提下卸载组件也会将其清空；彻底销毁则会移除底层状态。请将 `null`/缺失视为不可用状态。在存活模型下被卸载的组件重新挂载时可重新发布该值；而关闭后的模态框已被销毁，必须重新渲染。

选项片段示例（由调用方提供 `openResource`）：

```javascript
const options = {
    extra: [
        {
            type: 'button',
            cap: jaml.var('currentResource', (resource) => (resource ? `Open ${resource.name}` : 'Unavailable')),
            disabled: jaml.var('currentResource', (resource) => !resource),
            onclick(event) {
                event.stopPropagation();
                const resource = this.shared.currentResource;
                if (resource) {
                    openResource(resource, this);
                }
            }
        }
    ]
};
```

调用方负责操作元数据、鉴权、目标身份、待处理/错误/重试状态以及目标切换时的弹出层关闭。请将这些逻辑留在应用或可复用业务模块中。预览器只发布当前选中项，不调用操作系统服务，也不接管操作请求生命周期。如需切换选中资源，请使用既有的 `resource` 输入或 `selectResource` 方法，而不要直接写入 `currentResource`。

切换选中项会保留会话并重置图片变换。从来源列表中移除某一行不会关闭已打开的预览；分离其导航所有者则会禁用导航。卸载会销毁整个会话。渲染后的宿主支持 `selectResource(resource)` 和 `invalidate(id)`。资源身份由 `id` 加 `revision` 共同构成：内容变更时请更新 `revision`。撤销访问权限需要显式调用失效接口，仅将条目从集合中过滤掉并不足够。

文本/代码以只读字面内容呈现。Markdown/JAML 默认采用 `contentPolicy: 'safe'`；覆盖该策略将保留渲染器相应的执行后果。PDF URL 需要支持 fetch 访问/CORS 或由解析器提供 Blob，并使用浏览器内嵌查看器呈现。受支持的 URL 形式包括 HTTP(S)、Blob、相对 URL、同源层级式自定义应用协议（不含凭据或非透明 HTTP(S) 源）以及与种类匹配的 data URL。

对于响应式对象资源，请在视图数据中物化描述符并使用字符串路径别名。目前通过 `jaml.var` 提供的计算对象属性可能会以原始绑定器形态传递到后代节点。
