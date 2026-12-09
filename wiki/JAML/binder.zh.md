# 绑定器与消息通信

[English](binder.md)

[toc]

**绑定器（binder）**用于描述数据依赖以及如何计算值。将其应用到受支持的元素参数或组件控制键时，会通过**消息系统（messenger / broker）**创建响应式订阅。通过 [`props`](./jaml-format.zh.md#props) 读取绑定器则会按需解析其当前值，该 getter 本身不会创建订阅。请保持 prop 别名链无环：同名别名不会隐式跳转到外层数据。参见[自引用别名](./jaml-format.zh.md#avoid-self-referencing-aliases)。

---

## 绑定生命周期

<a id="binding-lifecycle"></a>

在修正后的开发运行时中，非虚拟组件的绑定生命周期如下：

1. **准备（Prepare）。** JAML 将字面量参数与绑定分离，把 prop 别名解析为底层数据键，并准备监听器。编译后的绑定器包含依赖键和求值函数；仅编译并不会触发订阅。在组件构造结束时，即使懒加载视口延迟了该元素，逻辑控制 `showIf`、`buildIf` 以及绑定的 `ref` 订阅也会激活。它们会使用当前可用数据，并保持订阅以等待后续的初始 Model 数据。这些绑定器回调必须不依赖 DOM，因为对应的元素此时可能尚未存在。
2. **构建（Build）。** 执行 `onbeforebuild`，创建元素，并安装 `props`、`vars` 等组件访问器。此时会执行 `onafterbuild`，位于参数应用和其余构建任务之前。在此处请使用 `this.props.key`；自定义 props 的直接快捷方式 `this.element.key` 此时可能尚未存在。
3. **激活（Activate）。** 应用参数并由构建任务安装不冲突的自定义属性桥接，随后激活其余元素绑定和用户监听器。在构造阶段已激活的逻辑绑定不会被重复订阅。生成的参数绑定通常会请求基于可用数据进行同步初始化。用户声明的监听器默认使用 `init: false`。因此初始求值可能发生在挂载之前，但 setter 可能会将其可见效果推迟到元素完成初始化之后。
4. **渲染（Render）。** JAML 渲染子组件并在请求插入 DOM 前执行 `onbeforerender`。元素连接 DOM 后会完成初始化，并调用 `oninit` 和 `onmount`。在常规异步调度下，`onafterrender` 会被排入队列；仅当渲染完成且仍为当前有效渲染时才会完成。销毁、更新的渲染或元素替换会使较早的渲染完成失效。在同步运行时模式下，它会在该组件自身的渲染/挂载步骤之后立即执行，此时父节点可能仍处于未挂载状态。两种模式都不会使其成为 Promise 值绑定、防抖更新、远程数据、延迟子组件、浏览器布局/绘制或动画完成的屏障。已完成的渲染仍可能处于隐藏、未挂载或零尺寸状态。[`jam.basicallyStable`](../utils.zh.md#jambasicallystableel) 是一个等待有限时间的独立辅助方法，而非通用的就绪屏障。
5. **更新（Update）。** 向已订阅的键发布变更时，会重新求值绑定参数。监听器回调可能经过防抖处理；切勿假设写入状态后会立即更新每个元素。Prop getter 在读取时求值，为字面量 prop 赋值不会发布变更。在任意 JavaScript 代码中读取 prop 也不会注册响应式依赖。
6. **销毁（Dispose）。** 销毁组件会取消订阅其监听器并销毁其子组件。已排队的监听器回调会检查订阅是否仍然有效。Promise 值的参数应用也会在应用结果前检查其目标/更新是否仍为当前有效状态；这会忽略过期结果，而不是取消 Promise 本身。

> **开发兼容性：** 此处描述的早期逻辑绑定激活、渲染完成守卫以及选项就绪处理均需要更新后的运行时。较早的 1.6.0 打包版本可能不包含这些修复；请核实使用方应用所采用的运行时版本。

[定向滚动准备辅助方法](../utils.zh.md#targeted-lazy-scroll-preparation)负责针对发布、逻辑控制和延迟显现的更窄范围原生就绪等待。它可以在显现/分页状态写入后立即 `await`。该契约并不会将渲染完成、重绘等待或 `basicallyStable` 变成通用的绑定屏障。

对于传入的选项值消息，运行时会等待选项就绪，然后检查该更新是否仍属于当前元素/组件。较新的消息会取代较早的待处理消息；销毁或元素替换会使其失效。当前有效的就绪/应用失败会被上报，而已过期的失败会被忽略。普通输入消息仍会同步应用。该机制保护的是消息驱动的更新，并不会让每一次直接的元素写入都变成可覆盖的消息。

组件钩子使用组件/模型访问上下文；元素钩子和监听器回调使用元素作为上下文。参见[钩子上下文](./jaml-format.zh.md#this-context-reference)与 [props 读写行为](./jaml-format.zh.md#props)。原生输入控件的单键 `value` 绑定还会自动连接反向发布路径；计算 prop 或表达式不会自动成为双向绑定。

---

## 消息代理

<a id="brokers"></a>

**键：** `broker` — **类型：** `string | IBroker`

为此模型挂载一个命名消息代理（broker）。消息代理是在模型、组件和监听器之间建立共享状态的消息总线。

**工作原理：** 消息代理是由字符串 ID 标识的命名发布/订阅通道。任何指定相同消息代理 ID 的模型都会共享同一数据存储，并自动接收彼此的发布消息。该 ID 纯粹是一个字符串标签——无需任何注册步骤。

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'dashboard',
        vars: { activeTab: 'overview' },
        components: [
            {
                type: 'buttongroup-radio',
                cap: 'Tabs',
                valueKey: 'activeTab',
                data: [
                    { name: 'Overview', value: 'overview' },
                    { name: 'Detail', value: 'detail' }
                ]
            }
        ]
    },
    {
        type: 'container',
        broker: 'dashboard',
        styles: ['css(width:20rem;height:15rem;)'],
        childStyles: ['size.fullsize', 'layout.overflow(hidden)'],
        components: [
            {
                type: 'chart-pie',
                cap: 'Revenue by Category',
                styles: [, 'animation.entry.fromleft', 'animation.exit.toleft'],
                showIf: '{{activeTab}} === "overview"',
                data: [
                    ['Category', 'Revenue'],
                    ['Software', 4500],
                    ['Hardware', 2500],
                    ['Services', 1500]
                ]
            },
            {
                type: 'table',
                cap: 'Transaction Details',
                styles: ['table.stripy', 'animation.entry.fromright', 'animation.exit.toright'],
                showIf: '{{activeTab}} === "detail"',
                data: [
                    { date: '2024-03-01', client: 'Acme Corp', amount: '$1,200', status: 'Paid' },
                    { date: '2024-03-02', client: 'Global Tech', amount: '$850', status: 'Pending' },
                    { date: '2024-03-03', client: 'Starlight Inc', amount: '$2,100', status: 'Paid' },
                    { date: '2024-03-04', client: 'Nexus Ltd', amount: '$450', status: 'Overdue' }
                ]
            }
        ]
    }
];
```

**内置公共消息代理：**

| 消息代理 ID | 类型              | 说明                                                                                            |
| ----------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| `mango`     | 内存（In-memory） | 默认的页内发布/订阅。快速、临时，最为常用。                                                     |
| `milo`      | LocalStorage      | 跨页面刷新持久化，并通过 storage 事件跨标签页共享。                                             |
| `miso`      | SessionStorage    | 在浏览器会话期间持久化，关闭标签页时清除。                                                      |
| `mayo`      | PostMessage       | 通过 `postMessage` 实现跨 frame / 跨窗口通信（默认使用 `format: 'structured'`）。               |
| `page`      | 别名（Alias）     | 解析为当前路由的消息代理（`rambutan.currRoute.broker`）。适用于路由驱动应用中的页面作用域状态。 |

**跨窗口桥接、传输 `format` 与 RPC：**

对于跨 frame 或跨窗口应用（包括嵌入的 iframe 与宿主通信），当需要源/来源隔离、多个停靠的 iframe 或主题作用域隔离时，建议优先使用**专用的 `PostMessenger`**，而不是共享全局 `mayo`：

```javascript
const broker = new jam.BacuriBroker('host-dock');
const dock = broker.newPostMessenger({
    idSuffix: 'dock-1',
    allowedOrigins: ['https://app.example.com'],
    allowedSources: [iframe.contentWindow],
    responderTopics: [/^app\.bridge\./],
    messageConfig: { prefix: 'app-bridge', format: 'structured' }
});

// Inside the embedded iframe:
const child = new jam.BacuriBroker('embedded').newPostMessenger({
    idSuffix: 'child-1',
    allowedOrigins: ['https://host.example.com'],
    messageConfig: { prefix: 'app-bridge', format: 'structured' }
});

child.respond('app.bridge.describe', ({ scope }) => ({ scope, ready: true }));
await child.bridge({ window: window.parent, origin: 'https://host.example.com' }, { topicsToBridge: [/^app\.bridge\./], timeoutMs: 5000, retries: 5, retryIntervalMs: 250 });

// From the host:
const info = await dock.request('app.bridge.describe', { scope: 'form' }, { timeoutMs: 3000 });
```

-   **传输格式 `format`（`messageConfig.format`）：**
    -   `'structured'`（**`PostMessenger` / `mayo` 默认值**）：通过原生 `postMessage` 结构化克隆（Structured Clone）发送带标签的信封（支持 `Date`、`RegExp`、`Map`、`Set`、`undefined`、共享引用、循环引用、稀疏数组以及嵌套对象/数组——包括与受管响应式状态一起传输）。避免了字符串化、XOR 混淆和表达式求值，因此速度更快且兼容严格的 CSP（无需 `unsafe-eval`）。负载必须可结构化克隆（不能包含函数）。
    -   `'json'`（**`WebSocketMessenger` 默认值**）：使用 `JSON.stringify` / `JSON.parse` 序列化信封，不涉及表达式求值。
    -   `'legacy'`：保留较旧的字面量序列化 + XOR/自定义 `encode`/`decode` 字符串传输格式。当提供了自定义 `encode`/`decode` 回调且未指定 `format` 时会自动推断为该格式。迁移现有项目且必须与仍使用旧版 `mayo` 传输格式的旧版 Jam-UI 对端通信时，请显式设置 `messageConfig: { format: 'legacy' }`。
-   **来源与主题边界：** 使用 `allowedOrigins`（`string | RegExp | (origin, event) => boolean`）和 `allowedSources`（`Window | (source, event) => boolean`）隔离并发的 iframe，并在解码前拒绝不受信任的发送方。`topicsToBridge`（请求方）与 `responderTopics`（响应方）均支持精确字符串、`RegExp` 或谓词函数。
-   **桥接重试与清理：** 当目标 iframe 异步启动时，向 `bridge()` 传入 `{ timeoutMs, retries, retryIntervalMs }`；超时和 `unbridge()` 会干净地重置桥接状态，使后续重试得以成功。`PostMessenger` 会在 `pagehide`/`beforeunload` 时同步拆除，手动调用 `destroy()` 会解绑所有监听器。
-   **RPC（`request` / `respond`）：** `respond(topic, handler)` 返回一个销毁函数；`request(topic, payload?, { timeoutMs?, localOnly? })` 返回一个 Promise，不会将值存入消息代理的 `DataStore`，也不会抑制重复的相同负载。处理函数抛出的错误会传播 `message`、`name` 和 `code`。

以下内置消息代理全局可用，无需任何配置：

```javascript jaml-playground
export default {
    type: 'input-color',
    value: jam.accolor,
    cap: 'Accent Color',
    valueKey: 'jam-accolor@milo'
};
```

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Refresh the page to see the changes',
    broker: 'miso',
    // session-scoped state: survives page refreshes within the tab
    components: [
        { type: 'input', cap: 'User', value: '{{sessionUser.name}}', placeholder: 'Enter username' },
        { type: 'input', cap: 'Email', value: '{{sessionUser.email}}', placeholder: 'Enter email' }
    ]
};
```

**使用 `scopeBroker` 与 `@scope` 的作用域消息代理：**

在 Model 上设置 `scopeBroker: true` 可创建作用域限定于该组件子树的消息代理。后代组件可使用 `@scope` 引用最近的作用域祖先的消息代理——非常适合不应向全局消息代理命名空间泄漏状态的自包含小部件。

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'wrapper',
            cap: 'Widget A',
            scopeBroker: true,
            vars: { active: false },
            components: [
                { type: 'switch', cap: 'Active', valueKey: 'active' },
                {
                    type: 'indicator',
                    cap: 'Status',
                    // Resolves "active" from nearest scopeBroker ancestor
                    value: '{{active@scope}}'
                }
            ]
        },
        {
            type: 'wrapper',
            cap: 'Widget B',
            scopeBroker: true,
            vars: { active: true },
            components: [
                {
                    type: 'indicator',
                    cap: 'Status',
                    value: '{{active@scope}}' // reads from Widget B's own scoped broker
                }
            ]
        }
    ]
};
```

---

### `msgFormat`

**类型：** `{ msgKey: string, valueKeys?: string[] }`

点击时收集表单数据并将其发布到指定的消息键。用于无需发起 HTTP 请求、直接广播表单结果的行动号召（CTA）按钮。`msgKey` 支持 `key@broker` 语法以发布到特定消息代理。如果提供了 `valueKeys`，则仅收集并发布指定的键。

```json
{
    "type": "button",
    "cap": "Confirm",
    "msgFormat": { "msgKey": "formResult", "valueKeys": ["name", "email"] }
}
```

以上配置等价于：

```javascript
cmpt.msgr.pub('formResult', { name: 'Alice', email: 'alice@example.com' });
```

---

## 监听器

<a id="watchers"></a>

### `watchers`

<a id="watchers-1"></a>

**类型：** `Watcher[] | { [key: string]: Function }`

订阅响应式数据键的变更。回调接收 `(value, data)` 参数。在监听器回调内部，`this` 指向**元素**。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 50 },
    components: [{ type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' }],
    watchers: [
        {
            key: 'score',
            callback: function (value) {
                nutmeg.info(`Score changed to ${value}`, { id: 'score' });
            },
            debounce: 200
        }
    ]
};
```

