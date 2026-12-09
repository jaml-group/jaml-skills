# 状态与数据组合

[English](state-and-data.md)

先确定原生语义归属方，再决定谁发布状态、谁消费状态。对于共享应用状态，优先采用监听型消费者。JAML 有明确的设计倾向，同时也足够包容：直接事件处理器、组件间调用、私有数据获取和共享数据所有者均受支持。请选用最契合当前关系、最简单的归属模型。

关于更高层的组合模型，请参阅[用途与独立业务模块](purpose-and-composition.zh.md#compose-independent-business-modules)。模块声明自己的数据/状态契约，页面只需对接该契约，而无需接管其内部实现。

## 选择状态与内容

<a id="selection-and-content"></a>

对于类标签页导航，优先从 `buttongroup-radio` 起步。它自带互斥选择、当前选中值与选中状态管理，包括原生的可见选中样式。`check.*` 仅作为可选的替代视觉样式。

推荐的关系是：**选择所有者 → 发布值 → 监听内容**。这是通过状态实现的控制反转：发布者无需查找消费者，消费者只依赖发布的值而不依赖发布者的身份。新增消费者时也无需修改选择器。用普通按钮配合点击处理器去定位并切换面板虽然也能实现，但原生按钮组可以省去这部分编排逻辑。下例通过 `valueKey` 发布 `page`，各容器通过 `showIf` 消费它：

```javascript jaml-playground
export default {
    type: 'container',
    vars: { page: 'overview' },
    components: [
        {
            type: 'buttongroup-radio',
            valueKey: 'page',
            data: [
                { name: 'Overview', value: 'overview' },
                { name: 'Details', value: 'details' },
                { name: 'History', value: 'history' }
            ]
        },
        { type: 'container', showIf: "{{page === 'overview'}}", components: [{ type: 'label', cap: 'Overview content' }] },
        { type: 'container', showIf: "{{page === 'details'}}", components: [{ type: 'label', cap: 'Details content' }] },
        { type: 'container', showIf: "{{page === 'history'}}", components: [{ type: 'label', cap: 'History content' }] }
    ]
};
```

`showIf` 会隐藏但保留内容，使面板及其后台任务继续存活。请根据预期生命周期选择合适的[可见性与构建方式](jaml-format.zh.md#showif)。这是一个内容切换器，并非完整的无障碍标签页实现：标签/面板关联、焦点管理、键盘导航与激活行为需要另行验证。仅在视觉设计确实需要下划线样式时，再为按钮组添加 `styles: ['check.underscore']`。

对于直接操作，`onclick` 处理器可以调用被引用元素上已文档化的方法。请遵循既有的 [ref 与 `model.ref` 契约](jaml-format.zh.md#ref)，并检查目标元素的方法与就绪状态。一次性命令不必强行提升为共享状态；反之，只要有其他组件需要观察当前选中状态，就应当通过发布状态来通信，而不是手动逐个发号施令。

## 本地默认值与独立获取的模型数据

<a id="local-defaults-and-separately-fetched-model-data"></a>

可以将控件默认值与各自独立加载的数据集放在同一个 `vars` 对象中。例如，下面这个模型初始化了一个视角预设，同时从不同接口分别加载标签与边界数据。

```json
{
    "vars": {
        "cameraPreset": "low-angle",
        "labelsURL": "/assets/labels.json",
        "bordersURL": "/assets/borders.json"
    }
}
```

每个响应会分别发布到对应的模型键 `labels` 或 `borders`。控件可以使用 `valueKey: 'cameraPreset'`，其他组件也能绑定到同一个值。当模型同时管理控件状态与远程数据时，选择[单变量 URL 获取](jaml-format.zh.md#fetch-individual-model-variables)；当单个接口返回整份模型字段字典时，使用顶层 [`varsURL`](jaml-format.zh.md#load-model-fields-with-varsurl)。

## 私有运行时数据

<a id="private-runtime-data"></a>

渲染器可以响应请求/选项状态的变化，自行获取数据并重绘，父组件无需代为拉取再分发结果。[URL 后缀](jaml-format.zh.md#param-suffixes--keysuffix)接受 URL 字符串或请求选项对象：`dataUrl` 将响应写入 `data`，`valueUrl` 将响应写入 `value`。目标元素必须支持该参数及对应的响应数据结构。

下面这个完整定义要求应用提供 `/api/sales/chart` 接口返回图表数据集格式（例如 `[['Period', 'Sales'], ['Jan', 120]]`），并具备图表集成环境：

```javascript
export default {
    type: 'container',
    vars: { request: { region: 'US', period: 'month', version: 0 } },
    components: [
        {
            type: 'chart-line',
            styles: ['css(height:15rem;width:20rem)'],
            dataUrl: {
                url: '/api/sales/chart',
                params: { region: '{{request.region}}', period: '{{request.period}}' },
                version: '{{request.version}}'
            }
        },
        { type: 'button', cap: 'Refresh', onclick: 'this.model.vars.request.version++' }
    ]
};
```

### 刷新逻辑参数未变的请求

<a id="refresh-unchanged-logical-arguments"></a>

前后相等的请求选项值不一定会再次触发拉取。可在请求选项对象中绑定一个由应用维护的变化标记（如上例中的 `version` 计数器），从而在逻辑查询参数不变的前提下让刷新可被感知。不断变化的时间戳也能起到相同作用，但同一毫秒内重复生成的时间戳无法区分。`version` 和 `timestamp` 都是普通的应用字段，并非 JAML 保留的刷新 API。如果不想把该标记发送给后端接口，请将其放在 `params`/`data` 之外。

这种模式走的是普通组件的 URL 请求路径，其默认覆盖策略会绕过共享 Promise。如果显式开启了请求共享，变化的标记仍可能复用已保留的 Promise：让响应式选项失效与强制发起新的后端调用是两件不同的事。自定义请求时，请保留预期的取消、新鲜度与响应顺序策略。

## 共享数据归属方

<a id="shared-data-owner"></a>

当多个消费者共享同一份逻辑数据集时，优先使用不可见的 `data` 虚拟组件作为显式归属方：

**`data.valueUrl` → `data.value` → `valueKey: 'salesData'` → 监听消费者**

`data` 是一个具备输入能力的隐藏表示器。`valueUrl` 负责获取其值，值变更通过 `valueKey` 发布，共享载荷即为其 `value`。支持选项数据的消费者（包括表格与图表）可以直接使用 `dataWatcher: 'salesData'`；需要其他数据形态的消费者则可以通过绑定投影转换到受支持的参数。每个渲染器仍然需要符合自身要求的响应格式。

下面这个应用定义要求 `/api/sales` 返回类似 `[{ period: 'Jan', sales: 120 }]` 的记录。表格直接消费记录数组，图表则在不重复请求的前提下派生出图表数据集：

```javascript
export default {
    type: 'container',
    vars: { request: { region: 'US', version: 0 }, salesData: [] },
    components: [
        {
            type: 'data',
            valueKey: 'salesData',
            valueUrl: {
                url: '/api/sales',
                params: { region: '{{request.region}}' },
                version: '{{request.version}}'
            }
        },
        { type: 'table', dataWatcher: 'salesData' },
        {
            type: 'chart-line',
            styles: ['css(height:15rem;width:20rem)'],
            data: "{{[['Period', 'Sales'], ...salesData.map(row => [row.period, row.sales]) ]}}"
        },
        { type: 'button', cap: 'Refresh sales', onclick: 'this.model.vars.request.version++' }
    ]
};
```

确保生产者与消费者处于预期的模型/消息代理作用域中。使用显式命名消息代理时，编写 `valueKey: 'salesData@brokerName'` 和 `dataWatcher: 'salesData@brokerName'`，且绑定投影必须解析同一数据作用域。关于初始化与作用域规则，请参阅[消息代理](binder.zh.md#brokers)和[监听器](binder.zh.md#valuewatcher--statewatcher--datawatcher)。将值更新为相等值不一定会再次触发变更通知。加载态、错误处理、刷新生命周期和空状态仍需由应用自行决策。

当表格和图表的请求归属彼此独立时，各自独立拉取依然完全合理；但对于同一份共享逻辑数据集，设立专门的归属方能让所有权和数据一致性更加清晰。

## 请求共享与缓存限制

<a id="request-sharing-and-cache-limits"></a>

请求引擎支持**进行中请求 Promise 共享及完成后的短暂保留**。它既不是 400 ms 的批量合并/防抖窗口，也不是对所有 JAML 请求的统一保证：

-   开启共享时，匹配的请求可以复用仍在进行的 Promise。进行中的任务共享时间可以超过 400 ms。默认保留时长为**源请求完成后的 400 ms**；若请求出错，则会移除对应的源缓存条目。每个调用方仍会各自执行自己的响应处理与转换。
-   请求标识由去除查询参数后的 URL、响应类型（默认为 `auto`），以及合并后的 `data` 与 `params` 哈希值（重复键以 `params` 为准）共同决定。这是基于哈希的身份判断，并非完整的语义等价比较：数组顺序与小数的精细数值差异不一定能被哈希可靠区分。
-   HTTP 方法和请求头不参与该身份标识计算。请勿依赖它隔离具有不同鉴权信息或不同方法语义的请求。该机制仅适用于框架请求引擎，不涵盖任意原生浏览器 `fetch` 调用。
-   任何真值 `override` 都会绕过共享。普通非轮询组件的 `*Url` 请求默认会提供一个覆盖函数，用以取代自身早先的未完成请求；因此两个此类消费者**并不保证共享同一次后端调用**。
-   显式设置 `override: false` 可以在该路径上允许共享，但同时也会移除默认的旧请求取代取消机制。刷新操作可能会复用到保留中的旧响应，且响应到达顺序的处理仍需符合应用需求。切勿机械地给每个渲染器都加上这个选项。

因此，对于共享的逻辑数据集，请使用共享的 `data` 归属方；把有条件的请求共享视为面向兼容独立请求的效率优化机制。在依赖其新鲜度或后端调用次数之前，请先核实已安装运行时的请求策略。
