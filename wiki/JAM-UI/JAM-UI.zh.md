# JAM-UI® — 元素基类

[English](JAM-UI.md)

所有 JAM-UI 元素都是自定义 HTML 元素，均继承自三个抽象基类之一。本文档涵盖库中所有元素共享的完整公开 API。

```
AbstractElement
  └── AbstractInputElement     (elements with a value)
        └── AbstractOptionElement  (elements with selectable options)
```

---

## 元素

<a id="elements"></a>

每个元素类型在 JAML 中作为 `"type"` 的值使用。点击进入对应文档可查看各元素专有的参数、插槽、事件和示例。

| 类型              | 类名                      | 文档                                 |
| ----------------- | ------------------------- | ------------------------------------ |
| `badge`           | `BetelnutBadge`           | [badge](./badge.zh.md)               |
| `button`          | `BananaButton`            | [button](./button.zh.md)             |
| `buttongroup`     | `BlackberryButtonGroup`   | [button-group](./button-group.zh.md) |
| `calendar`        | `CarambolaCalendar`       | [calendar](./calendar.zh.md)         |
| `card`            | `CherryCard`              | [card](./card.zh.md)                 |
| `chart`           | `CashewChart`             | [chart](./chart.zh.md)               |
| `container`       | `CoconutContainer`        | [container](./container.zh.md)       |
| `datepicker`      | `DateDatePicker`          | [datepicker](./datepicker.zh.md)     |
| `daterangepicker` | `DewberryDateRangePicker` | _（继承自 datepicker）_              |
| `element`         | `EndiveElement`           | [element](./element.zh.md)           |
| `graph`           | `GuavaGraph`              | [graph](./graph.zh.md)               |
| `indicator`       | `IcacoIndicator`          | [indicator](./indicator.zh.md)       |
| `input`           | `ImbeInput`               | [input](./input.zh.md)               |
| `label`           | `LeekLabel`               | [label](./label.zh.md)               |
| `list`            | `LettuceList`             | [list](./list.zh.md)                 |
| `locator`         | `LoganLocator`            | [locator](./locator.zh.md)           |
| `map`             | `MedlarMap`               | [map](./map.zh.md)                   |
| `map3d`           | `MulberryMap`             | [map3d](./map-3d.zh.md)              |
| `notify`          | `NutmegNotify`            | [notify](./notify.zh.md)             |
| `option`          | `OsteenOption`            | [option](./option.zh.md)             |
| `options`         | `OliveOptions`            | [options](./options.zh.md)           |
| `popup`           | `PapayaPopup`             | [popup](./popup.zh.md)               |
| `progress`        | `PeachProgress`           | [progress](./progress.zh.md)         |
| `select`          | `SugarcaneSelect`         | [select](./select.zh.md)             |
| `shortcuts`       | `SafouShortcuts`          | [shortcuts](./shortcuts.zh.md)       |
| `showcase`        | `SequoiaShowcase`         | [showcase](./showcase.zh.md)         |
| `stage`           | `StarfruitStage`          | [stage](./stage.zh.md)               |
| `steps`           | `ShaddockSteps`           | [steps](./steps.zh.md)               |
| `switch`          | `SunflowerSwitch`         | [switch](./switch.zh.md)             |
| `table`           | `TomatoTable`             | [table](./table.zh.md)               |
| `tags`            | `ToughpearTags`           | [tags](./tags.zh.md)                 |
| `timepicker`      | `TangerineTimePicker`     | [timepicker](./timepicker.zh.md)     |
| `timerangepicker` | —                         | _（继承自 timepicker）_              |
| `tree`            | `TamarilloTree`           | [tree](./tree.zh.md)                 |
| `wrapper`         | `WalnutWrapper`           | [wrapper](./wrapper.zh.md)           |

> **元素特化（Specialization）：** 使用组合形式 `"type-specialization"`，例如 `"button-cta"`、`"input-number"` 或 `"select-checkbox"`。

---

## 表示器（Representers）

<a id="representers"></a>

表示器在 JAML 中同样通过 `"type"` 键声明，用于数据载体和 HTML 基础原语。大多数条目会创建框架元素并附带其继承的参数。而 [`vanilla`](vanilla.zh.md) 创建的是普通 HTML 元素；组件级绑定、属性和可见性仍然生效，但它不会继承所有的 `AbstractElement` 属性或插槽。