**对象简写形式：**

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 88, user: { name: 'Alice', role: 'student' } },
    components: [
        { type: 'input', cap: 'Name', value: '{{user.name}}', placeholder: 'Enter name' },
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' }
    ],
    watchers: {
        score: function (value) {
            nutmeg.info(`Score: ${value}`, { id: 'score' });
        },
        'user.name': function (value) {
            nutmeg.info(`Name: ${value}`, { id: 'username' });
        }
    }
};
```

**多键监听器** —— 当列出的*任意*键发生变化时触发单个回调：

```javascript jaml-playground
export default {
    type: 'container',
    vars: { width: 12, height: 12 },
    components: [
        { type: 'input-number', cap: 'Width', value: '{{width}}', unit: 'm', placeholder: 'Enter width' },
        { type: 'input-number', cap: 'Height', value: '{{height}}', unit: 'm', placeholder: 'Enter height' }
    ],
    watchers: [
        {
            keys: ['width', 'height'],
            callback: function (width, height) {
                // all watched values passed as positional arguments
                nutmeg.info(`Area: ${width * height} m²`, { id: 'area' });
            },
            debounce: 400
        }
    ]
};
```

**使用 `@broker` 的跨消息代理监听器** —— 监听某个命名消息代理而非本地代理上的键。使用 `@scope` 可指向最近的作用域祖先：

```javascript
export default {
    type: 'container',
    broker: 'shared',
    watchers: [
        {
            key: 'selectedItem@shared', // watch "selectedItem" in broker "shared"
            callback: function (item) {
                this.getElement('detail').value = item?.label ?? '—';
            },
            init: true
        }
    ]
};
```

默认情况下（包括 `debounce: 0`），发布消息会合并到最新的待执行回调中，且不会推迟已排队的派发。单键监听器会同时调度一个零延迟定时器和（如果可用）一个动画帧：谁先触发就派发一次并取消另一个。多键监听器使用 20 ms 定时器，并在派发时按键顺序读取当前值。因此连续更新可以在输入停止前渐进式渲染，包括在其他任务延迟定时器时利用渲染时机触发。这些均为调度延迟而非实时截止期限；浏览器节流和其他任务可能会延迟执行。

设置正数 `debounce` 可在最新一次发布后等待对应毫秒数的静默期。当订阅或组件被销毁时，待处理的回调会被取消。隐藏或未挂载的存活组件仍保持订阅；在动画帧不可用或挂起时，定时器依然可用。监听器与不相关的定时器或动画帧之间没有保证的执行顺序。用户回调返回的 Promise 不会被监听器串行化或自动取消。

**监听器字段：**

| 字段       | 类型                            | 说明                                                                                                              |
| ---------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `key`      | `string`                        | 要监听的响应式键，支持 `key@broker` 语法                                                                          |
| `keys`     | `string[]`                      | 监听多个键；回调按相同顺序接收对应的值                                                                            |
| `callback` | `Function`                      | 变更时以 `(value, data)` 调用                                                                                     |
| `init`     | `boolean \| 'sync' \| 'manual'` | 默认为 `false`；`true` 为可用数据调度一次初始回调，`'sync'` 同步执行初始回调，`'manual'` 跳过初始回调但仍保持订阅 |
| `once`     | `boolean`                       | 首次调用后取消订阅                                                                                                |
| `debounce` | `number`                        | 防抖延迟（毫秒）                                                                                                  |

---

### `valueWatcher` / `stateWatcher` / `dataWatcher`

**类型：** `string`

简写监听器，当指定键发生变化时自动设置元素的 `value`、`state` 或 `data`。支持 `key@broker` 语法。`dataWatcher` 面向原生选项/数据消费组件（包括 table 和 chart）；它并非适用于所有元素的通用赋值。参见[共享 `data` 所有者](state-and-data.zh.md#shared-data-owner)了解单生产者与多消费者的用法。

省略 `valueWatcher` 时，其默认值与 `valueKey` 相同。显式设置 `valueWatcher: ''` 会禁用该简写监听器，同时保留 `valueKey` 的发布与表单收集功能；独立的 `value` 绑定器仍可正常工作。参见[将绑定值与表单字段组合使用](jaml-format.zh.md#valuekey)。

```json
{
    "type": "progress",
    "cap": "Loading",
    "valueWatcher": "loadProgress"
}
```

```json
{
    "type": "select",
    "cap": "Options",
    "dataWatcher": "optionList"
}
```

---

## 运行时数据与编写定义

<a id="runtime-data-and-authored-definitions"></a>

JAML 定义属于受信任的应用代码。编写的 `vars` 初始值、参数绑定和 props 可以有意解析绑定器语法；初始值中的嵌套对象和数组同样可能包含绑定。切勿将外部记录直接粘贴到这些编写位置，并假设其中的每个字符串都会保持原样。

运行时数据请使用对 `model.vars` 的逐键写入、`Object.assign(model.vars, record)`，或现有的模型数据/消息代理路径。形似绑定器的字符串会作为普通数据保留，并在不进行二次绑定器编译的情况下更新已编写的绑定。通过已编写的 prop 别名写入也会走该数据路径；为未设置别名的新 prop 赋值则仍属于修改声明。整块赋值 `model.vars = {...}` 不是字典替换 API。

若要在首次渲染前填充外部数据，可以在编写的 `vars` 对象中初始化占位键（例如 `null`），并在 `oninit()` 中写入外部记录；或者先构造模型，通过其 `vars` 代理写入数据，再执行渲染。静态 `vars` 对象字面量会在定义时将 `{{...}}` 字符串编译为绑定器，而运行时的 `this.vars` / `model.vars` 赋值则会保留形似绑定器的字符串为字面量。

```javascript
// Declarative JAML option: keep static vars empty/null and assign external records in oninit().
const rowCard = (externalRecord) => ({
    type: 'container',
    vars: { record: null },
    oninit() {
        this.vars.record = externalRecord;
    },
    components: [{ type: 'label', cap: jaml.var('record.title', (text) => document.createTextNode(String(text ?? ''))) }]
});
```

下面这个命令式示例假设页面中已存在挂载的 `#app` 宿主节点以及已初始化的 Jam-UI 运行时：

