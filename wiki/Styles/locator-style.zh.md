# locator

[English](locator-style.md)

`Styles.locator.*` —— 用于高亮或框选其他元素的视觉定位器元素。

---

## 变体

<a id="variants"></a>

### `locator.crosshair`

用于高亮目标元素的十字准星角括号样式。常通过 `logan.show()` 或 `element.locate()` 应用。

```json jaml-playground
[
    {
        "type": "button",
        "cap": "Highlight",
        "onclick": "function() { logan.show(this, { type: 'frame', styles: ['locator.crosshair'] }) }"
    }
]
```
