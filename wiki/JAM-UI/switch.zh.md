# switch

[English](switch.md)

**类：** `SunflowerSwitch` · **类型：** `"switch"` · **继承：** `AbstractInputElement`

提供六种视觉子类型的布尔开关控件。其值始终为 `boolean`（内部 `modifier` 默认使用 `toBoolean`，因此任何真值输入都会转换为 `true`）。

| 复合类型            | 特化类型     | 说明                                 |
| ------------------- | ------------ | ------------------------------------ |
| `"switch"`（默认）  | `"slider"`   | 带 `<input type="range">` 的滑动开关 |
| `"switch-checkbox"` | `"checkbox"` | 带勾选动画的样式化复选框             |
| `"switch-radio"`    | `"radio"`    | 样式化单选按钮                       |
| `"switch-button"`   | `"button"`   | 点击时切换 `jam-checked` 的按钮      |
| `"switch-ghost"`    | `"ghost"`    | 透明/幽灵按钮                        |
| `"switch-outline"`  | `"outline"`  | 轮廓样式按钮                         |

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "switch",
    "cap": "Dark Mode",
    "defaultValue": false
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的全部参数。

| 参数             | 类型      | 默认值  | 说明                                                                                                                           |
| ---------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `checked`        | `boolean` | —       | `value` 的别名。用于读取或设置布尔状态。                                                                                       |
| `indeterminate`  | `boolean` | `false` | 三态不确定模式（checkbox 子类型）。显示短横线而非勾选或空白。                                                                  |
| `bindKey`        | `string`  | —       | 键盘快捷键（例如 `"Space"`、`"Enter"`）：位于 [`interact.keyScope`](../Styles/interact.zh.md#entry-interact-keyscope) 内时限定于该聚焦作用域，否则在 `document.body` 获焦时全局生效；与滑块聚焦激活相互独立。 |
| `holdingOn`      | `boolean` | `false` | 为 `true` 时，仅在按住鼠标按键或键盘按键期间值为 `true`（`mousedown`/`keydown` 设为 `true`，`mouseup`/`keyup` 设为 `false`）。 |
| `triggeredByKey` | `boolean` | `false` | 只读标志：若最近一次 `setValue()` 源自键盘事件，则为 `true`。                                                                  |

---

## 插槽

<a id="slots"></a>

| 插槽          | 说明                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `icon`        | 图标内容（所有子类型）。                                                                                                         |
| `cap`（默认） | 标签文本（所有子类型）。                                                                                                         |
| `box`         | 自定义复选框/单选框元素。对于 checkbox/radio 子类型，若未提供则自动创建 `<span class="box"><span class="check"></span></span>`。 |
| `slider`      | 自定义滑块输入。对于 slider 子类型，若未提供则自动创建 `<input type="range" min="0" max="100">`。                                |

---

## 事件

<a id="events"></a>

| 事件          | Detail                                              | 说明                                                                   |
| ------------- | --------------------------------------------------- | ---------------------------------------------------------------------- |
| `valuechange` | `{ value, oldValue }`                               | 继承自 `AbstractInputElement`。值变化时触发。                          |
| `keydown`     | `{ code, key, shiftKey, ctrlKey, altKey, metaKey }` | 按下 `bindKey` 时触发。                                                |
| `keyup`       | `{ code, key, shiftKey, ctrlKey, altKey, metaKey }` | 松开 `bindKey` 时触发。                                                |
| `click`       | —                                                   | 切换值（除非 `holdingOn` 为 `true`，此时改用 `mousedown`/`mouseup`）。 |

---

## 示例

<a id="examples"></a>

如需可恢复至无选中状态的互斥开关组，请参阅[可取消的开关组配方](../utils.zh.md#cancelable-switch-group)及其运行时兼容性说明。当应用代码自行管理分组时，可使用[分组工具函数](../utils.zh.md#checked-state-and-group-helpers)；`updateSiblingsCheckedState` 会协调已更新的目标项，而不会再次切换其状态。

### 选中状态与图标呈现

<a id="checked-state-and-icon-presentation"></a>

收藏开关是一个自带标题与图标的单一 switch。幽灵外观选择 `switch-ghost`（填充按钮选择 `switch-button`）；`switch-ghostbutton` 不是原生子类型。开关自身拥有布尔值与点击切换逻辑。启用 `autoState: true` 后，选中状态更新会在值为 `true` 时选择 `checked`，未选中且处于不确定态时选择 `indeterminate`，其余情况选择 `default`。将开关值设为 `true` 会清除不确定态。

将两种图标呈现都放在该状态映射中。应用下一状态样式之前，会先还原上一状态的样式，因此图标渲染器能够恢复其文本并应用下一种呈现方式。持久的 `icon.attrs(...)` 样式作用于已有的 `icon` 插槽内容。实现这种局部布尔呈现无需额外的图标元素、标签、点击处理器或绑定状态表达式。

此示例需要宿主环境中加载 Font Awesome CSS 以及对应的 regular/solid 字体。配套的 playground 已加载这些资源。`star` 在内置的两种字形风格中均可用；替换为 `thumbtack` 或其他字形时，请先在实际字体包中确认两种风格均存在。图标样式仅选择呈现方式，不会下载字体。

```javascript jaml-playground
export default {
    type: 'switch-ghost',
    cap: 'Favorite',
    icon: 'star',
    defaultValue: false,
    autoState: true,
    styles: ['icon.attrs(aria-hidden:true)'],
    states: {
        default: { styles: ['icon.regular'] },
        checked: { styles: ['icon.solid'] }
    }
};
```

通用组合模式为：**原生值所有者 → 原生状态投影 → 既有部件的状态专属呈现**。若收藏值归模型所有，可添加 `valueKey: 'favorite'` 并在所属模型中初始化该键；其他消费者也可以绑定到同一个键。切换动作仍归该开关所有。当呈现依赖于额外事实（例如持久化进行中或失败）时，应改用显式绑定的 `state`，并关闭 `autoState`。切换此图标不需要常规的 `check.*` 定位样式。

`icon.attrs(aria-hidden:true)` 会隐藏装饰性的 `icon` 插槽内容，而可见的 `cap` 负责说明用途。为何不能用精确全字符串搜索作为合法性检验，请参阅[组合样式路径](../Styles/styles.zh.md#compose-style-paths-by-target-and-operation)。请将持久插槽属性保留在状态样式之外，并避免在持久 `styles` 数组中放入相互冲突的 regular/solid 渲染器。

验证初始的 false/regular 渲染、点击切换到 true/solid、再点击切回 false/regular。重复该循环并测试编程调用 `setValue(true)` / `setValue(false)`；每个状态都应保持单一图标、对应的字体呈现、可见几何尺寸以及装饰属性，且不残留字面图标名称文本。

当前的原生 ghost/button 变体不会继承默认滑块的聚焦键盘与 ARIA 行为。如需原生键盘可操作的设置开关，请对 `type: 'switch'` 使用相同的图标与状态配置；在下方所述的修正运行时中，其宿主元素拥有焦点、Space/Enter 操作和 `aria-checked`。此图标示例并不为 ghost 变体建立键盘无障碍支持。

### 默认滑块开关

<a id="default-slider-toggle"></a>

```json jaml-playground
{
    "type": "switch",
    "cap": "Enable notifications",
    "defaultValue": true
}
```

### 带不确定状态的复选框

<a id="checkbox-with-indeterminate-state"></a>

```javascript jaml-playground
export default {
    type: 'switch-checkbox',
    cap: 'Select All',
    indeterminate: true,
    onvaluechange: function (checked) {
        console.log(`Checked: ${checked}`);
    }
};
```

### 带按住激活模式的按钮

<a id="button-with-hold-to-activate-mode"></a>

```javascript jaml-playground
export default {
    type: 'switch-button',
    cap: 'Hold to Record',
    icon: 'mic',
    holdingOn: true,
    onvaluechange: function (active) {
        if (active) startRecording();
        else stopRecording();
    }
};
```

### 绑定键盘快捷键的开关

<a id="keyboard-bound-switch"></a>

```javascript jaml-playground
export default {
    type: 'switch',
    cap: 'Toggle Panel (Space)',
    bindKey: 'Space'
};
```

### 绑定到容器变量的响应式值

<a id="reactive-value-bound-to-a-container-variable"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: { featureEnabled: false },
    components: [
        {
            type: 'switch',
            cap: 'Feature Flag',
            valueKey: 'featureEnabled'
        },
        {
            type: 'indicator',
            cap: 'Status',
            value: '{{featureEnabled ? "ON" : "OFF"}}',
            state: '{{featureEnabled ? "success" : "default"}}'
        }
    ]
};
```

### 按钮栏中的幽灵与轮廓子类型

<a id="ghost-and-outline-subtypes-in-a-button-bar"></a>

```json jaml-playground
{
    "type": "wrapper",
    "styles": ["wrapper.buttonwrapper"],
    "components": [
        { "type": "switch-ghost", "cap": "Ghost" },
        { "type": "switch-outline", "cap": "Outline" }
    ]
}
```

---

## 注意事项

<a id="notes"></a>

-   使用 [`switch.disc`](../Styles/switch-style.zh.md#entry-switch-disc) 可实现圆形复选框或单选开关。
-   将 `value` 设为 `true` 会自动将 `indeterminate` 清除为 `false`。
-   `checked` 属性是 `value` 的直接别名。读取 `el.checked` 返回当前布尔状态；设置 `el.checked = true` 等价于 `el.setValue(true)`。
-   `button`/`ghost`/`outline` 子类型会应用 `Stylize.button`，并在 ghost 模式下添加 `jam-ghost`。
-   对于 `slider` 子类型，内部 range 输入框的值在选中时设为 `100`，未选中时设为 `0`。

## 滑块焦点、键盘操作与无障碍支持

<a id="slider-focus-keyboard-and-accessibility"></a>

经过修正的开发运行时将默认滑块的**宿主元素**设为语义化的 `role="switch"` 控件，并作为唯一的顺序焦点停留点。对于 slider 子类型，`getAgent()` 返回该宿主元素。原生 range 控件仍支持指针操作，但不可通过 Tab 聚焦且对无障碍树隐藏。其他开关子类型保持其现有的 agent 与交互契约。

标题会为宿主提供无障碍名称。对于无标题的设置行，可通过公开的 agent 提供无障碍名称：

```javascript jaml-playground
export default {
    type: 'switch',
    value: false,
    oninit() {
        this.getAgent().setAttribute('aria-label', 'Enable plugin');
    }
};
```

聚焦后按 Space 或 Enter 会在 keydown 时触发一次激活，阻止默认滚动，忽略按键重复、输入法组合态以及带 Ctrl/Alt/Meta 修饰键的输入，并尊重调用了 `preventDefault()` 的常规应用处理器。`holdingOn` 会在 keyup、blur、断开连接或 disabled/read-only 状态变化时释放。指针行为仍可通过 range 和宿主元素正常使用。原生宿主的 `aria-checked`、`aria-disabled` 和 `aria-readonly` 会跟随当前状态；禁用时移除 Tab 焦点位，重新启用时恢复。

`setValueQuietly(value)` 会更新视觉与 ARIA 状态而不再发出变更通知。对于异步外部所有者，可在派发其操作前静默恢复已接受的值，并在操作被接受后再将结果投影回控件。原生开关不会等待外部操作，也不拥有其回滚策略。

未处于 [`interact.keyScope`](../Styles/interact.zh.md#entry-interact-keyscope) 祖先内时，`bindKey` 仍是**全局 body 焦点快捷键**，与聚焦激活相互独立；置于 `interact.keyScope` 内时则隔离到该聚焦作用域。同一作用域内它仍可能匹配多个已注册控件；不要用它来实现聚焦后的 Space/Enter 操作。修正前的运行时从 `getAgent()` 返回 `null` 且缺少这些滑块语义，因此使用该契约前请先验证交付产物。自定义 `slider` 插槽行为、其他变体以及辅助技术支持需要各自的验收检查。
