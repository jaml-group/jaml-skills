# JAML® 快速入门

[English](tutorial.md)

**JAML**（JSON Assembly Markup Language，JSON 组装标记语言）允许你用普通的 JSON 对象或 JavaScript 对象描述完整的 UI。在运行时，JAML 解析器会遍历该对象、创建 JAM-UI Web Components、连接响应式数据，并将所有内容渲染到 DOM 中。

---

如需了解运行时配置、Wiki 链接以及实时检查，请先阅读[运行与测试 JAML](running-and-testing.zh.md)。

如需了解从设计到验证的完整路径以及场景选择，请参阅[构建 JAML UI](building-ui.zh.md)。本教程将介绍该工作流中所使用的语言要素。

## JAML 一览

<a id="jaml-at-a-glance"></a>

可以将 JAML 对象理解为一棵 UI 树：每个对象创建一个元素，`components` 包含其子元素。

| 组成部分   | 示例                                                   | 作用                                 |
| ---------- | ------------------------------------------------------ | ------------------------------------ |
| 元素类型   | `"type": "button"`                                     | 指定要创建的 JAM-UI 元素             |
| 元素参数   | `"cap": "Save"`, `"data": [...]`, `"stylize": "panel"` | 直接配置该元素                       |
| 子树结构   | `"components": [...]`                                  | 按渲染顺序嵌套子元素                 |
| 局部状态   | `"vars": { "count": 0 }` 与 `"{{count}}"`              | 使数据值具备响应式能力               |
| 运行时控制 | `buildFor`, `showIf`, `watchers`, `timers`             | 循环、条件渲染、响应式监听与定时任务 |
| 行为层     | `on`, `styles`, `plugins`                              | 事件、可复用样式以及挂载/卸载行为    |

对于应用、面板、表单或列表尺度的 JAML，应为结构节点赋予语义化的 `stylize` 角色，例如 `app`、`header`、`main`、`panel`、`form`、`field`、`actions`、`list` 和 `item`。这样当前激活的主题即可自动为结构提供样式，而 `styles` 和 `plugins` 则专注于显式的视觉处理与行为。

---

## 1. Hello World

最简 JAML 对象只需要一个 `type`。其他所有键要么是 JAML 控制键，要么是直接写在顶层的元素参数。

```json jaml-playground
{
    "type": "button",
    "icon": "👋",
    "cap": "Hello JAML.",
    "onclick": "this.shake()"
}
```

`icon` 和 `cap` 是 `button` 元素的参数，分别表示按钮图标和标签文本。

---

## 2. 使用 `components` 嵌套元素

<a id="2-nesting-with-components"></a>

使用 `components` 数组在父元素内嵌套子元素。

```json jaml-playground
{
    "type": "container",
    "components": [
        { "type": "input", "cap": "Name", "placeholder": "Enter your name" },
        { "type": "input-number", "cap": "Age", "defaultValue": 18, "step": 1, "min": 0, "max": 100 },
        { "type": "button-cta", "cap": "Submit" }
    ]
}
```

子元素会按数组顺序渲染在父元素内部。

> **提示：** 当元素需要特定变体时，使用复合类型（例如 `"button-cta"`）。

---

## 3. 使用 `valueKey` 收集表单数据

<a id="3-collecting-form-data-with-valuekey"></a>

使用 `valueKey` 标记任意输入控件。按钮上的 `msgFormat` JAML 键会在点击时收集并广播所有已标记的值。

```json jaml-playground
{
    "type": "container",
    "components": [
        {
            "type": "input",
            "cap": "Username",
            "valueKey": "username"
        },
        {
            "type": "select",
            "cap": "Role",
            "data": [
                { "name": "Admin", "value": "admin" },
                { "name": "User", "value": "user" }
            ],
            "defaultValue": "user",
            "valueKey": "role"
        },
        {
            "type": "button-cta",
            "cap": "Save",
            "msgFormat": { "msgKey": "formResult" }
        }
    ]
}
```

如需命令式访问，可在元素的 `onclick` 钩子内使用 `this.model.getFormData()`——在任意元素回调内部，`this.model` 始终指向根 Model：

```json jaml-playground
{
    "type": "container",
    "components": [
        { "type": "input", "cap": "Username", "valueKey": "username" },
        { "type": "input-number", "cap": "Age", "valueKey": "age" },
        {
            "type": "button-cta",
            "cap": "Save",
            "onclick": "nutmeg.success(this.model.getFormData())"
        }
    ]
}
```

---

## 4. 使用 `vars` 与 `{{binder}}` 实现响应式数据

<a id="4-reactive-data-with-vars-and-binder"></a>

在根对象上声明 `vars`。在任意位置使用 `"{{key}}"` 语法即可响应式地绑定值。更新 `model.vars.key` 会自动重新渲染所有已绑定的元素。

```json jaml-playground
{
    "type": "wrapper",
    "vars": { "count": 0 },
    "components": [
        {
            "type": "button",
            "icon": "⬇",
            "onclick": "this.model.vars.count--"
        },
        {
            "type": "indicator",
            "cap": "Counter",
            "value": "{{count}}"
        },
        {
            "type": "button",
            "icon": "⬆",
            "onclick": "this.model.vars.count++"
        },
        {
            "type": "button",
            "cap": "Reset",
            "onclick": "this.model.vars.count = 0"
        }
    ]
}
```

> 在元素钩子（`onclick`、`onvaluechange` 等）内部，`this` 指向**元素本身**。使用 `this.model` 访问根 Model，或使用 `this.cmpt` 访问构建该元素的组件。
> 你也可以直接使用 `this.vars.key` 或 `this.model.key` 访问响应式变量。

