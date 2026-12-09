<!-- VERSION: 2.0.0-beta.1 -->

# JAML® 格式参考

[English](jaml-format.md)

[toc]

JAML 对象是一个描述 UI 组件的普通 JSON 对象或 JavaScript 对象。解析器在运行时读取它，创建元素，接线响应式数据，并将其渲染到 DOM 中。

> **核心规则：** 元素参数不需要外层 `params` 包装。直接将它们作为顶层键与 JAML 控制键并列书写即可，解析器会自动区分。

---

## 最小结构

<a id="minimal-structure"></a>

`type` 是唯一必需的 JAML 控制键。`cap` 是直接写在顶层的元素参数。

```json
{
    "type": "button",
    "cap": "Click me"
}
```

在支持**代码拆分**的 `.mjs` 文件中，默认导出 JAML 对象：

```javascript
export default {
    type: 'button',
    cap: 'Click me'
};
```

---

### `type`

**类型：** `string`

要创建的元素类型，映射到已注册的 JAM-UI 元素。

```json
[{ "type": "button" }, { "type": "indicator" }]
```

通过复合类型选择元素的特化变体。

```json
[{ "type": "input-number" }, { "type": "button-cta" }]
```

---

## 将元素参数作为顶层键

<a id="element-params-as-top-level-keys"></a>

元素上的任意公开参数（getter/setter）都可以直接写成顶层 JAML 键。解析器会调用 `setParams()` 将它们路由到元素上。

```json jaml-playground
{
    "type": "input-number",
    "cap": "Amount",
    "placeholder": "Enter amount",
    "decimalPos": 2,
    "defaultValue": 233,
    "rules": { "min": 0, "max": 1000 },
    "valueKey": "amount"
}
```

无需 `params: { ... }` 包装。`cap`、`decimalPos`、`defaultValue`、`rules` 和 `valueKey` 等公开参数会直接应用。

