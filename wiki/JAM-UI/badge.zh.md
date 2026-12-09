# badge

[English](badge.md)

**类：** `BetelnutBadge` · **类型：** `"badge"` · **继承：** `AbstractInputElement`

紧凑的标签风格值展示组件，包含图标、标题与内容/值插槽。通常用于展示带标签的数值、状态指示器或数据条。支持 `badge` 与 `datetime` 子类型。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "badge",
    "cap": "Role",
    "content": "Admin",
    "color": "hsl(240 100% 50%)"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractInputElement](./JAM-UI.zh.md#section-2--abstractinputelement) 的所有参数。在示例中推荐使用 `content` 以提升徽章可读性；它是底层 `value` 的别名。

| 参数      | 类型     | 说明                                              |
| --------- | -------- | ------------------------------------------------- |
| `cap`     | `string` | 标签/前缀文本。填充 `cap` 插槽。                  |
| `icon`    | `string` | 图标内容。填充 `icon` 插槽。                      |
| `content` | `any`    | `value` 的别名。显示在默认 `value` 插槽中的主值。 |

---

## 插槽

<a id="slots"></a>

| 插槽            | 说明                                        |
| --------------- | ------------------------------------------- |
| `icon`          | 图标（最左侧位置）                          |
| `cap`           | 标签文本                                    |
| `value`（默认） | 值展示区域。`content` 通过值 API 写入此插槽 |

---

## 示例

<a id="examples"></a>

### 状态徽章

<a id="status-badge"></a>

```json jaml-playground
{
    "type": "badge",
    "cap": "Status",
    "content": "Active",
    "color": "hsl(120 100% 25%)"
}
```

### 带图标与内容的徽章

<a id="badge-with-icon-and-content"></a>

```javascript jaml-playground
export default {
    type: 'badge',
    icon: '💰',
    cap: 'Revenue',
    content: '$1,234,567'
};
```

### 使用 states 动态切换颜色的徽章

<a id="badge-with-states-for-dynamic-color-switching"></a>

```json jaml-playground
{
    "type": "badge",
    "cap": "Priority",
    "content": "High",
    "state": "high",
    "states": {
        "low": { "color": "hsl(120 100% 25%)" },
        "medium": { "color": "hsl(39 100% 50%)" },
        "high": { "color": "hsl(0 100% 50%)" },
        "urgent": { "color": "hsl(300 100% 25%)" }
    }
}
```

### 绑定到 vars 的响应式徽章

<a id="reactive-badge-bound-to-vars"></a>

```javascript jaml-playground
export default {
    type: 'badge',
    vars: { userLevel: 'Advanced', levelColor: 'hsl(210 70% 45%)' },
    cap: 'Level',
    content: '{{userLevel}}',
    color: '{{levelColor}}'
};
```