```javascript
const model = new jam.Model({
    type: 'container',
    components: [
        { type: 'input', value: '{{report.title}}' },
        { type: 'label', cap: jaml.var('report.title', (text) => document.createTextNode(String(text ?? ''))) }
    ]
});
model.vars.report = { title: '<b>External {{text}}</b>' };
model.render(document.querySelector('#app'));
```

### 响应式代理标识与就地协调

<a id="reactive-proxy-identity-and-in-place-reconciliation"></a>

受 `model.vars` 管理的嵌套普通对象和数组会通过响应式代理进行就地协调（in-place reconciliation）。当父级映射或对象被重新赋值为包含更新字段的新对象时（例如 `model.vars.reports = { [id]: nextReport }`），`model.vars.reports[id]` 处的响应式代理可能会保持完全相同的对象引用（`===`），而其嵌套的叶子属性则会就地更新。

由于代理标识在就地协调过程中保持稳定，请避免使用以响应式代理对象为键的 `WeakMap` 来缓存派生结果，也不要假设 `prevProxy === nextProxy` 就意味着没有任何叶子字段发生变化。相反，应基于提取出的标量值（如标识符、版本号或展示字段）来建立或校验缓存键，仅当这些值匹配时才返回缓存的普通投影对象：

```javascript
const rowsById = new Map();
const sameSummary = (cached, items) => cached.length === items.length && cached.every((row, i) => row.id === items[i].id && row.label === items[i].label);

// Inside a computed binder watching a shared map:
const projectRows = (reports, id) => {
    const _items = reports?.[id]?.items ?? [];
    const _cached = rowsById.get(id);
    if (_cached && sameSummary(_cached, _items)) {
        return _cached;
    }
    const _next = _items.map((item) => ({ id: item.id, label: item.label }));
    rowsById.set(id, _next);
    return _next;
};
```