| 类型                       | 类名            | 说明                                                                                    |
| -------------------------- | --------------- | --------------------------------------------------------------------------------------- |
| `checkbox`                 | —               | 基于 `data` 的复选框选项组；创建 `OliveOptions`。参见 [options](./options.zh.md)。      |
| `code`                     | —               | 可编辑的代码输入框（`ImbeInput`），等价于 `input-code`。参见 [input](./input.zh.md)。   |
| `data`                     | —               | 不可见的数据载体；参见 [共享数据归属](../JAML/state-and-data.zh.md#shared-data-owner)。 |
| `divider`                  | `EndiveElement` | 视觉分隔线；可选标签通过继承自 `AbstractInputElement` 的 `value` 提供。                 |
| `hr`                       | —               | 水平分隔线（`<hr>`）。                                                                  |
| `placeholder`              | —               | 占位元素。                                                                              |
| `radio`                    | —               | 基于 `data` 的单选框选项组；创建 `OliveOptions`。参见 [options](./options.zh.md)。      |
| `tag`                      | —               | 单个标签/芯片（tag/chip）。                                                             |
| `textarea`                 | —               | 多行文本域。继承自 `AbstractInputElement`。                                             |
| `vr`                       | —               | 垂直分隔线。                                                                            |
| [`vanilla`](vanilla.zh.md) | —               | 创建普通 HTML 标签：`vanilla` 默认创建 `<div>`；`vanilla-img` 创建 `<img>`。            |
| `unknown`                  | —               | 未识别类型的回退元素。                                                                  |

---

对于单个布尔值，请选择 [`switch` 或 `switch-checkbox`](./switch.zh.md)；`checkbox` 和 `radio` 用于描述选项组。对于静态代码内容，请使用 [Markdown 渲染器](../Plugins/markdown.zh.md)。

## 第 1 部分 — AbstractElement

<a id="section-1--abstractelement"></a>

每个 JAM-UI 元素都继承自 `AbstractElement`。本节列出的所有参数在每个元素上均可用。

---

### 核心

<a id="core"></a>

| 参数           | 类型      | 说明                                                                                                                                                                       |
| -------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ghostElement` | `boolean` | 为 `true` 时元素在 DOM 中不可见（内部用于虚拟元素）。                                                                                                                      |
| `observeChild` | `boolean` | 启用子节点变更观察（触发子节点生命周期事件）。                                                                                                                             |
| `autoState`    | `boolean` | 当发生原生选中状态更新时，将其映射为 `checked`、`indeterminate` 或 `default`；默认为 `false`。参见 [switch 状态归属](./switch.zh.md#checked-state-and-icon-presentation)。 |

### 主题呈现

<a id="theme-presentation"></a>

| 参数      | 类型     | 说明                                                                                                                                          |
| --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `stylize` | `string` | 应用运行时呈现配置，例如语义角色（`"panel"`、`"field"`）或渲染器配置（`"markdown"`、`"json"`）。参见 [主题样式角色](../Theme/stylize.zh.md)。 |
| `variant` | `any`    | 选择当前激活主题提供的备选样式。会输出 `jam-variant` 属性；请使用稳定的数值或描述性值。                                                       |

### 主题变体

<a id="theme-variants"></a>

`variant` 是所有元素的原生参数。设置后，其值会作为 `jam-variant` 属性暴露出来，以便框架和主题选择器附加备选样式配方。

当描述性值能更清晰地表达备选用途时，请使用稳定的描述性值：

```json jaml-playground
{
    "type": "container",
    "stylize": "list",
    "variant": "legend"
}
```

当数值是更清晰的契约时，数值同样有效。由于该值会成为 HTML 属性，请保持其对选择器友好，并确保主题选择器与输出的字符串一致。紧凑写法 `stylize: "list-legend"` 与上例等价。参见 [主题样式变体](../Theme/theme.zh.md#theme-style-variants)。

---

### 样式与插件

<a id="styles--plugins"></a>

| 参数      | 类型             | 说明                                                                 |
| --------- | ---------------- | -------------------------------------------------------------------- |
| `styles`  | `StyleOption[]`  | 应用于元素的有序样式数组。参见 [Styles](../Styles/styles.zh.md)。    |
| `plugins` | `PluginOption[]` | 应用于元素的有序插件数组。参见 [Plugins](../Plugins/plugins.zh.md)。 |

---

### 状态机

<a id="state-machine"></a>

| 参数            | 类型                            | 说明                                                                                              |
| --------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `state`         | `string`                        | 当前具名状态。赋值会切换对应参数、样式并触发钩子。                                                |
| `states`        | `Dictionary`                    | 定义具名状态。每个状态是一个待应用的参数对象。如果未显式声明，系统会自动派生一个 `default` 状态。 |
| `stateStyles`   | `Record<string, StyleOption[]>` | 按状态名称索引的附加样式。会合并到对应的 `states` 条目中。                                        |
| `onstatechange` | `(state, oldState) => void`     | 状态变更时触发的钩子。`this` = 元素实例。                                                         |

```javascript jaml-playground
export default {
    type: 'indicator',
    states: {
        pass: { color: 'green' },
        fail: { color: 'red' },
        warning: { color: 'orange' }
    },
    onstatechange: function (state, old) {
        // this = the indicator element
        console.log(`State: ${old} → ${state}`);
    }
};
```

`autoState` 仅响应选中状态（checked-state）更新；它不会安装点击处理器，也不会在任意状态名称之间循环切换。原生 switch 自身已拥有布尔切换逻辑，并可通过 `autoState` 将其映射为状态。当应用条件需要其他状态名或更多维度时，请使用绑定后的 `state` 表达式，并保持该表达式作为状态所有者。显式状态循环请使用 `switchToNextState()`。

**实例方法：**

-   `el.state = 'fail'` — 直接设置状态
-   `el.resetState()` — 恢复为 `'default'`
-   `el.switchToNextState()` — 在已定义的状态之间循环切换
-   `el.toggleState('fail')` — 在指定具名状态与 `'default'` 之间切换

#### 指针与焦点呈现状态

<a id="pointer-and-focus-presentation-states"></a>

展开/折叠触发器（disclosure）可以仅使用一个原生 [button](./button.zh.md) 及其现有的 icon 插槽来承载全部呈现状态。请将展开状态值保存在应用模型中；`state` 负责根据该值以及当前的指针/焦点交互状态选择呈现效果。指针移入/移出与焦点变更绝不能切换展开状态值。

| 状态            | 呈现效果                                                          |
| --------------- | ----------------------------------------------------------------- |
| `default`       | 折叠状态，显示当前语义图标                                        |
| `default-hover` | 折叠且悬停或键盘可见聚焦（focus-visible）状态，显示向右尖括号箭头 |
| `expand`        | 展开状态，显示向下尖括号箭头                                      |
| `expand-hover`  | 展开且悬停或键盘可见聚焦（focus-visible）状态，显示向下尖括号箭头 |

这些都是作者自定义的状态名，而非内置的悬停或展开行为。以下片段假定应用模型提供 `disclosureOpen` 与 `toolIcon`。局部 `expanded` 属性是 `disclosureOpen` 的普通别名。Font Awesome 类需要宿主加载其样式表和配套字体资源；其他受支持的图标内容也可以使用相同的状态模式。

```javascript
const interactions = new WeakMap();

function interaction(element, patch = {}) {
    const value = {
        ...(interactions.get(element) || {
            hover: element.matches(':hover'),
            focus: element.matches(':focus-within')
        }),
        ...patch
    };
    interactions.set(element, value);
    return value;
}

function selectDisclosureState(element) {
    const expanded = !!element.props.expanded;
    const { hover, focus } = interaction(element);
    const interacting = hover || (focus && element.matches(':focus-visible'));
    element.state = expanded ? (interacting ? 'expand-hover' : 'expand') : interacting ? 'default-hover' : 'default';
}
```

将交互处理器附加到同一个按钮上。对于 `focusin`/`focusout`，请使用 [`on` 事件映射](../JAML/jaml-format.zh.md#on)；不要依赖不受支持的 `onfocusin`/`onfocusout` DOM 属性。请分别追踪悬停（hover）与焦点（focus）。指针点击在指针移出后可能会将焦点留在按钮上；这种因点击保留的焦点不应让悬停呈现一直保持激活。将悬停与受 `:focus-visible` 门控的焦点追踪结合起来，既能保留键盘可见焦点呈现，又无需主动让按钮失焦。在 `keydown` 时也要重新求值：键盘操作可能使一个已通过点击聚焦的按钮变为 focus-visible，而不会再次触发 `focusin`。从元素读取初始值，随后通过事件转换更新。在 `focusout` 期间，使用 `relatedTarget` 包含关系判断，而不要同步重读 `:focus-within`，因为此时它可能仍反映正在离开的焦点。

```javascript
// Button option fragment; uses the helpers above.
{
    props: { expanded: '{{disclosureOpen}}' },
    states: {
        default: { icon: '{{toolIcon}}' },
        'default-hover': { icon: 'fas fa-chevron-right' },
        expand: { icon: 'fas fa-chevron-down' },
        'expand-hover': { icon: 'fas fa-chevron-down' }
    },
    styles: ['icon.attrs(aria-hidden:true)'],
    onmouseenter() {
        interaction(this, { hover: true });
        selectDisclosureState(this);
    },
    onmouseleave() {
        interaction(this, { hover: false });
        selectDisclosureState(this);
    },
    on: {
        keydown() {
            selectDisclosureState(this);
        },
        focusin() {
            interaction(this, { focus: true });
            selectDisclosureState(this);
        },
        focusout(event) {
            interaction(this, { focus: this.contains(event.relatedTarget) });
            selectDisclosureState(this);
        }
    },
    onafterrender({ element }) {
        selectDisclosureState(element);
    },
    watchers: [{
        key: 'expanded',
        init: true,
        callback() {
            selectDisclosureState(this);
        }
    }]
}
```

在已更新的开发运行时中，针对插槽的 CSS、属性和类名效果会随 icon 插槽内容的替换、移除和重建而自动同步。它们会通过原生插槽生命周期在旧目标上恢复所拥有的值，并应用到新目标上。绑定动态变化的图标时请使用包含该支持的构建包；较旧的构建包在替换时可能会丢失针对插槽的效果。

该图标仅作装饰用途：`icon.attrs(aria-hidden:true)` 会将其字形（包括生成的字体内容）排除在无障碍名称之外。请保留标题文字（caption）或显式设置 `aria-label` 作为按钮的无障碍名称。

[watcher](../JAML/binder.zh.md#watchers) 会沿着普通 `expanded` prop 别名追踪到其模型键。计算型 `jaml.var(...)` prop 是在访问时读取的；在选择 watcher 键时它不能与普通别名互换。如果 prop 是计算属性，请显式监听其实际的模型依赖项。在回调中读取 prop 并不会自动订阅它。

请将变化的图标绑定保留在 `states` 内部：原生 [复合绑定](../JAML/binder.zh.md#compound-binder-object-recursive-binding) 会在绑定值变更时重新求值状态字典。即使当前选中的状态名称未变，这也会刷新当前呈现，并为后续折叠保留最新的语义图标。仅对 `element.state` 赋相同的字符串并不会刷新其参数。

请保持点击/键盘激活、`aria-expanded` 以及内容可见性都连接到同一个展开模型值。此处请关闭 `autoState`：绑定表达式拥有这四个呈现状态，而 `autoState` 负责将原生选中更新映射为 `checked`、`indeterminate` 或 `default`。优先使用原生 icon 插槽，而不是叠加第二个图标或再套一层重复按钮交互的包裹容器。复用该模式时，请验证初始渲染、指针和键盘转换、无指针移动时的模型更新，以及状态名不变时的语义图标变更。特别地，请测试点击展开与折叠，再在不移动焦点的情况下移走指针：折叠后的按钮必须在保留焦点的同时恢复为语义图标。同时还要验证键盘可见焦点，以及在没有新焦点事件时对已点击聚焦按钮执行键盘操作的表现。

---

### 启用 / 只读（Enabled / readOnly）

<a id="enabled--readonly"></a>

| 参数       | 类型                     | 说明                                                            |
| ---------- | ------------------------ | --------------------------------------------------------------- |
| `disabled` | `boolean \| string`      | 禁用元素。传入字符串时，会在悬停时作为提示信息（tooltip）显示。 |
| `readOnly` | `boolean`                | 将元素设为只读（阻止值变更）。                                  |
| `ontry`    | `(event: Event) => void` | 点击被禁用的元素时调用，在任何禁用提示消息处理之后触发。        |

```json jaml-playground
{
    "type": "input",
    "disabled": "<b>This field is locked</b> — contact an admin to change it"
}
```

---

### 颜色系统

<a id="color-system"></a>

| 参数                  | 类型              | 说明                                                      |
| --------------------- | ----------------- | --------------------------------------------------------- |
| `color`               | `ColorType`       | 强调色 — CSS 变量、十六进制色值、命名颜色或 chroma 颜色。 |
| `colorScheme`         | `ColorScheme`     | 完整配色方案（主色、辅色等）。                            |
| `colorSet` / `colors` | `ColorType[]`     | 构成色组的颜色数组（用于图表、指示器等）。                |
| `darkMode`            | `boolean \| null` | 强制浅色/深色模式。`null` 表示跟随系统。                  |

```json jaml-playground
{
    "type": "button",
    "cap": "Danger",
    "color": "red"
}
```

---

### DOM 属性接口

<a id="dom-surface"></a>

| 参数    | 类型                   | 说明                                                                             |
| ------- | ---------------------- | -------------------------------------------------------------------------------- |
| `id`    | `string`               | 元素 ID。未设置时会自动分配。                                                    |
| `class` | `string \| string[]`   | 添加 CSS 类名。                                                                  |
| `style` | `string \| Dictionary` | 原生行内 CSS。两种形式均支持属性感知的令牌值；JAML 样式插件路径请使用 `styles`。 |
| `attrs` | `Dictionary`           | 批量设置任意 HTML 属性。                                                         |

```json jaml-playground
{
    "type": "button",
    "cap": "Primary",
    "class": "my-button jam-primary",
    "style": { "marginTop": "1rem" }
}
```

---

### UX 注解

<a id="ux-annotations"></a>

| 参数        | 类型     | 说明                                                                    |
| ----------- | -------- | ----------------------------------------------------------------------- |
| `tip`       | `string` | 悬停提示文本 — 通过 `popup.tip` 插件在悬停时显示。                      |
| `help`      | `string` | 帮助文本 — 通过 `popup.helper` 插件在帮助弹窗中显示。                   |
| `shortcuts` | `any`    | 附加 `SafouShortcuts` 按钮组弹窗。参见 [shortcuts](./shortcuts.zh.md)。 |

```json jaml-playground
{
    "type": "input",
    "cap": "Email",
    "tip": "Enter your work email address",
    "help": "We use your email for account recovery only. It will not be shared."
}
```

---

### 子节点 / 插槽辅助项

<a id="child--slot-helpers"></a>

| 参数                 | 类型          | 说明                                       |
| -------------------- | ------------- | ------------------------------------------ |
| `child` / `addChild` | `any \| Node` | 向元素追加子节点或 HTML。                  |
| `clickWith` / `for`  | `string`      | 点击时同时触发具有该 ID 的元素的点击事件。 |

---

### 尺寸监听与布局通知

<a id="resize-observation-and-layout-notification"></a>

请按职责选择对应的事件：

| 需求                           | 契约                                                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 监听元素的内容盒尺寸           | `passiveresize` 使用共享观察器并稍后交付原生测量结果。请在尺寸真正关键的元素上订阅；参见 [订阅与释放](#shared-passive-resize)。    |
| 在自管布局变更后通知下游消费者 | `resize` 是显式框架通知。`jam.StyleStack.triggerResize(host)` 会通知宿主及注册了 `resize` 的后代元素；它不会测量或更改它们的尺寸。 |

这两个事件相互独立。`passiveresize` 通知不会自动发布 `resize`。直接写入 CSS 可能会改变被观察的尺寸，而不会经过布局所有者的通知路径；简单切换消费者的事件类型未必是正确修复方式。反之，布局变更也可能移动一个固定尺寸的后代元素而不改变其内容盒尺寸。

原生布局操作各自负责其既有的通知机制。对于自定义布局操作，请在新的逻辑布局已应用且消费者可以测量时发布一次通知。不要仅为了等待装饰性动画结束而推迟发布，也不要在已有通知能力的操作外再叠加发布者。后续若发生几何尺寸变更，可能需要由其自身所有者再次发布通知。对于会影响框架布局缓存的外部 DOM 或 CSS 变更，请对几何尺寸发生变化的精确容器调用 [布局缓存失效](../utils.zh.md#layout-invalidation)。

```javascript
// Integration fragment: host is an existing layout element owned by this operation.
host.style.width = '24rem';
jam.StyleStack.triggerResize(host);
```

请在受影响的布局根节点处发布通知，以便依赖它的子元素收到通知。使用 JAML `on.resize` 处理器或成对的 `jam.bindEvent` / `jam.unbindEvent` 调用注册自定义消费者；这些订阅不会启用被动尺寸观察。对于图表，请先区分外层容器布局的尺寸与图表画布自身的尺寸；参见 [图表尺寸与缩放](chart.zh.md#sizing-and-resize)。

### 共享被动尺寸监听

<a id="shared-passive-resize"></a>

当可以接受延迟通知时，请使用 `passiveresize` 通过框架共享的 `ResizeObserver` 响应元素内容盒尺寸的变化。对于常规的应用尺寸跟踪，应优先选用此机制。它观察的是布局尺寸，而不仅仅是用户拖拽缩放手柄或窗口缩放。

**运行时前提：** 此处描述的测量载荷以及末位订阅者/最终销毁清理行为需要已更新的开发运行时。较旧的构建包可能会发出空的 `detail`、在单个订阅者解绑时即停止观察，或持续保留已销毁的目标元素。请核实实际加载的构建包；仅凭框架版本号字符串并不能标识这些开发变更。

#### 订阅与释放

<a id="subscribe-and-release"></a>

JAML 的 `on` 映射会通过框架事件绑定器获取观察能力：

```javascript
// JAML object fragment; place on the element whose size matters.
{
    on: {
        passiveresize: function (event) {
            const entry = event.detail;
            console.info(entry.contentRect.width, entry.contentRect.height);
        }
    }
}
```

对于已有的 Jam 元素或普通 DOM 元素，请使用同一个回调引用成对调用导出的辅助函数：

```javascript
// Imperative example: element is an existing HTMLElement.
const onResize = (event) => {
    const entry = event.detail;
    console.info(entry.borderBoxSize);
};
jam.bindEvent(element, 'passiveresize', onResize);

// When this subscription's owner is released:
jam.unbindEvent(element, 'passiveresize', onResize);
```

直接调用 `element.on('passiveresize', callback)` 或使用 JAML `once` 映射本身并不会启动观察。原生 `addEventListener` 即使在观察已激活时也收不到框架的 `passiveresize` 通知。直接调用 `off` 会绕过观察清理逻辑；原生 `removeEventListener` 无法移除框架订阅。命令式观察请务必使用成对的辅助函数；切勿对共享观察器调用 `disconnect()`。

移除一个订阅会保留其他回调。独立所有者应使用不同的回调函数；重复注册同一个函数并非独立引用计数的订阅。对于 Jam 元素，清理逻辑会检查元素的事件处理器注册表；对于普通 DOM 元素，则会追踪通过 `jam.bindEvent` 注册的回调。在这些辅助函数之外注册或移除的普通 DOM 回调无法被统计。Jam 元素最终销毁时，即使仍有残留回调也会自动取消观察。仅临时移除/卸载（unmount）不会结束观察；挂载作用域的所有者应在卸载时解绑，并在重新挂载时重新绑定。普通 DOM 元素需要所有者显式清理。

#### 测量数据与通知时机

<a id="measurements-and-notification-timing"></a>

`event.detail` 直接传递原生 `ResizeObserverEntry`，而不会将其展开为普通对象。它的测量数据是通过平台属性暴露的，对象展开无法可靠地复制这些属性。

| 字段                        | 含义                                                       |
| --------------------------- | ---------------------------------------------------------- |
| `target`                    | 被观察的元素。                                             |
| `contentRect`               | 内容矩形，包含以 CSS 像素表示的 `width` 和 `height`。      |
| `contentBoxSize`            | 内容盒尺寸，以逻辑 `inlineSize`/`blockSize` 条目序列表示。 |
| `borderBoxSize`             | 包含内边距和边框的尺寸，以逻辑尺寸条目序列表示。           |
| `devicePixelContentBoxSize` | 以设备像素表示的内容盒尺寸（在浏览器支持时提供）。         |

盒尺寸字段是序列，而非单个矩形。逻辑行内/块轴方向遵循书写模式（writing mode）。在依赖设备像素尺寸之前请检查浏览器支持情况。编写的间距与尺寸应保持使用 `rem`；在将测量值应用到编写的样式时，请在几何边界处对测量到的 CSS 像素进行换算。

该事件在被观察的目标元素上派发，不冒泡，且在原生观察器交付后通过 `requestAnimationFrame` 延迟派发。该条目描述的是那次较早的观察结果，而非事件处理器执行时的最新测量值。取消观察不会取消已经排队的事件派发。派发前已被移除的回调不会收到该事件，但保留的或新注册的回调可能会收到；因此保留的回调应在需要时防卫所有者已释放的情况。请勿假设通知是同步交付的、多目标在每次原生批次中只触发一次回调，或后代内容与滚动范围的每次变化都会触发通知。

#### 内容盒与边框盒

<a id="content-box-versus-border-box"></a>

当前订阅使用的是原生默认值 `content-box`；辅助函数未暴露 `box` 参数。载荷中仍包含浏览器支持的其他盒尺寸测量值。收到 `borderBoxSize` 并不意味着仅边框变化就会触发事件：如果内边距/边框变化未改变内容尺寸，则不足以触发通知。

当需求需要原生交付时机、`{ box: 'border-box' }` 或设备像素级触发，或原生多目标批处理时，请使用自行拥有的 `ResizeObserver`，并为其提供显式销毁逻辑。仅涉及 CSS `transform` 的变化不属于尺寸观察范围。对于滚动进度、溢出遮罩或聊天跟随滚动等需求，请优先考虑既有的 [滚动能力](../choosing-native-capabilities.zh.md#scrolling-deferred-rendering-and-tables)，而非重复实现其归属逻辑。

---

### 插槽内容与字面文本

<a id="slot-content-and-literal-text"></a>

诸如 `cap` 之类的插槽 setter 既接受编写的 HTML 字符串，也接受传入的 `Text` 节点和 Element。字符串本身不是自动的纯文本边界。若要按字面形式显示外部内容，请传入 `document.createTextNode(text)` 或已用该值赋给 `textContent` 的 Element。这与 [绑定器/数据解释](../JAML/binder.zh.md#runtime-data-and-authored-definitions) 是相互独立的概念。

```javascript
// Imperative example: label is an existing Jam-UI label element.
label.cap = document.createTextNode('<b>Literal {{text}}</b>');
// Authored HTML strings intentionally retain markup semantics:
label.cap = '<b>Emphasized text</b>';
```

已更新的开发运行时在将传入的 `Text` 节点包装进插槽时会保留其字面内容，包括嵌套/异步绑定结果。插槽赋值可能会包装或移动节点，但不保证保留该 `Text` 节点的引用身份。Element 会保留其原有的 DOM 内容，因此在需要时请通过文本安全 API 创建它们。较旧的 1.6.0 构建包可能会将传入的 `Text` 节点重新解析为标记语言；请核实所使用的运行时。该修正不会对任意 HTML 字符串或 Element 进行净化（sanitize）。

### 为原生输入代理命名

<a id="naming-native-input-agents"></a>

对于没有可见标题（caption）的原生 input、textarea 或 select，请在其实际的原生代理（native agent）上提供无障碍名称。已更新的开发运行时会转发选定的宿主 ARIA 属性；关于归属、移除和浏览器引用限制，参见 [原生标题与无障碍名称](input.zh.md#native-caption-and-accessible-names)。较旧的构建包不会转发这些属性：请使用下面的直接代理回退方案。`getAgent()` 是公开方法；元素的 `oninit` 钩子会在其原生代理分配完成后执行。

```javascript jaml-playground
export default {
    type: 'select',
    data: [{ name: 'Model A', value: 'a' }],
    oninit() {
        this.getAgent().setAttribute('aria-label', 'Model');
    }
};
```

对于会变化或需要本地化的名称，请由其现有的应用所有者更新同一个属性。该示例仅静态设置一次名称，并不定义替换型编辑器的命名逻辑。`setParam('aria-label', ...)` 不是属性转发 API，`agent.attrs` 也不是已注册的样式。组件的 `onafterrender` 可能在父节点处于脱离 DOM 状态时运行；当需要确保原生代理就绪时，优先使用元素初始化钩子。

### 框架事件订阅

<a id="framework-event-subscriptions"></a>

在 2.0 中，诸如 `mount`、`unmount`、`valuechange`、`pannzoom` 以及具名插槽变更等归类框架通知均属于同步、本地通知。请使用 JAML 事件处理器、JAM 元素的 `.on`、`.off`、`.once` 和 `.trigger`，或 `jam.bindEvent`、`jam.unbindEvent`、`jam.bindOnetimeEvent` 与 `jam.triggerEvent`。这些辅助函数同样支持在普通元素上使用框架通知。

原生 `addEventListener` 和 `dispatchEvent` 并非这些通知的别名。它们不会冒泡，也不会跨越 Shadow 边界，且祖先节点的捕获阶段也收不到它们。请直接在发出通知的元素上订阅，并在所有者释放时使用相同的回调引用取消订阅。事件的载荷位于 `detail` 中；其回调接收者与 `target` 指向发出通知的元素。`once` 订阅会在调用其回调之前先移除自身。新添加的订阅不会加入正在进行中的派发，而移除尚待执行的订阅则会阻止其接收本次通知。`stopImmediatePropagation()` 会停止该次通知剩余回调的执行。

诸如 `click`、`resize`、`sort` 等浏览器事件、未归类的自定义事件名以及独立的 `EventTarget` 实例仍保持原生行为。普通节点上的裸浏览器 `slotchange` 保持原生行为；具名宿主插槽通知则走本地框架路径。事件属性钩子保留各自文档化的参数；调用 `.trigger` 不会触发属性钩子。

### 具名插槽生命周期

<a id="named-slot-lifecycle"></a>

元素模板在初始化时存在的每个具名插槽，都会暴露一个 `[name]slotchange` 事件和一个 `on[name]slotchange` 钩子。例如，`cap` 提供 `capslotchange` / `oncapslotchange`；同样的规则适用于 `icon`、`label`、`value`、`unit` 以及该元素上实际存在的其他插槽。该机制不依赖于 `observeChild`。

| 接口面                | 运行时签名 / 载荷                                                     | 接收者                                 |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------- |
| `on[name]slotchange`  | `(slot: HTMLSlotElement, assigned: Node[]) => void`                   | `this` 为元素本身；参数不是事件对象    |
| `[name]slotchange`    | `CustomEvent<{ slot: HTMLSlotElement, assigned: Node[] }>`            | 在元素上派发；通过 `event.detail` 读取 |
| `slotChangedCallback` | `(slotName: string, slot: HTMLSlotElement, assigned: Node[]) => void` | 元素子类回调；重写时请保留继承行为     |

收到原生 `slotchange` 后，元素会读取 `slot.assignedNodes({ flatten: true })`，更新该插槽的 `empty` 类名，调用 `slotChangedCallback`，执行具名钩子，然后派发具名事件。`assigned` 是节点的快照数组，包含文本节点及适用时的展平回退内容；它既不是 `NodeListOf<Element>`，也不是仅包含直属子元素的列表。抛出异常的回调/钩子会中断剩余步骤；返回 `false` 不会取消派发。

#### 监听与事件委托

<a id="listening-and-delegation"></a>

对于独立订阅，优先使用 JAML 的 `on: { capslotchange(event) { ... } }` 或 `el.on('capslotchange', handler)`。直接钩子赋值方式为 `el.oncapslotchange = function (slot, assigned) { ... }`。派发器会动态查找钩子，但顶层 JAML 钩子参数仅在元素本身暴露该属性时才会被接受；对于仅存在于模板中的名称（例如 `label`），请使用事件形式。在当前运行时中，诸如 `oncapslotchange` 之类的插槽属性钩子可能会在实例间共享所赋的回调，因此事件监听器才是实现按实例独立行为的可靠选择。

具名宿主事件的 `bubbles: false`、`composed: false` 且 `cancelable: false`。在 2.0 中，它使用本地框架注册表：无论是祖先捕获阶段还是祖先的 `on` 映射都收不到后代的通知。请直接通过 `el.on('capslotchange', handler)`（或 `jam.bindEvent`）订阅，并在所有者释放时通过 `el.off('capslotchange', handler)`（或 `jam.unbindEvent`）移除。通过 `event.target` 识别发出通知的宿主，通过 `event.detail.slot` 识别对应的插槽。

原生 `slotchange` 会在 Shadow Tree 内部冒泡。因此嵌套的模板插槽也可能同时通知外层插槽：例如在 input 中，`capslotchange` 可能伴随 `labelslotchange` 一起触发。每个载荷描述的都是处理本次通知的监听器所属的插槽。不要假设一次应用更新只对应一次宿主事件。

#### 初始化与触发限制

<a id="initialization-and-firing-limits"></a>

-   插槽及其监听器在首次连接时准备完毕，早于 `init` / `oninit` 和 `mount` / `onmount`。不会无条件触发初始具名事件，也不会为迟到的订阅者重放。附加行为时请先读取当前状态，并在行为依赖挂载或子节点渲染完成时使用 mount/render 生命周期。
-   原生通知是异步的且可能被合并。添加、移除、替换或重新分配插槽节点都会触发通知；在不改变分配关系的前提下修改后代文本或属性则不会触发。JAM-UI 可能会就地更新既有的标题文本节点，因此设置 `cap` 并不能保证一定触发 `capslotchange`。参见 [DOM 插槽通知契约](https://dom.spec.whatwg.org/#signaling-slot-change)。
-   在模板初始化之后才新增的插槽不会自动获得该桥接能力。特别地，动态创建的 `layer` / `extra` 插槽不保证发出各自的具名宿主事件。
-   存在 `value` 属性并不意味着存在 `value` 插槽。文本输入框会写入其内部控件，因此值变更请使用 `valuechange` / `onvaluechange`；`valueslotchange` 仅在确实存在 value 插槽时描述插槽分配变更。

#### 优先复用，避免直接监听 DOM

<a id="reuse-before-observing-dom"></a>

对于标题或其他插槽分配变更，请结合上述事件与一次初始读取来实现。对于模型驱动的文本更新，请从拥有该变更的既有绑定/watcher 或值事件进行同步。仅当存在上述契约无法覆盖的明确需求（例如监听外部任意后代变更）时才添加 `MutationObserver`，并为其提供显式清理。插件应在挂载（plugged）时订阅并读取当前状态，在卸载（unplugged）时移除其监听器；参见 [插件生命周期](../Plugins/plugins.zh.md#lifecycle-and-ownership)。

下面的示例会在挂载以及每次标题分配变化时，标记该输入框是否包含标题文本。就地标题文本更新需按前述方式由其数据所有者负责同步。

```javascript jaml-playground
function syncCaptionState(element, assigned) {
    const _hasCaption = assigned.some((node) => (node.textContent ?? '').trim() !== '');
    element.toggleAttribute('data-has-caption', _hasCaption);
}

export default {
    type: 'input',
    cap: 'Account',
    onmount() {
        syncCaptionState(this, this.slots.cap.assignedNodes({ flatten: true }));
    },
    on: {
        capslotchange(event) {
            const { assigned } = event.detail;
            syncCaptionState(this, assigned);
        }
    }
};
```

---

### 生命周期钩子

<a id="lifecycle-hooks"></a>

下表列出的钩子既可以作为 JAML 参数传入，也可以直接设置在元素实例上。对于元素钩子中的普通函数，`this` = **元素实例**；箭头函数则保留其词法接收者。关于插槽钩子及其参数和订阅限制，参见 [具名插槽生命周期](#named-slot-lifecycle)。

当前开发运行时已将普通 `ondestroy` 的接收者修正为元素本身。较早的构建包遗漏了该接收者；在依赖其中的 `this` 之前请确认已更新构建包。在升级之前，可通过组件 `onafterrender` 中的清理闭包捕获实际元素（在该组件钩子中为 `this.element`）。销毁流程会先卸载元素插件、调用 `ondestroy`、触发 `destroy` 事件，随后移除该元素。抛出异常的钩子会被报告，原生销毁流程仍会继续。这并不保证任意应用清理逻辑或重复直接销毁具备幂等性。

| 钩子                | 签名                                | 触发时机                                                                                 |
| ------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `oninit`            | `() => void`                        | 元素首次初始化 — 在首次挂载到 DOM 时触发**一次**，早于 `onmount`。再次挂载时不会重复触发 |
| `onmount`           | `() => void`                        | 元素连接到 DOM（`connectedCallback`）— **每次**连接时均触发                              |
| `onunmount`         | `() => void`                        | 元素从 DOM 断开连接                                                                      |
| `ondestroy`         | `() => void`                        | 调用 `element.destroy()` 时触发                                                          |
| `onattrchange`      | `(attr, value, oldValue) => void`   | 属性发生变化时触发                                                                       |
| `onstatechange`     | `(state, oldState) => void`         | 状态发生变化时触发                                                                       |
| `onchildadd`        | `(children) => void`                | 追加子节点时触发（需要 `observeChild: true`）                                            |
| `onchildremove`     | `(children) => void`                | 移除子节点时触发（需要 `observeChild: true`）                                            |
| `onchildremoving`   | `(children) => void`                | 子节点即将被移除时触发 — 在从 DOM 移除之前触发，此时子节点仍在树中                       |
| `onchildchange`     | `(children) => void`                | 任意子节点被添加或移除时触发                                                             |
| `onchildattrchange` | `(child, attr, value, old) => void` | 子节点的属性发生变化时触发                                                               |

```javascript jaml-playground
export default {
    type: 'container',
    oninit: function () {
        // this = the container element
        // Fires ONCE — setup that should only run the first time
        console.log('initialized');
    },
    onmount: function () {
        // Fires on every connection
        console.log('mounted');
    },
    ondestroy: function () {
        console.log('container destroyed');
    }
};
```

---

### 实例方法

<a id="instance-methods"></a>

| 方法                                   | 说明                                                                  |
| -------------------------------------- | --------------------------------------------------------------------- |
| `el.on(event, cb)`                     | 添加事件监听器（会被追踪以便自动清理）                                |
| `el.once(event, cb)`                   | 添加一次性事件监听器                                                  |
| `el.off(event, cb?)`                   | 移除一个或多个事件监听器                                              |
| `el.trigger(event, detail?)`           | 触发自定义事件                                                        |
| `el.show()`                            | 显示元素（移除 `jam-hide`，带动画）                                   |
| `el.hide()`                            | 隐藏元素（添加 `jam-hide`，带动画）                                   |
| `el.shake()`                           | 抖动动画（例如用于校验失败反馈）                                      |
| `el.destroy()`                         | 卸载所有插件、调用 `ondestroy` 并触发 `destroy` 事件                  |
| `el.applyStylesSync(key, styles)`      | 应用一组具名样式（同步）                                              |
| `el.revertStyles(key)`                 | 还原一组具名样式                                                      |
| `el.toggleStyles(key, styles, force?)` | 切换一组具名样式                                                      |
| `el.addPlugin(plugin)`                 | 命令式添加插件                                                        |
| `el.removePlugin(plugin)`              | 命令式移除插件                                                        |
| `el.popup(message, option?)`           | 显示锚定到此元素的弹窗                                                |
| `el.closePopup(delay?)`                | 关闭此元素对应的弹窗                                                  |
| `el.setParam(key, value)`              | 设置单个参数                                                          |
| `el.setParams(params)`                 | 一次性设置多个参数                                                    |
| `el.getParam(key)`                     | 获取参数值                                                            |
| `el.onReady(event)`                    | 返回带 `.run(task)` 方法的 `SyncPromise<void>`，在 `event` 触发时执行 |

---

## 第 2 部分 — AbstractInputElement

<a id="section-2--abstractinputelement"></a>

继承自 `AbstractElement`。所有具有用户可设置 `value` 的元素都继承自此类。

---

### 值

<a id="value"></a>

| 参数                | 类型                                                | 说明                                                                                                                                |
| ------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | `any`                                               | 当前值。赋以不同值时通常会触发值变更钩子与事件。                                                                                    |
| `defaultValue`      | `any`                                               | 重置时的初始值。支持传入工厂函数 `() => value`。                                                                                    |
| `clearable`         | `boolean`                                           | `clear()` 与可清空插件是否可以重置该值。默认为 `true`。                                                                             |
| `onvaluechange`     | `(value, oldValue) => void`                         | 值变更时触发的钩子。`this` = 元素实例。                                                                                             |
| `onvalueslotchange` | `(slot: HTMLSlotElement, assigned: Node[]) => void` | [插槽钩子](#named-slot-lifecycle)，仅在存在 value 插槽时可用。部分类型声明写作 `NodeListOf<Element>`，但运行时实际参数是 `Node[]`。 |

```json jaml-playground
{
    "type": "input",
    "cap": "Name",
    "defaultValue": "Alice"
}
```

---

### 值变更与显式操作

<a id="value-changes-and-explicit-actions"></a>

为 `value` 赋值，或使用默认的 `triggerChange: true` 调用 `setValue` 时，只要最终值发生变化，就会调用 `onvaluechange`、发出 `valuechange` 并派发 `change`。因此，包括写入 `value` 的模型绑定在内的程序化赋值同样会到达 `onchange`；仅凭这一通知本身并不能代表用户的主动提交。原生用户编辑同样使用框架合成的 `change` 事件。

可以将 `onchange` 放心地用于本地草稿状态、预览以及其他预期的值联动响应。但当变更权限、应用预设或发起其他业务操作需要显式确认时，请将选择器绑定到草稿值，并通过单独的 **应用（Apply）** 按钮执行该操作。在应用边界处，请在发起 RPC 或进入定时等待之前先忽略未发生实际变化的有效配置；原生 setter 的相等性检查并不能覆盖所有应用更新路径。

如需刻意执行静默的程序化更新，请使用 `setValueQuietly(value)` 或 `setValue(value, source, false)` 以抑制这套钩子/事件序列。仅在确实不应通知订阅者时使用它；它不能替代将草稿状态与已提交操作分离的设计。

---

### 校验 — `rules`

<a id="validation--rules"></a>

**类型：** `IRules`

定义校验约束。若任一规则失败，`getFormData()` 将抛出异常。规则键区分大小写：请使用 `minLength` 和 `maxLength`，与原生控件属性保持一致。请将用户输入与程序化赋值分开测试；原生的长度校验与输入截断并不意味着任意程序化赋的值也会受到同等限制。

| 规则字段    | 类型               | 说明                                                |
| ----------- | ------------------ | --------------------------------------------------- |
| `required`  | `boolean`          | 值不能为空                                          |
| `minLength` | `number`           | 最小字符串长度                                      |
| `maxLength` | `number`           | 最大字符串长度                                      |
| `min`       | `number \| string` | 最小数值/日期值                                     |
| `max`       | `number \| string` | 最大数值/日期值                                     |
| `pattern`   | `string`（RegExp） | 必须匹配该正则表达式模式                            |
| `triggers`  | `string[]`         | 校验触发时机：`'blur'`、`'valuechange'`、`'submit'` |

```json jaml-playground
{
    "type": "input",
    "cap": "Email",
    "rules": {
        "required": true,
        "pattern": "^[^@]+@[^@]+\\.[^@]+$",
        "triggers": ["blur", "valuechange"]
    }
}
```

规则可附带自定义 `message`：

```javascript jaml-playground
export default {
    type: 'input-number',
    cap: 'Score',
    rules: {
        min: { limit: 0, message: 'Must be positive' },
        max: { limit: 100, message: 'Cannot exceed 100' }
    }
};
```

---

### 值转换流水线

<a id="value-transform-pipeline"></a>

值的流转顺序为：`modifier`（写入时规范化）→ 存储 → `accessor`（读取时转换）→ `formatter`（展示）。

| 参数        | 类型                         | 说明                                                            |
| ----------- | ---------------------------- | --------------------------------------------------------------- |
| `formatter` | `(value) => any` \| `string` | 转换用于**展示**的值。使用字符串函数体时接收 `value` 作为参数。 |
| `modifier`  | `(value) => any` \| `string` | 在**写入**时（存储前）转换值。                                  |
| `accessor`  | `(value) => any` \| `string` | 在**读取**时（从 `.value` 返回前）转换值。                      |

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Price',
    modifier: (v) => parseFloat(v), // store as number
    formatter: (v) => `$${v?.toFixed(2)}`, // display as "$1.23"
    accessor: (v) => v // read as stored
};
```

---

### 数值格式化

<a id="number-formatting"></a>

| 参数         | 类型                         | 说明                                                                                                                                                                                                                                 |
| ------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `grouping`   | `boolean`                    | 默认 `false`。在默认数值/百分比格式化器中按需启用区域设置数字分组，并遵循 `decimalPos` 和 `toFixed`。自定义格式化器自行负责其输出。`value.grouped` 可启用该参数；参见 [分组数值](../Styles/common/value.zh.md#entry-value-grouped)。 |
| `decimalPos` | `number`                     | 小数位数（默认 `2`）。                                                                                                                                                                                                               |
| `toFixed`    | `boolean \| number`          | 展示时使用 `toFixed()` 而非 `round()`。传入数字时可同时设置 `decimalPos`。                                                                                                                                                           |
| `pattern`    | `string`                     | 日期/时间格式模式（例如 `'yyyy-MM-dd'`）。                                                                                                                                                                                           |
| `symbol`     | `'auto' \| 'both' \| 'none'` | 数值格式化的正负号显示方式。`'both'` 会为正数添加 `+` 前缀；`'none'` 在展示时隐藏负号。默认 `'auto'`。                                                                                                                               |

---

### `valueStates` — 基于条件的状态切换

<a id="valuestates--condition-based-state-switching"></a>

`valueStates` 是面向值驱动 `states` 的纯条件简写形式。每个条目都等价于仅包含 `condition` 的 `states` 条目。在同一个元素上只应使用 `valueStates` 或 `states` 之一，切勿同时使用。条件按声明顺序依次执行，首个匹配项生效；若全部不匹配，元素恢复为 `default`。

```javascript jaml-playground
export default {
    type: 'indicator',
    cap: 'Score',
    value: '{{score}}',
    valueStates: {
        pass: (value) => value >= 60,
        failed: (value) => value < 60
    },
    descStyles: {
        ':scope[state=pass]': ['color(green)'],
        ':scope[state=failed]': ['color(red)']
    },
    vars: { score: 43 }
};
```

`valueStates` 仅用于派生元素的 `state`，本身不会添加视觉样式。在示例中，`descStyles` 属于带状态的指示器本身，因此 `:scope[state=...]` 命中的是该指示器宿主。普通选择器默认作用于后代元素；只有在祖先元素的 `descStyles` 中才应使用 `indicator[state=...]`。若要在同一元素上实现状态到强调色的映射，`color.stateMap` 是专门为此设计的替代方案。

---

### 实例方法

<a id="instance-methods-1"></a>

| 方法                                          | 说明                                                         |
| --------------------------------------------- | ------------------------------------------------------------ |
| `el.getValue()`                               | 获取原始存储值（经过 `accessor` 之前）                       |
| `el.setValue(value, source?, triggerChange?)` | 设置值；`triggerChange` 默认为 `true`                        |
| `el.setValueQuietly(value, source?)`          | 静默设置值，不触发值变更钩子以及 `valuechange`/`change` 事件 |
| `el.clear()`                                  | 若 `clearable` 为 `true`，将值重置为 `null`                  |
| `el.getContent()`                             | 从 value 插槽获取展示内容                                    |
| `el.setContent(content)`                      | 手动设置展示内容                                             |
| `el.focus()`                                  | 聚焦内部代理元素                                             |
| `el.blur()`                                   | 使内部代理元素失焦                                           |

---

## 第 3 部分 — AbstractOptionElement

<a id="section-3--abstractoptionelement"></a>

继承自 `AbstractInputElement`。所有从选项列表中选择值的元素均继承自此类。

---

### 参数（继承自 AbstractInputElement）

<a id="params-extends-abstractinputelement"></a>

| 参数            | 类型                | 说明                                                                |
| --------------- | ------------------- | ------------------------------------------------------------------- |
| `alternateDraw` | `(...args) => void` | 自定义绘制函数 — 覆盖元素的默认渲染逻辑。仅在基于选项的元素上可用。 |
| `optionsSet`    | `boolean`           | 只读。当 `setOption()` 至少运行过一次后为 `true`。                  |

---

### 选项数据

<a id="options-data"></a>

| 参数               | 类型                     | 说明                                                                                                             |
| ------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `data`             | `ElementOption[]`        | 选项列表。每个条目都是一个选项描述符。                                                                           |
| `dataUrl`          | `string`                 | 从远程 URL（JSON）加载选项。                                                                                     |
| `optionTextPolicy` | `'trusted' \| 'literal'` | 当前开发运行时：默认 `'trusted'`；`'literal'` 会将选项模板文本仅插入一次，不解析 HTML 也不再次替换花括号表达式。 |

**`ElementOption` 字段：**

| 字段      | 类型                | 说明                                                          |
| --------- | ------------------- | ------------------------------------------------------------- |
| `name`    | `string`            | 显示标签                                                      |
| `value`   | `any`               | 选项值                                                        |
| `group`   | `string`            | 分组名（创建 optgroup 或可折叠分组区域）                      |
| `depth`   | `number`            | 视觉嵌套深度。大于 `0` 时作为 `--jam-depth` 应用到选项 DOM 上 |
| `checked` | `boolean`           | 预选中状态                                                    |
| `hide`    | `boolean \| 'auto'` | 隐藏该选项                                                    |
| `color`   | `ColorType`         | 选项颜色                                                      |
| `icon`    | `string`            | 选项图标                                                      |
| `tip`     | `string`            | 提示文本                                                      |
| `attrs`   | `Dictionary`        | 附加到选项 DOM 上的额外属性                                   |

```json jaml-playground
{
    "type": "select",
    "cap": "Category",
    "data": [
        { "name": "Electronics", "value": "electronics", "group": "Products" },
        { "name": "Clothing", "value": "clothing", "group": "Products" },
        { "name": "Books", "value": "books", "group": "Media" }
    ]
}
```

---

### 外部字面标签

<a id="literal-external-labels"></a>

在当前开发运行时中，对于外部问题选项、模型名称以及文件/工作区标签，请设置 `optionTextPolicy: 'literal'`。它适用于原生 select、radio/checkbox 和 button-group 的文本模板。名称仍保持为字符串，因此过滤、选项键与选中值均保持常规行为。文本占位符只会被替换一次；插入值中的标记语言和花括号将按字面原样显示。原生 select 的分组标签同样作为字面属性处理。

```javascript jaml-playground
export default {
    type: 'buttongroup-radio',
    optionTextPolicy: 'literal',
    autoTip: false,
    onafterrender({ element }) {
        // Pass incoming labels as data, outside JAML expression authoring.
        const choices = [{ name: '<model> {{literal}} {name}', value: 'model-id' }];
        element.setOptions(choices.map(({ name, value }) => ({ name, value })));
    }
};
```

请在调用 `setOptions` 之前配置该策略；`setParams({ data, optionTextPolicy: 'literal' })` 会自动将策略排在前面生效。仅更改策略本身不会重绘既有选项：随后需要用新列表调用 `setOptions`。请将外部标签保持为字符串，而不是用 DOM 节点替换名称。

该策略适用于自定义选项模板中的所有文本节点占位符，包括混合或重复的占位符。模板与属性字段仍属于受信任的编写内容：该策略不会净化 `attrs`、事件、`icon`、`tip` 或自定义 `cap="{name}"` 这类属性接收点（attribute sink）。对于不可信标签，请保持 `autoTip: false`，因为自动提示会解析生成的标记内容。从外部记录中仅复制经过允许的标签/值字段。默认的 `trusted` 策略保留既有的编写标记行为。

---

### 选择模式

<a id="selection-mode"></a>

使用组合 select 类型选择单选或多选模式。

| 组合类型                         | 行为 |
| -------------------------------- | ---- |
| `select-radio`（大多数情况默认） | 单选 |
| `select-checkbox`                | 多选 |

```json jaml-playground
{
    "type": "select-checkbox",
    "cap": "Toppings",
    "data": [
        { "name": "Cheese", "value": "cheese" },
        { "name": "Mushrooms", "value": "mushrooms" }
    ]
}
```

| 参数        | 类型        | 说明                                                                     |
| ----------- | ----------- | ------------------------------------------------------------------------ |
| `valueType` | `ParamType` | 将选项 `value` 强制转换为指定类型：`'string'`、`'number'`、`'boolean'`。 |

---

### 过滤

<a id="filtering"></a>

| 参数      | 类型     | 说明                          |
| --------- | -------- | ----------------------------- |
| `keyword` | `string` | 实时过滤 — 隐藏不匹配的选项。 |

---

### 值返回格式

<a id="value-return-format"></a>

| 参数       | 类型                      | 说明                                               |
| ---------- | ------------------------- | -------------------------------------------------- |
| `allKeys`  | `string[]`                | 调用 `getCheckedOptions()` 时额外包含的选项字段。  |
| `perGroup` | `boolean`                 | 以 `{ groupName: value }` 形式而非扁平值返回结果。 |
| `template` | `HTMLElement \| Function` | 自定义选项 DOM 模板。                              |

---

### 实例方法

<a id="instance-methods-2"></a>

| 方法                     | 说明                          |
| ------------------------ | ----------------------------- |
| `el.getCheckedValue()`   | 获取当前已选中值的数组        |
| `el.getCheckedOptions()` | 获取已选中选项的完整选项对象  |
| `el.getCheckedDoms()`    | 获取已选中选项对应的 DOM 元素 |
| `el.findOption(value)`   | 按值查找选项                  |
| `el.allOptions()`        | 获取所有 `Option` 实例        |
| `el.setOptions(options)` | 以编程方式设置选项            |
| `el.clearOptions()`      | 移除所有选项                  |

---

### 生成的选项与 CSP

<a id="generated-options-and-csp"></a>

已更新的开发运行时会在克隆模板后，为每个生成的 radio/checkbox 输入框附加点击监听器。因此，内置的 radio/checkbox 与 button-group 选项能够阻止输入框点击冒泡引发外层包裹器的二次激活，而无需在该原生输入框上写入字符串形式的 `onclick` 属性。较旧的构建包可能仍依赖该属性。

这仅是针对生成的原生输入框监听器的边界，而非全框架范围的严格 CSP 保证。编写的事件处理器、绑定表达式、选项属性和自定义模板仍属于受信任的应用代码；请在实际应用的 Content Security Policy 下进行验证。参见 [受信任的定义与运行时数据](../JAML/binder.zh.md#runtime-data-and-authored-definitions)。

### `optionReady`

`el.optionReady` 是一个 `Promise<void>`，会在首次选项渲染完成后兑现（resolve）。当你需要在选项构建完成后与之交互时非常有用。

```javascript
// Imperative usage (outside JAML playground)
await el.optionReady;
console.log('Options are ready:', el.getCheckedValue());
```
