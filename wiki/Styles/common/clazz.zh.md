# common.clazz

<!-- Generated from native authoring; do not edit. -->

[English](clazz.md)

`Styles.clazz` — 原生 CSS 类辅助工具。

如需 `is.major`、`with.accent` 以及限定于元素的 `no(...)` 等语义特征类，请参阅 [common.trait](./trait.zh.md)。

---

## 变体

<a id="variants"></a>

### `clazz`

<a id="entry-clazz"></a>

类

应用可复用的框架类和可选的后代样式。

类名缺少 jam- 前缀时会添加该前缀；开头的减号会移除类。descStyles 只在对应选择器尚未注册时，注册以该类为作用范围的全局样式。

类变更保留先前的类成员状态，以便移除该次样式应用时恢复。

可复用的视觉契约使用稳定类名；一次性调整使用局部属性样式。

移除类本身不会注销 descStyles 的全局注册。

位置参数顺序: `clazz` → `descStyles` → `revertKey`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `clazz` | `string` | 类<br>支持简写 |
| `descStyles` | `dictionary` | 后代样式 |
| `revertKey` | `string` | 回退键 |

向元素添加任意 CSS 类，支持传入一个或多个类名。

后代样式将作为该类的全局规则进行注册。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Custom',
        styles: ['clazz(my-custom-class)']
    }
];
```