计算绑定器（带转换回调的 `jaml.var()`、多键绑定器和表达式绑定器）在返回相同的原始值或未变化的缓存引用时，会跳过冗余的元素参数写入；同时在返回的响应式代理子树发生就地变更时，仍会重新应用更新。

数据解释与展示解释相互独立。输入框的值是纯文本，而标题（caption）字符串可能会被解析为 HTML。如需字面量标题内容，请返回 `Text` 节点或通过 `textContent` 填充的 Element；运行时兼容性参见[插槽内容与字面量文本](../JAM-UI/JAM-UI.zh.md#slot-content-and-literal-text)。`noBinder` 和 `jaml.pre()` 不会对 HTML 进行净化（sanitize）。

异步编写的绑定会遵循其[生命周期契约](#binding-lifecycle)忽略过期结果。而稍后主动赋值给 `model.vars.key` 的独立请求回调仍按到达顺序生效；应用自身负责请求取消或版本校验。

---

## 绑定器语法

<a id="binder-syntax"></a>

受支持的元素参数和组件控制键（如 `showIf` 和 `buildIf`）均接受下述绑定器形式。当引用的键发布变更时，其订阅会重新求值并重新应用参数。在 `props` 中使用相同语法时，遵循其[读取时解析契约](./jaml-format.zh.md#props)；任意普通字符串和对象字段并非天然具有全局响应性。

---

### 变量绑定器：`'{{key}}'`

<a id="variable-binder-key"></a>

最简单的形式。解析为 `vars` 中 `key` 的值。支持顶层键、点路径（dot-paths）和数字数组索引。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { user: { name: 'John', theme: 'red', scores: [95, 80, 72] } },
    components: [
        { type: 'input', cap: 'Name', value: '{{user.name}}', placeholder: 'Enter name' }, // dot-path
        { type: 'input-color', value: '{{user.theme}}' }, // top-level key
        { type: 'indicator', cap: 'Top Score', value: '{{user.scores.0}}' } // array index
    ]
};
```

当绑定器用于 `value` 参数时，会创建**双向绑定**：元素值变化时会反向发布回同一个键，而该键的传入变更也会更新元素。此行为仅适用于单个变量绑定器——占位符绑定器和表达式绑定器不会创建双向绑定。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: '' },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' }, // two-way
        { type: 'indicator', cap: 'Preview', value: '{{name}}' } // one-way display
    ]
};
```

单变量 `value` 绑定器本身已经负责双向编辑。当需要表单收集或额外发布时，支持同时添加 `valueKey`；使用相同的键会造成重复的消息连接，而使用不同的键默认会增加第二个入站数据源。请阅读 [`valueKey` 组合契约](jaml-format.zh.md#valuekey)以选择预期的所有者和监听器行为。

---

### 占位符绑定器

<a id="placeholder-binder"></a>

一种由 `{{key}}` 占位符构成有效 JavaScript 表达式（运算符、比较、方法调用等）的字符串。表达式作为 JavaScript 执行，因此必须由受信任的应用代码编写。每当任意引用的键发生变化时都会重新响应。

> 如果字符串在 `{{}}` 周围包含字面量文本（例如 `'Hello {{name}}'`），它就无法构成有效表达式——此时会回退到[字符串模板回退](#string-template-fallback-not-recommended)。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 75, maxScore: 100 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}' },
        { type: 'input-number', cap: 'Max', value: '{{maxScore}}' },
        {
            type: 'indicator',
            cap: 'Grade',
            // Derived from the current score and maximum
            value: '{{score}} / {{maxScore}}'
        }
    ]
};
```

这是最常用的绑定器形式——适用于比较、方法调用、拼接和回退值：

<!-- prettier-ignore -->
```javascript
buildIf: '{{showMode}} === 3'                    // comparison
cap: '{{node.branches}}.length + "branches"'         // method call + concatenation
value: '{{branch.condition}} || "condition not set"'      // logical OR fallback
cap: '{{node.nodeType}}.toUpperCase()'            // method chain
```

每个 `{{key}}` 在表达式体中都充当一个 JS 变量，而不是字符串替换。`'{{a}} + {{b}}'` 会按数值执行 `a + b`，而不是字符串拼接。

```javascript jaml-playground
export default {
    type: 'wrapper-vertical',
    cap: 'Student Assessment',
    vars: { score: 75, maxScore: 100, passThreshold: 0.6 },
    components: [
        { type: 'input-number', cap: 'Points Earned', value: '{{score}}', placeholder: 'Enter score', rules: { min: 0, max: '{{maxScore}}' } },
        { type: 'input-number', cap: 'Total Possible', value: '{{maxScore}}', placeholder: 'Enter max' },
        { type: 'input-range', cap: 'Pass Threshold', value: '{{passThreshold}}', min: 0, max: 1, step: 0.01 },
        {
            type: 'indicator',
            cap: 'Final Grade',
            formatter: 'v=>v.toFixed(2)',
            value: '{{score}} / {{maxScore}}', // evaluates to: score / maxScore
            unit: 'points',
            state: '{{score}} / {{maxScore}} >= {{passThreshold}} ? "success" : "danger"',
            states: {
                success: { icon: '🎉', color: 'green' },
                danger: { icon: '🚫', color: 'red' }
            }
        }
    ]
};
```

每个 `{{key}}` 在表达式体中都充当一个 JS 变量，而不是字符串替换。`'{{a}} + {{b}}'` 会按数值执行 `a + b`，而不是字符串拼接。

---

### 表达式绑定器：`'{{ expression }}'`

<a id="expression-binder--expression-"></a>

将一整段 JavaScript 表达式包裹在覆盖整个字符串的**单个** `{{` … `}}` 对中。解析器会扫描表达式中的顶层 `vars` 键并自动订阅它们。

```javascript jaml-playground
export default {
    type: 'wrapper-vertical',
    vars: { radius: 5 },
    components: [
        { type: 'input-number', cap: 'Radius', value: '{{radius}}', placeholder: 'Enter radius' },
        { type: 'indicator-number', cap: 'Area', value: '{{ Math.PI * radius * radius }}' },
        { type: 'indicator', cap: 'Larger?', value: '{{ radius > 10 ? "Yes" : "No" }}' }
    ]
};
```

```javascript jaml-playground
export default {
    type: 'container',
    vars: { items: 'abcdefg'.split(''), selected: 1 },
    components: [
        { type: 'input-number', cap: 'Selected Index', min: 0, max: '{{items.length - 1}}', value: '{{selected}}', placeholder: 'Enter index (0, 1, 2)' },
        {
            type: 'indicator',
            // "items" and "selected" are both top-level keys — detected automatically
            value: '{{ items[selected] }}'
        }
    ]
};
```

**约束：**

-   只有 `vars` 中的**顶层**键会被检测为响应式依赖。表达式内部的点路径（如 `foo.bar`）不会被单独追踪——系统订阅的是 `foo`，再在表达式中访问 `.bar`。
-   表达式中与顶层键同名的标识符会被视为该变量的值。请避免使用与顶层键重名的变量名、对象字面量键名或函数名。

---

### `jaml.var()`：编程式绑定器

<a id="jamlvar-programmatic-binder"></a>

`jaml.var()` 是以 JS 为先的绑定器构建函数。当响应式逻辑过于复杂、不适合用字符串表达式编写，或需要强类型、便于重构的替代方案时，请使用该函数。

```typescript signature
// Signatures
jaml.var(key: string)                    // single-key binding, same as '{{key}}'
jaml.var(key1, key2, ..., fn: Function)  // key(s) with transform
```

**单键形式** —— 行为与 `'{{key}}'` 完全相同，包括用于 `value` 时的双向绑定：

```javascript jaml-playground
export default {
    type: 'container',
    vars: { isReadOnly: false, theme: { accent: 'blue' } },
    components: [
        { type: 'switch', cap: 'Read Only', valueKey: 'isReadOnly' },
        { type: 'input-color', cap: 'Accent Color', value: '{{theme.accent}}' },
        {
            type: 'button',
            cap: 'Random',
            styles: ['auto.colored'],
            disabled: jaml.var('isReadOnly'), // same as '{{isReadOnly}}'
            color: jaml.var('theme.accent'),
            onclick() {
                this.vars.theme.accent = jam.color('random');
            }
        }
    ]
};
```

**带转换函数的单键/多键形式** —— 将一个或多个键名字符串作为前置参数传入，最后一个参数传入回调函数。回调按顺序接收这些键的当前值，其返回值将作为参数值应用。每当任意已订阅的键发生变化时都会重新响应。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 75, maxScore: 100 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' },
        { type: 'input-number', cap: 'Max Score', value: '{{maxScore}}', placeholder: 'Enter max score' },
        {
            type: 'indicator',
            cap: 'Percentage',
            value: jaml.var('score', 'maxScore', (score, maxScore) => {
                if (maxScore === 0) {
                    return 'N/A';
                }
                return ((score / maxScore) * 100).toFixed(1) + '%';
            })
        }
    ]
};
```

当转换逻辑需要条件分支、辅助函数调用或任何无法用单个表达式字符串清晰表达的逻辑时，均可使用这种形式。

**转换回调中的 `this`** —— 将回调写为 `function` 即可将组件作为 `this` 传入，其中 `this.element` 为对应的元素。这样转换函数就能在返回绑定值的同时设置元素状态。`valueStates` 可以声明式地派生相同状态；两者皆可按需选用。转换函数还可以自主决定空值的语义，而下例中的 `valueStates` 谓词在数字输入框被清空变为 `null` 时同样会运行，且此时 `value < 60` 为 `true`。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 43 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}' },
        {
            type: 'indicator',
            cap: 'Score',
            value: jaml.var('score', function (score) {
                if (score == null) {
                    this.element.resetState();
                } else {
                    this.element.state = score >= 60 ? 'pass' : 'failed';
                }
                return score;
            }),
            descStyles: {
                ':scope[state=pass]': ['color(success)'],
                ':scope[state=failed]': ['color(error)']
            }
        },
        {
            type: 'indicator',
            cap: 'Score',
            value: '{{score}}',
            valueStates: { pass: (value) => value >= 60, failed: (value) => value < 60 },
            descStyles: {
                ':scope[state=pass]': ['color(success)'],
                ':scope[state=failed]': ['color(error)']
            }
        }
    ]
};
```

---

### 跨消息代理绑定

<a id="cross-broker-binding"></a>

**使用 `@` 进行跨消息代理绑定：**

在任意绑定器字符串中追加 `@broker`，即可订阅其他消息代理上的键，而非本地消息代理。

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { count: 0 },
        components: [{ type: 'input-number', cap: 'Shared Count', value: '{{count}}', placeholder: 'Enter count' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Shared Counter',
                value: '{{count@shared}}' // reads "count" from broker "shared"
            }
        ]
    }
];
```

