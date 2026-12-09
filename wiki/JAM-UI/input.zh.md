# input

[English](input.md)

**类：** `ImbeInput` · **类型：** `"input"` · **继承：** `AbstractInputElement`

多功能文本输入控件，支持纯文本、多行文本框、数值、密码、颜色选择器、代码编辑器、组合编辑器以及文件上传模式。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "input",
    "cap": "Username",
    "placeholder": "Enter your username",
    "rules": { "required": true, "minLength": 3 },
    "valueKey": "username"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的所有参数，包括 `value`、`defaultValue`、`formatter`、`modifier`、`accessor`、`rules` 以及校验系统。

输入模式通过复合类型选择，例如 `"input-number"`、`"input-textarea"` 或 `"input-code"`。详见下方的输入类型表。

| 参数             | 类型                                                           | 默认值   | 说明                                                                                                                                    |
| ---------------- | -------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `cap`            | `string`                                                       | —        | 输入框上方的标签文本。                                                                                                                  |
| `placeholder`    | `string`                                                       | —        | 占位文本。                                                                                                                              |
| `rows`           | `number \| 'auto'`                                             | `2`      | 多行文本框/代码编辑器的可见行数。`'auto'` 启用根据内容自动调整高度。                                                                    |
| `minRows`        | `number`                                                       | `1`      | `rows` 为 `'auto'` 时的最小行数。                                                                                                       |
| `maxRows`        | `number`                                                       | `-1`     | 对于自动增长的多行文本框，正值用于设置行数上限；非正值（包括默认值 `-1`）采用 5 行上限。为组合器请显式设置正值上限。                    |
| `autoFormat`     | `boolean`                                                      | `false`  | 当类型为 `'code'` 时自动格式化 JSON 内容。                                                                                              |
| `eagerEditor`    | `boolean`                                                      | `false`  | 在代码模式下立即初始化，而不等待可见或 `replaceReady`。也可在挂载后启用。                                                               |
| `tabWidth`       | `number`                                                       | `4`      | 代码编辑器的制表符宽度。                                                                                                                |
| `emptyLineAtEnd` | `boolean`                                                      | `true`   | 确保代码编辑器以空行结尾。                                                                                                              |
| `useVim`         | `boolean`                                                      | `false`  | 在代码编辑器中启用 Vim 键位绑定。                                                                                                       |
| `lineWrapping`   | `boolean`                                                      | `false`  | 在代码编辑器中启用自动换行。                                                                                                            |
| `autoCompletion` | `boolean`                                                      | `false`  | 在代码编辑器中启用自动补全。                                                                                                            |
| `lineNumber`     | `boolean`                                                      | `true`   | 在代码编辑器中显示行号。                                                                                                                |
| `reserveUndo`    | `boolean`                                                      | `false`  | 在代码编辑器中保留撤销历史。                                                                                                            |
| `lang`           | `string`                                                       | 自动检测 | 代码模式的首选语言提示。设置该值后会覆盖自动检测。                                                                                      |
| `codeLang`       | `string`                                                       | 自动检测 | 当前 CodeMirror 语言名称/属性。通常通过 `lang` 或自动检测设置。                                                                         |
| `min`            | `number \| string`                                             | —        | 转发给 `'number'` / `'range'` / 日期输入框的最小值边界（在 `'range'` 上应声明在 `value` 之前，以免初始值被浏览器默认的 `0–100` 截断）。 |
| `max`            | `number \| string`                                             | —        | 转发给 `'number'` / `'range'` / 日期输入框的最大值边界。                                                                                |
| `step`           | `number \| 'any'`                                              | —        | 转发给 `'number'` / `'range'` 输入框的步进增量。                                                                                        |
| `showValueTip`   | `boolean`                                                      | `true`   | 悬停在 `'range'` 输入控件上时显示数值提示。                                                                                             |
| `dropzone`       | `HTMLElement \| string \| null`                                | `null`   | 用于文件拖放的拖放区元素（仅限文件类型）。                                                                                              |
| `prompt`         | `string \| null`                                               | `null`   | 文件拖放区的提示文本。                                                                                                                  |
| `onfileread`     | `(fileInfo: FileInfo) => void`                                 | —        | 当前选择或拖放中首个文件的回调。被后续操作取代的读取以及销毁后完成的读取会被忽略。                                                      |
| `onfileselect`   | `(files: File[], source: 'picker' \| 'drop') => void \| false` | —        | 当前开发运行时：内置读取前的同步原始文件快照；返回 `false` 可阻止内置读取。                                                             |
| `multiple`       | `boolean`                                                      | `false`  | 转发至原生文件选择器；允许选择多个文件。                                                                                                |
| `accept`         | `string`                                                       | `''`     | 转发至选择器的提示属性；应用层校验仍然必需。                                                                                            |

---

## 输入类型

<a id="input-types"></a>

直接使用复合 JAML `type`，例如 `"type": "input-number"`。

| 复合类型           | 输入模式     | 说明                                                                    |
| ------------------ | ------------ | ----------------------------------------------------------------------- |
| `"input"`          | `'text'`     | 标准文本输入框（默认）                                                  |
| `"input-search"`   | `'search'`   | 带有搜索样式和内置清除按钮的搜索输入框                                  |
| `"input-textarea"` | `'textarea'` | 多行文本区域                                                            |
| `"input-number"`   | `'number'`   | 数值输入框（有限数值或 `null`；见下文）                                 |
| `"input-password"` | `'password'` | 掩码密码输入框                                                          |
| `"input-color"`    | `'color'`    | 颜色选择器                                                              |
| `"input-code"`     | `'code'`     | 代码编辑器（可用时使用 CodeMirror）                                     |
| `"input-compose"`  | `'compose'`  | 支持可识别行内/原子令牌及自有建议列表的纯文本组合编辑器；当前开发运行时 |
| `"input-file"`     | `'file'`     | 文件选择——渲染为按钮，无可见输入控件                                    |
| `"input-range"`    | `'range'`    | 范围滑块。当 `showValueTip: true` 时在悬停时显示数值提示。              |

