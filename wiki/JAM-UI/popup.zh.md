# popup

[English](popup.md)

**类：** `PapayaPopup` · **类型：** `"popup"` · **继承：** `AbstractElement` · **全局对象：** `papaya`

`PapayaPopup` 是一个浮动浮层元素。它**不**通过 JAML 声明放置（`type: 'popup'` 不是有效的 JAML 组件条目），而是以命令式方式触发——通过全局单例 `papaya`，或通过每个 JAM-UI 元素上均提供的 `element.popup()` 快捷方法。

---

## 绑定根元素的浮出层

<a id="root-bound-flyouts"></a>

当前开发运行时在共享弹窗所有者上提供 `jam.flyout(root, content, options)` 与 `jam.closeFlyout()`。`papaya.show(root, content, { type: "flyout" })` 与专用的 `new jam.PapayaPopup({ type: "flyout" })` 会选择同一配置文件。当独立所有者之间不能互相关闭各自的展示内容时，请使用专用实例。

浮出层可附着于 `top`、`bottom`、`left` 或 `right`，默认为 `bottom`、零间距且起始对齐。位于上方或下方时，弹窗与内容宽度均受限于根元素的边框盒（border-box）宽度；位于左侧或右侧时，则受限于其高度。内容可以小于该限制，溢出部分支持滚动。`align` 可选择交叉轴的对侧边缘，`bias` 设置间距，`autoFlip` 则根据可用空间自动翻转。在当前开发运行时中，自动定位会监听弹窗尺寸变化，并在待处理的布局工作完成后刷新位置。目标元素或自定义几何信息发生变化时，仍需执行相应的位置刷新。浮出层默认启用 `moreSteady`；参见[动态内容与边缘锚定](#dynamic-content-and-edge-anchoring)。

入场动画在 200ms 内从实际附着边缘向外滑出，退场动画在 150ms 内滑回。设置 `showAnima: "none", hideAnima: "none"` 可立即显示与隐藏。切换配置文件会释放浮出层的尺寸约束。经过缩放、旋转或 CSS `zoom` 变换的弹窗祖先元素不在本定位契约的支持范围内。

```javascript
jam.flyout(composerElement, suggestionContent, {
    position: 'top',
    showAnima: 'none',
    hideAnima: 'none'
});
```

对于自定义几何定位，`snapTo` 还接受客户端坐标系下的 `{ left, top, width, height }` 矩形，或解析函数 `(target, popup) => rectangle`。`destination` 接受 `{ x, y }` 或返回该坐标或 `undefined` 的解析函数；它在首次定位前设定首选落点，同时保留贴靠边界与翻转规则。当首选交叉轴坐标不能受对齐约束时，使用 `align: []`。`moveToTarget()` 会重新求值这些解析函数。请确保解析函数回调不产生展示层面的副作用修改。

裸浮出层本身不包含菜单语义、键盘导航或焦点管理。[组合输入框](input.zh.md#compose-input-and-inline-tokens)已为建议列表自带这些能力（包括其专属浮出层）；请配置该所有者，而不是再额外叠加第二个弹窗。

---

## 动态内容与边缘锚定

<a id="dynamic-content-and-edge-anchoring"></a>

当锚定弹窗在可见期间发生尺寸变化时（例如筛选后的建议列表或异步填充的选项），使用 `moreSteady`。它会锚定最靠近目标元素的那条边，使内容朝远离目标的方向增长。对于位于输入组合框上方的弹窗，新增行时会向上增长，而底边始终紧贴目标，从而避免在下一次位置测量前因短暂向下扩张而引发页面溢出。

| 放置位置 | 固定弹窗边缘 | 增长方向 |
| -------- | ------------ | -------- |
| `top`    | 底边         | 向上     |
| `bottom` | 顶边         | 向下     |
| `left`   | 右边         | 向左     |
| `right`  | 左边         | 向右     |

这是一种 CSS 边缘锚定机制，而非防抖、延迟或对微小位移的抑制。在**当前开发运行时**中，`flyout` 与 `floatingTip` 配置文件默认启用该选项；基础弹窗的默认值仍为 `false`。显式设置 `moreSteady: false` 可关闭此行为。在依赖开发版浮出层默认值之前，请先确认应用打包的运行时版本；显式设置 `moreSteady: true` 能让预期行为更清晰。

### 尺寸变化示例

<a id="resize-example"></a>

此示例使用按钮自有弹窗。点击内容区域可放大或缩小其高度。请在触发器上方预留空间；`autoFlip: false` 仅用于将增长隔离在单侧，并非通用的溢出修复方案。

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Open resizing flyout',
    style: { marginTop: '12rem', width: '18rem' },
    onclick: function () {
        const content = document.createElement('button');
        content.textContent = 'Click to grow / shrink';
        content.style.width = '16rem';
        content.style.height = '3rem';
        content.onclick = () => {
            content.style.height = content.style.height === '3rem' ? '8rem' : '3rem';
        };
        this.popup(content, {
            type: 'flyout',
            position: 'top',
            moreSteady: true,
            autoFlip: false,
            click2Hide: false,
            showAnima: 'none',
            hideAnima: 'none'
        });
    }
};
```

请复用现有的弹窗所有者及其关闭/销毁生命周期，不要仅为了补偿尺寸增长而新增浮层或定时器。此示例刻意将键盘与焦点行为交由应用层处理；`flyout` 配置文件本身并不实现菜单或对话框语义。

### 仍需显式定位的场景

<a id="what-still-needs-positioning"></a>

对于已知的、由应用主导的内容更新，优先采用手动定位：先准备好稳定数据，应用内容变更，然后在该边界处调用一次 `await popup.updatePosition()`。在可以提前准备好最终内容时，避免先展示加载占位符再针对每个中间快照反复重建与重排定位。`moreSteady` 不能替代这种更新归属管理。

边缘锚定不能替代针对视口约束、交叉轴对齐、移动目标、自定义几何信息或切换方向侧的测量工作。自动弹窗尺寸监听仍会执行定位计算。在 `manuallyUpdatePos: true` 模式下，调用方仍需负责位置更新；`moreSteady` 不会开启自动定位。

在当前开发运行时中，实时调用 `moveToTarget()` 若翻转至另一侧，也会切换锚定边缘并在提交位置前重新测量，因此后续增长会遵循新的一侧。较早的运行时在实时翻转后可能保留原锚定边，请结合应用打包的运行时版本进行验证。边缘锚定并不能保证超大内容一定能容纳于视口内。

---

## `papaya` — 全局单例

<a id="papaya--global-singleton"></a>

`papaya` 是启动时创建一次的全局可用 `PapayaPopup` 实例，可用于显示常驻或复用的弹窗。

```javascript
// Show a popup anchored to a button
const btn = document.querySelector('#my-button');
papaya.show(btn, 'Hello from popup!');

// Hide it
papaya.hide();

// Hide after 500ms
papaya.hide(500);
```

---

## `papaya.show(target, content, option?)`

显示锚定到 `target` 的弹窗。

| 参数      | 类型                        | 说明                                                                       |
| --------- | --------------------------- | -------------------------------------------------------------------------- |
| `target`  | `HTMLElement \| MouseEvent` | 要锚定的目标元素，或鼠标事件（用于相对光标定位）。                         |
| `content` | `any \| Function`           | 要显示的内容。可以是字符串、DOM 节点或 `(target, popup) => content` 函数。 |
| `option`  | `ShowPopupOption`           | 显示选项（见下文）。                                                       |

---

## `papaya.hide(delay?)`

在可选的延迟时间（毫秒）后隐藏弹窗。

---

## `element.popup()` — 每个 JAM-UI 元素的快捷方法

<a id="elementpopup--helper-on-every-jam-ui-element"></a>

每个 JAM-UI 元素都从 `AbstractElement` 继承了 `popup()` 和 `closePopup()` 方法，用于直接展示元素专属弹窗，无需使用全局单例。

```javascript
const input = model.ref.emailInput;
input.popup('Please enter a valid email address', {
    position: 'bottom',
    showDelay: 0
});

// Close it after 2 seconds
setTimeout(() => input.closePopup(200), 2000);
```

在元素钩子（如 `onclick` 等）内部可以直接使用 `this`：

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Email',
    onvaluechange: function (value) {
        // this = the input element
        if (!value.includes('@')) {
            this.popup('Please enter a valid email address', { position: 'bottom' });
        } else {
            this.closePopup();
        }
    }
};
```

---

## `element.popup(message, option?)`

| 参数      | 类型              | 说明                                                                        |
| --------- | ----------------- | --------------------------------------------------------------------------- |
| `message` | `any`             | 要显示的内容，支持 HTML 字符串与 DOM 节点。                                 |
| `option`  | `ShowPopupOption` | 显示选项（见下文）。默认启用 `unified: true`、`clickElsewhere2Hide: true`。 |

## `element.closePopup(delay?)`

隐藏该元素的弹窗。

---

## 声明式：`tip` 与 `help` 参数

<a id="declarative-tip-and-help-params"></a>

对于常见场景，可使用声明式的 `tip` 与 `help` 参数，无需直接调用 `popup()`。父元素或元素自身的 `plugins` 数组中必须包含对应插件：`'popup.tip'` 用于工具提示支持，`'popup.helper'` 用于帮助提示支持。

```json jaml-playground
{
    "type": "input",
    "cap": "Password",
    "plugins": ["popup.tip", "popup.helper"],
    "tip": "Hover to see requirements",
    "help": "Password must be at least 8 characters with one number."
}
```

-   `tip` — 悬停延迟后显示，使用 `PopupType.tip` 配置文件。需要在元素或其父元素上配置 `plugins: ['popup.tip']`。
-   `help` — 以常驻帮助弹窗形式显示，使用 `PopupType.help` 配置文件。需要在元素或其父元素上配置 `plugins: ['popup.helper']`。

---

## 锚点间距、容器边距与宽度

<a id="anchor-spacing-container-clearance-and-width"></a>

在支持 `edgePadding` 的运行时中，`bias` 控制与锚点之间的间距，而 `edgePadding` 独立控制与定位容器边缘的留白距离。省略 `edgePadding` 时会回退为 `bias / 2`；显式设为 `0` 时允许贴边放置。`allowOverflow: true` 会绕过该边缘钳制。弹窗的 `edgePadding` 接受 CSS 长度值（如 `'0.5rem'`）或以像素为单位的数值几何值。CSS 长度值会在后续位置更新时重新解析。

例如，将现有 `anchor` 与 `content` 集成时可这样写：

```javascript
jam.dropDown(anchor, content, {
    container: document.body,
    edgePadding: '0.5rem',
    style: {
        width: 'auto',
        boxSizing: 'border-box',
        maxWidth: 'calc(100vw - 1rem)'
    }
});
```

边缘留白只约束弹窗位置，不会自动缩小超宽的通用弹窗或下拉菜单内容。内容自身负责其宽度和最大宽度，`option.style` 会应用到该内容上。示例中的视口宽度上限匹配其 `document.body` 容器与两侧留白之和；自定义容器则需要匹配容器自身的内容宽度限制。浮出层的交叉轴尺寸约束仍是独立的契约。对于主题面板弹窗，请使用受支持的 [`popupEdgePadding` 选项](../JAML/component.zh.md#theme-panel-composition-and-readiness)。

## `ShowPopupOption` 字段

<a id="showpopupoption-fields"></a>

| 字段                   | 类型                                 | 默认值                                                      | 说明                                                                                                                    |
| ---------------------- | ------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `edgePadding`          | `number \| string`                   | 省略时为 `bias / 2`                                         | 独立的容器边缘留白；支持 CSS 长度值，设为 `0` 允许贴边放置。                                                            |
| `bias`                 | `number`                             | 视配置文件而定                                              | 与锚点的间距（像素几何值）；在省略 `edgePadding` 时也作为历史边缘留白回退值。                                           |
| `position`             | `PositionString`                     | `'top'`                                                     | 弹窗放置位置：`'top'`、`'bottom'`、`'left'`、`'right'`、`'bottom-right'` 等。                                           |
| `align`                | `MoveAlign \| MoveAlign[] \| string` | —                                                           | 传递给 `MelonMove` 用于弹窗定位的对齐方式覆盖。                                                                         |
| `snapTo`               | `'cursor' \| 'target'`               | `'target'`                                                  | 弹窗定位贴靠的对象——光标或目标元素。                                                                                    |
| `triggerBy`            | `'click' \| 'hover' \| 'rightClick'` | `'click'`                                                   | 触发弹窗显示的方式。                                                                                                    |
| `showDelay`            | `number`                             | `0`                                                         | 显示前的延迟时间（毫秒）。                                                                                              |
| `hideDelay`            | `number`                             | `0`                                                         | 隐藏前的延迟时间（毫秒；悬停模式未设置时会自动计算）。                                                                  |
| `stay`                 | `boolean`                            | `true`                                                      | 鼠标悬停在弹窗自身上时保持显示。                                                                                        |
| `exclusive`            | `boolean \| string`                  | `false`                                                     | 当前弹窗显示时隐藏同类型的其他弹窗。                                                                                    |
| `unified`              | `boolean`                            | `false`                                                     | 为元素使用单一弹窗实例（跨调用复用）。                                                                                  |
| `dynamic`              | `boolean \| Function`                | `false`                                                     | 弹窗跟随光标移动。                                                                                                      |
| `moreSteady`           | `boolean`                            | 基础默认 `false`；开发版 `flyout` / `floatingTip` 为 `true` | 锚定合适边缘，使尺寸变化时内容朝远离目标的方向增长。参见[边缘锚定、默认值与限制](#dynamic-content-and-edge-anchoring)。 |
| `click2Hide`           | `boolean`                            | `false`                                                     | 点击弹窗时隐藏它。                                                                                                      |
| `clickElsewhere2Hide`  | `boolean`                            | `true`                                                      | 点击弹窗外部时隐藏（基于 `composedPath()`，弹窗或锚点内部 Shadow DOM 控件的点击不会误判为外部）。                               |
| `autoFlip`             | `boolean \| 'initial'`               | `true`（`floatingTip` 为 `'initial'`）                      | `true` 在每次溢出时自动翻转；`'initial'` 仅在首次定位时翻转并锁定方向；`false` 永不翻转。                                       |
| `fitViewport`          | `'flip' \| 'shrink' \| 'hide'`       | `'flip'`                                                    | 视口适配策略：`'flip'` 翻转定位、`'shrink'` 约束尺寸并启用内部滚动、`'hide'` 放不下时隐藏。                                       |
| `initialFocus`         | `boolean \| string \| Function`      | `false`                                                     | 可选的显示时自动聚焦：`true` 聚焦首个可聚焦后代、CSS 选择器或 `(popup) => HTMLElement \| null`。                                  |
| `restoreFocus`         | `boolean`                            | `false`                                                     | 可选的关闭时恢复焦点至打开前的聚焦元素（焦点已主动移至别处时跳过）。                                                              |
| `dismissOnEscape`      | `boolean`                            | `false`                                                     | 可选的按 Escape 键关闭弹窗。                                                                                                      |
| `dismissOnFocusOut`    | `boolean`                            | `false`                                                     | 可选的当焦点移出弹窗（及其锚点/子菜单）时自动关闭。                                                                               |
| `syncAriaExpanded`     | `boolean`                            | `false`                                                     | 可选的在弹窗可见期间同步锚点上的 `aria-expanded` 与 `aria-controls`。                                                             |
| `role`                 | `'dialog' \| 'menu' \| 'listbox'`    | —                                                           | 可选的弹窗 ARIA 角色，在显示期间设置并在隐藏时还原。                                                                              |
| `ariaLabel`            | `string`                             | —                                                           | 可选的弹窗 `aria-label`，在显示期间设置并在隐藏时还原。                                                                           |
| `alignWithCursor`      | `boolean \| Function`                | `true`                                                      | 将箭头与光标位置对齐。                                                                                                  |
| `arrowAlignWithCursor` | `boolean`                            | `true`                                                      | 保持箭头指向光标。                                                                                                      |
| `allowOverflow`        | `boolean \| Function`                | `false`                                                     | 允许弹窗溢出滚动容器。                                                                                                  |
| `showArrow`            | `boolean`                            | `true`                                                      | 显示方向箭头。                                                                                                          |
| `showAnima`            | `string`                             | `'show-popup 300ms ease-out'`                               | 显示时的 CSS 动画。                                                                                                     |
| `hideAnima`            | `string`                             | `'hide-popup 250ms ease-in-out forwards'`                   | 隐藏时的 CSS 动画。                                                                                                     |
| `container`            | `HTMLElement \| Function`            | `document.body`                                             | 用于挂载弹窗的容器元素。                                                                                                |
| `manuallyUpdatePos`    | `boolean`                            | `false`                                                     | 禁用自动位置更新。需手动控制位置时设为 `true`。                                                                         |
| `moveAlong`            | `boolean`                            | `false`                                                     | 目标元素移动时（例如拖拽期间）弹窗随之移动。                                                                            |
| `moveAlongThrottle`    | `number`                             | `25`                                                        | 跟随移动行为的节流间隔（毫秒）。                                                                                        |
| `moveDebug`            | `boolean \| number`                  | `false`                                                     | 启用位置计算调试模式。                                                                                                  |
| `noFlash`              | `boolean`                            | `false`                                                     | 重新显示先前已可见的弹窗时避免闪烁动画。                                                                                |
| `color`                | `ColorType`                          | —                                                           | 弹窗强调色。                                                                                                            |
| `style`                | `Dictionary \| string`               | —                                                           | 应用于弹窗内容的内联样式。                                                                                              |

---

## 事件

<a id="events"></a>

| 事件            | Detail                                          | 说明                                                                                                       |
| --------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `showing`       | `{ target, content, container, popup }`         | 内容挂载并完成显示/定位路径后的冻结展示快照。在手动定位模式下，调用方仍需自行调用首次 `updatePosition()`。 |
| `hidestart`     | 展示快照，或 `undefined`                        | 关闭开始时触发，早于隐藏延迟与退场动画。未创建逻辑展示时不含 detail。                                      |
| `contentretire` | `{ target, content, container, popup, reason }` | 冻结快照恰好退役一次，`reason` 为 `'replace'`、`'hide'` 或 `'destroy'`。应在此处执行最终内容清理。         |
| `hiding`        | —                                               | 退场完成、进入最终隐藏/移除清理前的通知；并非隐藏开始的信号。                                              |

---

### 快捷方法内容、焦点与关闭时机

<a id="helper-content-focus-and-dismissal-timing"></a>

传入 `jam.popup` / `jam.dropDown` 的 JAML 定义会直接构建为组件内容，不会构造响应式 `Model`。如果内容需要使用模型自有的变量，请显式构造 `new jam.Model(definition)`，通过其 `vars` 代理注入运行时数据，再将 `model.build()` 传给弹窗；参见[重命名集成示例](../JAML/purpose-and-composition.zh.md#rename-beside-the-conversation)。展示适配器会持有该模型，并在其拥有的内容结束时（包括被替换与所有者销毁）将其销毁。直接转换定义与调用 `model.build()` 都不会走常规的模型渲染路径；`onafterrender` 并非弹窗可见就绪钩子。后代渲染钩子和元素挂载/初始化钩子各有独立生命周期，都不构成通用的可见性或聚焦保证。

对于由应用管理的焦点，请在调用快捷方法之前先在共享的 `papaya` 弹窗上注册 `showing` 监听器。通过比对 `event.detail.target` 与自有触发器，并通过 `event.detail.content` 识别自有内容。收到该信号后，在聚焦前先验证目标控件已连接至文档、可见且可聚焦。任何延迟聚焦都必须可取消，并防范关闭、替换或所有者销毁。`showing` 并不保证未来数据、字体或布局已经稳定。弹窗私有的当前目标字段不是公开的归属校验 API。

启用 `manuallyUpdatePos: true` 时，`showing` 事件会标识已挂载的内容，但弹窗会保持隐藏状态，等待调用方执行首次位置更新。请在打开前注册自有监听器；同时匹配 `target` 与 `content`，写入准备好的模型数据，然后先 `await papaya.updatePosition()` 再聚焦。`updatePosition()` 会在测量与入场前等待原生待处理布局边界，请勿自行猜测并添加动画帧或定时器延迟。在支持条件布局就绪的开发运行时中，这涵盖了标量模型变量赋值触发的当前 `buildIf`/`showIf` 工作，包括尚未挂载的行。请务必等待其 Promise：即便无需额外布局工作，位置更新也会在测量前跨越原生通知微任务。这并非面向任意嵌套集合发布或未来异步数据的通用模型刷新 API。调用方必须单独等待自身的异步请求：原生布局就绪机制无法预知未来的宿主或网络结果。请在后续步骤中防范关闭、替换和销毁，并随展示结束移除自有监听器。后续的已知内容变更同样应先完成内容更新，再显式更新位置。

使用 `hidestart` 执行即时交互清理：清除触发器的 `aria-expanded`、取消待执行的聚焦操作并注销输入回调/订阅。在退场动画期间保留已渲染的内容。只读属性 `showing` 会在隐藏延迟到期后才发生变化；无需通过观察 CSS 类来判断关闭归属。

使用 `contentretire` 销毁与之匹配的已创建展示所对应的模型或内容。它涵盖替换、常规隐藏完成以及销毁，包括在显示前就被取消的已生成内容。请匹配冻结的 target/content 快照并保持清理逻辑幂等，以免旧展示误清掉替代它的新展示。仅将替换请求入队并不会让当前内容退役；直接调用 `setContent`、`reapplyContent` 以及子提示切换不会创建新的逻辑展示。应用仍需在自身的取消/销毁路径上释放调用内容工厂之前分配的资源。

由于 `papaya` 是全局共享实例，请在打开前注册监听器并将其作用域限定在自有展示内。随适配器移除监听器，并仅在合适时机恢复焦点。对于插件自有的弹窗，优先使用[展示生命周期回调](../Plugins/popup.zh.md)：其隐藏开始回调仅在存在已创建展示时才会触发。

### 视口适配、锚点监听、Shadow DOM 外部点击与可选焦点生命周期

<a id="viewport-fit-anchor-observation-shadow-dom-clicks-and-opt-in-focus-lifecycle"></a>

-   **`fitViewport`（`'flip' | 'shrink' | 'hide'`，默认 `'flip'`）：** `'shrink'` 将弹窗尺寸约束在容器可用空间内，超出时开启内部滚动；`'hide'` 在无法无溢出容纳时隐藏弹窗。
-   **`autoFlip`（`boolean | 'initial'`）：** `false` 在首次定位时也不翻转；`'initial'`（`floatingTip` 默认值）仅在首次显示时翻转并锁定侧边，避免光标移动期间反复抖动。
-   **锚点 `ResizeObserver` 与 `composedPath()` 外部点击：** 可见弹窗会同时观察锚点与内容的尺寸变化并自动重新定位。外部点击检测通过 `event.composedPath()` 判定，弹窗或锚点内部 Shadow DOM 控件的点击不会误触发 `clickElsewhere2Hide`。
-   **可选焦点生命周期（`initialFocus`、`restoreFocus`、`dismissOnEscape`、`dismissOnFocusOut`、`syncAriaExpanded`、`role`、`ariaLabel`）：** 默认全部关闭以保持既有弹窗零漂移。需要交互式浮层/对话框时按需开启，或直接使用 [`jam.openMenu()`](../utils.zh.md#jamopenmenuanchor-items-options) 自动启用完整的 WAI-ARIA 菜单生命周期。

---

## `PopupType` 枚举

<a id="popuptype-enum"></a>

具有特定默认选项的预定义类型配置文件。

| 枚举值                  | 触发方式     | 互斥分组        | 说明                          |
| ----------------------- | ------------ | --------------- | ----------------------------- |
| `PopupType.default`     | `click`      | 否              | 通用弹窗                      |
| `PopupType.tip`         | `hover`      | `'tip'`         | 工具提示 — 延迟 1000ms 后显示 |
| `PopupType.help`        | `click`      | `'help'`        | 帮助弹窗                      |
| `PopupType.title`       | `hover`      | `'title'`       | 标题提示 — 延迟 2000ms 后显示 |
| `PopupType.floatingTip` | `hover`      | `'floatingTip'` | 跟随光标，无箭头              |
| `PopupType.contextMenu` | `rightClick` | `'contextMenu'` | 右键菜单，无箭头              |
| `PopupType.shortcuts`   | `hover`      | `'shortcuts'`   | 快捷键浮层，无箭头            |
| `PopupType.selector`    | `click`      | `'selector'`    | 选择器下拉列表                |
| `PopupType.dropDown`    | `click`      | `'dropDown'`    | 带展开/收起动画的下拉菜单     |

```javascript
import { PapayaPopup, PopupType } from 'jam-ui';

papaya.show(target, content, {
    ...getPopupProfile(PopupType.tip),
    showDelay: 500
});
// Shorthand for dropdown
jam.dropDown(target, content, { position: 'bottom' });
```

---

## 实例属性与方法

<a id="instance-properties--methods"></a>

### 属性

<a id="properties"></a>

| 属性                | 类型                      | 说明                                                                                                             |
| ------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `popup.target`      | `Function \| HTMLElement` | 获取或设置要锚定的目标元素（或返回该元素的函数）。                                                               |
| `popup.eventTarget` | `HTMLElement`             | 获取或设置接收触发事件的元素。                                                                                   |
| `popup.showing`     | `boolean`                 | 只读的活动显示状态；会在退场动画完成前变为 `false`。参见[关闭时机](#helper-content-focus-and-dismissal-timing)。 |
| `popup.content`     | `any \| Function`         | 获取或设置弹窗内容。                                                                                             |

### 方法

<a id="methods"></a>

| 方法                             | 说明                                                                                                  |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `popup.setContent(content)`      | 在运行时更新弹窗内容，无需重新触发显示流程。                                                          |
| `popup.reapplyContent()`         | 重新应用当前内容（当内容为函数时很有用）。                                                            |
| `popup.updatePosition(noFlash?)` | 手动重新计算并应用弹窗位置。                                                                          |
| `popup.moveToCursor()`           | 将弹窗移动到当前光标位置。                                                                            |
| `popup.moveToCoord(coord)`       | 将弹窗移动到指定的 `{ x, y }` 坐标。                                                                  |
| `popup.moveToTarget()`           | 移动弹窗以跟随目标元素。                                                                              |
| `popup.bindEvents()`             | 在 `eventTarget` 上绑定触发事件。若所有者在自身事件处理器中调用 `show()` 则可选；每个实例仅绑定一次。 |
| `popup.destroy()`                | 清理并销毁弹窗实例。                                                                                  |

### 静态方法

<a id="static-methods"></a>

| 方法                               | 说明                                                                                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `PapayaPopup.hideAllTips(filter?)` | 隐藏所有弹窗，或仅隐藏使 `(popup) => boolean` 返回真的弹窗。例如：`PapayaPopup.hideAllTips(popup => popup.type === 'tip')`。 |

---

## 插槽

<a id="slots"></a>

| 插槽           | 说明                     |
| -------------- | ------------------------ |
| `rect`（默认） | 弹窗主内容区域。         |
| `arrow`        | 指向目标的方向箭头元素。 |

---

## 创建独立弹窗

<a id="creating-a-standalone-popup"></a>

如需常驻或特殊配置的弹窗，可直接创建 `PapayaPopup` 实例：

```javascript
import { PapayaPopup, PopupType } from 'jam-ui';

const myPopup = new PapayaPopup({
    type: PopupType.contextMenu,
    removeOnHiding: false
});

myPopup.bindEvents(); // if using eventTarget
myPopup.show(target, content, { position: 'bottom' });
```

---

## 示例

<a id="examples"></a>

### 基础锚定弹窗

<a id="basic-anchored-popup"></a>

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Show Info',
    onfocus: function () {
        this.popup('This field accepts text input', {
            position: 'top',
            showDelay: 0
        });
    }
};
```

### 使用 element.popup() 显示校验提示

<a id="validation-help-with-elementpopup"></a>

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'input',
            cap: 'Password',
            rules: { required: true, minLength: 8 },
            onvaluechange: function (value) {
                if (value && value.length < 8) {
                    this.popup('At least 8 characters required', {
                        position: 'bottom',
                        color: 'warn'
                    });
                } else {
                    this.closePopup();
                }
            }
        }
    ]
};
```

### 右键上下文菜单

<a id="right-click-context-menu"></a>

使用搭配上下文菜单配置文件的元素自有弹窗，让触发器拥有该弹窗的生命周期。仅修改现有弹窗的 `type` 不会应用该配置文件的触发器或定位默认值。

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Right-click me',
    styles: ['css(padding:1rem;border:0.0625rem dashed currentColor)'],
    oncontextmenu(event) {
        event.preventDefault();
        event.stopPropagation();
        this.popup(
            {
                type: 'wrapper',
                styles: ['wrapper.buttonwrapper'],
                components: [
                    { type: 'button', cap: 'Edit', onclick: () => nutmeg.info('Edit selected') },
                    { type: 'button', cap: 'Copy', onclick: () => nutmeg.info('Copy selected') }
                ]
            },
            { type: 'contextMenu', click2Hide: true }
        );
    }
};
```

### 跟随光标的动态弹窗

<a id="dynamic-popup-following-the-cursor"></a>

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Hover for details',
    onfocus: function () {
        this.popup('This popup follows your mouse', {
            dynamic: true,
            position: 'bottom-right',
            showArrow: false,
            showDelay: 0
        });
    }
};
```

### 带延迟的工具提示样式

<a id="tooltip-style-with-delay"></a>

```json jaml-playground
{
    "type": "input",
    "cap": "Submit",
    "plugins": ["popup.tip", "popup.helper"],
    "tip": "Save and continue to the next step",
    "help": "This action cannot be undone. Make sure all fields are correct."
}
```