多键绑定器（占位符绑定器、表达式绑定器和 `jaml.var()`）可以在单个表达式中混用来自**不同消息代理**的键。每个 `key@broker` 都会独立订阅对应的消息代理——只要其中任意一个发生变化，绑定器就会重新求值。

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { role: 'user' },
        components: [{ type: 'input', cap: 'Role (shared)', value: '{{role}}', placeholder: 'Enter role' }]
    },
    {
        type: 'container',
        broker: 'milo',
        components: [{ type: 'input', cap: 'Plan (milo)', value: '{{plan}}', placeholder: 'Enter plan' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Access',
                // multi-placeholder: re-evaluates when "role" on "shared" OR "plan" on "milo" changes
                value: '{{role@shared}} + " / " + ({{plan@milo}} || "free")'
            }
        ]
    }
];
```

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { online: false },
        components: [{ type: 'switch', cap: 'Online (shared)', valueKey: 'online' }]
    },
    {
        type: 'container',
        broker: 'milo',
        vars: { activated: false },
        components: [{ type: 'switch', cap: 'Activated (milo)', valueKey: 'activated' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Status',
                // jaml.var() — same multi-broker semantics
                value: jaml.var('online@shared', 'activated@milo', (online, activated) => {
                    return online && activated ? 'active' : 'inactive';
                })
            }
        ]
    }
];
```

