# common.margin

<!-- Generated from native authoring; do not edit. -->

[English](margin.md)

`Styles.margin.*` — 外边距子属性。

---

## 变体

<a id="variants"></a>

### `margin`

<a id="entry-margin"></a>

外边距

设置目标盒外部的间距。

设置 margin 简写和可选的各边值。

共用的布局项间距使用 gap；目标本身需要不对称的外部间距时，使用各边 margin。

根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

位置参数顺序: `margin` → `top` → `right` → `bottom` → `left`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `margin` | `string` | 外边距<br>支持简写<br>`{"cssKey":"margin"}`<br>编辑提示（非运行时限制）: `{"control":"text","group":"geometry"}` |
| `top` | `string` | 上外边距<br>`{"cssKey":"marginTop"}`<br>编辑提示（非运行时限制）: `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `right` | `string` | 右外边距<br>`{"cssKey":"marginRight"}`<br>编辑提示（非运行时限制）: `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `bottom` | `string` | 下外边距<br>`{"cssKey":"marginBottom"}`<br>编辑提示（非运行时限制）: `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |
| `left` | `string` | 左外边距<br>`{"cssKey":"marginLeft"}`<br>编辑提示（非运行时限制）: `{"control":"length-rem","unit":"rem","step":0.0625,"group":"geometry"}` |

设置元素各边的外边距。

`margin` 简写会覆盖各单边设置。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Spaced',
        styles: ['margin(top:1rem;bottom:0.5rem)']
    }
];
```

### 令牌刻度预设

<a id="token-scale-presets"></a>

`margin.xxs`、`margin.xs`、`margin.s`、`margin.m`、`margin.l`、`margin.xl` 与 `margin.xxl` 使用对应的 `--jam-space-*` 令牌同时设置四边外边距。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Token-spaced',
        styles: ['margin.m']
    }
];
```

### `top`

<a id="entry-margin-top"></a>

上外边距

将 `value` 写入 `margin-top`。

需要同时配置多个相关属性时，使用更完整的 margin 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 上外边距 |

仅设置上外边距。

### `right`

<a id="entry-margin-right"></a>

右外边距

将 `value` 写入 `margin-right`。

需要同时配置多个相关属性时，使用更完整的 margin 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 右外边距 |

仅设置右外边距。

### `bottom`

<a id="entry-margin-bottom"></a>

下外边距

将 `value` 写入 `margin-bottom`。

需要同时配置多个相关属性时，使用更完整的 margin 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 下外边距 |

仅设置下外边距。

### `left`

<a id="entry-margin-left"></a>

左外边距

将 `value` 写入 `margin-left`。

需要同时配置多个相关属性时，使用更完整的 margin 样式。

位置参数顺序: `value`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `value` | `string` | 左外边距 |

仅设置左外边距。



## `margin.l`

<a id="entry-margin-l"></a>

大

gap.l、margin.l 和 padding.l 使用 l 间距变量；text.size.l 使用 l 字号变量；border.l 只设置边框宽度；shadow.l 和 shadow.primary.l 设置盒阴影。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.m`

<a id="entry-margin-m"></a>

中等

gap.m、margin.m 和 padding.m 使用 m 间距变量；text.size.m 使用 m 字号变量；border.m 只设置边框宽度；shadow.m 和 shadow.primary.m 设置盒阴影；shadow.text.m 和 shadow.text.primary.m 设置文本阴影；border.default 设置 xs 宽度的实线 surface-default 边框。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.s`

<a id="entry-margin-s"></a>

小

gap.s、margin.s 和 padding.s 使用 s 间距变量；text.size.s 使用 s 字号变量；border.s 只设置边框宽度；shadow.s 和 shadow.primary.s 设置盒阴影；shadow.text.s 和 shadow.text.primary.s 设置文本阴影；border.faint 和 border.muted 设置 xs 宽度的实线轮廓角色边框。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.xl`

<a id="entry-margin-xl"></a>

极大

gap.xl、margin.xl 和 padding.xl 使用 xl 间距变量；text.size.xl 使用 xl 字号变量；border.xl 只设置边框宽度；shadow.xl 和 shadow.primary.xl 设置盒阴影。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.xs`

<a id="entry-margin-xs"></a>

极小

gap.xs、margin.xs 和 padding.xs 使用 xs 间距变量；text.size.xs 使用 xs 字号变量；border.xs 只设置边框宽度；shadow.xs 和 shadow.primary.xs 设置盒阴影；shadow.text.xs 和 shadow.text.primary.xs 设置文本阴影；border.subtle 设置 xs 宽度的实线 outline-subtle 边框。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.xxl`

<a id="entry-margin-xxl"></a>

超大

gap.xxl、margin.xxl 和 padding.xxl 使用 xxl 间距变量；text.size.xxl 使用 xxl 字号变量。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。

## `margin.xxs`

<a id="entry-margin-xxs"></a>

超小

gap.xxs、margin.xxs 和 padding.xxs 使用 xxs 间距变量；text.size.xxs 使用 xxs 字号变量。

先选择属性族，再选择尺度或角色。间距、字体、边框和阴影使用相同后缀，不代表尺寸相同。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。仅设置边框宽度的预设需要已有的可见边框样式。
