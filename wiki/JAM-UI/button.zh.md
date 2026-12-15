# button

[English](button.md)

**类：** `BananaButton` · **类型：** `"button"` · **继承自：** `AbstractElement`

标准的点击按钮，包含 `icon` 和 `cap` 插槽，支持键盘快捷键绑定、长按连发以及多种视觉特化。可使用组合类型，例如 `"button-cta"`、`"button-ghost"`、`"button-outline"`、`"button-fab"` 或 `"button-link"`。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "button",
    "cap": "Submit",
    "icon": "✓",
    "color": "green"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractElement](./JAM-UI.zh.md) 的全部参数。如需在折叠、展开及悬停/聚焦状态切换不同图标的展开控件，请参阅 [指针与聚焦展示状态](./JAM-UI.zh.md#pointer-and-focus-presentation-states)。

| 参数          | 类型                        | 默认值 | 说明                                                                                                                                                                                                          |
| ------------- | --------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cap`         | `string \| Text \| Element` | —      | 填充 `cap` 插槽；字符串可包含作者编写的 HTML。详见 [插槽字面文本](./JAM-UI.zh.md#slot-content-and-literal-text)。                                                                                             |
| `icon`        | `string`                    | —      | 图标内容，填充 `icon` 插槽。Emoji 或单个符号可直接生效；字体图标名称（如 `'rotate-right'`）需要在 `styles` 中搭配对应的 `icon.*` 样式（如 `'icon.solid'`）——若未配置 `icon.*`，多字符字符串将按字面文本渲染。 |
| `bindKey`     | `string`                    | —      | 键盘快捷键。按下对应按键时会触发 `click` 事件。位于 [`interact.keyScope`](../Styles/interact.zh.md#entry-interact-keyscope) 内时仅在该作用域获焦期间生效；否则在 `document.body` 获焦时全局生效。 |
| `repeat`      | `boolean \| number`         | `0`    | 长按自动连发的时间间隔（单位：ms）。设为 `true` 时默认为 50ms。                                                                                                                                               |
| `repeatDelay` | `number`                    | `500`  | 开始连发前的等待延迟（单位：ms）。                                                                                                                                                                            |

---

## 插槽

<a id="slots"></a>

| 插槽          | 说明                        |
| ------------- | --------------------------- |
| `icon`        | 图标内容（位于 `cap` 左侧） |
| `cap`（默认） | 按钮标签文本                |

---

## 事件

<a id="events"></a>

| 事件    | 说明                                                                                                              |
| ------- | ----------------------------------------------------------------------------------------------------------------- |
| `click` | 标准 DOM 点击事件。通过键盘快捷键触发时，事件详情包含 `code`、`key`、`shiftKey`、`ctrlKey`、`altKey`、`metaKey`。 |

---

## 附加按钮

<a id="extra-buttons"></a>

在支持 `extra` 插槽的宿主中将其作为直属子元素使用：通过 `slot: 'extra'` 指定放置位置，通过 `class: 'jam-extra-btn'` 应用紧凑型操作按钮样式。常规 `button` 在悬停时会略微放大；如需尺寸保持不变的附加操作按钮，请选择 `type: 'button-ghost'`。对于纯图标操作按钮，请提供无障碍名称，例如 `attrs: { 'aria-label': 'Pin note' }`。

对于希望在用户靠近宿主时才显现的次要操作，可在幽灵按钮上设置 `class: 'jam-extra-btn jam-silent'`。其背景、边框和阴影将保持透明。在支持悬停的精细指针设备上，启用状态的按钮在静止隐藏时仍保留自身占位与 Tab 焦点顺序；悬停宿主时会淡淡显露字形，直接悬停按钮、可见键盘聚焦或处于 `aria-expanded="true"` 时则完全显示。在触摸屏等粗指针或不支持悬停的设备上，按钮保持常驻可见。开启减少动态效果（Reduced motion）时会移除显露过渡动画。

若用户需要在悬停前就能发现高频操作，请将其保持可见。如需在匹配的子项上提供“更多”菜单，`popup` 插件会自动提供带命名的静默触发按钮并维护其展开状态。详见 [更多操作](../Plugins/popup.zh.md#entry-popup-more)。

## 聚焦时的键盘激活

<a id="focused-keyboard-activation"></a>

在更新后的开发运行时中，获得焦点的按钮宿主会在 `keydown` 时处理 Enter 键，并在按键释放（`keyup`）时处理 Space 键。它会忽略浏览器自动触发的按键重复、输入法组合状态（composition）以及 Alt/Ctrl/Meta 组合键；`repeat` 属于独立的可选长按连发行为。禁用状态的按钮不会激活。源自嵌套输入框或其他嵌套控件的键盘事件不会被视为该按钮宿主的激活操作。在框架的 `window` 冒泡监听器之前触发的处理函数可以调用 `preventDefault()` 来阻止激活。这是一种监听器级别的回退机制，而非浏览器原生的派发后默认行为；更晚触发的 `window` 监听器无法可靠地取消已经派发的 `click` 事件。

即使应用层的事件处理函数阻止了后续 `keyup` 事件的传播，按键释放仍会清除按住状态并停止连发。失焦（blur）、禁用或从文档中断开连接同样会清除按住状态与连发。

在当前开发运行时中，原生按钮及其特化类型（如 `button-cta`）会分别对缺失的属性设置默认值 `role="button"` 和 `tabindex="0"`。作者显式声明的 `role` 与 `tabindex` 会为复合控件予以保留。显式设置 `none`/`presentation` 角色的元素不会获得默认 Tab 停靠点。按钮组选项包装器会保留按钮的焦点与激活能力，因为主题可能会隐藏其底层的原生输入控件；但这并不构成完整的单选组键盘或 ARIA 行为。`disabled` 状态会同步更新 `aria-disabled`，将按钮移出顺序 Tab 焦点链，并在重新启用时恢复其先前的索引值。可见标题会提供无障碍名称；对于纯图标按钮，请通过 `attrs: { 'aria-label': 'Close' }` 显式提供名称。这些默认行为不实现完整的菜单、组导航或选项卡列表（tablist）交互。

显式配置的 `bindKey` 快捷键是独立机制：其 `click` 在 `keydown` 时生成，而 `keyup` 负责移除激活态（`.jam-active`）并结束连发——无需手写 `keydown` 监听器即可获得原生的按下保持与抬起释放反馈。常规的聚焦激活不会注册第二套快捷键。在没有 [`interact.keyScope`](../Styles/interact.zh.md#entry-interact-keyscope) 祖先容器时，`bindKey` 是仅在 `document.body` 获焦时生效的全局快捷键；置于 `interact.keyScope` 容器内时，`bindKey` 仅在焦点位于该作用域内（包含其中的按钮）时触发，通过 `composedPath()` 跳过可编辑控件，并在作用域上先于外层抽屉或窗口级按钮激活监听器消费按键。标点、运算符号与物理 `e.code` 名称均可直接用于 `bindKey`——包括单独的 `'+'`、`'-'`、`'*'`、`'/'`、`'.'`、`'='`、`'%`'、逗号分隔别名（`'Enter,='`、`'Escape,c'`、`'*,x'`）以及用于字面逗号的 `'comma'`（详见 [`jam.bindKey`](../utils.zh.md#jambindkeyel-key-callback-event--jamunbindkeyel-key-event)）。如需带有布尔按住状态与 `keydown`/`keyup` 事件的瞬时按键（如键盘测试器），请使用 `type: 'switch-button'` 搭配 `holdingOn: true` 与 `bindKey`。构建带键盘交互的局部组件时，应优先使用 `interact.keyScope` 搭配 `bindKey`，而非手写 `window` `keydown` 监听器：原生 `jam-input` 位于 Shadow DOM 内，`window` 上对 `event.target.tagName` / `event.target.isContentEditable` 的判断会被重定目标为 `<jam-input>` 从而漏判并导致按键串扰。较旧的 1.6.0 构建包可能尚未包含聚焦激活或 `interact.keyScope` 能力，请在消费端运行时中核实实际的键盘交互表现。

---

## 示例

<a id="examples"></a>

### 搭配原生 `bindKey` 的焦点隔离按键面板

<a id="focus-scoped-keypad-with-native-bindkey"></a>

在组件卡片根容器上启用 `interact.keyScope`，并在各个按钮上声明 `bindKey`。点击卡片任意位置即可激活作用域并显示 `:focus-within` 激活轮廓，点击外部则干净释放。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { display: '0' },
    styles: ['interact.keyScope', 'layout.flex(direction:column)', 'css(width:16rem;gap:s;padding:m;border-radius:m;background:var(--jam-color-surface-alter))'],
    components: [
        { type: 'label', cap: '{{display}}', styles: ['cap.text.mono', 'cap.text(size:1.5rem;align:right)'] },
        {
            type: 'container',
            styles: ['container.layout(display:grid)', 'container.grid(templateColumns:repeat(4,1fr))', 'css(gap:xs)'],
            components: [
                { type: 'button', cap: '7', bindKey: '7', onclick() { this.model.vars.display = this.model.vars.display === '0' ? '7' : this.model.vars.display + '7'; } },
                { type: 'button', cap: '+', bindKey: '+', onclick() { this.model.vars.display += '+'; } },
                { type: 'button', cap: '×', bindKey: '*,x', onclick() { this.model.vars.display += '×'; } },
                { type: 'button', cap: 'AC', bindKey: 'Escape,c', onclick() { this.model.vars.display = '0'; } },
                { type: 'button', cap: '⌫', bindKey: 'Backspace', onclick() { this.model.vars.display = this.model.vars.display.slice(0, -1) || '0'; } },
                { type: 'button', cap: '.', bindKey: '.,comma', onclick() { this.model.vars.display += '.'; } },
                { type: 'button', cap: '%', bindKey: '%', onclick() { this.model.vars.display += '%'; } },
                { type: 'button-cta', cap: '=', bindKey: 'Enter,=', onclick() { this.model.vars.display = 'OK'; } }
            ]
        }
    ]
};
```

### 侧边栏图标与左对齐标题

<a id="sidebar-icons-and-left-aligned-captions"></a>

```javascript jaml-playground
export default {
    type: 'button-ghost',
    cap: 'Chat title',
    styles: ['icon.bar', 'icon.css(width:0.25em;height:1em;aspect-ratio:auto)', 'align(left-middle)', 'cap.text(align:left)', 'css(width:100%)']
};
```

[原生 `icon.bar`](../Styles/common/icon.zh.md#entry-icon-bar) 无需外部字体资源即可在图标插槽中提供竖条标记。当该竖条作为唯一图标时，请勿设置 `icon` 参数，该样式会自动追加自身内容。按钮配方可能会将图标框定为正方形；示例中的原生 `icon.css` 直接作用于插槽内容，以维持细长竖条的比例。宿主 [对齐](../Styles/common/align.zh.md) 与标题 [文本对齐](../Styles/common/text.zh.md) 面向不同目标：`align(left-middle)` 控制整体内容定位，而 `cap.text(align:left)` 控制标题文本行的对齐方式。行宽与选中状态由各自独立的选项控制。对于外部来源的会话标题，请按前文说明使用插槽字面文本。

如需使用字体图标，请在应用中打包配套的 CSS 与 Webfont 资源，并通过 [`jam.addResource`](../utils.zh.md#jamaddresourceurl) 加载 CSS，然后使用裸图标名搭配原生变体样式：

```javascript
await jam.addResource('/assets/fontawesome/css/all.min.css');
const chatsButton = {
    type: 'button-ghost',
    icon: 'comment',
    cap: 'Chats',
    styles: ['icon.solid(color:currentColor;strokeWidth:0px)', 'align(left-middle)', 'cap.text(align:left)']
};
```

请选用所锁定资源版本中实际包含的图标。Font Awesome Free 仅包含 Classic Solid/Regular 子集和 Brands；Classic Light 与 Duotone 需要 Pro 资源。打包时请保持 CSS 到 Webfont 的相对路径不变。参阅 [官方 Webfont 配置](https://docs.fontawesome.com/web/setup/host-yourself/webfonts) 与 [包配置](https://docs.fontawesome.com/web/setup/packages)。原生图标样式仅负责选择类名和视觉处理，不会自动下载或注册图标资源。图标名称目录并不保证在免费版中可用，样式表加载成功本身也不能证明字形已正确渲染：请在消费端应用中核实字体请求与可见图标。

对于行内命令，请使用独立的原生按钮与 [上下文操作弹窗](../utils.zh.md#contextual-action-buttons)，保持命令激活与行选择相互独立。

### CTA 按钮

<a id="cta-button"></a>

```json jaml-playground
{
    "type": "button-cta",
    "cap": "Get Started",
    "icon": "→"
}
```

### 幽灵与轮廓子类型

<a id="ghost-and-outline-subtypes"></a>

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["wrapper.buttonwrapper"],
    "components": [
        { "type": "button-ghost", "cap": "Ghost" },
        { "type": "button-outline", "cap": "Outline" },
        { "type": "button-link", "cap": "Link" },
        { "type": "button-fab", "icon": "✏️" }
    ]
}
```

### 带键盘快捷键的按钮

<a id="button-with-keyboard-shortcut"></a>

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Confirm',
    bindKey: 'Enter',
    onclick: () => console.log('Enter pressed or clicked')
};
```

### 禁用并附带提示消息

<a id="disabled-with-message-tooltip"></a>

```json jaml-playground
{
    "type": "button",
    "cap": "Delete",
    "disabled": "<b>Deletion is disabled</b> — you do not have permission"
}
```

### 自动连发按钮（长按递增）

<a id="auto-repeat-button-hold-to-increment"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { count: 0 },
    components: [
        { type: 'indicator', cap: 'Count', value: '{{count}}' },
        {
            type: 'button',
            icon: '+',
            repeat: 100,
            repeatDelay: 400,
            onclick: function () {
                this.model.vars.count++;
            }
        }
    ]
};
```

---

## 说明

<a id="notes"></a>

-   当 `disabled` 设为字符串时，悬停或点击按钮会弹出显示该消息的提示浮层。
-   `bindKey` 在 `keydown` 时触发激活；`keyup` 会清除 `jam-active` 并停止连发。关于独立的按钮宿主聚焦行为，请参阅 [聚焦时的键盘激活](#focused-keyboard-activation)。
-   `repeat` 与 `repeatDelay` 用于启用长按自动连发，非常适合递增/递减按钮。