不带 `@` 后缀的键始终订阅本地消息代理。使用 `@scope` 可指向最近设置了 `scopeBroker: true` 的祖先。本地键与跨消息代理键可以在同一个绑定器中自由混用。

---

### 复合绑定器对象（递归绑定）

<a id="compound-binder-object-recursive-binding"></a>

普通对象值可以作为**复合绑定器**使用——其中每个叶子值本身都可以是任意形式的绑定器。当对象中的*任意*绑定键发生变化时，整个对象会被重新求值并整体重新应用。该机制适用于接收结构化对象的参数：`attrs`、`style`（内联 CSS 对象，而非 `styles` 数组）、`rules`、`states` 以及 URL 请求对象。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { user: { role: 'admin', status: 'active' }, theme: { bg: 'lightblue', fg: 'darkblue' } },
    components: [
        { type: 'input', cap: 'Role', value: '{{user.role}}', placeholder: 'Enter role' },
        { type: 'input', cap: 'Status', value: '{{user.status}}', placeholder: 'Enter status' },
        { type: 'input-color', cap: 'Background', value: '{{theme.bg}}' },
        { type: 'input-color', cap: 'Foreground', value: '{{theme.fg}}' },
        {
            type: 'label',
            cap: 'Inspect my DOM attributes and inline styles',
            attrs: {
                'data-role': '{{user.role}}',
                'data-status': '{{user.status}}'
            },
            style: {
                background: '{{theme.bg}}',
                color: '{{theme.fg}}'
            }
        }
    ]
};
```

```javascript jaml-playground
export default jaml.wrapper(
    { styles: [Styles.layout.autoalign] },
    [
        jaml.indicator('Orbit Spinner', {
            styles: [
                'css(position:relative;width:100%;height:10rem;border-radius:1rem)',
                'css(backgroundColor:{{bg}})',
                Styles.layer.spinner.orbit({
                    spin: '{{spin}}',
                    css: { aspectRatio: '1 / 1', width: 'auto', zIndex: 1 },
                    sphereColor: '{{fg}}',
                    duration: '{{duration}}',
                    sphereCount: '{{count}}'
                })
            ]
        }),
        jaml.input.number('Orbit Count', '{{count}}', { min: 0, unit: 'orbit(s)' }),
        jaml.input.number('Spin Duration', '{{duration}}', { min: 0, step: 500, unit: 'ms' }),
        jaml.switch('Spin Animation', '{{spin}}'),
        jaml.input.color('Sphere Color', '{{fg}}'),
        jaml.input.color('Background Color', '{{bg}}')
    ],
    {
        vars: {
            fg: jam.colorSet[2].css(),
            bg: jam.ac[3](1, 0.5, jam.lumiO(44)),
            duration: 2000,
            spin: true,
            count: 3
        }
    }
);
```

---

### 字符串模板回退（不推荐）

<a id="string-template-fallback-not-recommended"></a>

如果字符串将字面量文本与 `{{key}}` 占位符混写在一起——例如 `'abc{{foo}}def'`——解析器无法将其作为普通 JS 表达式求值，因而会回退为按模板字面量解析：``'`abc${{{foo}}}def`'``。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: 'John' },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' },
        {
            type: 'indicator',
            value: 'Hello {{name}}!'
            // resolved as: `Hello ${name}!`  →  "Hello John!"
        }
    ]
};
```

