# 状态保留标签页

[English](tabs.md)

当需要构建多标签工作区、且希望切换标签时保留面板内的组件实例身份、本地输入和滚动状态时，使用 `jaml.tabs(items, options?, jamlOverride?)`。它返回一个组件定义，调用方通过常规 JAML 组合方式挂载即可。该构建器需要支持原生标签页的开发版运行时；在旧版应用中使用前请先确认已安装的运行时版本。

如果只是切换选中值而无需管理标签面板，选择 `buttongroup-radio`。如果是改变外层区域的可见性或尺寸，选择[抽屉或可折叠布局](drawer-and-previewer.zh.md#choose-the-folding-owner)。标签页自身负责选中态、键盘导航、用户触发的关闭移除以及保留面板生命周期；应用负责维护各目标页的身份标识与持久化。标签页不提供外层抽屉、模态框或背景焦点陷阱。

## 组合工作区

<a id="compose-a-workspace"></a>

```javascript jaml-playground
const items = [
    { id: 'overview', label: 'Overview', content: { type: 'label', cap: 'Workspace overview' } },
    { id: 'draft', label: 'Draft', closable: true, content: { type: 'input', value: 'Keep this draft while switching tabs' } }
];

export default jaml.tabs(
    items,
    {
        label: 'Workspace destinations'
    },
    { style: { height: '20rem' } }
);
```

当面板需要在工作区内滚动时，请为其提供受限高度。在外层检查器隐藏或折叠期间，也应保持这种结构性的 flex/grid 尺寸约束；解除约束可能导致保留状态的编辑器被撑开到完整内容高度，从而丢失原有滚动位置。根节点尺寸、属性与调用方钩子请通过末尾覆盖参数配置，遵循[构建器覆盖契约](component.zh.md#final-jaml-overrides)。不要替换生成的标签栏或面板子元素。也不要给根节点添加负值 `tabindex`：在自定义 Shadow Host 上这可能会阻断顺序键盘访问进入后代元素。

## 标签项与选项

<a id="items-and-options"></a>

| 标签项字段 | 契约                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `id`       | 必填，当前所有者内唯一的非空字符串。它是不透明的应用级身份标识，而非 DOM ID 或绑定表达式。                               |
| `label`    | 必填，字面标签标题。过长标题会在标签栏内省略截断，关闭控件会保留其占位空间。                                             |
| `title`    | 可选，字面悬停提示，默认取 `label`。当可见标题经过缩短时，可在此提供完整路径上下文。                                     |
| `icon`     | 可选，原生图标名称。                                                                                                     |
| `content`  | 普通组件定义（而非工厂函数），在首次引入该 ID 时捕获。未设置 `options.panel` 时必填；设置了 `options.panel` 时禁止传入。 |
| `closable` | 可选布尔值，默认 `false`。启用原生关闭控件及 Delete 键关闭。                                                             |
| `disabled` | 可选布尔值，默认 `false`。将该标签从选择与键盘导航中排除。                                                               |

选项包括 `value?: string`、`label?: string`、`placement?: 'top' | 'bottom'`、`extra?: ComponentOption | ComponentOption[]`、`panel?: ComponentOption`、`onSelect?(id)`、`onClose?(id)` 和 `onReady?(view)`。`value` 指定初始可选中的标签；否则默认选中第一个可选标签。`label` 提供 `tablist` 的无障碍名称，默认为 `Tabs`。`placement` 控制标签栏停靠在面板上方（`'top'`，默认）或下方（`'bottom'`）；停靠底部时，DOM 会将面板排在标签栏之前，使顺序 Tab 键焦点流与自上而下的视觉顺序保持一致。`extra` 在 `role="tablist"` 之外以双列网格并排挂载尾部操作区（如新增标签 `+` 按钮或状态栏），在窄屏下请为状态文本保留省略或收缩空间，以免挤占标签栏的横向滚动区域。`panel` 为所有标签共享挂载单个 `role="tabpanel"`（与每项的 `item.content` 互斥），适用于在同一个常驻画布内随 `onSelect` 切换数据的场景：其 `aria-labelledby` 会随激活标签动态更新，非空标签切换时保持 DOM、视口与焦点不被重置，且禁用跨栏 `transfer`。`onSelect` 汇报后续的选中变更，当没有可选标签剩余时传入 `undefined`。如需初始化应用状态，请在 `onReady` 中读取 `view.value`，不要依赖首次选中回调。

点击可关闭标签的 X 按钮或按下 Delete 键会将其移除并销毁对应面板。可选的 `onClose(id)` 会在移除之后、且 `onSelect` 汇报回退选中项之前运行，可用于在应用状态中同步关闭掉的 ID。如果应用后续使用完整目标列表调用 `view.update`，除非有意重新打开该标签，否则应从中省略已关闭的 ID。原生关闭按钮的无障碍名称由翻译后的 Close 标签与字面项标题组合而成；语言环境切换后，元数据投影会自动刷新该名称。

## 更新与状态保留

<a id="update-and-retain"></a>

`onReady` 回调传入的句柄暴露以下成员：

| 成员                       | 行为                                                         |
| -------------------------- | ------------------------------------------------------------ |
| `value`                    | 只读的当前选中 ID，或 `undefined`。                          |
| `update(items, activeId?)` | 投影完整目标列表与元数据。有效的可用 `activeId` 优先胜出。   |
| `select(id)`               | 选中一个已存在且可用的目标项；返回是否选中成功。             |
| `destroy()`                | 销毁标签页所有者及其面板内容。常规组件销毁本身已会执行清理。 |

面板内容在首次被选中时延迟构建，未激活时保持隐藏且不可交互（inert）。元数据更新与重新排序都会保留原有面板。在已有 ID 下替换 `content` 不会替换已捕获的定义：如需开启全新的内容/资源生命周期，请使用新的 ID，或先移除再重新添加该 ID。首次构建失败后，正常工作的面板仍会保持选中，并允许重试。

移除非激活标签不会改变当前选中项。移除当前激活标签时会优先回退到前一个可用相邻标签，其次是后一个；显式传入有效的可用 `activeId` 会覆盖该回退规则。移除操作会销毁对应面板。若关闭并重新打开同一文件需要建立全新的资源会话，应为其创建新的实例身份 ID。如果需要跨页面重载保留应用目标列表和当前选中 ID，请显式自行持久化；标签页不会自动保存它们。

## 在标签栏之间移动标签页

<a id="move-a-tab-between-strips"></a>

在向用户呈现“移动”或“浮动”操作之前，即使尚未创建目标标签栏，也应先调用 `source.canTransfer(id)` 检查。当目标标签栏就绪时，调用 `source.canTransfer(id, destination, index?)` 校验目标标签栏和从零开始的插入位置。确认执行命令或放下拖拽时，调用 `source.transfer(id, destination, index?)`；省略 `index` 表示追加到末尾。源标签栏与目标标签栏必须均处于可见、已连接状态，并共享同一个 JAML 绑定作用域。仅在转移成功之后，再读取双方的 `value` 属性并更新调用方维护的成员列表。转移会自动选中目标栏中被移入的面板，且不会触发 `onSelect` 或 `onClose` 回调。同一标签栏内的重排请使用 `update`。

`view.tablist` 是实时的标签栏元素。`view.getTab(id)` 返回实时的标签头元素，可用于测量放置目标位置或匹配指针事件。面板、编辑器与标签均保持各自的实例身份。此前尚未访问过的面板会在目标栏中首次构建一次。凡是会更新调用方持有布局位置的焦点处理器，都应等待转移完成再执行。

支持保留状态 DOM 移动的引擎可以在转移过程中保留内嵌文档。旧版引擎的回退路径会拒绝已加载的 frame 及其他对断开连接敏感的内容（包括使用 iframe 的 PDF 预览）。预检返回 `false` 时，你可以据此禁用跨栏移动命令并向用户说明原因。如果你的内容包含断开连接就会丢失的不透明状态，请设置可选的标签项标志 `requiresConnectedMove: true`。

## 键盘与焦点

<a id="keyboard-and-focus"></a>

左右方向键与 Home/End 仅移动焦点而不激活面板，Enter/Space 激活当前聚焦的标签。禁用标签会被跳过，左右方向键遵循 RTL 书写方向。顺序 Tab 键会进入当前选中的标签。Delete 键关闭当前聚焦的可关闭标签。标签按钮在其 `extra` 插槽中自带具名的 X 关闭按钮；该 X 按钮不在 Tab 顺序内，而悬停、选中与键盘焦点高亮均覆盖整个标签。

重排与元数据更新会保持焦点。移除当前聚焦的面板/标签时，焦点会移动到回退标签，或在为空时落到空工作区。更新操作不会将焦点从工作区外部抢走。键盘导航会滚动标签栏以露出聚焦项及其关闭控件，而不会滚动整个文档。

### 验证可关闭标签页

<a id="verify-a-closable-tab"></a>

运行上面的工作区示例并选中 Draft。原生标签按钮使用 [`interact.closable`](../Styles/interact.zh.md#entry-interact-closable) 将 X 按钮放入其 `extra` 插槽中，由标签页统一处理移除与面板清理。

1. 将指针悬停在 Draft 上以显示 X 按钮。把指针从文字移到 X 按钮上，检查高亮是否覆盖整个标签。移开指针后，检查选中态底色是否同样覆盖整个标签。用键盘将焦点移至 Draft，检查焦点环是否同时包住文字与 X 按钮。
2. 在 X 按钮可见时，检查浏览器的 **Accessibility** 树，确认存在名为 **Draft** 的 tab 以及名为 **Close Draft** 的 button。Chromium 在此组合下会同时暴露这两个角色和名称。
3. 从聚焦的标签按 Tab 键进入已选中的面板。X 按钮带有 `tabindex="-1"`，因此不会出现在顺序 Tab 链路中。将焦点移回 Draft 并按 Delete 键：Draft 及其面板应消失，焦点应移至 Overview。重新打开示例并点击 X 按钮，以指针方式验证同样的关闭流程。

### 底部工作表标签栏、共享舞台与 `extra` 操作区

<a id="bottom-sheet-bar-with-shared-stage-and-extra-actions"></a>

```javascript jaml-playground
const sheets = [
    { id: 'roadmap', label: 'Launch Roadmap', closable: true },
    { id: 'risks', label: 'Architecture & Risks', closable: true }
];

export default jaml.tabs(
    sheets,
    {
        placement: 'bottom',
        label: 'Workbook sheets',
        panel: { type: 'label', cap: 'Shared canvas stage updated from onSelect' },
        extra: [
            { type: 'button-ghost', icon: 'fas fa-plus', attrs: { 'aria-label': 'Add sheet' } },
            { type: 'label', cap: '2 sheets', styles: ['css(margin-inline-start:auto)'] }
        ]
    },
    { style: { height: '16rem' } }
);
```

## 在标签页中内嵌预览

<a id="preview-inside-a-tab"></a>

将[带有 `presentation: 'inline'` 的 `jaml.previewer`](drawer-and-previewer.zh.md#inline-previews) 用作标签页的 `content`。处于非激活状态的保留标签会维持其预览会话与进行中的读取；移除该标签会销毁预览并中止进行中的解析，迟到的结果会释放自身资源。放大展开/模态预览仍是独立的、由调用方持有的呈现形式与会话。请勿在嵌入式面板中使用全屏预览默认设置，也不要通过编写应用 CSS 去强行抵消模态定位。
