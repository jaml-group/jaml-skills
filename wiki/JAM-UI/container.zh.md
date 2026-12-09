# container

[English](container.md)

**类：** `CoconutContainer` · **类型：** `"container"` · **继承自：** `AbstractElement`

带有单个默认子元素插槽的根布局容器，通常用作 JAML 渲染树的最外层元素。支持子元素变更监听以及初始子元素稳定状态 Promise。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["size.fullsize", "layout.autoalign"],
    "components": [
        { "type": "label", "cap": "Hello from JAML" },
        { "type": "button", "cap": "Click me" }
    ]
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractElement](./JAM-UI.zh.md) 的全部参数。

| 参数           | 类型         | 默认值 | 说明                                                                                             |
| -------------- | ------------ | ------ | ------------------------------------------------------------------------------------------------ |
| `observeChild` | `boolean`    | `true` | 监听子元素变更（新增/移除）。容器默认开启。触发 `onchildadd`、`onchildremove`、`onchildchange`。 |
| `onstable`     | `() => void` | `null` | 当容器在 10 ms 内没有子元素新增或移除时调用。                                                    |

---

## 插槽

<a id="slots"></a>

| 插槽    | 说明                     |
| ------- | ------------------------ |
| default | 所有子元素均放置在此处。 |

---

## 实例方法与属性

<a id="instance-methods-and-properties"></a>

| 成员                 | 说明                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `container.clear()`  | 移除所有插槽中的子元素。                                                                                                       |
| `container.isStable` | `Promise<void>`，在首次连续 10 ms 无被监听的子元素变更后兑现一次。后续变更后仍保持已兑现状态；不会等待请求、图片、布局或动画。 |

---

## 示例

<a id="examples"></a>

### 表单容器

<a id="form-container"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["layout.alignlabel", "layout.autoalign"],
    "components": [
        { "type": "input", "cap": "Name", "valueKey": "name" },
        { "type": "input", "cap": "Email", "valueKey": "email" },
        { "type": "button-cta", "cap": "Submit" }
    ]
}
```

### 带子元素动画的容器

<a id="container-with-child-animations"></a>

```json jaml-playground
{
    "type": "container",
    "styles": ["size.fullsize", "layout.overflow"],
    "components": [
        { "type": "card", "cap": "Card 1" },
        { "type": "card", "cap": "Card 2" },
        { "type": "card", "cap": "Card 3" }
    ]
}
```

### 全屏应用外壳

<a id="full-screen-app-shell"></a>

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['size.fullsize'],
    vars: { page: 'home' },
    components: [
        { type: 'wrapper', cap: 'Header' },
        { type: 'container', styles: ['layout.autoalign'], components: [] }
    ]
};
```

---

## 注意事项

<a id="notes"></a>

-   使用 `isStable` 检测初始静默期，使用 `onstable` 监听后续子元素变更后的静默期；两者都不是应用级的就绪信号。
-   `CoconutContainer` 同时也是 `CherryCard` 和 `WalnutWrapper` 的基类。
-   与大多数其他元素不同，子元素监听默认处于开启状态（`observeChild: true`）。