这种方式虽然可用，但很容易无意中触发，且回退行为可能出人意料。建议优先使用显式的占位符绑定器或表达式绑定器。

---

### `jaml.pre()` —— 保留原值不被绑定解析

<a id="jamlpre--preserve-a-value-from-binding"></a>

对于必须按字面量保留 `{{` 和 `}}` 的普通元素参数，请使用 `jaml.pre()` 包裹其值。参数解析器会解开该保留标记，而不会检查内部负载是否包含绑定器语法。

```typescript signature
jaml.pre(value: any): () => value
```

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: 'Alice', score: 100 },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' },
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' },
        // Without jaml.pre, this would be parsed as a binder for key "name"
        { type: 'indicator', cap: 'Binder', value: jaml.pre('{{name}}') },
        // Useful when passing a raw template string to a custom renderer
        { type: 'code', cap: 'Template string', value: jaml.pre('Hello {{name}}, your score is {{score}}'), lineWrapping: true }
    ]
};
```

`jaml.pre()` 不仅支持字符串，也支持对象、数组和数字；外层包裹一次即可保留嵌套的参数数据。但它并非通用的数据容器：`vars: { report: jaml.pre(raw) }` 目前会直接存储该包装函数，而不会把 `raw` 暴露为响应式数据分支。初始及后续外部数据请使用[运行时 vars 写入](#runtime-data-and-authored-definitions)。保留原值仅阻止绑定器解析，不会阻止后续 setter 有意的 HTML 处理。

---

### `noBinder`

**类型：** `boolean`

禁用此组件子树内的绑定器解析。更新后的开发运行时会将该边界延续到深层及后续创建的后代、嵌套模型以及生成的循环子项中；后代设置 `noBinder: false` 无法重新开启。在此边界内，prop 读写会使隐式别名和计算声明保持字面量；而在边界之外读取继承的声明仍会保留正常的绑定行为。

该设置不会禁用受信任的回调、方法、显式循环结构或其他参数处理。字面量绑定器语法仍可能到达支持 HTML 的 setter。`noBinder` 既不是 HTML 净化机制，也不是可执行代码沙箱。

> **开发兼容性：** 较早的 1.6.0 打包版本可能仅在局部或根节点应用 `noBinder`，并可能仍然解析隐式 prop 别名。依赖继承的子树行为前，请核实使用方的运行时版本。

```javascript jaml-playground
export default {
    type: 'container',
    noBinder: true,
    components: [
        {
            type: 'code',
            // This is NOT evaluated as a binder; the brackets render literally.
            value: 'function hello() {\n  return "{{greeting}}";\n}'
        }
    ]
};
```

---

## 约束与行为说明

<a id="constraints--behavior-notes"></a>

### 双向绑定仅支持单变量

<a id="two-way-binding-is-single-variable-only"></a>

`value` 参数上的双向绑定仅针对**单个**变量绑定器（`'{{key}}'`）生效。占位符绑定器、表达式绑定器以及带转换函数的 `jaml.var()` 均为**单向**——元素仅展示计算结果，变更时不会反向发布。

<!-- prettier-ignore -->
```javascript
// Two-way: element reads AND writes back to "name"
value: '{{name}}'

