# JAML 样式总览

[English](styles.md)

可通过[样式索引](index.zh.md)查找各导出能力对应的家族指南。本页说明跨家族的样式归属与组合方式。

JAM-UI 的样式系统是一个基于插件的声明式样式层。样式按有序数组依次应用——顺序会影响最终效果，且样式支持回退或切换。

样式通过点路径字符串在全局 `Styles` 对象上解析。一个样式是一组带名称、可回退的插件集合，用于操作 DOM：设置 CSS 属性、插入样式表规则、添加类名、创建图层，或执行任意逻辑。

## 选择样式入口

<a id="choose-a-styling-entry-point"></a>

| 意图                       | 入口                                                                              |
| -------------------------- | --------------------------------------------------------------------------------- |
| 命名区域的语义职责         | [`stylize`](../Theme/stylize.zh.md)                                               |
| 选择主题的备选配方         | [`variant`](../Theme/stylesheets.zh.md#variant-selectors)                         |
| 设置少量局部 CSS 声明      | 单数形式 `style` 或 [`css(...)`](./common/css.zh.md)                              |
| 添加可复用的处理效果或交互 | `styles` 中的已记录条目，例如 `with.tint`、`group.bento` 或 `interact.sortable`   |
| 为后代或主题角色上下文设样式 | `descStyles` 或主题 `styles` 映射                                                 |
| 通过 `Plugins` 挂载行为    | [插件选择](../Plugins/plugins.zh.md#choose-an-entry-point)                        |

样式不仅可管理 CSS，还可能同时拥有行为、监听器与图层。在手动构建底层内部引擎之前，应优先使用拥有该功能的公开样式。参数和清理职责归属于该样式的详情页。涉及依赖主题的值时，请遵循[令牌消费指南](../Theme/tokens.zh.md#consuming-tokens)。

---

## 样式归属与组合

<a id="style-ownership-and-composition"></a>

优先从已原生承载该需求的元素、语义角色以及公开样式/插件入手。额外的 CSS 应仅用于表达剩余需求，并具备明确的归属者与最小适配作用域。在添加应用级共享 CSS 之前，先判断视觉语言、通用控件/状态配方或语义外观是否应归属于现有主题契约。应用层负责选择语义并消费外观；组件专属的结构与行为则保留在各自的组合归属者中。

| 关注点                                   | 归属与放置位置                                                                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 单个组件的局部呈现                       | 将声明保留在其 JAML 定义中：使用单数 `style` 或 `styles` 中支持令牌的 `css(...)`；对直接子元素使用 `childStyles`，对所属子树/上下文使用 `descStyles`。                            |
| 主题级视觉语言或通用控件/状态外观        | 使用现有主题角色、令牌与配方。必要时明确主题归属的扩展项，并将其设计与实现保留在独立作用域的主题工作流中。                                                                         |
| 多个组件复用的呈现                       | 为共享配方指定具名归属者；复用公开样式或注册共享样式插件。共享 CSS 应表达真正的跨组件关注点，而非堆砌不相关的组件规则。                                                            |
| 重复的结构、行为与呈现                   | 提取最小合适的 [CC、构建器或用法（usage）](../JAML/component.zh.md)，并将对应样式置于该组合旁。重复的职责连同其选择器一并迁入该组合。                                              |
| 局部选择器、媒体查询或其他仅样式表机制   | 将带作用域的样式表/配方保留在所属组件或适配器旁；遵循[样式表作用域契约](#stylesstylesheet--inject-css-rules)。文件格式本身不会将局部行为变为全局职责。                           |
| 外部或早期启动集成                       | 按需为编辑器自有 DOM、操作系统/窗口装饰、打印输出或框架初始化前的启动阶段保留有边界的适配器。记录确切规则/文件、归属者及原因；仅因属于应用层并不足以构成整张样式表例外的理由。   |

应在拥有受影响子元素的组件上应用[作用域样式参数](#scoped-style-params)。把所有后代覆写都堆在应用根节点会重新制造全局耦合。共享主题定义应保留在[主题编写工作流](../Theme/authoring.zh.md)中；应用样式重构应消费该契约，而不是暗中重新设计它。

样式预设属于局部应用，而可复用的色板和比例尺变更应归属于主题令牌。后缀与所属家族强绑定，因此应先选定属性家族，再选择其尺度或角色。

UI 间距、排版、圆角及其他受支持的尺寸应优先使用现有语义令牌。当不存在合适令牌时，对可缩放的自定义尺寸使用明确的 `rem`/`em` 值。仅在存在合理的像素契约或外部契约时保留 `px`，例如测量坐标、栅格/画布边界或集成 API，并记录原因及换算边界。样式表长度或像素出现次数仅用于定位待审查候选，而非已证实的缺陷。切勿机械替换所有像素值，也不要用任意令牌替代有意义的尺寸。

对于常规的成功、警告与错误状态，应复用原生[语义色](../color.zh.md#semantic-colors)：`success`、`warn`（`warning` 为其别名）与 `error`。在受支持的 JAML 颜色参数或支持颜色的样式声明中使用它们（例如 `color: 'success'` 或 `css(color:warn)`），并与实际状态对应。这些名称来自 `ColorSet`，并不会自动成为 `sys.color` 令牌家族或凭空存在的 `--jam-error` 变量。需保持前景/背景对比度及浅色/深色模式表现正确。常规状态 UI 不属于业务色例外：自定义领域色彩需要真实的领域契约。在 Jam 初始化前所需的字面色板应归入有边界的启动适配器。

令牌简写具备[属性感知能力](./common/css.zh.md#property-aware-token-values)：单数 `style` 与受支持的样式辅助函数会自动解析它，而编译后的 CSS/SCSS 必须显式使用 `var(--jam-...)` 引用。请遵循[状态层叠规则](./common/css.zh.md#state-overrides-and-methodrule)：单数 `style` 与普通 `css(...)` 写入内联值；对于需要被作用域状态规则覆盖的基础属性，应使用 `css(method:rule;...)`。受断点控制的属性同样应保留在样式表规则中。

进行设置页/工作区重构时，应在移动每条声明前先明确其归属：顶栏/侧边栏尺寸与滚动边界留在壳层（shell）中；重复的卡片呈现使用已注册配方；重复的编辑器结构使用 CC/构建器/用法；主题级表面与状态外观跟随主题；编辑器自有 DOM 保留作用域适配器。原生状态徽章应优先消费 `success`、`warn` 或 `error`，之后再考虑领域色板。若切换主题会改变装饰性外边距，需在相关断点下验证壳层的预期可用宽度、点击目标与焦点表现；仅靠语义角色本身并不保证几何尺寸完全一致。[布局归属的框架契约](../Theme/stylize.zh.md#layout-owned-stylize-profiles)应保留在布局归属者中。

当局部声明、共享配方与可复用组合都具备清晰归属，且所需的视觉/交互一致性得以保持时，结构化样式重构即告完成。

### 选择内联 CSS、局部规则还是共享 CC 样式

<a id="choose-inline-css-local-rules-or-shared-cc-styles"></a>

优先复用原生样式与主题配方。对于剩余的 CSS，按选择器需求与实际复用情况做选择；作为 CC 并不意味着必须全局注册。

| 需求                                                   | 选择                                                                                                                                                                                                       |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 当前元素上的少量声明                                   | 在 `styles` 中使用 `css(...)`；当没有状态、选择器或部件目标需要规则时，其常规 AutoStyle 路径会直接写入内联 CSS。                                                                                           |
| 一次性的悬停/焦点状态、伪元素、原生部件或后代选择器    | 使用常规的规则生成路径：`hover(...)`、`focus(...)`、`css(method:rule;...)`、`Styles.css({ selector: ... })` 或作用域目标样式。它们会自动选用 RulePlugin，无需手动构造。                                  |
| 多个重复 CC 实例共享同一呈现                           | 使用稳定的 `Styles.clazz({ clazz, descStyles })` 配方。其 CSS 按该类名仅注册一次，每个实例只附加类名。[CC Definition 变体](../JAML/component.zh.md#cc-definitions) 的 `descStyles` 已默认采用此路径。       |

简单的局部微调：

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Open details',
    styles: ['css(letterSpacing:0.025em)']
};
```

一次性状态处理需要规则，但无需注册共享类名。同样将基础透明度写入规则，避免内联 CSS 覆盖状态规则：

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Preview',
    styles: ['css(method:rule;opacity:0.7)', 'hover(opacity:1)', 'focus(opacity:1)']
};
```

以下重复出现的评审摘要将业务值保留在实例 `props` 中，并共享同一份呈现配方：

```javascript jaml-playground
const reviewPresentation = Styles.clazz({
    clazz: 'review-summary',
    descStyles: {
        indicator: ['css(fontVariantNumeric:tabular-nums)'],
        ':scope:hover indicator': ['css(opacity:0.85)']
    }
});

jaml.register('reviewSummary', {
    type: 'wrapper-vertical',
    cap: 'Reviews',
    props: { pending: 0, completed: 0 },
    styles: [reviewPresentation],
    components: [
        { type: 'indicator-number', cap: 'Pending', value: '{{pending}}' },
        { type: 'indicator-number', cap: 'Completed', value: '{{completed}}' }
    ]
});

export default {
    type: 'wrapper',
    components: [
        { type: 'reviewSummary', props: { pending: 3, completed: 12 } },
        { type: 'reviewSummary', props: { pending: 8, completed: 27 } }
    ]
};
```

对于带 `descStyles` 的 `clazz`，同一类选择器的首次注册生效。请保持配方稳定；将逐实例/逐资源变化的值放在绑定、实例属性或供共享规则消费的 CSS 变量中。在每个实例中更改同一类名下的配方并不会创建独立样式。移除类名也不会注销共享配方；该生命周期区分归属于 [clazz](./common/clazz.zh.md)。

局部作用域规则跟随其样式应用与[指定样式表归属者](#specific-stylesheet-owner-jam-sss-root)。共享类配方则拥有独立的注册生命周期。应根据作用域和复用需求在两者间权衡，不要默认某一种一定更快。当需要条件块或关键帧动画时，请使用[样式表](#stylesstylesheet--inject-css-rules)。

## 按目标与操作组合样式路径

<a id="compose-style-paths-by-target-and-operation"></a>

将原生部件目标与操作作为一个整体来解析。受支持的目标命名空间会暴露通用操作，具体哪些组合有效取决于各家族契约。像 `icon.attrs(aria-hidden:true)` 这样的完整路径不必作为单独配方逐一列出也同样合法。请查阅目标契约与操作参数，然后验证解析后的路径；任意拼接并不构成能力保证。

| 路径                           | 目标与效果                                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `attrs(aria-label:Favorite)`   | 在宿主元素上设置属性。                                                                                            |
| `icon.attrs(aria-hidden:true)` | 在分配给宿主图标插槽的内容上设置属性，将该装饰性内容对无障碍技术隐藏。                                            |
| `icon.css(opacity:0.7)`        | 对该图标插槽内容应用 CSS。                                                                                        |
| `icon.regular` / `icon.solid`  | 在包含简单文本图标内容的宿主上运行图标渲染处理；这些渲染器会将文本替换为字体标记，并在移除样式时恢复原文本。      |

已分配的插槽内容与 Shadow DOM 中的插槽包装器是两个不同的目标；当目标是包装器时，请使用已记录的 `iconslot.*` 契约。若在宿主上直接应用 `attrs(aria-hidden:true)`，会导致整个控件被隐藏。在已修复的运行时中，属性/类/CSS 效果会跟随具名插槽内容的替换而更新；详见[具名插槽生命周期](../JAM-UI/JAM-UI.zh.md#named-slot-lifecycle)，并在消费端构建产物中验证支持情况。

处理动态呈现时，先识别其现有状态归属者。开关（switch）可将自身值映射至原生选中状态；自定义多状态交互则可能需要绑定状态表达式。将每次变化的处理效果放在所选状态的 `styles` 中，将持久效果保留在元素自身的 `styles` 中。[开关图标示例](../JAM-UI/switch.zh.md#checked-state-and-icon-presentation)综合应用了这些规则，并说明了两种状态转换检查。渲染器前提条件与属性参数分别由 [icon](./common/icon.zh.md) 和 [attrs](./common/attrs.zh.md) 指南负责说明。

## `style` 参数

<a id="the-style-param"></a>

**类型：** `string | Dictionary`

单数形式的 `style` 参数直接将原生内联 CSS 应用到元素上。它接受 CSS 声明字符串或采用小驼峰属性名的字典，且受支持的裸值会执行[属性感知令牌替换](./common/css.zh.md#property-aware-token-values)。它不解析 JAML 样式路径，也不参与可回退的 `StyleStack`；如需这些能力，请使用复数形式的 `styles` 参数。

```javascript jaml-playground
export default {
    type: 'wrapper',
    components: [
        {
            type: 'label',
            cap: 'CSS string',
            style: 'font-size:1.5rem;font-weight:700'
        },
        {
            type: 'label',
            cap: 'CSS dictionary',
            style: {
                fontSize: '1.25rem',
                fontWeight: 600
            }
        }
    ]
};
```

由于 `style` 写入的是内联声明，`hover(...)` 等作用域状态规则无法覆盖同一属性。当基础值需要被状态覆盖时，应将其放入 `styles` 数组并配合 `css(method:rule;...)` 使用；详见[状态覆写与 `method:rule`](./common/css.zh.md#state-overrides-and-methodrule)。

---

## `styles` 参数

<a id="the-styles-param"></a>

每个 JAM-UI 元素和 JAML 组件都接受一个 `styles` 数组，其中每一项均为 `StyleOption`。JSON 中使用字符串路径；JavaScript 中还可使用样式构建器引用或调用结果、返回样式选项的函数、`IStyle` 实例以及匿名样式描述符。对于内联 CSS 声明，可使用单数 `style`，或在数组中使用 `Styles.css(...)`。

```json jaml-playground
{
    "type": "button",
    "cap": "Styled",
    "styles": ["hover.brighter", "animation.entry.frombottom(delay:100;duration:300)"]
}
```

---

## 指定样式表归属：`jam-sss-root`

<a id="specific-stylesheet-owner-jam-sss-root"></a>

在需要为自身及后代持有作用域 CSS 规则的元素上添加 `attrs: { 'jam-sss-root': '' }`。这是一个仅凭存在生效的标记，其属性值会被忽略。它既不是单个样式上的 `root` 参数，也不是指向其他元素的引用。

匹配 `[jaml-model], [jam-sss-root]` 的最近元素将拥有该样式表。查找范围包含被施加样式的元素自身。若两者均未找到，则该元素自行持有样式表。JAML 模型已默认带有 `jaml-model`；原生表格（table）默认带有 `jam-sss-root`。更近的模型边界优先于更远的样式表标记，同理，更近的样式表标记也优先于更远的模型边界。

在后代样式应用前设置归属标记：

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'container',
            attrs: { 'jam-sss-root': '' },
            components: [
                {
                    type: 'button',
                    cap: 'Hover me',
                    styles: ['css(method:rule;opacity:0.7)', 'hover(opacity:1)']
                }
            ]
        }
    ]
};
```

该标记仅改变作用域规则的存放位置，而不改变其选择器所针对的目标元素。它不会迁移内联样式，也不会迁移由独立 `stylesheet` 插件注入的样式。原生元素会等待连接到 DOM 后再选择样式表归属者。对于普通 HTML JAML 元素，`styles` 效果会在子树插入后应用；直接的内联 `style` 赋值与仅选项样式（options-only styles）仍立即生效。祖先查找不会跨越 Shadow Root 边界。

在当前开发运行时中，当样式表被替换后，处于激活状态的规则应用会在受样式影响的元素收到框架 `mount` 事件时恢复其归属者上的规则，同时保留规则顺序并更新用于清理的活动规则引用。执行卸载（unplug）时会移除该应用对应的活动规则与挂载监听器（即使元素已脱离文档），且不影响同级规则或归属标记。未触发挂载通知的原始 DOM 移动不会触发自动恢复。依赖此行为前，请先验证目标运行时是否支持。

当标记或 DOM 父级发生变化时，规则仍保留其原始归属者；恢复过程不会将其重定位到新祖先。应在应用样式前确立归属关系。对于会移动的内容，应优先选择生命周期与该内容匹配、且不会被更近模型边界遮挡的归属者。

---

## `StyleOption` 格式

<a id="styleoption-formats"></a>

在 JSON 中使用已注册的路径字符串。在 JavaScript 中，传递参数对象时应使用工厂调用结果（如 `Styles.layer.background(args)`）。这些条目形式同样适用于 `descStyles`。主题的 `{ method, args }` 描述符则属于[主题样式映射](../Theme/stylesheets.zh.md#style-entry-forms)。

| 格式               | 类型       | 说明                                       | 备注                                                               |
| ------------------ | ---------- | ------------------------------------------ | ------------------------------------------------------------------ |
| 字符串路径         | `string`   | 全局 `Styles` 上的点路径                   | 可省略开头的 `Styles.` 前缀；无参数                                |
| 带参字符串路径     | `string`   | 点路径后接括号内分号分隔的参数             | `"path.to.style(key:val;key2:val2)"`，参数会自动转换为声明的类型   |
| 字面量对象字符串   | `string`   | 点路径后接 JS 对象字面量作为参数           | `"path.to.style({key:\"val\"})"`，在运行时解析                     |
| `IStyle` 对象      | `IStyle`   | 预先构建的 `Style` 实例                    | 由 `Styles.path.to.style(args)` 返回                               |
| 构建器引用         | `Function` | 直接传入样式构建器（不调用）               | `Styles.hover.brighter` —— 无需参数时使用，仅限 JS                 |
| 工厂函数           | `Function` | 返回样式选项的函数                         | 解析时无参调用                                                     |
| 对象字面量         | `object`   | `{ desc, plugins }`                        | 仅限 JS；内联匿名样式描述符                                        |

匿名插件样式请使用 `{ desc, plugins }`。若要编写 CSS 声明，可在数组中放入 `Styles.css({ fontSize: '1.5rem' })`，或在单数 `style` 中使用声明字典。

```javascript jaml-playground
export default {
    type: 'button',
    styles: [
        'hover.brighter', // string path
        Styles.animation.entry.frombottom({ delay: 100 }), // factory call
        { desc: 'Custom', plugins: [Styles.css({ letterSpacing: '0.05em' })] } // object literal
    ]
};
```

---

## 字符串样式格式

<a id="string-style-format"></a>

```
"namespace.name"
"namespace.name(key:value;key2:value2)"
```

参数为括号内以分号分隔的键值对，类型会自动推断。

```json jaml-playground
{
    "type": "label",
    "cap": "Animated label",
    "styles": ["size.fullwidth", "layout.overflow(animaDelay:400)", "animation.entry.frombottom(delay:seq(25,100);easing:bouncing;distance:5rem;duration:400)"]
}
```

参数为括号内以分号分隔的键值对，类型会根据样式已注册的参数配置（arg profiles）自动推断，并按配置完成类型转换。方括号数组按 JavaScript 字面量解析：数字数组写成 `[1,2,3]`，字符串数组写成 `["a","b","c"]`。方括号内的裸词会被求值为标识符，而非字符串值。对于声明为数组类型的参数，也接受简单的无括号逗号列表（如 `a,b,c`）。遇到复杂值、函数或包含分隔符的值时，请改用 JavaScript 样式工厂并传入真实的数组或对象。

> **`delay` 与 `duration` 辅助函数：** `seq(per, offset)` 和 `random(min, max)` 提供错峰与随机计时。完整说明及缓动名称表详见[动画](./animation.zh.md#delay-和-duration-辅助表达式)。

---

## CSS 样式

<a id="css-styles"></a>

### `css` — 内联 CSS（始终可用）

<a id="css--inline-css-always-available"></a>

直接将任意 CSS 属性应用到元素上。支持分号分隔的 CSS 字符串或键值字典。**这是通用回退方案**——如果没有现成的样式变体能满足需求，`css()` 始终可用，且适用于任何元素（所有元素均继承自 `HTMLElement`）。

```json jaml-playground
{
    "type": "button",
    "cap": "Custom CSS",
    "styles": ["css(padding:s l;border-radius:m;font-weight:bold)"]
}
```

```javascript jaml-playground
export default {
    type: 'wrapper',
    styles: [
        Styles.css({
            padding: '1.5rem',
            backgroundColor: 'hsl(0 0% 96%)',
            borderRadius: '0.5rem'
        })
    ]
};
```

### 状态前缀 CSS

<a id="state-prefixed-css"></a>

每一项都是独立函数（并不嵌套在 `css` 下）。它们接受任意 CSS 键值对，并仅在元素匹配对应状态时生效。

| 函数                         | 类型     | 说明                                  | 备注         |
| ---------------------------- | -------- | ------------------------------------- | ------------ |
| `css(key:val;...)`           | `string` | 始终生效                              | 基础元素样式 |
| `hover(key:val;...)`         | `string` | 匹配 `:hover` 时生效                  | —            |
| `active(key:val;...)`        | `string` | 匹配 `:active` 时生效                 | —            |
| `focus(key:val;...)`         | `string` | 匹配 `:focus` 时生效                  | —            |
| `disabled(key:val;...)`      | `string` | 匹配 `:disabled` 或 `[disabled]` 时生效 | —            |
| `checked(key:val;...)`       | `string` | 匹配 `:checked` 或 `[checked]` 时生效 | —            |
| `indeterminate(key:val;...)` | `string` | 匹配 `:indeterminate` 时生效          | —            |
| `before(key:val;...)`        | `string` | 应用于 `::before` 伪元素              | —            |
| `after(key:val;...)`         | `string` | 应用于 `::after` 伪元素               | —            |

普通 `css(...)` 同样会写入内联声明。若状态变体设置了同一属性，请在基础样式中加上 `method:rule`，使两条声明都作为作用域规则生效，从而让状态选择器可以胜出。

```json jaml-playground
{
    "type": "button",
    "cap": "Interactive",
    "styles": ["css(method:rule;background:hsl(0 0% 93%);transition:all 0.2s)", "hover(background:hsl(0 0% 87%);transform:scale(1.02))", "active(background:hsl(0 0% 80%);transform:scale(0.98))"]
}
```

### `Styles.stylesheet` — 注入 CSS 规则

<a id="stylesstylesheet--inject-css-rules"></a>

当 `css()` 内联样式不足以表达需求时，`Styles.stylesheet` 会向文档注入 `<style>` 规则，支持内联 CSS 无法表达的伪元素、`@keyframes`、媒体查询和复杂选择器。

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Animated',
    styles: [
        Styles.stylesheet({
            '&::after': { content: '" →"', transition: 'opacity 0.3s' },
            '&:hover::after': { opacity: 1 }
        })
    ]
};
```

简单的内联属性使用 `css()`；伪元素、动画或条件规则使用 `Styles.stylesheet`。

在当前开发运行时中，对象形式的样式表支持以下块：

| 块                                                       | 内容                                           |
| -------------------------------------------------------- | ---------------------------------------------- |
| `@media`、`@supports`、`@container`、块形式 `@layer`     | 嵌套的元素规则及受支持的块                     |
| `@starting-style`                                        | 独立的元素规则，或嵌套在元素选择器下的声明     |
| `@keyframes`、`@-webkit-keyframes`                       | 关键帧选择器（如 `from`、`to`、`50%` 及逗号分隔的帧点） |
| `@property`、`@font-face`、`@counter-style`              | 描述符声明                                     |

```javascript jaml-playground
export default {
    type: 'label',
    cap: 'Working',
    styles: [
        Styles.stylesheet({
            '@keyframes statusPulse': {
                from: { opacity: 0.5 },
                to: { opacity: 1 }
            },
            '@media (prefers-reduced-motion: no-preference)': {
                '&': { animation: 'statusPulse 2s linear infinite alternate' }
            }
        })
    ]
};
```

对象条目会保留编写顺序，包括嵌套块前后的声明以及简写/完整属性声明。元素选择器会被加上作用域，而关键帧选择器与描述符不会。关键帧、属性、字体、计数器样式与层名称会严格按原样保留，不会对元素私有化，请据此谨慎命名。

对象形式不支持 `@scope`、`@page`、语句型 at 规则（如 `@import` 或层序声明）以及未识别的 at 规则；此类规则请改用原始 CSS 文本。由于对象键不能重复，需要多个相同头部的块（例如多条 `@font-face` 声明）时也请使用原始 CSS。序列化不会为浏览器特性提供 polyfill。

在当前开发运行时中，挂载到元素的样式表会对 `@media`、`@supports`、`@container`、`@layer`、`@scope`、`@starting-style` 以及文档分组规则（含嵌套分组）中的每一条规则应用相同的归属选择器。第一条及后续所有规则都与普通基础规则具有相同的选择器优先级。使用 `&` 或 `:scope` 指代归属元素；普通的 `.child` 则匹配其后代。若把归属者的应用类名重复写为后代，会意外增加第二层归属限定。此前“每个媒体查询块仅写一条规则”的变通做法已不再需要。

```css
& .sidebar {
    display: block;
}
& .header {
    display: block;
}
@media (max-width: 50rem) {
    & .sidebar {
        display: none;
    }
    & .header {
        display: flex;
    }
}
```

在原始 CSS 文本中，分组条件、声明体、关键帧以及 `@font-face`、`@property` 等描述符块会原样保留。CSS 按字面文本插入，保留 `syntax: "<number>"` 和带引号的标记等内容。普通样式规则内的原生 CSS 嵌套会保持相对于该已加作用域的规则。未知的原始 CSS at 规则块会原样保留；该机制并非通用 CSS 解析器或消毒器。既有的选择器组合限制依然适用，包括函数型/带引号选择器内部的逗号，以及带引号的 `&`/`:scope` 值。

受断点影响的属性应保留在样式表规则中，避免被内联 `css()` 声明覆盖。容器查询要求容器具备渲染盒以及合适的 `container-type`；当原生容器默认使用 `display: contents` 时，需显式设置布局/display。全局注册的样式表无论 CSS 文本长度如何，都会将注册时的选择器作用域同时应用于对象形式和原始 CSS 形式。主题注册键 `document.header` 表示文档级样式表：两种形式下的选择器均不加前缀。移除注册时会移除其持有的样式表；具名 CSS 定义不会被自动重命名。

---

## 通用样式

<a id="common-styles"></a>

通用样式是挂在 `Styles` 对象对应命名空间下的 CSS 属性封装，涵盖布局、尺寸、Flex/Grid、间距（margin/padding/gap）、视觉（background/border/text/shadow/filter）、插槽定位及工具类（hide/show/clazz/attrs/sync）。

完整参数与示例请查阅各分项文档：

| 分类        | 文档                                           |
| ----------- | ---------------------------------------------- |
| Layout      | [common/layout](./common/layout.zh.md)         |
| Size        | [common/size](./common/size.zh.md)             |
| Flex        | [common/flex](./common/flex.zh.md)             |
| Grid        | [common/grid](./common/grid.zh.md)             |
| Align       | [common/align](./common/align.zh.md)           |
| Margin      | [common/margin](./common/margin.zh.md)         |
| Padding     | [common/padding](./common/padding.zh.md)       |
| Gap         | [common/gap](./common/gap.zh.md)               |
| Background  | [common/background](./common/background.zh.md) |
| Border      | [common/border](./common/border.zh.md)         |
| Text        | [common/text](./common/text.zh.md)             |
| Shadow      | [common/shadow](./common/shadow.zh.md)         |
| Color       | [common/color](./common/color.zh.md)           |
| Filter      | [common/filter](./common/filter.zh.md)         |
| Hide / Show | [common/hide](./common/hide.zh.md)             |
| Icon        | [common/icon](./common/icon.zh.md)             |
| Mask        | [common/mask](./common/mask.zh.md)             |
| Outline     | [common/outline](./common/outline.zh.md)       |
| Agent       | [common/agent](./common/agent.zh.md)           |
| Clazz       | [common/clazz](./common/clazz.zh.md)           |
| Trait       | [common/trait](./common/trait.zh.md)           |
| Cap         | [common/cap](./common/cap.zh.md)               |
| Value       | [common/value](./common/value.zh.md)           |
| Attrs       | [common/attrs](./common/attrs.zh.md)           |

---

## 交互样式

<a id="interaction-styles"></a>

交互样式在悬停、点击、选中或挂载时附加行为。完整参数与示例请查阅各分项文档：

| 分类         | 文档                         | 说明                                                       |
| ------------ | ---------------------------- | ---------------------------------------------------------- |
| `hover.*`    | [hover](./hover.zh.md)       | 边框、遮罩、十字准星、视差、提亮、聚光灯等悬停效果         |
| `check.*`    | [check](./check.zh.md)       | 选中态视觉指示器（边框、遮罩、下划线、竖条）               |
| `interact.*` | [interact](./interact.zh.md) | 可移动、可调整大小、可关闭、可缩放、平移缩放（panNZoom）等 |
| `click.*`    | [click](./click.zh.md)       | toFront、able、bouncing                                    |
| `auto.*`     | [auto](./auto.zh.md)         | adjustFont、focus、badge、moveAlong、hideIf 等             |

---

## 动画与图层样式

<a id="animation--layer-styles"></a>

简要概览及详细文档链接。

### 动画

<a id="animation"></a>

支持可配置缓动、延迟与距离的入场/退场动画，以及 FLIP 子元素动画与完整缓动名称表。详见[动画](./animation.zh.md)。

### 图层样式

<a id="layer-styles"></a>

插入到 Shadow Root 中 `<slot name="layer">` 的 DOM 节点——渲染在元素内容之下，作为背景、装饰或视觉特效。架构、规则及全部 16 种图层参考详见[图层总览](./layers/layer.zh.md)。

> **宿主定位：** 图层采用绝对定位——宿主必须具有 `position: relative`（或 `absolute`）。**顺序：** 尺寸/内边距在前，图层在后。**Spinner/scroller 尺寸：** 圆形特效需要宽高相等的正方形目标元素。

### 分组

<a id="group"></a>

子元素分组呈现预设，如 bento、网格线、斑马行与分隔线。详见 [group](./group.zh.md)。

### 主题与 ECharts

<a id="theme--echarts"></a>

主题样式（`theme.light`、`theme.dark`）及完整的 ECharts 图表/组件样式。详见 [echarts](./echarts.zh.md)。

### 元素专属样式

<a id="element-specific-styles"></a>

每个元素都有自己的样式变体（如 `button.cta`、`indicator.tweening`、`table.stripy`）。详见下方参考中的[元素样式文档](#element-specific-styles)。

## 作用域样式参数

<a id="scoped-style-params"></a>

除作用于元素自身的 `styles` 数组外，JAML 还提供一系列作用域参数，其选择器相对于该元素解析。大多数针对其子树；字典形式的 `descStyles` 也可以通过 `:scope` 指向归属元素自身。所有参数均在挂载时解析，并限定在组件的唯一选择器作用域内，不会向外泄漏。

| 参数           | 类型                                             | 说明                               | 备注                                                                                                              |
| -------------- | ------------------------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `childStyles`  | `StyleOption[] \| { [selector]: StyleOption[] }` | 应用于直接子元素的样式             | 数组形式匹配 `:scope > *`；字典形式的键为子元素选择器                                                             |
| `descStyles`   | `StyleOption[] \| { [selector]: StyleOption[] }` | 作用于后代或归属元素的作用域样式   | 数组形式匹配 `*`；字典形式中普通选择器匹配后代，`:scope` 匹配归属元素                                             |
| `optionStyles` | `StyleOption[]`                                  | 应用于选项子元素的样式             | 匹配 `:scope > .jam-option`                                                                                       |
| `[name]Styles` | `StyleOption[]`                                  | 根据键名推导的自定义选择器         | 将首字母转为小写并去掉开头的 `desc` 与结尾的 `Styles`：`buttonStyles` 匹配 `button`，`.fooStyles` 匹配 `.foo`     |
| `globalStyles` | `{ [selector]: StyleOption[] }`                  | 全局注册的样式                     | 仅支持字典形式，无元素作用域，因此会作用于文档中所有匹配元素；请谨慎使用                                          |
| `stateStyles`  | `{ [state]: StyleOption[] }`                     | 元素处于对应状态时应用的样式       | 会合并入 `states`，因此在每次切换到该状态时激活                                                                   |

```javascript jaml-playground
export default {
    type: 'container',
    descStyles: {
        wrapper: ['layout.alignlabel'],
        'table,tags,input': ['animation.entry.frombottom(delay:seq(50,100))']
    }
};
```

**`descStyles` 的选择器模式：** 字典键支持类 CSS 选择器，可匹配 JAML 元素类型、属性与伪元素。这些键会经过 `Styles.refineSelector()` 处理，因此类似 `list-legend > item` 的键会解析为相对于归属元素的角色/变体选择器 `.jam-list-style[jam-variant="legend"] > .jam-item-style`。普通选择器匹配拥有 `descStyles` 的元素的后代；在选择器前加上 `:scope` 则匹配该归属元素自身。

这种简写仅适用于 `descStyles` 字典与主题 `index.mjs` 中的 `styles` 对象。原始 CSS/SCSS 不会运行 `refineSelector()`，必须使用字面运行时选择器。

```javascript jaml-playground
export default {
    type: 'container',
    state: 'active',
    descStyles: {
        // :scope — targets this container host
        ':scope[state=active]': ['color.primary'],
        // Bare element name — targets all wrappers
        wrapper: ['layout.alignlabel'],
        // Element type selector — targets jam-input inside .branch-item
        '.branch-item jam-input': ['agent.css(borderRadius:0.4rem)'],
        // Attribute selector — specific input subtype
        '.branch-item jam-input[type=textarea]': ['agent.css(minHeight:4rem)'],
        // Pseudo-element
        '.branch::after': ['css(content:"";display:block;width:100%;height:1px)'],
        // Class selector
        '.port.in': ['css(backgroundColor:green)'],
        // Compound selector
        'table,tags,input': ['animation.entry.frombottom(delay:seq(50,100))']
    }
};
```

使用这些参数来表达由父级拥有的关系。CSS 声明可转为作用域规则；行为插件仍保留各自的应用语义。对于重复 CC 的呈现，请遵循[样式选择决策](#choose-inline-css-local-rules-or-shared-cc-styles)；仅靠选择器作用域本身并不代表存在性能优势。

---

### 插槽样式

<a id="slot-styling"></a>

使用点路径表示法定位元素上的具名插槽，适用于任意样式函数：

```json jaml-playground
{
    "type": "button",
    "cap": "Styled",
    "icon": "★",
    "styles": ["icon.css(size:1.5rem;color:gold)", "cap.css(font-weight:bold)", "cap.hover(text-decoration:underline)"]
}
```

常见插槽路径包括：`icon.css(...)`、`cap.css(...)`、`cap.text(...)`、`label.css(...)`、`extra.css(...)`、`value.css(...)`、`agent.css(...)`。元素上的任意插槽名称均可使用。

---

## `Styles.*` 方法

<a id="styles-methods"></a>

全局 `Styles` 上提供的直接样式构建函数。它们是所有预置样式的底层积木，可直接用于一次性自定义样式。

### 内联样式方法

<a id="inline-style-methods"></a>

| 方法                     | 说明                                   | 备注                                                     |
| ------------------------ | -------------------------------------- | -------------------------------------------------------- |
| `Styles.css({...})`      | 设置内联 CSS 属性                      | 接受 JS 对象；字符串形式为 `"css(key:val;...)"`          |
| `Styles.props({...})`    | 设置内联 CSS 属性                      | 使用与 `css()` 相同的属性感知令牌与颜色解析              |
| `Styles.vars({...})`     | 设置 CSS 自定义属性                    | 键会根据样式路径自动添加 `--jam-*` 前缀                  |
| `Styles.attrs({...})`    | 设置 HTML 属性                         | `{ 'data-testid': 'foo' }`                               |
| `Styles.clazz(name)`     | 添加原始类名                           | 若名称未以 `jam-` 开头，则自动添加为 `jam-{name}`        |
| `Styles.with(type)`      | 添加正向特征（trait）类                | 添加 `jam-with-{type}`                                   |
| `Styles.no(type)`        | 添加负向特征类                         | 添加 `jam-no-{type}`                                     |
| `Styles.on(type)`        | 添加表面上下文特征类                   | 添加 `jam-on-{type}`                                     |
| `Styles.rule({...})`     | 向元素的作用域样式表注入 CSS 规则      | 支持完整 CSS 选择器与伪元素                              |
| `Styles.stylesheet(css)` | 注入 `<style>` 块                      | 用于 `@keyframes`、媒体查询与复杂选择器；仅限 JS         |

元素作用域的 `*.is(...)` 以及内置的 `with.*` 和 `on.*` 处理效果详见 [common.trait](./common/trait.zh.md)。

### ECharts 方法

<a id="echarts-methods"></a>

| 方法                    | 说明                              | 备注                                                                                                                    |
| ----------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Styles.eopts({...})`   | 传递原始 ECharts 配置对象         | 在 `setOption()` 之前合并进图表配置                                                                                     |
| `Styles.eseries([...])` | 传递系列级（series）ECharts 配置  | 包装 `option.series` 的简写                                                                                             |
| `Styles.efuncs(fn)`     | 在 `setOption()` 前运行函数       | 接收 `(chart, args)`；安装单一稳定回调并在卸载时从图表配置中移除；普通函数会以插件实例作为 `this`                       |

### 自定义样式方法

<a id="custom-style-methods"></a>

| 方法                             | 说明                                 | 备注                                                                                                  |
| -------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `Styles.func(plugFn, unplugFn?)` | 在挂载/卸载插件时运行任意代码        | 最灵活的逃生舱                                                                                        |
| `Styles.resize(fn)`              | 初始时及元素尺寸变化时运行代码       | 接收 `(el, args, event?)`；首次调用无事件参数，resize 事件会传入该参数，卸载时自动移除监听器          |
| `Styles.child(el)`               | 追加子元素                           | 挂载时创建，卸载时移除                                                                                |
| `Styles.params({...})`           | 通过样式设置元素参数                 | 挂载时调用 `setParams()`                                                                              |
| `Styles.opts({...})`             | 向父插件传递选项                     | 由 ECharts 与图层构建器在内部使用                                                                     |
| `Styles.expando({...})`          | 在元素上定义扩展属性（expando）      | 可通过 `el.key` 访问的只读属性                                                                        |
| `Styles.addChild(node)`          | 追加 DOM 节点                        | `child` 的别名                                                                                        |

涉及与挂载状态绑定的副作用或共享样式归属者时，请阅读[挂载与共享应用生命周期](#mount-and-shared-application-lifetime)。

`Styles.resize(fn)` 在应用时立即安装其尺寸变化监听器。它单独的初始回调会在宿主提供连接就绪钩子时等待该钩子完成，随后执行宿主/子元素稳定性检查。初始回调不带事件参数；resize 回调会收到事件参数，且无需等待初始就绪。没有该钩子的普通元素不会等待 DOM 连接。卸载（unplug）会移除监听器并使待执行的初始任务失效；回调内已启动的异步工作必须自行维护其生命周期守卫。

### 挂载与共享应用生命周期

<a id="mount-and-shared-application-lifetime"></a>

`jam.mount(setup, cleanup)` 会在挂载时启动 `setup`，若宿主已是已挂载的框架宿主或已连接至文档的普通元素，则立即启动。卸载（unmount）会对当前生效的 setup 执行一次清理，并允许后续重新挂载。插件拆解或宿主销毁会解除其处理器并清理当前生效的 setup。重入的替换 setup 会等待同步清理完成后再执行；若在清理过程中发生移除，则会取消待执行的替换。共享样式归属会推迟拆解，直到最后一个归属者被移除。清理过程是同步的；任意 setup 或 cleanup 代码返回的 Promise 并不构成通用的取消机制。

所谓共享，是指**同一宿主上的同一个插件实例**被多个不同的样式应用归属者共同持有。相同的路径字符串、相同的参数或分别构造的插件并不会建立这种同一性。

| 已挂载宿主上的状态转换                       | 效果                                             |
| -------------------------------------------- | ------------------------------------------------ |
| 首个归属者获取该插件                         | 执行一次 setup                                   |
| 第二个归属者获取同一插件实例                 | 保留当前生效的 setup，不执行第二次 setup         |
| 一个归属者释放，但仍有其他归属者             | 保持效果与挂载处理器不变                         |
| 最后一个归属者释放                           | 清理一次生效中的 setup 并移除其处理器            |
| 仍有归属者时宿主卸载（unmount）              | 清理生效中的 setup；保留的归属允许重挂载时重建   |
| 宿主销毁                                     | 清理生效中的工作并解除处理器                     |

不同宿主各自拥有独立的 setup 与 cleanup。普通 `Styles.func` 或插件 `unplug` 清理跟随的是插件移除，而非每次 DOM 脱离；当副作用需要跟随挂载/卸载时，请使用 `jam.mount`。异步回调仍需自行取消或忽略过期工作，并保留启动该工作时的 setup 标识。普通行为插件的生命周期详见[插件生命周期](../Plugins/plugins.zh.md#lifecycle-and-ownership)。

### 注册与全局样式

<a id="registration--global-styles"></a>

| 方法                                       | 说明                       | 备注                                                                     |
| ------------------------------------------ | -------------------------- | ------------------------------------------------------------------------ |
| `Styles.global`                            | 用户可扩展的全局样式容器   | `Styles.global.myStyle = ...`                                            |
| `Styles.register(name, styles, selector?)` | 注册全局样式               | 作用于文档中所有匹配元素                                                 |
| `Styles.unregister(selector)`              | 移除已注册的全局样式       | —                                                                        |
| `Styles.registerPlugin(path, option)`      | 注册自定义样式插件         | 使其可通过字符串路径访问                                                 |
| `Styles.refineSelector(sel, parent?)`      | 精炼 JavaScript 选择器键   | 供主题 `styles` 与作用域选择器字典使用；不转换原始 CSS/SCSS              |

全局注册会尊重样式插件的 `selector` 参数或内容键。例如，`css(selector:& > .item;color:primary)` 会把生成的规则作用域限定为相对于 `Styles.register(...)` 所注册的选择器；`selector` 仅控制路由，不会被输出为 CSS 声明。

**自定义样式插件示例：**

```javascript
Styles.registerPlugin('my.title', {
    desc: 'Title style',
    args: { fontSize: { desc: 'Font size', type: 'string', default: '1.8rem' } },
    plugins: [Styles.css({ display: 'flex', alignItems: 'center', gap: '0.5rem' }), (args) => Styles.label.cap.css({ fontSize: args.fontSize, fontWeight: 'bold' })]
});

// Now usable via string path:
// { type: 'label', cap: 'Title', styles: ['my.title(fontSize:2rem)'] }
```

### 模板与构建器

<a id="template--builder"></a>

| 方法                   | 说明                                  | 备注                                                               |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| `Styles.style(option)` | 从 `StyleParam` 构建 `Style`          | 底层工厂；可复用的公开样式路径优先使用 `Styles.registerPlugin()`   |
| `Styles.builder`       | 渐变构建器工具                        | `GradientBuilder` 模块（stripy、grid、chess、bubbles、comet）      |

```json jaml-playground
{
    "type": "wrapper",
    "childStyles": ["size.fullsize", "layout.overflow(hidden)"]
}
```

---

## `IStyle` 接口

<a id="istyle-interface"></a>

```typescript
interface IStyle {
    desc: string;
    comment?: string;
    plugins: AbstractPlugin[];
    path?: string[];

    mergeWith(style: IStyle): this;
    applyTo(target: any, revertable?: boolean | string): Dictionary;
    revert(target: any): void;
}
```

---

## 编写自定义样式

<a id="authoring-a-custom-style"></a>

### 普通对象样式

<a id="plain-object-style"></a>

```javascript
const myStyle = {
    desc: 'My glow effect',
    plugins: [myGlowPlugin],
    applyTo(el) {
        this.plugins.forEach((p) => p.plug(el));
    },
    revert(el) {
        this.plugins.forEach((p) => p.unplug(el));
    },
    mergeWith(other) {
        return { ...this, plugins: [...this.plugins, ...other.plugins] };
    }
};

// { type: 'button', styles: [myStyle] }
```

### 使用 `style()` 构建器

<a id="using-style-builder"></a>

```javascript
import { style } from 'jam-ui';

const myGlow = style({
    desc: 'Golden glow',
    args: { intensity: { desc: 'Glow intensity', type: 'number', default: 5 } },
    plugins: [
        func(
            (el, args) => {
                el.style.boxShadow = `0 0 ${args.intensity * 2}px gold`;
            },
            (el) => {
                el.style.boxShadow = '';
            }
        )
    ]
});

// Register globally
Styles.global.myGlow = myGlow;

// Use: { type: 'button', styles: ['global.myGlow(intensity:10)'] }
```

---

## `StyleStack`

`StyleStack` 是用于追踪元素上已激活样式的内部结构。高级场景下可通过 `element.styleStack` 访问：

```javascript
// Apply a revertable style group
el.applyStylesSync('highlight', ['hover.brighter', 'border(width:2px;color:gold)']);

// Revert it later
el.revertStyles('highlight');

// Toggle it
el.toggleStyles('highlight', ['hover.brighter']);
```

---

## 样式参考

<a id="style-reference"></a>

各个样式分类的详细文档：

### 根样式

<a id="root-styles"></a>

| 分类          | 文档                           | 说明                       |
| ------------- | ------------------------------ | -------------------------- |
| `hover.*`     | [hover](./hover.zh.md)         | 悬停触发的视觉效果         |
| `interact.*`  | [interact](./interact.zh.md)   | 拖拽、调整大小、关闭、缩放行为 |
| `auto.*`      | [auto](./auto.zh.md)           | 挂载或数据变更时的自动行为 |
| `group.*`     | [group](./group.zh.md)         | 子元素分组呈现预设         |
| `click.*`     | [click](./click.zh.md)         | 点击触发的行为             |
| `check.*`     | [check](./check.zh.md)         | 选中态视觉指示器           |
| `sync.*`      | [sync](./sync.zh.md)           | 尺寸同步                   |
| `animation.*` | [animation](./animation.zh.md) | 入场、退场与 FLIP 动画     |

### 图层样式

<a id="layer-styles-1"></a>

| 分类                | 文档                                           | 说明                               |
| ------------------- | ---------------------------------------------- | ---------------------------------- |
| `layer.spinner.*`   | [layers/spinner](./layers/spinner.zh.md)       | 动态旋转加载指示效果               |
| `layer.scroller.*`  | [layers/scroller](./layers/scroller.zh.md)     | 自动滚动背景效果                   |
| `layer.canvas.*`    | [layers/canvas](./layers/canvas.zh.md)         | Canvas 粒子效果                    |
| `layer.follower.*`  | [layers/follower](./layers/follower.zh.md)     | 跟随光标的装饰效果                 |
| 加载指示器          | [layers/loader](./layers/loader.zh.md)         | 公开旋转图层与加载状态归属说明     |
| `layer.glare.*`     | [layers/glare](./layers/glare.zh.md)           | 光泽与反光效果                     |
| `layer.watermark.*` | [layers/watermark](./layers/watermark.zh.md)   | 水印与图标叠加层                   |
| `layer.ribbon.*`    | [layers/ribbon](./layers/ribbon.zh.md)         | 边角丝带装饰                       |
| `layer.combo.*`     | [layers/combo](./layers/combo.zh.md)           | 旋转器/遮罩组合效果                |
| `layer.chart`       | [layers/chart](./layers/chart.zh.md)           | ECharts 集成图层                   |
| `layer.background`  | [layers/background](./layers/background.zh.md) | 背景图层                           |
| `layer.border`      | [layers/border](./layers/border.zh.md)         | 边框图层                           |
| `layer.css`         | [layers/css](./layers/css.zh.md)               | 任意 CSS 图层                      |
| `layer.crosshair`   | [layers/crosshair](./layers/crosshair.zh.md)   | 锚定在宿主上的十字准星定位器       |
| `layer.overlay`     | [layers/overlay](./layers/overlay.zh.md)       | 半透明遮罩层                       |

### ECharts 样式

<a id="echarts-styles"></a>

| 分类        | 文档                       | 说明                     |
| ----------- | -------------------------- | ------------------------ |
| `echarts.*` | [echarts](./echarts.zh.md) | ECharts 图表与组件样式   |

### 通用原子样式

<a id="common-atomic-styles"></a>

| 分类                        | 文档                                           | 说明                                         |
| --------------------------- | ---------------------------------------------- | -------------------------------------------- |
| `background.*`              | [common/background](./common/background.zh.md) | 语义色彩/表面背景及扩展效果                  |
| `css.*`                     | [common/css](./common/css.zh.md)               | 任意 CSS、状态前缀与属性感知令牌值           |
| `text.*`                    | [common/text](./common/text.zh.md)             | 字体与文本样式                               |
| `size.*`                    | [common/size](./common/size.zh.md)             | 元素尺寸                                     |
| `layout.*`                  | [common/layout](./common/layout.zh.md)         | CSS 布局属性                                 |
| `border.*`                  | [common/border](./common/border.zh.md)         | 边框、圆角与语义线宽样式                     |
| `shadow.*`                  | [common/shadow](./common/shadow.zh.md)         | 盒阴影与文字阴影预设                         |
| `color.*`                   | [common/color](./common/color.zh.md)           | 前景色、`on.*` 对比度预设与 HSL 色彩调整     |
| `flex.*`                    | [common/flex](./common/flex.zh.md)             | Flexbox 容器                                 |
| `grid.*`                    | [common/grid](./common/grid.zh.md)             | CSS 网格                                     |
| `align.*`                   | [common/align](./common/align.zh.md)           | Flexbox 对齐                                 |
| `margin.*`                  | [common/margin](./common/margin.zh.md)         | 外边距                                       |
| `padding.*`                 | [common/padding](./common/padding.zh.md)       | 内边距                                       |
| `gap.*`                     | [common/gap](./common/gap.zh.md)               | 行列间距                                     |
| `filter.*`                  | [common/filter](./common/filter.zh.md)         | CSS 滤镜                                     |
| `hide` / `show`             | [common/hide](./common/hide.zh.md)             | 可见性切换                                   |
| `icon.*`                    | [common/icon](./common/icon.zh.md)             | 图标定制                                     |
| `mask.*`                    | [common/mask](./common/mask.zh.md)             | CSS 遮罩                                     |
| `outline.*`                 | [common/outline](./common/outline.zh.md)       | 轮廓线                                       |
| `agent.*`                   | [common/agent](./common/agent.zh.md)           | 内部 agent 元素样式                          |
| `clazz`                     | [common/clazz](./common/clazz.zh.md)           | 原始 CSS 类辅助函数                          |
| `is` / `with` / `no` / `on` | [common/trait](./common/trait.zh.md)           | 语义特征类辅助函数                           |
| `cap.*`                     | [common/cap](./common/cap.zh.md)               | 标题插槽与标题角色辅助函数                   |
| `value.*`                   | [common/value](./common/value.zh.md)           | 值插槽与输入值辅助函数                       |
| `attrs`                     | [common/attrs](./common/attrs.zh.md)           | HTML 属性设置                                |

### 元素专属样式

<a id="element-specific-styles-1"></a>

| 元素            | 文档                                           |
| --------------- | ---------------------------------------------- |
| `badge.*`       | [badge-style](./badge-style.zh.md)             |
| `button.*`      | [button-style](./button-style.zh.md)           |
| `buttongroup.*` | [buttongroup-style](./buttongroup-style.zh.md) |
| `calendar.*`    | [calendar-style](./calendar-style.zh.md)       |
| `card.*`        | [card-style](./card-style.zh.md)               |
| `chart.*`       | [chart-style](./chart-style.zh.md)             |
| `container.*`   | [container-style](./container-style.zh.md)     |
| `datepicker.*`  | [datepicker-style](./datepicker-style.zh.md)   |
| `element.*`     | [element-style](./element-style.zh.md)         |
| `indicator.*`   | [indicator-style](./indicator-style.zh.md)     |
| `input.*`       | [input-style](./input-style.zh.md)             |
| `label.*`       | [label-style](./label-style.zh.md)             |
| `locator.*`     | [locator-style](./locator-style.zh.md)         |
| `map.*`         | [map-style](./map-style.zh.md)                 |
| `notify.*`      | [notify-style](./notify-style.zh.md)           |
| `options.*`     | [options-style](./options-style.zh.md)         |
| `popup.*`       | [popup-style](./popup-style.zh.md)             |
| `progress.*`    | [progress-style](./progress-style.zh.md)       |
| `select.*`      | [select-style](./select-style.zh.md)           |
| `shortcuts.*`   | [shortcuts-style](./shortcuts-style.zh.md)     |
| `switch.*`      | [switch-style](./switch-style.zh.md)           |
| `table.*`       | [table-style](./table-style.zh.md)             |
| `tags.*`        | [tags-style](./tags-style.zh.md)               |
| `timepicker.*`  | [timepicker-style](./timepicker-style.zh.md)   |
| `wrapper.*`     | [wrapper-style](./wrapper-style.zh.md)         |