---

## 5. 使用 `buildFor` 循环渲染

<a id="5-looping-with-buildfor"></a>

使用 `buildFor` 为 `vars` 中数组的每一项渲染一个组件。

```json jaml-playground
{
    "type": "container",
    "vars": {
        "users": [
            { "name": "Alice", "role": "Admin" },
            { "name": "Bob", "role": "User" }
        ]
    },
    "components": [
        {
            "buildFor": "user in users",
            "type": "badge",
            "color": "random",
            "cap": "{{user.name}}",
            "content": "{{user.role}}"
        }
    ]
}
```

`buildFor` 接受形如 `"(item, idx, key) in dataKey"` 的字符串。可使用 `props` 注入局部别名。

---

## 6. 监听器（`watchers`）——响应数据变化

<a id="6-watchers--reacting-to-data-changes"></a>

使用 `watchers` 在某个响应式键发生变化时执行回调。在监听器回调内部，`this` 指向**元素本身**。

```json jaml-playground
{
    "type": "container",
    "components": [
        {
            "type": "input-number",
            "cap": "Score (0–100)",
            "min": 0,
            "max": 100,
            "unit": "%",
            "defaultValue": 60,
            "valueKey": "score"
        },
        {
            "type": "indicator",
            "cap": "Grade",
            "watchers": {
                "score": "(value) => { this.value = value >= 90 ? 'A' : value >= 80 ? 'B' : value >= 70 ? 'C' : value >= 60 ? 'D' : 'F'; }"
            }
        }
    ]
}
```

简写形式：`valueWatcher`、`stateWatcher`、`dataWatcher` 会自动将键连接到元素的 `value`、`state` 或 `data`。

---

## 7. 样式——`styles` 数组

<a id="7-styles--the-styles-array"></a>

`styles` 是一个按顺序应用到元素的样式描述符数组。每个条目可以是字符串路径、函数或样式对象。

```json jaml-playground
{
    "type": "button-ghost",
    "cap": "Styled Button",
    "styles": ["css(padding:xs l)", "hover(color:ac)", "active(backgroundColor:ac;color:onac)"]
}
```

`css(padding:xs l)` 使用了主题间距令牌：`xs` 用于上下内边距，`l` 用于左右内边距。令牌展开取决于具体的 CSS 属性；在对应属性中，`xs` 可以代表间距、圆角、边框宽度或字号，而 `ac`/`onac` 则是颜色别名。这些都是 JAML CSS 简写，而非浏览器原生 CSS 值。在表达式中使用它们之前，请查阅[属性/令牌对照表与替换限制](Styles/common/css.zh.md#property-aware-token-values)。

字符串样式支持在括号内传参：`"styleName(key:value;key2:value2)"`。内置样式可通过全局 `Styles` 对象访问。你也可以使用 `css` 样式应用内联 CSS，或使用 `hover`、`active`、`before`、`after` 为特定状态应用样式。

---

## 8. 插件——`plugins` 数组

<a id="8-plugins--the-plugins-array"></a>

`plugins` 是一个在元素挂载时按顺序应用的插件描述符数组。

```json jaml-playground
{
    "type": "container",
    "plugins": ["popup.tip(subTip:true)"],
    "components": [
        {
            "type": "checkbox",
            "cap": "Admin",
            "tip": "Grants full system access.",
            "autoTip": true,
            "data": [
                { "name": "read", "value": 1 },
                { "name": "write", "value": 2 },
                { "name": "delete", "value": 3 }
            ]
        }
    ]
}
```

内置插件位于 `Plugins.*` 命名空间下。完整列表请参见[JAML 插件](./Plugins/plugins.zh.md)。

---

## 9. 使用 `on` 绑定事件

<a id="9-events-with-on"></a>

使用 `on` 对象一次性附加多个事件监听器。

```json jaml-playground
{
    "type": "input",
    "cap": "Search",
    "on": {
        "valuechange": "nutmeg.info('value changed: ' + (this.value || 'empty'), { id: 'search' });",
        "mount": "nutmeg.orange('mounted, id:' + this.id, { id: 'search' });"
    }
}
```

诸如 `onclick`、`onvaluechange`、`onmount` 等单个钩子也可以直接作为顶层键书写。

---

## 10. JavaScript 对象（不仅限于 JSON）

<a id="10-javascript-objects-not-just-json"></a>

JAML 并不局限于 JSON。任何 JavaScript 对象都是合法的——函数、类实例、计算值全部受支持。

```javascript jaml-playground
export default {
    type: 'container',
    vars: { now: Date.now() },
    components: [
        {
            type: 'indicator',
            cap: 'Time',
            value: '{{now}}',
            formatter: (v) => new Date(v).toLocaleTimeString()
        },
        {
            type: 'button',
            cap: 'Refresh',
            onclick() {
                this.model.now = Date.now();
            }
        }
    ]
};
```

---

## 下一步

<a id="whats-next"></a>

| 主题         | 链接                                  |
| ------------ | ------------------------------------- |
| 全部 JAML 键 | [JAML 格式](./JAML/jaml-format.zh.md) |
| 组件 API     | [组件](./JAML/component.zh.md)        |
| 插件参考     | [插件](./Plugins/plugins.zh.md)       |
| 样式参考     | [样式](./Styles/styles.zh.md)         |
| 全部元素     | [JAM-UI](./JAM-UI/JAM-UI.zh.md)       |