编写结构化 UI JAML 时，如果节点在应用结构、内容组合或交互中承担稳定职责，请将 `stylize` 写为语义化的元素参数。使用 `app`、`header`、`main`、`panel`、`tile`、`section`、`form`、`group`、`field`、`actions`、`list` 和 `item` 等角色，以便当前主题自动生效。元素类型通常会提供由框架归属的 `element`、`container`、`wrapper`、`input`、`button`、`tag`、`card`、`popup` 和 `divider` 配置文件；参见 [主题 Stylize](../Theme/stylize.zh.md#large-scale-jaml-authoring)。

当相同元素与 `stylize` 角色需要当前主题中的备选样式时，使用原生的 `variant` 参数。请提供一个稳定、适合选择器使用的数字或描述性值来命名该备选变体。

```json
{ "type": "container", "stylize": "list", "variant": "legend" }
```

`variant` 会输出 `jam-variant` 属性供主题选择器匹配。`stylize: "list-legend"` 是上述示例的紧凑等价写法；参见 [主题样式变体](../Theme/theme.zh.md#theme-style-variants)。

如果你希望把元素专属参数与 JAML 控制键分组隔开，仍然可以使用 `params` 键——但这从来不是必需的。

---

**JavaScript 对象**

JAML 不限于 JSON。JavaScript 对象、函数、类实例和计算值都是合法的。

```javascript jaml-playground
export default {
    type: 'indicator',
    icon: '🕒',
    cap: 'Now',
    formatter: (v) => new Date(v).toLocaleString(),
    defaultValue: Date.now(),
    styles: [Styles.indicator.bigicon, Styles.hover.highlightcap]
};
```

---

### `jaml.res()` —— 惰性参数解析器

<a id="jamlres--lazy-param-resolver"></a>

默认情况下，JAML 对象中的普通函数值会被当作静态值原样传递给元素（例如 `formatter`、`defaultValue`）。`jaml.res()` 会将函数标记为**解析器**——它不会在解析阶段调用，而是延迟到参数实际应用到元素时再求值。

```typescript signature
jaml.res(fn: Function): Function & { __jam_resolve__: true }
```

当函数体依赖构建期尚不可用的运行时状态，或希望将开销较大的计算推迟到元素就绪时，请使用该方法。

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Created At',
    // Invoked at set-time, not at parse time
    defaultValue: jaml.res(() => new Date().toISOString())
};
```

> 在 JSON 中，可以省略 `jaml.res`，直接使用普通箭头函数字符串，例如 `'() => Date.now()'`。

---

> **JS 简写：** 用 JavaScript 编写 JAML 时，可以使用 `jaml.<type>()` 快捷构建器、用于自定义组件的 `jaml.register()`，以及 `jame` / `jamd` 全局对象。完整 API 参考见 [组件层](./component.zh.md)。

---

## JAML® 控制键

<a id="jaml-control-keys"></a>

这些键由组件层处理，不会传递给元素。解析器会将顶层键分别路由给组件（控制键）或内部元素（参数）。

> **绑定器：** 任何包含 `{{key}}` 的字符串值都是响应式绑定器——它会订阅 `vars`（或远程消息代理）中的对应键，并在值变化时重新求值。这是将数据接入 UI 的方式。完整的绑定器语法与消息代理系统见 [绑定器与消息通信](./binder.zh.md)。

```mermaid
flowchart LR
    JAML["JAML Object"] --> Parser{"Parser"}
    Parser -->|"Control Keys<br/>(components, vars, watchers, ...)"| cmpt["Component Wrapper"]
    Parser -->|"Element Params<br/>(cap, value, rules, color, ...)"| el["Internal Element"]
    cmpt -. "Manages" .-> el
```

---

### `vars`

**类型：** `Dictionary`

根级响应式数据存储（仅限 Model）。设置 `model.vars.key = value` 会向消息系统发布更新并刷新所有订阅者。编写在定义中的 `vars` 初始值可以包含绑定（包括嵌套对象/数组绑定），它们属于可执行定义的一部分。对于外部记录，请使用[运行时数据路径](./binder.zh.md#runtime-data-and-authored-definitions)，包括渲染前的初始填充。

> **注意：** 只要指定了 `vars` 或 `broker`，该 JAML 对象就会自动作为 **model** 创建。

当某些对象路径需要作为整体值发布和替换，而不应递归拍平为响应式叶子路径时，请使用模型级的 `fkpBlacklist: (string | RegExp)[]` 控制键。字符串条目匹配精确的点分路径；正则表达式可匹配一类路径族。

```javascript
export default {
    type: 'container',
    fkpBlacklist: ['settings.editor', /^payload\.raw(?:\.|$)/],
    vars: {
        settings: { editor: { tabSize: 4, wrap: true } },
        payload: { raw: { untouched: true } }
    }
};
```

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        score: 88,
        user: { name: 'Alice', role: 'admin' }
    },
    components: [
        {
            type: 'input',
            cap: 'User',
            value: '{{user.name}}',
            placeholder: 'Enter username'
        },
        {
            type: 'input',
            cap: 'Score',
            value: '{{score}}',
            placeholder: 'Enter score'
        }
    ]
};
```

---

### `props`

**类型：** `Dictionary`

组件作用域内的输入与自定义数据，可被子组件继承。对于本地声明的、且元素上尚不存在的每个键，JAML 会自动安装一个由 `this.props` 支撑的 getter/setter。因此，声明 `props: { payload: { id: 7 } }` 后，组件构建任务完成时即可直接访问 `element.payload`。

凡是过去仅为了挂载自定义数据或安装属性 getter/setter 而编写 `onafterbuild` 钩子的场景，都应改用这一声明式契约。它同时适用于普通元素和已注册的自定义组件（CC），不仅限于选择类控件。请将生命周期钩子保留给真正需要生命周期时机、副作用或清理逻辑的工作。

#### 属性绑定与时机

<a id="property-binding-and-timing"></a>

-   `onafterbuild` 在元素及其 `props` 访问器创建之后运行，但位于自动自定义属性桥接安装**之前**。在该组件钩子中请读取 `this.props.payload`；DOM 快捷属性 `this.element.payload` 此时不一定已经存在。这些桥接会在挂载前由其余构建任务完成安装。
-   元素已有的自有属性或继承属性受保护。如果 `cap`、`value`、`style` 或某个方法名已经存在，JAML 会保留原成员不变；自定义数据仍可通过 `this.props` 访问。当消费方需要直接元素属性时，请选择不冲突的名称。
-   prop 的 getter 仅用于暴露数据，它本身不会自动让任意消费方订阅变化。需要响应式 UI 更新时，请使用现有的[绑定生命周期](./binder.zh.md#binding-lifecycle)和监听器。

#### 值、读取与写入

<a id="values-reads-and-writes"></a>

| Prop 值类型  | 示例                                                             | 暴露属性行为                                                                   |
| ------------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 原始字面量   | `{ step: 2 }`                                                    | 普通存储值，未被冻结。赋值会改变后续读取结果，但本身不会发布响应式更新。       |
| 对象字面量   | `{ payload: { id: 7 } }`                                         | 自定义数据对象；对其做普通变更不会自动触发框架变更通知。                       |
| 单键绑定器   | `{ recordData: '{{record}}' }`                                   | 别名：读取时解析底层数据键，赋值时透写到该键。别名绑定复用目标键的响应式能力。 |
| 表达式绑定器 | `{ total: '{{price}} * {{quantity}}' }`                          | 读取暴露属性时基于当前源数据求值。对其赋值会替换该表达式，而不是执行逆向计算。 |
| 对象绑定器   | `{ payload: { id: '{{record.id}}', label: '{{record.name}}' } }` | 读取时解析内部嵌套绑定。请将结果视为派生数据；修改返回对象并不构成回写契约。   |

在更新后的开发运行时中，字面量 prop 的读取与写入遵循同一“最近声明组件”规则：子组件自己的声明优先；否则赋值会落到最近一个声明该 prop 的祖先组件。别名赋值仍会透写至其对应的数据键。较旧的 1.6.0 构建包在子组件声明同名字面量时可能错误地写入祖先组件；依赖此修复前请先核实消费方运行时版本。

在 [`noBinder`](./binder.zh.md#nobinder) 子树之外，props 属于定义期编写的声明：新赋值的 `{{key}}` 字符串可能成为别名。通过已有的定义期别名写入会直达对应数据键；处理外部记录请使用[运行时模型数据路径](./binder.zh.md#runtime-data-and-authored-definitions)。在禁用绑定器的子树内部，prop 值和隐式别名均保持字面量语义，包括继承而来的声明。

若要进行响应式编辑，请通过别名或所属的模型/共享状态 API 写入。[单记录别名](./component.zh.md#one-caller-owned-record-per-cc-instance)能够为嵌套写入和记录整体替换保留模型响应式能力。字面量或复合/计算对象结果不具备此类回写保证。拥有自身选择/对账契约的消费方仍遵循其自身契约。在 CC 中，请保留其内部 prop 名称并遵循[共享状态所有权模式](./component.zh.md#cc-state-ownership)。

下面示例中，`recordData` 和 `request` 会自动挂载在按钮上，无需属性描述符或构建钩子：

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Show record',
    vars: { record: { id: 7, name: 'Draft' } },
    props: {
        recordData: '{{record}}',
        request: {
            id: '{{record.id}}',
            label: "{{ 'Open ' + record.name }}"
        }
    },
    onclick() {
        nutmeg.info(this.request.label);
    }
};
```

对于自定义分组控件，`props.option` 正是这一机制的应用之一；参见[自定义分组控件](../JAM-UI/options.zh.md#custom-grouped-controls)。下面的 CC 示例通过具名 props 将公开输入与调用方的数据布局解耦。

```javascript jaml-playground
jaml.register('scoreCard', {
    type: 'card',
    components: [
        { type: 'label', icon: '👤', cap: '{{name}}' },
        { type: 'indicator', cap: 'Score', value: '{{points}}' },
        { type: 'progress', cap: 'Percentage', value: '{{pct}}' }
    ]
});

export default {
    type: 'container',
    vars: { data: { username: 'Alice', score: 80, maxScore: 100 } },
    components: [
        {
            type: 'scoreCard',
            props: {
                name: '{{data.username}}', // alias
                points: '{{data.score}}', // alias
                pct: '{{data.score}} / {{data.maxScore}} * 100' // binder expression
            }
        },
        { type: 'input', cap: 'Name', value: '{{data.username}}' },
        { type: 'input-number', cap: 'Score', value: '{{data.score}}' },
        { type: 'input-number', cap: 'Max', value: '{{data.maxScore}}' }
    ]
};
```

`{{name}}` 和 `{{points}}` 分别是 `data.username` 与 `data.score` 的别名。`{{pct}}` 则是派生表达式而非别名：当 `data.score` 或 `data.maxScore` 变化时，它会重新求值并更新进度条。

> **注意：** 原始值是静态的；单键占位符创建别名；绑定器表达式是响应式派生值。

#### 避免自引用别名

<a id="avoid-self-referencing-aliases"></a>

未限定作用域的 prop 别名会通过该组件可见的 props 进行解析，而不会自动跳过自身声明去查找同名的模型变量。因此，在普通容器上写 `props: { planDocument: '{{planDocument}}' }` 会指向它自己。在当前运行时中，即使模型里存在 `planDocument` 值，读取该 prop 或通过它解析绑定/监听器也可能导致调用栈溢出。继承该 prop 的后代同样会继承此循环引用。

请为本地 prop 起一个不同的名称，并在其消费方中统一使用该名称：

```javascript
// Fragment within a model that owns vars.planDocument:
const preview = {
    type: 'container',
    props: { planValue: '{{planDocument}}' },
    components: [{ type: 'label', cap: '{{planValue.text}}' }]
};
// Read this.props.planValue; bind descendants to {{planValue.text}}.
// A watcher on planValue resolves to the owning planDocument data key.
```

这种做法保留了别名的实时读取、响应式消费方以及回写能力；而把值复制到字面量 prop 属于另一种契约。务必保持别名链无环。仅仅把普通容器注册成 CC 并不会创建外层作用域查找，也不会让自引用别名变得安全。对于既有 CC，请保留其已发布的输入名称，并选择不冲突的调用方数据路径。拥有自身模型数据或显式限定消息代理/作用域绑定的组件遵循各自独立的所有权规则；修改 prop 名称不会切换所选模型。

---

### `components`

**类型：** `ComponentOption[]` 或返回 `ComponentOption[]` 的绑定器

子 JAML 对象数组。子组件按数组顺序渲染在父元素内部。

```json jaml-playground
{
    "type": "wrapper",
    "cap": "My Form",
    "components": [
        {
            "type": "input",
            "cap": "Name",
            "valueKey": "name",
            "placeholder": "Enter your name"
        },
        { "type": "button", "cap": "Submit", "submitURL": "/api/submit" }
    ]
}
```

> **注意：** `submitURL` 也可以是一个请求选项对象，用于控制请求方法和请求头。

#### 响应式子节点替换

<a id="reactive-child-replacement"></a>

`components` 也接受返回子 JAML 选项数组的绑定器，例如 `jaml.var('field.type', type => [...])`。应用替换列表时，原有子节点会被销毁、其框架绑定会被释放，随后在同一父节点下构建新子节点。返回 `[]` 可移除全部子节点。该机制会整体替换子列表，不会按 `id` 做子节点对账，也不会保留局部状态、焦点或元素引用。带键列表更新请使用 [`buildFor`](#buildfor)。

这适用于互斥的编辑器，避免非活动编辑器继续订阅同一个值。[`showIf`](#showif) 只会隐藏子节点，而 [`buildIf`](#buildif) 只会将其从 DOM 摘除而不销毁绑定。请将稳定的字段容器与模型保持在被替换区域之外，并让子列表绑定器只订阅结构判别键（如 `field.type`）；将所选编辑器的标题、选项、禁用状态和值分别绑定。如果把子列表绑定到整个字段对象或其值上，普通编辑过程就可能触发编辑器重建。

下面示例保留了一个带键字段，并在其中切换单一原生编辑器。直接的 `value` 绑定器通过循环别名提供双向写入。仅在需要独立的[表单/发布契约](#valuekey)且明确入站所有权时，才额外添加 `valueKey`。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { fields: [{ id: 'setting-1', type: 'string', value: '12' }] },
    components: [
        {
            type: 'button',
            cap: 'Text editor',
            onclick() {
                this.model.vars.fields[0].type = 'string';
            }
        },
        {
            type: 'button',
            cap: 'Number editor',
            onclick() {
                this.model.vars.fields[0].type = 'number';
            }
        },
        {
            type: 'button',
            cap: 'Remove editor',
            onclick() {
                this.model.vars.fields[0].type = 'none';
            }
        },
        {
            type: 'container',
            buildFor: 'field in fields',
            key: 'id',
            components: [
                {
                    type: 'container',
                    components: jaml.var('field.type', (type) => {
                        const inputType = type === 'string' ? 'input' : type === 'number' ? 'input-number' : null;
                        return inputType ? [{ type: inputType, cap: 'Value', value: '{{field.value}}' }] : [];
                    })
                }
            ]
        }
    ]
};
```

回调用于选择受信任、预先编写的 JAML 选项；外部字段数据应存放在模型中。替换遵循响应式更新时机，因此给判别键赋值并不是同步渲染屏障：在读取或聚焦新编辑器前需要等待其完成渲染。销毁遵循常规的[元素生命周期](../JAM-UI/JAM-UI.zh.md#lifecycle-hooks)；应用层自行发起的请求、订阅和其他外部工作仍需自行清理。被替换子树之外的模型数据会保留，而子节点自身持有的状态不会保留。

---

### `slot`

**类型：** `string`

将子元素分配到指定名称的插槽。JAM-UI 元素默认会自动落入父元素的默认插槽，因此通常很少需要显式指定。最常见的用法是 `"slot": "layer"`，将元素放入 `layer` 插槽，把父元素当作容器使用（常用于浮层、加载指示器和装饰层）。

```json
{ "type": "label", "slot": "layer", "cap": "Overlay text" }
```

其他常见插槽因元素而异：`icon`、`cap`、`label`、`extra`、`value`、`content`、`thead`、`option`。若省略，元素会进入默认插槽。

若要响应插槽分配变化，请参阅[具名插槽生命周期](../JAM-UI/JAM-UI.zh.md#named-slot-lifecycle)：`[name]slotchange`、`on[name]slotchange`、初始读取、捕获委托以及文本更新限制。

---

### `buildFor`

**类型：** `string`

按数据集合中的每一项渲染一次组件。语法为 `"(item, idx) in dataKey"`，遍历对象时也可写为 `"(item, idx, key) in dataKey"`。循环变量名会作为响应式 props 在子作用域中可用。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { colors: ['red', 'green', 'blue'] },
    components: [
        {
            type: 'wrapper',
            components: [
                {
                    buildFor: '(color, idx) in colors',
                    type: 'badge',
                    cap: '{{idx}}',
                    content: '{{color}}',
                    color: '{{color}}'
                }
            ]
        },
        {
            type: 'button',
            cap: 'Add Color',
            onclick: function () {
                const newColors = ['purple', 'orange', 'cyan', 'pink'];
                this.model.vars.colors.push(newColors[Math.floor(Math.random() * newColors.length)]);
            }
        }
    ]
};
```

**`key` —— 数组的唯一项标识符：**

配合 `key` 声明每个数组项的唯一标识方式。`key` 接受属性名字符串、绑定器表达式（`"{{item.id}}"`）或函数 `(item) => string`。定义 `key` 后，底层数组除了按索引访问外，还支持**按键访问**。各项按键而非位置进行匹配，从而在插入、删除和重排时只更新最少数量的组件。

**包含路径语法的键：** 循环键会参与绑定路径拼接。点号和方括号会被解析为路径语法，而非字面标识。诸如 `file:src/app.mjs` 或 `JSON.stringify([sessionId, rowId])` 这样的原始键可能导致生成行的循环 props 为 `undefined`，进而使后代的标题和属性空白。请使用稳定、唯一且路径安全的键；对任意外部标识可采用下面的配方进行编码。原始标识符仍保留在数据项中供应用操作使用；键函数可以在不改动原始数据的前提下完成编码。

对于任意字符串 ID（包括未配对的 UTF-16 代理项），将每个码元编码为固定 4 位十六进制数字，并加上非数字前缀：

```javascript
key: (item) =>
    `row:${String(item.id)
        .split('')
        .map((unit) => unit.charCodeAt(0).toString(16).padStart(4, '0'))
        .join('')}`;
```

这里刻意使用 `split('')` 遍历 UTF-16 码元。请勿在保留 `charCodeAt(0)` 的情况下将其改为展开语法或 `Array.from`：后两者按码点遍历，会丢弃代理对的第二个码元。定宽编码能保证不同字符串始终保持区分，包括空字符串、百分号、点号以及未配对代理项。ID 在集合内仍须唯一；该配方不区分 `String(...)` 结果相同的非字符串值。

更简短的 `row:` 前缀加 `encodeURIComponent(item.id).replace(/\./g, '%2E')` 仅适用于格式规范的 Unicode 字符串。`encodeURIComponent` 遇到未配对代理项会抛出异常，且默认不会转义点号。当必须精确保留外部标识时，切勿对无效代理项进行规范化或替换。

对同一集合的所有消费方（包括显式 `keyMap`，如有）都应一致应用同一个键构造器。当过滤或重排需要稳定项标识时，不要拿数组位置凑数。

嵌套循环仍然按其 `buildFor` 中指定的名称寻址集合：`row in rows` 读取根级 `rows`，而 `row in visit.rows` 读取当前 `visit` 记录下的 `rows`。对于共享集合，请在填充模型数据前先在所属模型的 `keyMap` 中声明其稳定的键构造器。这也兼容较旧运行时（当根集合循环嵌套在另一循环内时，旧运行时可能无法自动推断其键）。请在该映射和每个消费方中使用同一键函数；在集合已存在后再补充键声明不会重新为已存数据建键。

> **键/索引冲突：** 纯数字键不得落入数组的有效索引范围内。例如对于 10 个元素的数组（索引 `0`–`9`），值为 `"5"` 的键会静默解析为索引 5，而非对应键的元素。

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        users: [
            { id: 'u-1', name: 'Alice' },
            { id: 'u-2', name: 'Bob' },
            { id: 'u-3', name: 'Carol' }
        ]
    },
    components: [
        {
            buildFor: '(user, idx) in users',
            key: 'id',
            type: 'badge',
            cap: '{{user.name}}'
        }
    ]
};
```

当唯一值需要计算得出时，`key` 也可以是函数或绑定器表达式：

```javascript
// property name (shorthand)
key: 'id';

// binder expression
key: '{{item.country}}-{{item.year}}';

// function
key: (item) => `${item.country}-${item.year}`;
```

**`keyMap` —— `buildFor` 循环的自动键继承：**

在根组件（model）上设置 `keyMap` 后，子级 `buildFor` 循环会自动继承对应的键构造器，无需在每个元素上重复显式声明 `key`：

```javascript jaml-playground
export default {
    type: 'wrapper',
    keyMap: {
        users: 'id' // every "users" loop uses "id" as the key
    },
    vars: {
        users: [
            { id: 'a', name: 'Alice' },
            { id: 'b', name: 'Bob' }
        ]
    },
    components: [
        {
            buildFor: 'user in users', // no explicit 'key' — inherits 'id' from keyMap
            type: 'badge',
            cap: '{{user.name}}'
        }
    ]
};
```

`keyMap` 的条目可以是属性名字符串、函数 `(item) => key`，或用于匹配多种循环名称模式的 `RegExp` 键。`keyMap` 通过 `BaseComponent.keyMap` 访问——这是一个在任意子组件上都会解析到根组件映射的 getter。

**`jaml.bunch()` —— JS 优先的循环构建器：**

`jaml.bunch(loopTarget, builder)` 是 `buildFor` 的编程式等价形式。你不必写声明式字符串和嵌套组件对象，而是编写一个构建函数，为每一项接收 `(item, idx, key)` 并返回组件选项。当组件结构高度动态或复杂、用静态对象模板难以表达时，请使用此方法。

```typescript signature
// Signature
jaml.bunch(loopTarget: string, builder: (item, idx, key) => ComponentOption)
jaml.bunch(loopTarget: string, dedupeKey: string, builder: (item, idx, key) => ComponentOption)
```

```javascript jaml-playground
jaml.register('countryGrid', {
    type: 'wrapper',
    components: [
        jaml.bunch('indis', (item, idx) => ({
            type: 'indicator-number',
            cap: item.label,
            value: item.value,
            color: 'random'
        }))
    ]
});

export default {
    type: 'container',
    vars: {
        data: [
            { label: 'Revenue', value: 12000 },
            { label: 'Cost', value: 8500 },
            { label: 'Profit', value: 3500 }
        ]
    },
    components: [
        {
            type: 'countryGrid',
            props: { indis: '{{data}}' }
        },
        {
            type: 'button',
            cap: 'Add Item',
            onclick: function () {
                this.model.vars.data.push({
                    label: 'Extra',
                    value: Math.floor(Math.random() * 5000)
                });
            }
        }
    ]
};
```

可以传入可选的第二个参数 `key` 字符串来指定唯一项标识符——与 `buildFor` 上的 `key` 选项等价，同样适用前述的键/索引冲突规则：

```javascript
jaml.bunch('items', 'id', (item) => ({ type: 'card', cap: item.name }));
```

---

### 参数后缀 —— `[key][Suffix]`

<a id="param-suffixes--keysuffix"></a>

任何以已注册后缀结尾的元素参数键都会被 `SuffixRegistry` 拦截。后缀会被剥离，原始值在设置到元素之前先经由该后缀的处理器函数处理。

**内置后缀：`url`** —— 从远程 URL 加载参数值，并将响应直接设为该参数的值。适用于所有参数：`dataUrl`、`capURL`、`valueURL`、`iconURL`、`varsURL` 等。

通过 `jaml.registerSuffix(key, processor)` **注册自定义后缀**：

```javascript
// Register a custom suffix that transforms a value before setting
jaml.registerSuffix('ff', (el, key, value) => {
    // el: the element
    // key: the param name with suffix stripped (e.g. 'value' from 'valueff')
    // value: the raw value assigned to the suffixed key
    const result = (value.s * 20 + value.b) / 10000;
    jam.setParam(el, key, result);
});
```

注册完成后，任何以 `ff` 结尾的参数都会触发该处理器：

```javascript
{
  type: 'indicator',
  cap: 'FF Index',
  valueff: { s: '{{salary}}', b: '{{balance}}' }  // → processor runs, sets 'value'
}
```

关于请求所有权、选项对象刷新及条件请求共享，请参阅[状态与数据组合](state-and-data.zh.md#private-runtime-data)。

**响应式获取：** 与 `vars` 一样，URL 值可以包含绑定器（`{{key}}`）。当引用的变量发生变化时，系统会自动使用新值重新请求该 URL，并更新元素。

```json
{
    "type": "select",
    "cap": "City",
    "dataURL": "/api/cities?country={{countryId}}"
}
```

**特例 —— `paramsURL`：** 响应会被视为完整的参数对象并整体应用到元素上——等价于数据到达时调用 `setParams(response)`。

```json
{
    "type": "select",
    "cap": "Country",
    "dataURL": "/api/countries"
}
```

```json
{
    "type": "indicator",
    "capURL": "/api/config/title",
    "valueURL": "/api/stats/revenue"
}
```

```json
{
    "type": "input",
    "placeholder": "Enter your email",
    "paramsURL": "/api/form-config/email-field"
}
```

#### 使用 varsURL 加载模型字段

<a id="load-model-fields-with-varsurl"></a>

从远程 URL 加载模型数据。响应对象中的每个键都会通过 `vars` 赋值并发布；响应中未包含的已有键保持不变。传入的对象值键会替换该键本身的值，而不是替换整个模型字典。当同一定义中同时存在 `vars` 和顶层 `varsURL` 时，`vars` 优先生效。如需将本地默认值与远程值结合使用，请在 `vars` 内部使用逐变量的 URL。

```json
{
    "type": "container",
    "varsURL": "/api/dashboard-data",
    "components": [{ "type": "indicator", "cap": "Revenue", "value": "{{revenue}}" }]
}
```

#### 获取单个模型变量

<a id="fetch-individual-model-variables"></a>

在 `vars` 内部的顶层名称后追加 `URL` 即可单独获取该变量，需提供非空 URL。例如，`vars: { userURL: '/api/user' }` 会请求该 URL 并将完整响应赋值给 `vars.user`。多个带后缀的键会彼此独立加载，并可与普通的[本地控件默认值](state-and-data.zh.md#local-defaults-and-separately-fetched-model-data)并存。

这些 URL 中同样可以使用 `{{key}}` 绑定器语法——当引用的绑定器键变化时，数据会自动重新获取。（注意不要引用它自身将要填充的键，以免造成死循环！）

此集成要求 `/api/users/:id` 返回包含 `name` 字段的对象。

```javascript
export default {
    type: 'container',
    vars: {
        userId: 123,
        // The object returned by this URL becomes the reactive 'user' variable.
        // Whenever userId changes, the user data will be automatically re-fetched.
        userURL: '/api/users/{{userId}}'
    },
    components: [{ type: 'indicator', cap: 'User Name', value: '{{user.name}}' }]
};
```

URL 值也可以是一个**请求选项对象**，用于控制请求方法、请求头、轮询间隔、模拟回退等：

此集成要求 `/api/users` 和 `mock/users.json` 返回 `{ list: [...] }`。

```javascript
export default {
    type: 'table',
    dataURL: {
        url: '/api/users',
        method: 'POST',
        data: { page: 1, size: 20 },
        headers: { 'X-Token': 'abc' },
        debounce: 300, // debounce rapid re-triggers
        cacheTime: 5000, // retain a compatible shared request promise after completion
        transform: (res) => res.list,
        mock: 'mock/users.json', // fallback on 404
        onerror(err) {
            nutmeg.error('Failed to load users');
        }
    }
};
```

对于 `[key]URL` 请求，请保留默认成功回调以自动填充目标。提供 `onsuccess` 会替换自动赋值逻辑；若只需转换数据同时保留自动投递，请使用 `transform`。参见[请求回调与错误处理](../Plugins/request.zh.md)。

**请求选项字段：**

| 字段        | 类型               | 说明                                                                                                                    |
| ----------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `url`       | `string`           | 请求 URL                                                                                                                |
| `method`    | `MethodType`       | HTTP 方法：`'GET'`（默认）、`'POST'`、`'PUT'`、`'DELETE'` 等                                                            |
| `data`      | `any`              | 请求体或查询参数                                                                                                        |
| `headers`   | `Dictionary`       | 附加 HTTP 请求头                                                                                                        |
| `transform` | `(data) => any`    | 在应用到参数前转换响应数据                                                                                              |
| `onsuccess` | `(data) => void`   | 替换自动参数赋值；回调需自行完成结果投递                                                                                |
| `onerror`   | `(err) => void`    | 出错时调用                                                                                                              |
| `onaborted` | `() => void`       | 请求被中止时调用                                                                                                        |
| `interval`  | `number`           | 轮询间隔（毫秒）。设置该项时 `cacheTime` 会强制设为 `0`                                                                 |
| `debounce`  | `number`           | 发送前的防抖延迟（毫秒）                                                                                                |
| `cacheTime` | `number`           | 请求完成后共享 Promise 的保留时长（默认：400ms）；参见[共享限制](state-and-data.zh.md#request-sharing-and-cache-limits) |
| `mock`      | `string \| object` | 遇到 404 或网络错误时回退使用的模拟 URL 或对象                                                                          |
| `useForm`   | `boolean`          | 将 `data` 序列化为 `FormData`（自动将方法设为 `POST`）                                                                  |
| `urls`      | `array`            | 并行请求；批处理 `transform` 按位置参数接收各请求结果                                                                   |

---

### `ref`

**类型：** `string`

为当前组件命名，以便在任意元素钩子中通过 `this.model.ref.myName` 或 `this.model.ref('myName')` 获取该组件。

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'input',
            cap: 'Search',
            ref: 'searchInput',
            placeholder: 'Enter keyword here'
        },
        {
            type: 'button',
            cap: 'Focus',
            onclick: function () {
                // this.model = root model, accessible from any element hook
                this.model.ref.searchInput.focus();
            }
        }
    ]
};
```

> **注意：**
>
> 1. `ref` 会先在组件自身的子节点中查找，再从根模型查找。
> 2. 你也可以在任意元素钩子中使用 `this.ref` 访问所属组件的 ref 映射。
> 3. 如果未指定 `ref`，也可以通过元素的 `cap` 引用特定元素。

---

### `share` / `shared`

**类型：** `boolean`

将组件标记为共享，使后代元素能够通过 `this.shared` 访问其属性——这是一个向上查找的代理，会定位最近的 `share: true` 祖先组件。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { dark: false },
    components: [
        {
            type: 'wrapper',
            cap: 'Theme Controller',
            share: true,
            components: [
                { type: 'switch', cap: 'Dark Mode', value: '{{dark}}' },
                { type: 'indicator', cap: 'Current Theme', value: '{{dark ? "Dark" : "Light"}}' },
                {
                    type: 'button',
                    cap: 'Log Shared',
                    onclick() {
                        const _shared = this.shared();
                        nutmeg.info(`Shared cap: ${_shared.cap}`);
                    }
                }
            ]
        }
    ]
};
```

按钮位于共享 wrapper 内部；兄弟节点无法通过祖先查找发现该 wrapper。

`this.shared` 代理也支持直接属性访问——读取 `this.shared.someProp` 会沿树向上查找拥有 `someProp` 的共享元素并返回其当前值；对属性赋值则会回写到该共享元素。共享祖先上定义的方法可通过 `this.shared.methods` 访问，因此后代可以调用 `this.shared.methods.methodName()`。不冲突的方法名也会直接安装，仍可通过 `this.shared.methodName()` 调用。

---

### `showIf`

**类型：** `binder`

响应式可见性切换。为 `false` 时通过 `setHide()`（CSS `display: none` / `jam-hide`）隐藏元素。元素仍保留在 DOM 中——所有绑定器、监听器和状态均保持完好。支持使用绑定器语法（`{{key}}`）进行响应式切换。

显示操作可能会被延迟，以保持隐藏/显示动画的执行顺序。在更新后的开发运行时中，待执行的显示请求会遵循最新的可见性指令：它不会撤销之后发出的隐藏操作，不会在组件销毁后运行，也不会作用于替换后的元素。这约束的是可见性意图，而非动画完成时机或必然可测量的几何尺寸。DOM 摘除仍由 [`buildIf`](#buildif) 负责。较旧的 1.6.0 构建包可能缺少这些生命周期检查，请核实消费方运行时版本。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { isAdmin: false },
    components: [
        { type: 'switch', cap: 'Is Admin', valueKey: 'isAdmin' },
        {
            type: 'label',
            cap: 'Admin Panel (Only visible to admins)',
            showIf: '{{isAdmin}}'
        }
    ]
};
```

> **静态与响应式对比：** 静态可见性控制请使用 `show: true | false`，响应式切换请使用 `showIf`。如需将元素从 DOM 中物理移除（但不销毁），请使用 [`buildIf`](#buildif)。

---

### `buildIf`

**类型：** `binder`

响应式 DOM 存在性切换。为 `false` 时调用 `removeSelf()`——元素会从 DOM 中移除，但**不会被销毁**：它仍完整保留在内存中，所有绑定器、监听器和状态均完好无损。当值变为 `true` 时，元素通过 `rerender()` 重新挂载回容器。支持使用绑定器语法（`{{key}}`）进行响应式切换。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { debugMode: false },
    components: [
        { type: 'switch', cap: 'Debug Mode', valueKey: 'debugMode' },
        {
            type: 'indicator',
            cap: 'Debug Info',
            buildIf: '{{debugMode}}',
            value: 'DebugMode is true'
        }
    ]
};
```

> **静态与响应式对比：** 静态控制请使用 `build: true | false`，响应式切换请使用 `buildIf`。与用 CSS 隐藏（元素仍留在 DOM 中）的 [`showIf`](#showif) 不同，`buildIf` 会将元素从 DOM 中物理移除。两者都不会销毁元素对象或其绑定器。当非活动分支必须释放它们时，请使用[响应式子节点替换](#reactive-child-replacement)。

---

### `valueKey`

**类型：** `string`

`valueKey` 为字段命名并将组件接入消息系统：

| 职责     | 行为                                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 表单收集 | `model.getFormData()`、`submit()` 和 `msgFormat` 会在此键下收集元素的当前值。无效字段会导致收集失败；`null`/`undefined` 值会被忽略。 |
| 消息发布 | 由控件发起的值变更会通过所选消息代理发布到该键。由模型驱动的更新会保留其来源标记，不会自动经由每个已绑定键重复发布。                 |
| 默认订阅 | 省略 `valueWatcher` 时，其默认值即为 `valueKey`，因此发往该键的消息也会更新控件。                                                    |

`valueKey` 支持 `@broker` 后缀，以便通过不同的消息代理进行发布和订阅：

```json
{
    "type": "input-color",
    "cap": "Accent Color",
    "valueKey": "jam-accolor@milo"
}
```

即使该键存在于模型 `vars` 中，发布依然经由消息系统进行；不存在绕过消息代理的直接 `vars` 短路路径。

单变量 `value` 绑定器本身已提供双向编辑。当字段还需要表单收集或消息发布时，可将其与 `valueKey` 结合使用。使用相同键会造成消息接线重复；使用不同键则默认引入第二个入站数据源。外部更新后，这两个存储键不保证保持同步，且不一致的初始值可能竞相初始化控件。

当绑定的变量是唯一入站所有者时，请使用 `valueWatcher: ''` 显式关闭 `valueKey` 的快捷订阅：

```javascript jaml-playground
export default {
    type: 'container',
    vars: { quantity: 2 },
    components: [
        {
            type: 'input-number',
            cap: 'Quantity',
            value: '{{quantity}}',
            valueKey: 'qty',
            valueWatcher: ''
        }
    ]
};
```

此处，由 `quantity` 驱动输入框，用户编辑会更新 `quantity` 并发布 `qty`，`model.getFormData()` 收集 `{ qty: currentInputValue }`。发往 `qty` 的消息不会驱动该输入框。表单收集读取的是元素本身，而非可能已过期的存储值 `qty`。如果另外提供非空 `valueWatcher`，则是有意将该键作为与绑定器并列的入站来源。参见[监听器行为](binder.zh.md#valuewatcher--statewatcher--datawatcher)。

---

### `usage`

**类型：** `string`

应用已注册的 `usage`，可选附带参数。内置操作包括：

| 值           | 效果                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `"reset"`    | 调用 `model.resetAll()` —— 将所有输入控件重置为 `defaultValue`                                                                              |
| `"clear"`    | 调用 `model.clearAll()` —— 将所有输入控件清空为 `null`                                                                                      |
| `"cancel"`   | 关闭最近的 `.jam-closable` 祖先元素                                                                                                         |
| `"option"`   | 让自定义子元素参与直接父级的选择组；通过 `props.option` 提供其数据。参见[自定义分组控件](../JAM-UI/options.zh.md#custom-grouped-controls)。 |
| `"checkAll"` | 为直接父级的复选框组添加全选控件；委托给外层的 options 元素。                                                                               |

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Form',
    styles: ['layout.autoalign'],
    components: [
        {
            type: 'input',
            cap: 'Name',
            defaultValue: 'John Doe',
            placeholder: 'Enter your name'
        },
        {
            type: 'input',
            cap: 'Email',
            defaultValue: 'johndoe@example.com',
            placeholder: 'Enter your email'
        },
        {
            type: 'wrapper',
            components: [
                { type: 'button', cap: 'Reset', usage: 'reset' },
                { type: 'button', cap: 'Clear', usage: 'clear' },
                { type: 'button', cap: 'Cancel', usage: 'cancel' },
                { type: 'button-cta', cap: 'Submit' }
            ]
        }
    ]
};
```

> **`"reset"` 需要 `defaultValue`：** `model.resetAll()` 仅会恢复设置了 `defaultValue` 的输入控件。如果表单包含 Reset 按钮，每个输入控件都需要设置 `defaultValue`。
>
> `usage` 由注册表支撑——可通过 `jaml.registerUsage()` 注册自定义 `usage`。详情参见[组件层](./component.zh.md#custom-components-cc)。

已注册的 `usage` 可以自行提供 `type`，从而允许调用方省略它。当存在 `usage` 时，语言服务器会跳过类型校验。表格单元格常用的 `usage` 包括 `toggleRowDetail(Expand,Fold)`、`toggleRowCheck(button)`、`toggleRowCheck(checkbox)`、`toggleRowChildren` 和 `toggleRowChildrenIcon`，它们作用于各自所在的表格行。

---

### `methods`

**类型：** `{ [name: string]: Function | string }`

将自定义方法编译并绑定到构建后的元素上，通过 `element.methods` 暴露。当方法名与元素现有成员不冲突时，也会直接安装为 `element.methodName()`。

```javascript jaml-playground
export default {
    type: 'label',
    cap: 'hello, jaml!',
    styles: ['text.mono'],
    methods: {
        toggleCase() {
            if (/[A-Z]/.test(this.cap)) {
                this.cap = this.cap.toLowerCase();
            } else {
                this.cap = this.cap.toUpperCase();
            }
        }
    },
    onmouseover() {
        this.methods.toggleCase();
    },
    onmouseout() {
        this.methods.toggleCase();
    }
};
```

---

### `timers`

**类型：** `Array<{ callback: Function, interval: number, fixedRate?: boolean, alignToInterval?: boolean }>`

在元素挂载时启动周期定时器。元素销毁时定时器会自动清理。在定时器回调中，`this` 指向**元素**。

```javascript jaml-playground
export default {
    type: 'indicator',
    cap: 'Time',
    timers: [
        {
            interval: 1000,
            callback: function () {
                // this = the indicator element
                this.value = new Date().toLocaleTimeString();
            }
        }
    ]
};
```

---

### `on`

**类型：** `{ [eventName: string]: Function }`

一次性绑定多个事件监听器。在所有元素事件回调中，`this` 指向**元素**；使用 `this.model` 访问根 Model，使用 `this.cmpt` 访问直接所属的组件。

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'Search',
    placeholder: 'Enter keywords',
    on: {
        valuechange: function (e) {
            // this = the input element
            nutmeg.info('Search keywords: ' + (this.value || 'empty'), {
                id: 'search'
            });
        },
        mount: function () {
            // this.model = root Model
            // this.cmpt  = component that built this element
            nutmeg.orange(`mounted, model:${this.model.id}`, { id: 'search' });
        }
    }
};
```

单个公开的 `on*` 钩子（`onclick`、`onvaluechange`、`onmount` 等）也可以直接写成顶层键。钩子参数可能与事件监听器参数不同；插槽钩子与事件的区别参见[具名插槽生命周期](../JAM-UI/JAM-UI.zh.md#named-slot-lifecycle)。

**`once` —— 一次性事件处理器：** 用法与 `on` 完全一致，但每个处理器在首次触发后都会自动取消订阅。

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Click once',
    once: {
        click: function () {
            nutmeg.info('This fires only once!');
        }
    }
};
```

---

### `style`

**类型：** `string | Dictionary`

直接应用到元素上的原生内联 CSS。可以使用 CSS 声明字符串，或使用驼峰属性名的字典。两种形式在应用声明之前都会执行属性感知的令牌替换，因此诸如 `padding: 'xs'` 和 `color: 'subtle'` 这类值会依据当前元素的活动令牌解析。`style` 不会解析 JAML 样式路径；这类样式请使用复数形式参数 `styles`。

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
                fontWeight: 600,
                padding: 'xs',
                color: 'subtle'
            }
        }
    ]
};
```

同一属性上，内联声明的优先级高于作用域状态规则；当基础值需要状态覆盖时，参见[状态覆盖与 `method:rule`](../Styles/common/css.zh.md#state-overrides-and-methodrule)。

### `styles`

**类型：** `StyleOption[]`

按顺序应用到元素上的样式描述符数组。在 JSON 中，使用针对全局 `Styles` 对象解析的字符串路径数组。在 JavaScript 中，该数组还可以包含样式构建器引用或返回结果、函数以及 `IStyle` 值。字符串路径中的前导 `Styles.` 前缀可省略。原生 CSS 字典应放在单数 `style` 参数中，而不是 `styles`。

**在 JSON 中** —— 带可选参数的字符串路径：

```json jaml-playground
{
    "type": "indicator",
    "cap": "bigicon",
    "value": 42,
    "icon": "🪐",
    "styles": ["hover.highlightcap", "with(layer)", "layer.scroller.bubbles(scroll:true;sizeRange:[16,32];alphaRange:[0,0.5];blurRange:[0,5];duration:32000)", "layer.scroller.bubbles(scroll:true;sizeRange:[32,48];alphaRange:[0,0.35];blurRange:[5,10];duration:16000)", "layer.scroller.bubbles(scroll:true;sizeRange:[48,64];alphaRange:[0,0.25];blurRange:[10,20];countRange:[5,10],duration:8000)"]
}
```

**在 JavaScript（`.mjs`）中** —— 来自全局 `Styles` 的样式构建器：

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Styled',
    styles: [
        Styles.hover.brighter({ b: 1.05 }), // with args — call the builder
        Styles.hover.withbg, // no args — pass the builder reference directly
        Styles.animation.entry.frombottom({ delay: 100, easing: 'bouncing' })
    ]
};
```

**两种参数写法：**

-   **内联样式字符串：** `"path.to.style(key1:val1;key2:val2)"` —— 以分号分隔，类似内联 CSS。传入数组参数时，请使用数字字面量 `[1,2,3]` 或带引号的字符串 `["a","b","c"]`；方括号内的裸词会被当作 JavaScript 标识符。遇到复杂值或包含分隔符的值时，请改用 JavaScript 工厂调用。
-   **字面量对象字符串：** `"path.to.style({key1:\"val1\", key2:\"val2\"})"` —— 以字符串形式书写的 JavaScript 对象字面量（运行时解析）。
-   **在 JS 中：** `Styles.path.to.style({ key1: 'val1' })` —— 真正的 JS 对象，具备完整类型安全。

完整参考见[样式](../Styles/styles.zh.md)。

**作用域样式变体：** `childStyles`、`descStyles`、`optionStyles`、`[name]Styles`、`globalStyles` 和 `stateStyles` 用于相对元素应用样式。目标范围、值形式与选择器模式见[作用域样式参数](../Styles/styles.zh.md#scoped-style-params)。

---

### `plugins`

**类型：** `PluginOption[]`

元素挂载时按顺序应用的插件描述符数组。每一项可以是插件名称字符串、完整插件对象，或内置插件的引用。

完整列表见[插件](../Plugins/plugins.zh.md)。

```json jaml-playground
{
    "type": "container",
    "plugins": ["shortcut.search(selector:.jam-option)"],
    "components": [
        {
            "type": "label",
            "cap": "Which scientist proposed the following theory?"
        },
        {
            "type": "radio",
            "cap": "The laws of physics are the same for all non-accelerating observers.",
            "styles": ["label.atTop", "options.vertical"],
            "data": [
                { "name": "Albert Einstein", "value": "special_relativity" },
                { "name": "Isaac Newton", "value": "classical_mechanics" },
                { "name": "Niels Bohr", "value": "quantum_model" },
                { "name": "Marie Curie", "value": "radioactivity" }
            ]
        }
    ]
}
```

---

### `cta` / `submitURL`

**类型：** `boolean` / `string`

`cta: true` 为元素添加 `jam-cta` 类。`submitURL` 会在点击时从 `getFormData()` 收集表单数据并 POST 到指定 URL。

**提交内容：** 每个设置了 `valueKey` 的后代组件都会贡献其当前值，提交请求体是以 `valueKey` 为键的扁平 JSON 对象。

```javascript jaml-playground
export default {
    type: 'wrapper',
    styles: ['layout.autoalign'],
    cap: 'New User',
    components: [
        {
            type: 'input',
            cap: 'Name',
            valueKey: 'name',
            placeholder: 'Enter name',
            rules: { required: true }
        },
        {
            type: 'input',
            cap: 'Email',
            valueKey: 'email',
            placeholder: 'Enter email',
            rules: { required: true, pattern: '^[^@]+@[^@]+\\.[^@]+$' }
        },
        {
            type: 'input-number',
            cap: 'Age',
            valueKey: 'age',
            placeholder: 'Enter age',
            rules: { min: 18, max: 99 }
        },
        {
            type: 'select',
            cap: 'Role',
            valueKey: 'role',
            defaultValue: 'user',
            data: [
                { name: 'Admin', value: 'admin' },
                { name: 'User', value: 'user' }
            ]
        },
        {
            type: 'wrapper',
            styles: ['size.fullwidth', 'wrapper.buttonwrapper'],
            components: [
                {
                    type: 'button-cta',
                    cap: 'Create Account',
                    submitURL: '/api/users'
                    // Submits: { name: "Alice", email: "alice@example.com", age: 25, role: "admin" }
                },
                { type: 'button', cap: 'cancel', usage: 'cancel' }
            ]
        }
    ]
};
```

发送到 `/api/users` 的请求体为：

```json
{
    "name": "Alice",
    "email": "alice@example.com",
    "age": 25,
    "role": "admin"
}
```

提交前会先执行校验（`rules`）。若任意字段无效，则不会发送请求，且未通过校验的字段会显示错误状态。

---

### `msgFormat`

**类型：** `{ msgKey: string, valueKeys?: string[] }`

点击时将收集到的表单数据广播到指定消息键。详情参见[绑定器与消息通信](./binder.zh.md#msgformat)。

---

### 组件生命周期钩子

<a id="component-lifecycle-hooks"></a>

**类型：** `Function`

为组件的内部生命周期挂载回调。注意，在这些钩子中 `this` 指向 **Component / Model**，而非底层 DOM 元素。

-   `onbeforebuild`：在组件元素创建之前调用。
-   `onafterbuild`：在组件元素创建完成且便捷访问属性（`cmpt`、`model`、`props`、`vars`、`shared` 等）安装完毕后立即调用，此时尚未应用参数、挂载到 DOM 或构建子节点。来自 [`props`](#props) 的自动自定义属性桥接会由后续构建任务安装；在此钩子中请使用 `this.props.key`，不要假定 `this.element.key` 已存在。
-   `onbeforerender`：在组件即将挂载到 DOM 之前调用。
-   `onafterrender`：在当前渲染完成其同步工作与请求的挂载动作后收尾。通常按队列异步调度；在同步模式下则紧跟在组件自身的挂载步骤之后运行（此时父节点本身可能尚未接入文档）。更新后的运行时会跳过过期或已销毁的渲染。它不会等待 Promise 类型的绑定、远程数据、防抖更新、延迟子节点、布局/绘制或动画完成，也不保证元素几何尺寸非零。参见[绑定生命周期与运行时兼容性](./binder.zh.md#binding-lifecycle)以及 [`jam.basicallyStable`](../utils.zh.md#jambasicallystableel) 的限制。

```javascript jaml-playground
export default {
    type: 'label',
    cap: 'Lifecycle Demo',
    onbeforebuild: function (option) {
        // this = the Component building this container
        nutmeg.blue('1. Before build');
    },
    onafterbuild: function () {
        // this = the Component
        nutmeg.orange('2. After build');
    },
    onbeforerender: function () {
        // this = the Component
        nutmeg.violet('3. Before render');
    },
    onafterrender: function () {
        // this = the Component
        nutmeg.green('4. Current component render completed');
    }
};
```

---

### `watchers`

**类型：** `Watcher[] | { [key: string]: Function }`

订阅响应式数据键的变化。支持多键监听、跨消息代理键（`key@broker`）、防抖以及一次性模式。在监听器回调内部，`this` 指向**元素**。完整参考见[绑定器与消息通信](./binder.zh.md#watchers)。

---

### `valueWatcher` / `stateWatcher` / `dataWatcher`

**类型：** `string`

快捷监听器：当对应键变化时自动设置元素的 `value`、`state` 或 `data`。支持 `key@broker` 语法。参见[绑定器与消息通信](./binder.zh.md#valuewatcher--statewatcher--datawatcher)。

---

### `broker`

**类型：** `string | IBroker`

为当前模型绑定一个具名消息代理以共享响应式状态。内置消息代理包括 `mango`（内存）、`milo`（LocalStorage）、`miso`（SessionStorage）、`mayo`（PostMessage）。支持通过 `scopeBroker` 与 `@scope` 使用作用域消息代理。完整参考见[绑定器与消息通信](./binder.zh.md#brokers)。

---

### `noBinder`

**类型：** `boolean`

禁用当前组件及其后代的绑定器解析，包括隐式 prop 别名。后代设置 `false` 不会重新启用它。受信任的回调与其他参数处理仍会正常运行；这并不是可执行代码沙箱。完整契约与运行时兼容性见 [`noBinder`](./binder.zh.md#nobinder)。

---

## `this` 上下文参考

<a id="this-context-reference"></a>

`this` 的指向取决于回调编写的位置：

| 位置                                                                    | `this`                | 说明                     |
| ----------------------------------------------------------------------- | --------------------- | ------------------------ |
| `onbeforebuild`、`onafterbuild`、`onbeforerender`、`onafterrender`      | **Component / Model** | 组件级生命周期钩子       |
| `watchers` 回调（位于 model/root 上）                                   | **Element**           | 监听器回调在元素上调用   |
| 元素钩子（`onclick`、`onvaluechange`、`onmount`、`timers.callback` 等） | **Element**           | 触发该钩子的 JAM-UI 元素 |

元素上的便捷属性访问：

| 引用          | 指向         | 说明                                                       |
| ------------- | ------------ | ---------------------------------------------------------- |
| `this.cmpt`   | Component    | 构建该元素的组件                                           |
| `this.model`  | Root Model   | 始终指向根 `Model` 实例                                    |
| `this.ref`    | Ref map      | 组件 `ref` 映射的快捷方式                                  |
| `this.vars`   | Vars proxy   | `this.model.vars` 的快捷方式                               |
| `this.props`  | Props access | 解析当前组件的字面量、别名和绑定器；参见 [`props`](#props) |
| `this.shared` | Shared proxy | 向上查找最近 `share: true` 祖先的代理                      |

**元素上的自定义属性：** 只要属性名在元素上尚不存在，本地声明的 `props` 键就会在构建任务完成后自动获得元素上的 getter/setter。这一既有桥接无需在 `onafterbuild` 中手动定义属性描述符即可承载自定义数据。时机、命名冲突与响应式规则见 [`props`](#props)；当直接属性名已被元素占用时，请使用 `this.props.key`。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { count: 0 },
    components: [
        {
            type: 'button',
            cap: 'Click me',
            props: { step: 2 }, // "step" is not a built-in button param → safe
            onclick: function () {
                // this       = BananaButton element
                // this.cmpt  = the component that built this button
                // this.model = the root Model
                // this.vars  = this.model.vars
                // this.props = { step: 2 }
                // this.step  = 2  (props shortcut, since "step" is not a built-in param)
                this.vars.count += this.step;
            }
        },
        {
            type: 'indicator',
            cap: 'Model Count',
            value: '{{count}}'
        }
    ],
    watchers: {
        count: function (value) {
            // this = the Element
            nutmeg.log(`model count: ${value}`, { id: 'count' });
        }
    }
};
```

---

## 绑定器语法

<a id="binder-syntax"></a>

绑定器用于描述依赖关系与值计算。受支持的元素参数和组件控制键会建立订阅；props 则在被读取时解析其绑定器。包含 `{{key}}` 的运行时数据不会自动再次成为绑定器。关于绑定位置、运行时数据、`jaml.var()`、跨消息代理绑定、复合绑定器、`jaml.pre()` 与 `noBinder`，请参阅 **[绑定器与消息通信](./binder.zh.md)**。
