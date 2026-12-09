# PineappleParallax

[English](parallax.md)

PineappleParallax 根据鼠标位置为宿主及其后代元素计算倾斜或平移以及景深偏移。在 JAML 中请使用 [`hover.parallax`](../Styles/hover.zh.md#hoverparallax)：该样式会等待元素连接，并负责绑定与移除引擎监听器。

## 样式用法

<a id="style-usage"></a>

```json jaml-playground
{
    "type": "card",
    "cap": "Move the pointer across the card",
    "styles": ["css(width:20rem;height:10rem)", "hover.parallax(intensity:5)"],
    "components": [{ "type": "label", "cap": "Depth follows the content tree" }]
}
```

[样式参数表](../Styles/hover.zh.md#hoverparallax)定义了公开的 JAML 配置。`pan:true` 用于启用平移模式。引擎会根据宿主尺寸推导透视距离，并根据后代层级推导景深，无需手动为父元素设置透视样式。

## 直接使用引擎

<a id="direct-engine-use"></a>

当应用代码自行管理目标元素的初始化与销毁时，可直接访问引擎。可从包中导入，或在浏览器运行时中通过 `jam.PineappleParallax` 访问该类：

```javascript
const target = document.getElementById('card');
jam.PineappleParallax.makeHoverEffect(target, { intensity: 5, inward: false });
// When this application-owned behavior is no longer needed:
jam.PineappleParallax.removeHoverEffect(target);
```

`makeHoverEffect(el, option?)` 会构造引擎、初始化宿主并绑定 `mousemove` / `mouseleave` 监听器，且不返回实例。构造函数仅接受选项字典；单独构造实例并不会初始化目标元素。

引擎接受 `intensity`（默认 `3`）、`inward`（默认 `true`）、`pan`（默认 `false`）以及可选的 `startAngles`。公开样式拥有各自的默认值，包括 `inward:false`。配置样式时请查阅样式契约，不要隐式假设继承引擎默认值。

`makePerspectEffect(el, coord, usingDegs?)` 是一个实例方法，用于根据坐标或角度更新已初始化的目标元素，而非静态初始化辅助函数。常规编写时，优先使用 hover 样式或 `makeHoverEffect`。

## 工作原理与清理限制

<a id="how-it-works-and-cleanup-limits"></a>

视差插件使用 `pp-*` 属性与 CSS 自定义属性，并更新 `--jam-transform`。旋转使用 `--pp-rotate-x/y`，平移使用 `--pp-translate-x/y`，后代偏移使用 `--pp-bias-x/y`。除非提供了 `startAngles`，否则鼠标移出时会重置为所配置的属性值。

`removeHoverEffect` 会移除这两个鼠标监听器，但不会还原所有内联样式、属性或后代变换。不要假设它会恢复先前编写的 transform。如果应用需要可逆的任意 transform 归属控制，请在使用引擎前显式检查并保存相关状态。切勿在已由 `hover.parallax` 接管的目标元素上重复安装引擎。
