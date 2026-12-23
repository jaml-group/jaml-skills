# JAML 插件总览

[English](plugins.md)

可通过[插件索引](index.zh.md)查找已导出能力的家族指南。本页说明跨插件家族的所有权模型与组合方式。

插件通过 `plug(el)` 向元素附加行为，并通过 `unplug(el)` 释放其拥有的资源。公开的 `Styles.*` 配方经常在内部组合插件。`styles` 键通过 `Styles` 解析样式条目；`plugins` 键则通过 `Plugins` 解析行为条目。

## 选择入口

<a id="choose-an-entry-point"></a>

| 需求                       | 优先使用                                                                                    | 原因 / 何时进一步深入                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 拖动或调整卡片尺寸         | 在 `styles` 中使用 [`interact.movable` / `interact.resizable`](../Styles/interact.zh.md)    | 托管拖拽初始化与清理；需要命令式控制时可直接使用 [Damson](./dragndrop.zh.md) |
| 重新排序子元素             | 在 `styles` 中使用 [`interact.sortable`](./sortable.zh.md)                                  | 托管排序与清理；仅使用 `movable` 不会对集合重新排序                          |
| 选择画布或图谱元素         | 在 `styles` 中使用 [`interact.selectable`](./selectable.zh.md)                              | 托管 `.selected`（`.jam-selected`）、可选框选、成组移动与组缩放              |
| 平移/缩放视口              | 在 `styles` 中使用 [`interact.panNZoom`](./pannzoom.zh.md)                                  | 协调外部视口时可直接调用底层引擎 API                                         |
| 悬停景深或指针跟随效果     | [`hover.parallax`](./parallax.zh.md)、[`auto.moveAlong`](./move.zh.md)                      | 选用样式文档中列出的参数；引擎选项不会自动成为样式选项                       |
| 限制可见滚动行数           | [`interact.virtualScroll`](../Styles/interact.zh.md#interactvirtualscroll)                  | 选择方案前请先阅读行高与滚动契约                                             |
| 工具提示或上下文帮助       | 在 `plugins` 中使用 [`popup.tip` / `popup.helper`](./popup.zh.md)                           | 在所属容器区域内委托生效；重复挂载前先检查应用级是否已安装                   |
| 响应标题或其他插槽分配变化 | [具名插槽生命周期](../JAM-UI/JAM-UI.zh.md#named-slot-lifecycle)                             | 使用既有事件加初始读取；在引入 DOM 观察器前先核对触发限制                    |
| 观察子节点或可见性变化     | [`observe.child` / `observe.intersection`](./observe.zh.md)                                 | 当应用逻辑需要观察回调而非视觉效果处理时使用                                 |
| 驱动路由出口导航           | [`router` / `subRouter`](./router-plugins.zh.md)                                            | 路由生命周期托管路由资源与嵌套出口                                           |
| 在目标之间拖拽数据         | 在 `plugins` 中使用 [`interact.draggable` / `interact.droppable`](./interact-plugins.zh.md) | 与移动元素在屏幕上的位置不同                                                 |
| 构建可复用视觉配方         | [`Styles.registerPlugin`](../Styles/styles.zh.md#styles-methods)                            | 将已有样式/插件组合并注册为具名样式                                          |
| 附加带显式清理的应用行为   | `Plugins.registerPlugin` 或含 `plug` / `unplug` 的对象                                      | 维护逐元素状态，并妥善清理监听器、定时器及自有节点                           |

对于交互式终端，[可选终端表面](terminal-surface.zh.md)会注册一个独立交付的仿真器插件。其屏幕生命周期独立于应用的连接、进程与持久化所有者。

## 生命周期与所有权

<a id="lifecycle-and-ownership"></a>

`AbstractElement` 在初次连接时会先挂载其配置的全部插件（每个一次），随后再应用外部样式与局部样式。`addPlugin` 会立即执行挂载；`removePlugin` 会执行卸载；`destroy` 会卸载全部已配置插件。DOM 临时断开会派发 `unmount` 事件，但并不等同于销毁。普通插件若需随挂载状态暂停与恢复，应自行监听 `mount` / `unmount` 事件，并在卸载时移除这些监听器。

由样式拥有的行为遵循对应样式的 apply/revert 生命周期；部分样式还会额外使用 mount/unmount 钩子。混用不同生命周期机制前，请先阅读所属样式的实现与文档。对同一目标元素，同一引擎只应通过单一所有者安装，尤其是当某个样式已经负责创建并销毁该引擎时。

静态注册表元数据并未穷举所有透传字典。路由、拖拽引擎及任意属性等由源码支持的选项，即使分析器报出未知参数提示，也可能合法有效。请以实际实现与运行时效果为准，切勿通过类比其他插件来臆造参数。

---

## `IPlugin` 接口

<a id="the-iplugin-interface"></a>

```typescript
interface IPlugin {
    id: string; // stable plugin-instance identity
    desc?: string; // human-readable description
    comment?: string; // additional notes
    args: Dictionary; // configuration arguments
    path?: string[]; // dot-path used for string lookup (e.g. ['popup', 'tip'])
    pluggerId?: string; // owning style identity when composed by a style

    plug(el: HTMLElement, args?: PluginArgs): any;
    unplug(el: HTMLElement, args?: PluginArgs): any;

    hasData(target: any): boolean;
    getData(target: any, key?: string, fallback?: any): any;
    removeData(target: any): any;
}
```

`getData(target)` / `removeData(target)` 允许插件在框架的按目标插件数据存储中保存逐元素的私有状态。

---

## 直接函数插件的目标校验

<a id="direct-function-plugin-target-validation"></a>

对于直接构造的 `FunctionPlugin` 或 `pluginBuilder` 选项，`validateTarget(target): void` 会在注册应用状态和销毁清理钩子之前同步执行。在该钩子中抛出异常，即可在安装行为之前拒绝不兼容的宿主元素。普通的 `plug` 回调会经过异常隔离处理，不具备同等的拒绝边界。

此选项仅属于直接构造契约。`Plugins.registerPlugin` 目前不会通过其注册参数结构转发 `validateTarget`。

## `plugins` 参数

<a id="the-plugins-param"></a>

任意元素或 JAML 组件都支持 `plugins` 数组。条目会在元素初次连接期间按顺序应用；详见上文生命周期契约。

### 插件条目格式

<a id="plugin-entry-formats"></a>

| 格式           | 类型       | 说明                            | 备注                                                                 |
| -------------- | ---------- | ------------------------------- | -------------------------------------------------------------------- |
| 字符串路径     | `string`   | 全局 `Plugins` 对象上的点分路径 | 可省略开头的 `Plugins.` 前缀。无参数                                 |
| 带参字符串路径 | `string`   | 带分号分隔参数的点分路径        | `"popup.tip(subTip:true;showDelay:200)"`。字面参数由字符串解析器解析 |
| 插件对象字面量 | `object`   | `{ plug, unplug }`              | 行内匿名插件                                                         |
| 预构建实例     | `IPlugin`  | 一个插件实例                    | `Plugins.observe.child({})`                                          |
| 工厂调用       | `Function` | 传入参数调用插件构建器          | `Plugins.popup.tip({ subTip: true })` — 仅限 JS                      |

```json jaml-playground
{
    "type": "container",
    "plugins": ["popup.tip(subTip:true)", "observe.child"]
}
```

```javascript jaml-playground
export default {
    type: 'container',
    plugins: [
        Plugins.popup.tip({ subTip: true }),
        Plugins.observe.child({}),
        {
            plug(el, args) {
                el.classList.add('custom-plugin');
            },
            unplug(el, args) {
                el.classList.remove('custom-plugin');
            }
        }
    ]
};
```

---

## 内置插件

<a id="built-in-plugins"></a>

所有内置插件均挂载在全局 `Plugins` 对象下，并按命名空间组织：

```
Plugins
  ├── popup          Tooltip, help, title, floating-tip popups
  ├── shortcut       Search and action shortcuts
  ├── event          Scroll progress tracking
  ├── interact       Drag-and-drop
  ├── observe        Mutation and intersection observers
  ├── composable     Dashboard grid composition
  ├── router         SPA routing
  ├── subRouter      Nested/passive route outlet
  └── global         User-extensible container
```

---

## `Plugins` 命名空间参考

<a id="plugins-namespace-reference"></a>

各插件命名空间的详细文档：

| 命名空间               | 变体                                    | 文档                                             |
| ---------------------- | --------------------------------------- | ------------------------------------------------ |
| `popup.*`              | `tip`, `floatingTip`, `title`, `helper` | [popup](./popup.zh.md)                           |
| `shortcut.*`           | `search`                                | [shortcut](./shortcut.zh.md)                     |
| `event.*`              | `scrollProgress`                        | [event](./event.zh.md)                           |
| `interact.*`           | `draggable`, `droppable`                | [interact-plugins](./interact-plugins.zh.md)     |
| `observe.*`            | `child`, `intersection`                 | [observe](./observe.zh.md)                       |
| `composable.*`         | `composable`                            | [composable-plugins](./composable-plugins.zh.md) |
| `router` / `subRouter` | —                                       | [router-plugins](./router-plugins.zh.md)         |

### `Plugins.registerPlugin(path, option)`

在全局 `Plugins` 对象上注册一棵插件树。`option` 可包含插件参数对象（`desc`、`args`、`plug`、`unplug`）以及嵌套子节点。

```javascript
Plugins.registerPlugin('global.highlight', {
    desc: 'Highlight while plugged',
    args: { color: { type: 'string', default: 'hsl(45 100% 50%)' } },
    plug(el, args) {
        this.getData(el).background = el.style.background;
        el.style.background = args.color;
    },
    unplug(el) {
        el.style.background = this.getData(el).background;
        this.removeData(el);
    }
});
```

---

## 独立插件引擎

<a id="individual-plugins"></a>

这些是被样式和全局 API 所驱动的底层引擎，文档化以支持直接命令式调用：

### 通过样式暴露的插件

<a id="style-exposed-plugins"></a>

| 插件                | 所属样式                                 | 全局入口 | 文档                             |
| ------------------- | ---------------------------------------- | -------- | -------------------------------- |
| `PearPanNZoom`      | `interact.panNZoom`                      | `pear.*` | [pannzoom](./pannzoom.zh.md)     |
| `DamsonDragNDrop`   | `interact.movable`, `interact.resizable` | —        | [dragndrop](./dragndrop.zh.md)   |
| `PineappleParallax` | `hover.parallax`                         | —        | [parallax](./parallax.zh.md)     |
| `MelonMove`         | `auto.moveAlong`, `hover.spotlight`      | —        | [move](./move.zh.md)             |
| `SantolSortable`    | `interact.sortable`                      | —        | [sortable](./sortable.zh.md)     |
| `SatsumaSelectable` | `interact.selectable`                    | —        | [selectable](./selectable.zh.md) |
| `SaigonScroll`      | `interact.virtualScroll`, `table.*`      | —        | [scroll](./scroll.zh.md)         |
| `AvocadoAnimation`  | 在各类样式中用于缓动控制                 | —        | [animation](./animation.zh.md)   |

### 全局单例

<a id="global-singletons"></a>

| 插件                              | 全局入口       | 文档                           |
| --------------------------------- | -------------- | ------------------------------ |
| `LimeLog`                         | `lime.*`       | [log](./log.zh.md)             |
| `RaspberryRequest`                | `raspberry.*`  | [request](./request.zh.md)     |
| `StrawberrySocket`                | —              | [socket](./socket.zh.md)       |
| `ImbuInterval`                    | —              | [interval](./interval.zh.md)   |
| `LycheeLine` / `LycheeLineEditor` | `lychee.*` / — | [line](./line.zh.md)           |
| `MandarinMarkdown`                | `jamd`         | [markdown](./markdown.zh.md)   |
| `RambutanRouter`                  | `rambutan.*`   | [router](./router.zh.md)       |
| `CurrantComposable`               | —              | [dashboard](./dashboard.zh.md) |

---

## 插件参数字符串格式

<a id="plugin-args-string-format"></a>

使用字符串插件路径时，参数写在圆括号内，以分号分隔的 `key:value` 键值对形式传入。

```
"pluginName(key:value;key2:value2)"
```

字符串解析器接受字面数字、布尔值、字符串、数组与对象。插件与样式的参数配置档案（profile）提供简写选择、类型转换、默认值及单位处理。回调会收到解析后的最终参数；对于允许开放选项的插件，未知字典键会被保留。未配置参数档案的构造函数则保留其直接传参行为。

```json jaml-playground
{
    "type": "button",
    "cap": "Hover for a tip",
    "tip": "Plugin arguments",
    "plugins": ["popup.tip(subTip:true;showDelay:200)", "observe.intersection(showing:(el)=>el.style.opacity='1')"]
}
```

---

## 编写自定义插件

<a id="authoring-a-custom-plugin"></a>

### 普通对象插件

<a id="plain-object-plugin"></a>

最简单的插件是一个包含 `plug` 与 `unplug` 方法的普通对象。

```javascript
const myPlugin = {
    desc: 'Log mount/unmount',
    args: {},
    plug(el, args) {
        console.log('Plugin mounted on', el.tagName);
        this.getData(el).originalBg = el.style.background;
        el.style.background = 'hsl(45 100% 50%)';
    },
    unplug(el, args) {
        el.style.background = this.getData(el).originalBg || '';
        this.removeData(el);
    }
};

// Use directly:
// { type: 'button', cap: 'Hover me', plugins: [myPlugin] }
```

### 可复用行为

<a id="reusable-behavior"></a>

使用上文的 `Plugins.registerPlugin(path, option)` 注册具名插件，并在 JavaScript 中传入参数调用生成的构建器（`Plugins.global.highlight({ color: 'hsl(45 100% 50%)' })`）。在 JSON 中可通过字符串路径选择同一个已注册行为。构建器引用本身并非预构建的插件实例：放入 `plugins` 之前必须先调用它。

对于视觉配方，建议优先使用[样式注册](../Styles/styles.zh.md#styles-methods)，它能够组合多个插件，并托管样式参数默认值以及 apply/revert 生命周期。请保持清理逻辑对称：还原曾修改的属性值、移除事件监听器、取消定时器/动画，并释放逐目标存储数据。

---

## 外部插件

<a id="external-plugins"></a>

外部插件会在首次使用时从独立的 JS 资源包中懒加载。加载器期望插件注册在 `jam.External.namespace.name` 下。

下方集成示例需要应用自行提供用于注册 `jam.External.example.chart` 的 `jam-example-chart.js`，它并非可独立运行的演练场演示。

```javascript
const external = new jam.ExternalPlugin(
    { chartLib: 'echarts' },
    {
        success: () => nutmeg.success('External plugin loaded'),
        error: () => nutmeg.error('Failed to load plugin')
    }
);
external.path = ['example', 'chart'];
export default { type: 'container', plugins: [external] };
```

当 `ExternalPlugin` 挂载时，会先在全局作用域检查 `jam.External.{path}`。若未找到，则会按资源方式拉取 `jam-{path}.js`，随后从已加载的模块中读取 `plug`/`unplug` 函数。
