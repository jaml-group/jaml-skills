# 加载指示器

[English](loader.md)

如需装饰性加载指示器，请在已设定尺寸的宿主上使用公开的 [spinner 图层](./spinner.zh.md)：

```json jaml-playground
{
    "type": "indicator",
    "cap": "Loading…",
    "styles": ["layer.spinner.orbit", "css(position:relative;width:10rem;height:10rem)"]
}
```

spinner 图层仅提供视觉效果。加载状态以及是否阻断交互由应用代码负责管理。当操作需要临时浮层表面时，请使用 [popup API](../../JAM-UI/popup.zh.md)。

`layer.loader` 不属于公开样式注册表。切勿将 `Styles.layer.loader.spinner` 作为公开 API 使用。
