# shortcuts

[English](shortcuts-style.md)

`Styles.shortcuts.*` —— 键盘快捷键弹出元素。

无扩展样式变体。`shortcuts` 元素是基于弹窗（popup）的按钮组，在悬停时触发。

```json jaml-playground
[
    {
        "type": "shortcuts",
        "components": [
            { "type": "button", "cap": "Ctrl+S", "onclick": "function() { /* save */ }" },
            { "type": "button", "cap": "Ctrl+Z", "onclick": "function() { /* undo */ }" }
        ]
    }
]
```
