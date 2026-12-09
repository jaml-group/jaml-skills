# shortcuts

[English](shortcuts.md)

**类：** `SafouShortcuts` · **类型：** `"shortcuts"` · **继承自：** `PapayaPopup`

`SafouShortcuts` 显示一个锚定在目标元素上的按钮组弹出层。在 JAML 中实现悬停快捷操作时，可将 `Plugins.shortcut({ selector, optionsGetter })` 附加到拥有这些目标元素的容器上。该插件拥有其弹出层，并在卸载插件时移除宿主监听器与弹出层。

| 触发方式 | 显示延迟 | 箭头 | 动画                               |
| -------- | -------- | ---- | ---------------------------------- |
| `hover`  | `200ms`  | 无   | `fade-in 100ms` / `fade-out 100ms` |

按钮组采用懒创建方式，并在多次显示之间复用。每次显示时通过 `optionsGetter(target)` 获取选项。

---

## JAML 用法

<a id="jaml-usage"></a>

```javascript jaml-playground
export default {
    type: 'container',
    plugins: [
        Plugins.shortcut({
            selector: 'jam-card',
            optionsGetter: (target) => [
                { name: 'View', onclick: () => nutmeg.info(target.cap) },
                { name: 'Copy title', onclick: () => jam.copy2Clipboard(target.cap) }
            ]
        })
    ],
    components: [
        {
            type: 'card',
            cap: 'Project Alpha',
            components: [{ type: 'label', cap: 'Hover over this card for actions.' }]
        }
    ]
};
```

当操作需要函数或依赖特定目标的数据时，请使用 JavaScript 选项提供函数。元素级的 `shortcuts` 参数仅存储 JSON 元数据；它本身不会附加悬停插件，且序列化过程不会保留函数类型的字段。

---

## shortcuts 的 `ElementOption` 字段

<a id="elementoption-fields-for-shortcuts"></a>

| 字段      | 类型            | 说明                             |
| --------- | --------------- | -------------------------------- |
| `name`    | `string`        | 按钮标签                         |
| `icon`    | `string`        | 按钮图标                         |
| `onclick` | `Function`      | 点击处理函数（接收点击事件对象） |
| `color`   | `ColorType`     | 按钮强调色                       |
| `styles`  | `StyleOption[]` | 应用于按钮的样式                 |
| `tip`     | `string`        | 提示文本                         |
| `hide`    | `boolean`       | 隐藏该快捷按钮                   |

---

## 实例 API

<a id="instance-api"></a>

`SafouShortcuts` 继承了 [popup API](popup.zh.md)。当应用需要自行控制触发方式和生命周期时，可以直接使用实例。

### `shortcuts.optionsGetter(target)`

返回当前目标对应的 `ElementOption[]`。对于固定列表，从此提供函数返回同一个数组即可。直接给 `shortcuts.options` 赋值不会填充按钮组。

```javascript
const actions = [
    { name: 'Edit', onclick: () => console.log('edit') },
    { name: 'Delete', onclick: () => console.log('delete') }
];
const shortcuts = new jam.SafouShortcuts({ optionsGetter: () => actions });
```

### `shortcuts.show(target)`

接收一个 `HTMLElement` 或鼠标事件，并根据 `optionsGetter` 刷新按钮组。调用 `hide()` 可关闭弹出层，在所有者释放时调用 `destroy()` 销毁实例。

下面的辅助函数要求目标元素已存在，并返回一个清理函数，供目标元素的所有者在销毁时调用。此处显式保留了事件监听器引用，以便清理时将其移除。

```javascript
function attachShortcuts(target) {
    const shortcuts = new jam.SafouShortcuts({
        optionsGetter: () => [{ name: 'Inspect', onclick: () => console.log(target) }]
    });
    const show = () => shortcuts.show(target);
    const hide = () => shortcuts.hide();
    target.addEventListener('mouseenter', show);
    target.addEventListener('mouseleave', hide);

    return () => {
        target.removeEventListener('mouseenter', show);
        target.removeEventListener('mouseleave', hide);
        shortcuts.destroy();
    };
}
```

---

## 动态目标操作

<a id="dynamic-target-actions"></a>

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        projects: ['Alpha', 'Beta', 'Gamma']
    },
    plugins: [
        Plugins.shortcut({
            selector: 'jam-label',
            optionsGetter: (target) => [{ name: `Open ${target.cap}`, onclick: () => nutmeg.info(target.cap) }]
        })
    ],
    components: [{ type: 'label', buildFor: 'project in projects', cap: '{{project}}' }]
};
```

---

## 注意事项

<a id="notes"></a>

-   `removeOnHiding: false` 会在多次显示之间保留弹出层，但仍需要所有者负责销毁它。
-   快捷操作弹出层是互斥的：显示一个快捷操作弹出层会自动关闭另一个快捷操作弹出层。
-   [shortcut 插件指南](../Plugins/shortcut.zh.md)介绍了内置的搜索预设。该预设自带选项提供函数；如需自定义应用操作，请使用上文的基础插件。