// One-way: element displays the result but never publishes back
value: '{{ firstName + " " + lastName }}'
```

### 表达式绑定器仅检测顶层键

<a id="expression-binders-only-detect-top-level-keys"></a>

在表达式绑定器 `'{{ expression }}'` 中，解析器会扫描标识符名称并与顶层 `vars` 键比对。像 `user.name` 这样的点路径会被当作顶层键 `user` 加上 `.name` 属性访问——只订阅 `user`。通过 `model.vars` 进行的受管普通对象和数组变更会同时发布变更路径及其祖先路径，因此订阅了 `user` 的表达式会在 `model.vars.user.name` 变更后重新求值。修改保留的原始引用、不透明值或黑名单路径则不在该受管通知契约范围内。

<!-- prettier-ignore -->
```javascript
vars: { user: { name: 'Alice' } }

// Subscribes to "user". Managed model.vars.user.name writes notify it.
value: '{{ user.name.toUpperCase() }}'

// A direct path binder watches the exact key and can publish back:
value: '{{user.name}}'
```

### 监听器初始化与重放

<a id="watcher-initialization-and-replay"></a>

用户声明的监听器默认使用 `init: false`；生成的参数绑定通常使用 `init: 'sync'`。当数据可用时，`'sync'` 会在监听器激活阶段立即求值，而 `true` 会通过监听器的防抖路径调度初始回调。数据缺失可能会推迟初始应用。

初始化过程会追踪哪些键已经具备模型数据，并可能抑制这些键后续的 `State.initial` 重放。`init: true` 同样可能抑制此类重放；它并非保证接收每一个初始事件的承诺。请根据你需要的回调时机来选择初始化模式，不要将其视为全部重放的开关。

### 带 `@scope` 的 `valueKey` 会搜索 DOM

<a id="valuekey-with-scope-searches-the-dom"></a>

当 `valueKey` 使用 `@scope` 时，系统会沿 DOM 树向上查找最近带有 `scopeBroker: true` 模型的祖先元素。它会在具备 `.model` 属性的元素上查找 `[broker]` 特性。这与绑定器 `@scope` 语法通过组件树解析的方式不同——`valueKey@scope` 是通过**已渲染的 DOM** 进行解析的。

### 复合绑定器原子化重新求值

<a id="compound-binder-re-evaluates-atomically"></a>

对于已订阅的参数，每当某个叶子依赖发布变更时，**整个**复合绑定器对象都会用最新值重新构建。对于位于 `props` 中的复合绑定器，重新构建发生在读取该属性时。这意味着所有同级叶子值都会一同重新计算，而不仅仅是被修改的那一个。对于开销较大的计算，建议拆分为独立的绑定器。

### 模板字面量绑定器

<a id="template-literal-binders"></a>

绑定器内部支持带嵌入表达式的模板字面量。可使用反引号语法 `` `{{ ... }}` ``（在 `{{ ... }}` 中编写模板字符串）来进行带表达式的字符串插值：

<!-- prettier-ignore -->
```javascript
// Embed a reactive value inside a template literal
value: '{{ `User ${user.name} has score ${score}` }}'

// Works with expressions too
cap: '{{ `Total: $${(price * quantity).toFixed(2)}` }}'
```

### 回退 / 默认值表达式

<a id="fallback--default-value-expressions"></a>

当键可能为 `undefined` 时，可使用 `||` 或三元运算符提供回退值：

<!-- prettier-ignore -->
```javascript
// Fallback to another key
cap: '{{name || fallbackName}}'

// Fallback to a literal
value: '{{count || 0}}'

// Ternary
state: '{{score > 50 ? "pass" : "fail"}}'
```

### 数组索引访问

<a id="array-index-access"></a>

方括号 `[n]` 和点号 `.n` 均可用于数组索引访问：

<!-- prettier-ignore -->
```javascript
// Dot notation (numeric index)
value: '{{items.0}}'        // first element

// Bracket notation
value: '{{items[2]}}'       // third element

// Works inside expressions too
cap: '{{ items[selected] }}'
```

### `vars` 内的绑定器

<a id="binders-inside-vars"></a>

`vars` 中的值本身也可以是引用其他键的绑定器字符串，从而创建响应式别名：

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        primary: '{{theme.accent}}', // aliases theme.accent
        theme: { accent: 'blue' }
    },
    components: [
        { type: 'input-color', cap: 'Accent', value: '{{theme.accent}}' },
        { type: 'indicator', cap: 'Primary', value: '{{primary}}' }
    ]
};
```

> **注意：** 请留意循环引用——键引用自身会导致无限循环。

---

## 监听器与消息代理中的 `this` 上下文

<a id="this-context-in-watchers-and-brokers"></a>

在**监听器回调**内部，`this` 指向**元素**（与元素钩子一致）。其他生命周期钩子的上下文各不相同——完整对照表参见 [JAML 格式参考](./jaml-format.zh.md#this-context-reference)。

关于 `this.cmpt`、`this.model`、`this.ref`、`this.vars`、`this.props` 和 `this.shared`，参见 [`this` 上下文参考](./jaml-format.zh.md#this-context-reference)。