---

## 数值输入发布

<a id="number-input-publication"></a>

在当前开发运行时中，`input-number` 和 `input-range` 均读取并发布有限数值（包括零）。清空数值输入框、仅包含空白字符的输入以及非有限数值转换均产出 `null`。该规范化仅属于数值输入控件，不会规范化计算型指示器的值。

发布与校验彼此分离：可选的空字段可以是有效的，而输入不完整的原生数字或数值溢出仍保持无效。输入框保留原生编辑行为。对于在两个操作数都存在前应保持为空的派生结果，请在计算前检测是否为 null：`value: '{{quantity == null || price == null ? null : quantity * price}}'`。单纯的乘法会将 null 强制转换为零。

## 插槽

<a id="slots"></a>

| 插槽    | 说明                                          |
| ------- | --------------------------------------------- |
| `label` | 标签区域；其回退内容包含 `icon` 和 `cap` 插槽 |
| `icon`  | 回退标签区域内的图标                          |
| `cap`   | 回退标签区域内的标题文本                      |
| `unit`  | 单位标签，存在于数值输入模板中                |

这些插槽遵循共享的[具名插槽生命周期](./JAM-UI.zh.md#named-slot-lifecycle)。标题分配变更请使用 `capslotchange`，输入值变更请使用 `valuechange`：输入模板不含 `value` 插槽。

---

## 异步属性

<a id="async-properties"></a>

| 属性                       | 类型               | 说明                                                                                                   |
| -------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------ |
| `input.editorReady`        | `Promise<void>`    | 代码编辑器初始化完成时兑现（代码模式）。                                                               |
| `input.initializeEditor()` | `Promise<void>`    | 立即请求初始化代码编辑器并返回共享的 `editorReady` Promise。重复请求保留同一个编辑器实例。             |
| `input.prettierReady`      | `Promise<boolean>` | Prettier 格式化器加载完成时兑现（代码模式）。                                                          |
| `input.replaceReady`       | `Promise<void>`    | 设置以推迟内容替换。切换 `jam-lazy-replace` CSS 类。在设置 value 前调用 `replaceReady = somePromise`。 |

---

## 实例方法

<a id="instance-methods"></a>

继承 `AbstractInputElement` 的所有方法，并新增：

| 方法                                                 | 说明                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `input.revealLine(line)`                             | 返回 `Promise<boolean>`；在已连接的代码模式下定位并展示从 1 开始的源码行，且不抢占焦点。详见[源码行定位](#source-line-reveal)。 |
| `input.focus()`                                      | 聚焦输入框（代码编辑器为异步）。                                                                                                |
| `input.blur()`                                       | 使输入框失焦（代码编辑器为异步）。                                                                                              |
| `input.formatContent()`                              | 重新格式化代码内容；当前开发运行时会跳过只读/禁用状态的输入框。                                                                 |
| `input.getContent()`                                 | 从输入代理获取原始字符串内容。                                                                                                  |
| `input.setContent(value)`                            | 设置原始显示内容。                                                                                                              |
| `input.updateValueAndTriggerChange(value, oldValue)` | 在单次调用中设置值并触发 `valuechange`。                                                                                        |

---

## 源码行定位

<a id="source-line-reveal"></a>

`await input.revealLine(line)` 需要处于代码模式并具备匹配的可选 input-code 资源。参数需提供正安全整数。它会初始化延迟加载的编辑器，等待待完成的格式化，选中目标行起始位置并将其居中滚动；超出文档总行数的行号将使用最后一行。该方法不会抢占焦点。

遇到无效输入、编辑器不可用、输入控件已断开/销毁、出现更新的定位请求，或在等待期间源码/编辑器被替换时，Promise 会兑现为 `false`。定位成功时返回 `true`。如需在初始打开文件时进行行定位导航，请使用预览器的 [line 选项](../JAML/drawer-and-previewer.zh.md#source-line-preview)。

## 组合输入与行内令牌

<a id="compose-input-and-inline-tokens"></a>

当前开发运行时支持 `input-compose`，它使用可选的 CodeMirror 编辑器包，并维护单一纯文本 `value`。请部署版本匹配的运行时与编辑器资源。若编辑器加载失败，底层的 textarea 仍可正常使用，只是不具备令牌展示或建议功能。默认启用 Markdown 展示，包括行内格式和块级结构。它本质上仍是源码驱动的文本编辑器，而非富文本 Markdown 文档渲染器，也不是任意可编辑组件的宿主。

应用自行定义其文本语法和查询数据源。`recognize(text)` 负责重建令牌范围；系统不会存储隐藏的令牌身份或强制标记语法。剪贴板操作保留源码文本。对于真实的文件或技能引用，请使用接收方应用的规范引用语法；选择可视化令牌并不会上传文件、执行技能或授权操作。

### Markdown 编辑与键盘命令

<a id="markdown-editing-and-keyboard-commands"></a>

当草稿需要结合 Markdown 文本与可选的应用自定义令牌及建议时，请使用 `input-compose`。设置 `compose.markdown: false` 可采用相同的令牌/选择器契约进行纯文本组合。更改 Markdown 设置不会替换文本内容或撤销历史。

粗体、斜体、删除线、行内代码和链接均具有可编辑格式展示。标题、引用、有序/无序/任务列表、分隔线和代码块均具有编辑器视觉呈现。将选区移入行内格式时会显露其语法；当前活动块所在行会显露其标记符号。代码围栏保持可见且呈弱化样式。表格保持为可编辑的 Markdown 源码。图片、HTML、数学公式、Mermaid 与内嵌 JAML 保持字面源码形式：该编辑器不执行也不渲染它们。如需文档渲染，请改用 [Markdown 插件](../Plugins/markdown.zh.md)。

应用令牌优先于 Markdown 展示。在已解析的代码区域内会自动抑制触发器查询，但显式的工具栏请求与替换请求仍然可用。识别回调仍可自主决定应用令牌是否应出现在代码中。复制、剪切和粘贴保留的是 Markdown 源码，而非渲染后的 HTML。

| 按键             | 编辑行为                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cmd-B / Ctrl-B   | 为当前行内选区或外层粗体片段切换粗体。                                                                                                                     |
| Cmd-I / Ctrl-I   | 为当前行内选区或外层斜体片段切换斜体。                                                                                                                     |
| Tab              | 优先采纳当前建议项。否则将当前列表项及其后代嵌套到前一个同级项下；对选中行增加缩进；或在普通光标处插入字面制表符。没有前一个同级项时，首个列表项无法嵌套。 |
| Shift-Tab        | 将嵌套列表项及其后代提升一级，或减少选中行/当前行的缩进。                                                                                                  |
| Escape，再按 Tab | 使用 CodeMirror 的键盘焦点退出机制离开编辑状态。                                                                                                           |

在 macOS 上使用 Cmd，在其他平台上使用 Ctrl。粗体/斜体会保持选中文本的选区状态，并生成可撤销的源码修改；光标选区为空时会插入成对分隔符以便直接输入。它们不会跨块边界、在代码/HTML 内部或跨越应用令牌的部分内容应用格式。整个令牌可以包裹外部格式。不提供下划线以及富文本/源码模式切换。只读状态与输入法组合（IME）保留各自的编辑保护。

换行沿用下文配置的 `newlineKey` 及提交优先级。允许的换行会延续列表或引用；空列表项会退出列表。普通文本仅插入单个换行，不会自动增加段落间距。Markdown 编辑不会添加额外的提交处理器。

```javascript jaml-playground
export default {
    type: 'input-compose',
    cap: 'Draft',
    rows: 'auto',
    minRows: 4,
    maxRows: 12,
    value: '## Draft\n\n- First item\n- Second item\n\nSelect words and press Cmd-B or Ctrl-B.',
    compose: { markdown: true, newlineKey: 'Enter' }
};
```

### 组合选项

<a id="compose-options"></a>

通过输入控件的 `compose` 选项传入以下字段：

| 字段                     | 契约                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `markdown`               | 默认为 `true`：启用源码驱动的 Markdown 展示、列表/引用延续及粗体/斜体命令。设为 `false` 以使用纯文本组合。                                                                                                                                                                                                                |
| `recognize(text)`        | 同步、纯函数令牌识别器；默认不识别任何令牌。                                                                                                                                                                                                                                                                              |
| `triggers`               | 有序的 `{ pattern: RegExp, source }` 规则列表。匹配光标前当前行的非空后缀，遇原子令牌时停止。若存在捕获组 1 则以其作为查询词，否则使用完整匹配文本。采纳候选项时会替换完整匹配。可使用后行断言排除前缀而不消耗它。`^` 锚定的是当前行片段而非整篇文档：如需仅限文档起始处的命令，请在 source 中要求 `context.from === 0`。 |
| `compact`                | 默认为 `true`：在查询/令牌行处显示按内容自适应尺寸的选择器。`false` 则撑满编辑表面宽度，并优先显示在整个编辑器上方（不含标题）。                                                                                                                                                                                          |
| `position`               | 紧凑模式位置：`top`（默认）或 `bottom`；可用空间不足时可能会自动翻转。                                                                                                                                                                                                                                                    |
| `bias`                   | 紧凑模式间距，单位为 CSS 像素，默认 `6`；非紧凑模式间距为零。                                                                                                                                                                                                                                                             |
| `newlineKey`             | `Enter`（默认）、`Alt-Enter`、`Shift-Enter`，或由这些值组成的数组（例如 `['Alt-Enter', 'Shift-Enter']`）。这三者中未被选中的快捷键不会插入换行。                                                                                                                                                                          |
| `submitOnEnter`          | 默认为 false。在选择器/令牌动作之后，普通 Enter 键会触发提交。                                                                                                                                                                                                                                                            |
| `submitOnModEnter`       | 默认为 false。显式启用 Ctrl/Meta-Enter 提交，遵循相同的选择器/令牌优先级。未启用此选项时，编辑器保留常规修饰键行为。                                                                                                                                                                                                      |
| `onsubmit(text, event?)` | 应用准入回调。原生键盘路径会传入其 `KeyboardEvent`（含修饰键状态）。现有的单参数回调仍可正常工作。应用自身负责校验、投递以及重试标识。                                                                                                                                                                                    |

数据源接收 `{ text, from, to, query, token?, signal }`，并同步或通过 Promise 返回 `[{ label, insertText, icon?, description?, group? }]`。候选项标签、可选描述和令牌说明均为字面文本。`icon` 可以是编写的原生图标名称（如 `cube`）、旧版 Font Awesome 类名字符串（如 `fas fa-file-lines`）或受支持的单个表情符号（如 `🧩`），由原生图标插件渲染。使用字体图标时请提供图标样式表；表情符号无需样式表。请勿透传远程图标值或标记代码。图标仅起装饰作用；标签始终作为无障碍选项名称，提供的描述将关联为其无障碍描述。每一行在单行内显示图标、标签和弱化描述，超出选择器宽度时截断过长文本。继续支持仅含标签的数据源。可选的 `group` 为字面分组标题文本，显示在每个非空分组切换后的首个候选项之前。候选项顺序会被保留，因此重复且不相邻的分组会各自获得独立标题。空分组不添加标题。分组标题不可选中：方向键与 Enter 仅作用于候选项，即使存在标签相同的候选项也是如此。分组上下文会并入无障碍描述；无障碍名称仍为候选项标签。采纳候选项会在单个可撤销事务中将捕获范围替换为 `insertText`。数据源应当响应 AbortSignal，并维护各自的应用/会话归属。在文档/选区/配置变更、失焦、禁用、只读、卸载或销毁后到达的滞后结果将被编辑器丢弃。查询失败时会保留查询文本并显示不可用提示信息。

每个令牌具有 `{ from, to, kind, label?, icon?, contentFrom?, contentTo?, info?, replace? }`。偏移量采用 UTF-16 编码，`to` 为开区间端点，范围必须非空、在边界内且位于单行内。存在重叠时先返回的范围胜出。无效范围会被忽略；识别出错时仍正常显示普通文本。

-   `kind: 'atomic'` 在不可分割的源码范围上显示原生标签及可选 `icon`。点击或从相邻位置按方向键会高亮该令牌；再次按方向键退出，删除操作作用于整个令牌。光标移动不会重新打开自动补全。撤销操作可还原其源码。
-   `kind: 'inline'` 保持文本可编辑并采用行内代码样式展示。可选的内容边界在非编辑状态下隐藏分隔符。删除最后一个可编辑字符时，会在同一事务中一并移除分隔符。
-   `info` 提供纯文本说明；不需要令牌悬停/键盘说明时可省略。可选的 `replace` 支持通过下拉触发或对完全选中的令牌按 Enter 打开替换数据源。对于仅需支持选择/删除而无需替换控件的引用，省略 `replace` 即可。

建议项标签与图标默认使用 `var(--jam-color-fg-muted)`；描述与分组指示器使用 `var(--jam-color-fg-faint)`。分组指示器独立于候选项颜色覆盖，始终保持 faint 角色。其默认字号为 `var(--jam-typography-font-size-s)`。在组合输入控件或其祖先节点上设置以下可选 CSS 属性，可限定其选择器的展示样式：

| 属性                                     | 默认值                              |
| ---------------------------------------- | ----------------------------------- |
| `--jam-compose-picker-font-size`         | `var(--jam-typography-font-size-s)` |
| `--jam-compose-picker-color`             | `var(--jam-color-fg-muted)`         |
| `--jam-compose-picker-description-color` | `var(--jam-color-fg-faint)`         |

选择器在内容更新时读取这些值，并将其带入位于输入框继承树之外的弹窗中。后续查询更新或重新打开时会同步已变更的继承值。例如，应用可以设置 `--jam-compose-picker-font-size: min(var(--jam-typography-font-size-s), var(--app-chat-font-size, var(--jam-typography-font-size-m)))`，以保证建议项字号不大于自身的聊天正文。这些属性不会改变行内令牌的颜色或字号。

行内令牌及静止状态的原子令牌文本使用 `var(--jam-color-fg-primary)`，以确保在普通表面上具备可读的强调色文本。选中状态的原子令牌将主色填充与 `var(--jam-color-on-primary)` 配对使用。详见[前景与填充角色](../Theme/color.zh.md#foregrounds)。

### 最小组合示例

<a id="minimal-composition"></a>

下方自包含示例采用应用自定义的演示语法；实际使用时请将其语法与目录替换为接收方应用的规范引用。所有令牌与候选内容均作为纯数据处理。

```javascript
const references = [{ id: 'guide', label: 'Guide' }];
const source = ({ query }) => references.filter((item) => item.label.toLowerCase().startsWith(query.toLowerCase())).map((item) => ({ label: item.label, insertText: `[[ref:${item.id}]] ` }));

const composer = {
    type: 'input-compose',
    valueKey: 'draft',
    rows: 'auto',
    minRows: 2,
    maxRows: 18,
    attrs: { 'aria-label': 'Message' },
    styles: ['input.ghost'],
    compose: {
        compact: false,
        newlineKey: 'Alt-Enter',
        triggers: [{ pattern: /(?<![\w@])@([a-z]*)$/i, source }],
        recognize(text) {
            return Array.from(text.matchAll(/\[\[ref:([a-z]+)\]\]/g)).flatMap((match) => {
                const item = references.find((entry) => entry.id === match[1]);
                return item
                    ? [
                          {
                              from: match.index,
                              to: match.index + match[0].length,
                              kind: 'atomic',
                              label: item.label
                          }
                      ]
                    : [];
            });
        }
    }
};
```

新输入的查询始终保持纯文本状态，即便它当前已经精确匹配 `recognize` 也是如此。只有显式选择某条建议后，才会释放该草稿进入令牌识别流程，并由应用的 `recognize` 回调决定其令牌展示。按下 Escape、失焦、移开光标或继续输入变为不匹配的查询后，未选中的草稿仍保持纯文本。空格属于查询文本，绝不会充当采纳键：当候选名称可能包含空格时，请配置包含空格的触发器正则，例如 `/\/([a-z -]*)$/`。过滤候选项时应保留包含空格在内的完整查询词。唯一匹配或精确匹配绝不会自动提交；只有显式的 Tab/Enter/点击候选项操作才会选中条目。当自动查询未返回任何候选项时，其浮层会直接关闭而不改动源码文本。关闭后恢复正常的编辑器按键处理；挂起中和失败的查询仍保留既有的 Enter 拦截保护。显式的工具栏/替换请求仍可展示空状态。

已提交/还原的令牌保持整体选中与整体删除行为；光标移回令牌处不会重新打开查询，也无法编辑其内部文本。撤销采纳操作会依据当前配置恢复原始纯文本草稿。原生输入法组合会将查询作为纯文本编辑，不会触发采纳建议。还原和粘贴的完整引用会通过 `recognize` 重建。候选项的 `insertText` 按字面原样插入，因此所需的尾随分隔符由数据源自行包含。

连续的查询过程在采纳、关闭或无匹配之前会复用同一个弹窗和原生列表。首次查询显示加载提示。后续挂起中的查询会继续展示上一批已落定的候选行，同时将列表标记为忙碌且各选项不可用；方向键、Enter、Tab 及指针操作均不能选中或采纳这些陈旧行。只有当前请求的结果返回后才会替换它们并重新允许选择。当前查询结果为空时会关闭自动建议；显式请求则保留空状态消息。查询失败时显示不可用消息且不改动查询文本。如果上次落定时高亮的候选项其标签、插入文本及分组仍与当前结果匹配，则跨挂起更新保留该高亮；否则默认高亮第一条结果。移开光标、按下 Escape、失焦及销毁会取消请求并关闭自有浮层。滞后或已中止的响应不会重新打开浮层。

### 插入与移除已提交令牌

<a id="insert-and-remove-committed-tokens"></a>

`input.insertComposeText(text)` 会在保留的主选区末尾插入源码，即使用户是反向选中的也是如此。已有文本保留在草稿中。编辑器会聚焦，将光标移至插入内容之后，并将此次编辑与相邻键入分开记录以支持独立撤销和重做。请传入包含任何预期空格或分隔符的非空字符串。插入的源码是否成为令牌由当前的 `recognize` 回调决定。该方法立即返回布尔值，不会在可选编辑器加载期间排队等待。若输入控件不可用、已脱离文档、只读、禁用、正处于输入法组合中、插入位置受保护，或回调覆盖了本次编辑，则返回 `false` 且不执行编辑。

对于已识别的原子令牌，设置 `removable: true` 可显示具名移除按钮。点击或通过键盘激活该按钮会在单次撤销步骤中移除该出现位置的精确源码范围，并将焦点归还给编辑器。如需沿用编辑器原有的键盘删除方式，请选中令牌后按 Backspace 或 Delete。输入值、剪贴板文本与保存的草稿继续保持纯文本源码。

### 工具栏建议与编辑器所有权

<a id="toolbar-suggestions-and-editor-ownership"></a>

`input.requestComposeSuggestions(source)` 会在保留的当前选区处打开编辑器自有的[浮层](popup.zh.md#root-bound-flyouts)，并恢复编辑器焦点。该方法同步返回布尔值。数据源接收选区范围并将选中文本作为 `query`（若为普通光标则查询为空字符串）；数据源不能扩大已捕获的替换范围。采纳候选项使用与键入触发器相同的原生撤销事务。这支持实现引用工具栏按钮，而无需暴露编辑器内部选区或另建弹窗。

当编辑器不可用、已脱离文档、禁用、只读、正处于输入法组合中、已销毁，或焦点回调使已捕获的编辑器状态失效时，该方法返回 `false`。它不会在编辑器包加载期间排队等待工具栏请求。启用依赖编辑器的工具栏前，请先等待 `editorReady`。返回 `true` 仅表示请求已被受理，并不代表异步建议已经返回。

请勿对组合输入使用 textarea 的 `selectionStart`/`selectionEnd` 或 `execCommand` 插入：`getAgent()` 返回的是其 contenteditable 表面。相等的绑定值回显会保留历史记录；不同的权威 `value` 替换则会重置历史记录并将光标夹紧到合法范围。在输入法组合期间到达的外部值会延迟至组合结束后应用。可撤销的引用插入请使用选择器采纳或插入命令。在主动替换草稿后（例如追加召回的消息），调用 `await input.focus('end')` 可将组合光标移至当前文档末尾并滚动到视野内。普通的 `focus()` 则保留原有选区。在输入法组合期间，或焦点处理器使编辑器状态失效时，会跳过该可选移动；其他输入模式保留原有聚焦行为。

Up/Down 用于高亮候选项；Enter 优先采纳当前选择器中的候选项，其次打开已选中令牌的替换选择器，最后才执行提交或插入配置的换行。显式启用的 Ctrl/Meta-Enter 遵循相同优先级。按住不放产生的重复 Enter 事件不会触发采纳或提交。输入法确认保持原生行为。配置的 Alt/Shift-Enter 换行会直接关闭选择器而不采纳，且操作可撤销。Escape 关闭选择器。普通 Tab 采纳一次当前候选项。查询挂起期间，普通 Tab 会被消费掉，既不采纳也不缩进。其他情况下 Tab 与 Shift-Tab 执行上文所述的编辑命令；先按 Escape 再按 Tab 可移出焦点。在查询挂起、为空或失败期间，普通 Enter 绝不会提交或插入换行。请避免添加第二个冒泡阶段的 Enter 处理器来重复提交同一事件；请统一通过 `onsubmit` 处理提交准入。

对于粘贴文件上传，请在输入宿主上注册受生命周期管理的**捕获阶段** `paste` 监听器，且仅在实际处理剪贴板文件时调用 `preventDefault()`。冒泡阶段的 `on.paste` 监听器触发时，CodeMirror 可能已经用剪贴板文本替换了选区。在所有者销毁时务必移除监听器，并保留正常的文本粘贴行为。附件及其上传生命周期仍归应用所有。

### 增长、展示与限制

<a id="growth-presentation-and-limits"></a>

组合编辑器原生支持自动换行与高度增长。`rows: 'auto'` 以 `minRows` 作为最小行数；数值型 `rows` 则设置最小高度。正值 `maxRows` 以行高为单位限制可滚动编辑视口的最大高度；非正值则不设上限。要实现 18 行的组合器，只需设置 `maxRows: 18`，无需额外使用 textarea 自动行高插件。该选项限制的是可见高度而非源码长度。将可继承的 `--jam-compose-max-height` 设为应用自有的 CSS 长度或视口计算值，可在较矮屏幕上进一步限制同一滚动容器。其最小高度与最大高度都会遵循该限额，无需额外包裹第二层溢出容器。

工具栏与用量统计的间距应保留在外围应用容器中。`input.ghost` 支持带原生焦点处理的透明输入控件。若希望在透明组合器外围仅呈现一道轮廓，请将 `input-compose` 直接放置在原生 `stylize: 'form'` 父元素内。组合内容区使用 `--jam-space-s` 内边距；代码编辑器的 `--code-padding` 设置不负责控制其内边距。详见[透明输入框焦点](#ghost-textarea-and-shared-composer-focus)。

编辑器自有的选择器遵循紧凑的候选项契约，支持可选图标、描述和分组标题。它不会在后续编辑器滚动或尺寸变化时自动重新锚定，也不是承载任意富内容的命令面板。原生浏览器检查无法涵盖所有平台上的真实输入法或辅助技术行为，请在消费应用中进行实测验证。

---

## 透明多行文本框与共享组合器焦点

<a id="ghost-textarea-and-shared-composer-focus"></a>

在更新后的开发运行时中，可为 `input-textarea` 搭配原生的 [`input.ghost` 样式](../Styles/input-style.zh.md#entry-input-ghost)。它使输入框在常规、悬停、禁用和只读状态下保持透明，移除静止时的边框与阴影，同时保留原生焦点指示。该样式不会移除标签：若组合器不需要标题，请省略 `cap` 与 `icon`，并为[原生输入代理命名](JAM-UI.zh.md#naming-native-input-agents)。请勿使用 `input-textarea-ghost`：该不受支持的子类型不会选择多行文本框。

```javascript jaml-playground
export default {
    type: 'input-textarea',
    placeholder: 'Message',
    rows: 'auto',
    minRows: 1,
    maxRows: 8,
    styles: ['input.ghost'],
    oninit() {
        this.getAgent().setAttribute('aria-label', 'Message');
    }
};
```

使用 `input.ghost` 时请保留原生焦点提示。在支持表单级组合焦点的运行时中，带有该样式的 `input-compose` 直接子元素会将可见焦点环移至其 `stylize: 'form'` 父元素。编辑器仍持有键盘焦点和光标。按 Tab 切换至同级按钮时，该按钮会显示其自身的焦点提示。独立的组合编辑器和普通透明多行文本框保留各自的焦点处理。

每当应用自行绘制透明输入框的焦点环时，请在负责绘制的元素上同时使用两个输入框轮廓令牌。原生的组合表单已使用输入框焦点宽度与主题前景色墨迹绘制其外围轮廓。

若要构建包含多行文本框、附件按钮、设置与发送操作的单圆角组合器，请将这些控件作为同级元素放在应用自有的包装容器内。原生多行文本框负责有界增长。要在该包装容器四周显示单一焦点轮廓，请通过 `Styles.css({ selector: '&:focus-within', outline: 'var(--jam-input-focus-outline-width) solid var(--jam-input-focus-outline-color)' })` 将该基于令牌的轮廓应用到包装容器上。外围轮廓可见后，仅在多行文本框自身设置 `style: { '--jam-input-focus-outline-width': '0rem' }` 以抑制重复的焦点环。`focus` 针对的是 `:focus`，因此无法替代包装容器上的 `:focus-within`。请务必为键盘用户保持清晰可见的焦点指示。

`input.ghost` 样式属于新的开发能力；请在交付的运行时中验证键盘操作、禁用/只读状态以及各主题表现。本指南涵盖原生文本框、多行文本框与组合编辑器。文件、颜色及外部编辑器各自遵循独立的外观契约。

## 示例

<a id="examples"></a>

### 带校验的文本输入

<a id="text-input-with-validation"></a>

```json jaml-playground
{
    "type": "input",
    "cap": "Email",
    "rules": {
        "required": true,
        "pattern": "^[^@]+@[^@]+\\.[^@]+$",
        "triggers": ["blur"]
    },
    "valueKey": "email"
}
```

### 带范围的数值输入

<a id="number-input-with-range"></a>

```json jaml-playground
{
    "type": "input-number",
    "cap": "Threshold",
    "step": 0.01,
    "defaultValue": 0.35,
    "rules": { "min": 0, "max": 1 },
    "styles": ["interact.clearable", "interact.resettable"],
    "valueKey": "threshold"
}
```

### 多行文本框

<a id="textarea"></a>

```json jaml-playground
{
    "type": "input-textarea",
    "cap": "Description",
    "rows": 5,
    "defaultValue": "Enter description here...",
    "valueKey": "description"
}
```

### 带自动格式化的代码编辑器

<a id="code-editor-with-auto-format"></a>

```javascript jaml-playground
export default {
    type: 'input-code',
    cap: 'Configuration',
    lang: 'JSON',
    autoFormat: true,
    tabWidth: 2,
    valueKey: 'config'
};
```

### 只读统一差异视图

<a id="read-only-unified-diff"></a>

当前开发运行时及匹配的代码编辑器包支持 `lang: 'diff'`（`'Diff'` 与 `'patch'` 为其别名）。请同时加载两个更新后的资源包；仅凭未变更的包版本号无法确认具备此能力。该模式对传入的统一差异（unified diff）文本进行高亮，包括新增行、删除行与区块头（hunk header）。它不会计算、应用或授权补丁，不会配对新旧行号，也不提供合并控件。配色跟随当前主题调色板；字面的 `+`/`-` 标记不依赖颜色即可保留其语义。

用于展示已记录的文本预览时，请使用 `readOnly: true`、`autoFormat: false`、`autoCompletion: false` 和 `useVim: false`。只读模式保留选区、原生复制与 Tab 导航，同时阻止键入、剪切、粘贴与编辑器格式化。在此开发运行时中，当输入处于禁用状态时，`formatContent()` 及其格式化快捷键同样不执行任何操作；若任一标志为 true 时格式化任务恰好完成，其结果也不会被写回。程序化的模型更新仍被允许。请勿为此类已记录内容查看器附加会修改值的修饰器、格式化器或应用处理器。

请勿将外部内容写入编写的 `vars`、处理器或插值 JAML 中。以下集成片段需要已挂载的 `host` 元素、已加载的 Jam-UI/代码编辑器资源包以及应用提供的 `externalDiffText` 字符串。编写的默认值被视为受信任内容；外部文本应通过运行时模型赋值传入：

```javascript
const model = new jam.Model({
    type: 'container',
    vars: { recordedDiff: '' },
    components: [
        {
            type: 'input-code',
            cap: 'Recorded changes',
            lang: 'diff',
            readOnly: true,
            eagerEditor: true,
            autoFormat: false,
            autoCompletion: false,
            useVim: false,
            emptyLineAtEnd: false,
            value: '{{recordedDiff}}',
            styles: ['css(display:block;width:100%;height:20rem)']
        }
    ]
});
model.vars.recordedDiff = externalDiffText;
model.render(host);
// Later: model.vars.recordedDiff = nextExternalDiffText;
// On teardown: model.destroy();
```

输入控件挂载后，`await input.initializeEditor()` 会请求初始化并等待编辑器就绪；`editorReady` 对应相同的就绪边界。这些并不意味着后续的每次绑定赋值都已落定。`valueReady` 等待的是首次值变更事件，当初始值为空或未变化时可能一直处于挂起状态，因此请勿将其用作通用的挂载屏障。

关闭格式化后，LF 文本会保留行尾空格以及末尾换行符的有无状态。编辑器会将 CRLF/CR 换行符规范化为 LF（包括复制出的文本）；它只是文本展示视图，而非字节精确的文件存储。当精确换行符至关重要时，请由宿主保留原始文件字节以及下载/复制原文操作。宿主同样负责体积限制、二进制检测、差异计算与补丁授权。对于二进制或超大结果，请选用原生的字面文本状态消息，而不是将完整内容载入编辑器。替换视图时请销毁所属模型。

### 带拖放区的文件上传

<a id="file-upload-with-dropzone"></a>

```javascript jaml-playground
export default {
    type: 'input-file',
    cap: 'Upload File',
    dropzone: '#drop-area',
    onfileread: function (fileInfo) {
        console.log('File loaded:', fileInfo.name, fileInfo.size);
        this.model.vars.fileContent = fileInfo.data;
    }
};
```

### 颜色选择器

<a id="color-picker"></a>

```javascript jaml-playground
export default {
    type: 'input-color',
    cap: 'Theme Color',
    defaultValue: '#4a90d9',
    onvaluechange: function (color) {
        document.documentElement.style.setProperty('--primary-color', color);
    }
};
```

### 带数值提示的范围滑块

<a id="range-slider-with-value-tip"></a>

```json jaml-playground
{
    "type": "input-range",
    "cap": "Volume",
    "min": 0,
    "max": 100,
    "defaultValue": 50,
    "showValueTip": true,
    "valueKey": "volume"
}
```

---

## 注意事项

<a id="notes"></a>

-   当 `type: 'file'` 时，该元素渲染为按钮——点击即可打开原生文件选择器。`onfileread` 回调接收包含 `path`、`name`、`size`、`mime`、`data`、`time` 与 `orig` 字段的 `FileInfo` 对象。对于受支持的文本 MIME 类型，`data` 为文本内容，其余情况为 data URL；`time` 为原始最后修改时间戳，`orig` 保留浏览器原生 `File` 对象。`path` 通常为相对路径（或空字符串）；Electron 桥接层可能会提供文件系统路径。回调在文件内容读取完成后执行。
-   当 `type: 'code'` 时，`input.editorReady` 在编辑器初始化完成时兑现。与编辑器交互前请使用 `await input.editorReady`。
-   使用 `eagerEditor: true` 或 `await input.initializeEditor()` 可跳过延迟初始化。销毁操作会取消待处理的初始化。浏览器打印在延迟编辑器加载期间会使用字面源码回退，并在打印结束后移除该回退；Markdown 文档可等待[作用域打印准备](../Plugins/markdown.zh.md#printing)。
-   向非颜色输入框传入对象值时，会自动将其序列化为 JSON。

## 文件读取所有权

<a id="file-read-ownership"></a>

在当前开发运行时中，选择器选取与拖放共享同一个读取代际（read generation）。更新的选取/拖放、清空选择、替换拖放区或销毁输入框都会使较旧的读取完成失效。读取完成还要求回调引用与读取开始时捕获的回调身份一致；临时替换后再恢复为同一回调不会取消本次读取。上述机制不会中止底层的浏览器文件读取。`onfileread` 仅接收第一个文件；附件队列、多文件策略以及上传生命周期归应用所有。会话/对话身份校验也应保留在该所有者中。

对于必须在读取字节之前检查的限制条件，`onfileread` 的时机已过晚。文件辅助函数 `jam.attachFiles` 与 `jam.makeFileDroppable` 同样会在交付 `FileInfo` 对象前先读取文件内容。通用的 [`jam.makeDroppable`](../Plugins/dragndrop.zh.md) 会暴露拖放事件，使应用可以在决定读取哪些文件前检查 `event.dataTransfer.files`。请将拖放注册/清理与上传策略归口于同一个所有者。原生选择器及其集成拖放区请使用下方的原始文件选择钩子，切勿直接探入受保护的输入代理内部。

### 读取前的原始文件选择

<a id="raw-file-selection-before-reading"></a>

在当前开发运行时中，`onfileselect(files, source)` 会针对选择器输入以及配置的原生 `dropzone` 同步触发，即便未设置 `onfileread` 也是如此。`files` 是保留原始浏览器 `File` 对象的数组快照；`source` 为 `'picker'` 或 `'drop'`。可在决定读取或上传哪些字节之前检查数量、文件名、MIME 提示和文件大小。修改该数组不会改变旧版读取列表。空的选择器选取会传入空快照。

精确返回 `false` 可抑制该次选择的内置读取。否则旧版回调仍仅处理首个文件：选择器仅读取第一个文件，而拖放辅助逻辑会先读取整个拖放列表再交付第一条结果。Promise 不能作为异步否决手段。如需异步校验，请保留原始文件、立即返回 `false`，再交由应用负责后续处理。每次新选择都会取代先前待交付的任务，即便本次选择返回了否决值也是如此。销毁、替换、回调身份变更及重入选择都会使过时任务失效。这不会取消已经启动的浏览器底层读取。

`multiple` 与 `accept` 走现有的原生参数转发路径；`accept` 不能替代应用层校验。请将同一个应用准入/入队函数与同步拷贝 `clipboardData.files` 的粘贴适配器共享。会话/导航守卫应归属该所有者；框架不提供上传传输通道或附件队列。

文件模式目前会隐藏其内部 input，且不提供原生按钮的键盘激活能力。因此调用其 `focus()` 无法建立可用的文件按钮 Tab 焦点停靠点。请将一个同级原生 `button` 与已挂载的文件控件组合使用，由按钮负责焦点、Enter 与 Space 激活，并同步调用文件控件的公开 `.click()` 方法。保持两者的禁用状态同步。切勿嵌套这两个控件，也不要重复挂载集成拖放引擎。

```javascript jaml-playground
export default {
    type: 'container',
    id: 'attachment-composer',
    vars: { fileNames: [] },
    components: [
        {
            type: 'button',
            cap: 'Add files',
            onclick() {
                document.getElementById('attachment-picker').click();
            }
        },
        {
            type: 'input-file',
            id: 'attachment-picker',
            multiple: true,
            dropzone: '#attachment-composer',
            styles: ['css(display:none)'],
            onfileselect(files, source) {
                this.model.vars.fileNames = files.map((file) => file.name);
                // Hand raw files to the application's validation/queue owner here.
                return false;
            }
        }
    ]
};
```

## 原生标题与无障碍名称

<a id="native-caption-and-accessible-names"></a>

在当前开发运行时中，内置输入框与多行文本框、日期与时间选择器以及两种下拉选择模式均直接通过 `label` 插槽暴露标题。可通过 `::part(labelslot)` 为该插槽设置样式。当未分配标签内容时，原生底层控件会从分配给 `label` 的内容或可见的 `cap` 标题派生其回退 `aria-label`。修改标题会同步更新该回退名称。该名称包含图片替代文本，并将换行视为空格。宿主或底层控件上显式设置的 `aria-label` 或 `aria-labelledby` 优先于标题。自定义替换编辑器自行负责其无障碍命名。

点击标题会聚焦对应控件，除非点击被取消、控件处于禁用状态，或点击落在链接、按钮等交互式标题内容上。日期/时间选择器及下拉选择控件还会向底层控件转发一次程序化点击。文件选择与组合编辑器聚焦则沿用各自原有的控件路径。

请通过宿主 `attrs` 将 `aria-label`、`aria-labelledby`、`aria-describedby`、`aria-required`、`aria-invalid` 或 `aria-errormessage` 转发至底层控件。在转发机制仍拥有该属性时移除转发属性，会恢复此前的底层值。后续直接设置在底层控件上的覆盖值会被保留。

使用 ID 引用时，请确保 ID 能在输入宿主所在的文档或 Shadow Root 中解析。跨底层控件 Shadow 边界转发引用需要浏览器支持 ARIA 元素引用属性。替换被引用的目标元素后，请重新赋值宿主属性。请在目标浏览器的无障碍树中验证底层控件的名称及引用关系。
