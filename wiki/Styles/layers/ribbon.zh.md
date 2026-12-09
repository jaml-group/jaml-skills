# layer.ribbon

<!-- Generated from native authoring; do not edit. -->

[English](ribbon.md)

`Styles.layer.ribbon.*` — corner ribbon decorations, status ornaments, and tooltip triggers.

All `layer.ribbon.*` variants are non-interactive (`pointer-events: none`) by default so host clicks pass through. Pass an optional `onclick(e, ribbonEl)` callback (with `this` bound to the host element) to opt in to click handling: the framework enables pointer events (sash-only on `layer.ribbon.corner`), adds `role="button"` and `tabindex="0"`, supports `Enter`/`Space` keyboard activation, stops propagation to the host, and cleans up on unplug.

---

## Variants

### `ribbon`

<a id="entry-layer-ribbon"></a>

带角标

在宿主角落附加小型内容装饰。

创建 ribbon 图层，其 content 可以是 Node、类似 HTML 的内容或回调结果；top、right 和 radius 将其放置在右上角附近。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

使用 content 指定装饰内容；使用 layer.ribbon.bookmark 添加裁剪的书签背景，或使用 layer.ribbon.tiptrigger 添加信息标记。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `functionOrAny` | `<jam-indicator styles="indicator.jaml">JAML®</jam-indicator>` | 内容 |
| `top` | `numberOrString` | 未提供 | 顶部 |
| `right` | `numberOrString` | 未提供 | 右侧 |
| `radius` | `numberOrString` | 未提供 | 圆角 |
| `onclick` | `function` | 未提供 | 点击回调（传入后自动启用指针事件、button 语义与 Enter/Space 键盘触发，并阻止事件冒泡到宿主） |

Corner ribbon element. Displays a ribbon with content in the corner of an element.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Featured',
        styles: ['layer.ribbon(content:NEW;radius:0.5rem;top:0.5rem)']
    }
];
```

### `ribbon.tiptrigger`

<a id="entry-layer-ribbon-tiptrigger"></a>

tip触发器

jam-tip插件使用的触发器

在宿主角落附加紧凑的信息提示触发器。

创建信息标记 ribbon，并将 tip 文本写入其 jam-tip 属性，供框架提示处理使用。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

配合框架提示设施和简短的 tip 文本使用；此样式设置触发器属性，不自行创建提示内容。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `tip`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `<div class="jam-layer-tiptrigger-i">i</div>` | 内容 |
| `tip` | `string` | `` | 提示信息 |

Ribbon used as a tooltip trigger (used by the `jam-tip` plugin). Same args as `ribbon` plus a `tip` property.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Hover for info',
        styles: ['layer.ribbon.tiptrigger(tip:This is a helpful tip;radius:0.5rem)']
    }
];
```

### `ribbon.bookmark`

<a id="entry-layer-ribbon-bookmark"></a>

书签

为宿主附加书签形装饰。

添加可配置的书签轮廓：fishtail、pendant、slanted 或 flat。默认入场从上方滑入，退场则反向运动。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

使用 style 和 size 设置书签形状，使用 content 设置标签或图标。需要缎带形表面时使用 layer.background.ribbon。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `width` → `minWidth` → `maxWidth` → `height` → `minHeight` → `maxHeight` → `size` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `style` → `indent` → `background`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `string` | 未提供 | 宽度<br>`{"cssKey":"width"}` |
| `minWidth` | `string` | 未提供 | 最小宽度<br>`{"cssKey":"minWidth"}` |
| `maxWidth` | `string` | 未提供 | 最大宽度<br>`{"cssKey":"maxWidth"}` |
| `height` | `string` | 未提供 | 高度<br>`{"cssKey":"height"}` |
| `minHeight` | `string` | 未提供 | 最小高度<br>`{"cssKey":"minHeight"}` |
| `maxHeight` | `string` | 未提供 | 最大高度<br>`{"cssKey":"maxHeight"}` |
| `size` | `string` | 未提供 | 尺寸<br>支持简写 |
| `content` | `functionOrAny` | 未提供 | 内容 |
| `entryAnimation` | `string` | `jam-from-top 250ms 400ms cubic-bezier(0.5,0.5,0.55,1.68) both` | 入场动画 |
| `exitAnimation` | `string` | `jam-from-top 200ms ease-in reverse both` | 出场动画 |
| `style` | `string` | `fishtail` | 位置<br>支持简写<br>选项: `fishtail`, `pendant`, `flat`, `slanted` |
| `indent` | `numberOrString` | 未提供 | 切口深度<br>Unit: `rem` |
| `background` | `string` | `var(--jam-ac-color) linear-gradient(to bottom, hsla(0,0%,100%,0.15), hsla(0,0%,0%,0.2))` | 背景 |

Bookmark-shaped ribbon with configurable style. Supports fishtail, pendant, flat, and slanted shapes.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Fishtail',
        styles: ['layer.ribbon.bookmark(style:fishtail;content:HOT;indent:20%)']
    },
    {
        type: 'card',
        cap: 'Slanted',
        styles: ['layer.ribbon.bookmark(style:slanted;content:SALE;background:gold)']
    },
    {
        type: 'card',
        cap: 'Pendant',
        styles: ['layer.ribbon.bookmark(style:pendant;content:TOP;indent:25%)']
    }
];
```

### `ribbon.medal`

<a id="entry-layer-ribbon-medal"></a>

排名奖牌

在卡片、磁贴或指标角落附加带双燕尾丝带的倾斜金属排名奖牌。

绘制带金属拉丝外圈、内凹盘面、虚线内环、默认排名徽记（1/2/3/★）及随主题色系协调的双燕尾丝带。悬停宿主时回正并轻微放大（遵循减少动态效果偏好）。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

使用等级简写（gold、silver、bronze、accent）表示领奖台名次，配合 size 与 tilt 调整尺寸和倾角，ribbonColor 自定义丝带色，content 覆盖中心内容。保持宿主 overflow: visible 以免裁切倾斜的奖牌和丝带。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `tier` → `size` → `tilt` → `ribbonColor` → `left`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | 未提供 | 奖牌中心文字或节点（默认按等级显示 1、2、3 或 ★） |
| `entryAnimation` | `string` | `jam-zoom 280ms 280ms cubic-bezier(0.5,0.5,0.55,1.68) both` | 入场动画 |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | 出场动画 |
| `top` | `numberOrString` | `-0.375rem` | 顶部偏移 |
| `right` | `numberOrString` | `0.625rem` | 右侧偏移 |
| `tier` | `string` | `gold` | 奖牌金属等级<br>支持简写<br>选项: `gold`, `silver`, `bronze`, `accent` |
| `size` | `numberOrString` | `2.125rem` | 奖牌直径<br>Unit: `rem` |
| `tilt` | `numberOrString` | `12deg` | 静息倾斜角度<br>Unit: `deg` |
| `ribbonColor` | `string` | 未提供 | 自定义双燕尾丝带颜色 |
| `left` | `numberOrString` | 未提供 | 左侧偏移（设置后改为左上定位） |

Metallic rank medal with twin swallowtail ribbons that straightens and pops gently when hovering the host. Supports `gold`, `silver`, `bronze`, and theme-derived `accent` tiers with configurable `size`, `tilt`, `ribbonColor`, and corner offsets.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: '1st Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(gold)']
    },
    {
        type: 'card',
        cap: '2nd Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(silver)']
    },
    {
        type: 'card',
        cap: '3rd Place',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(bronze)']
    },
    {
        type: 'card',
        cap: 'Featured',
        styles: ['css(overflow:visible)', 'layer.ribbon.medal(tier:accent;tilt:-10deg)']
    }
];
```

### `ribbon.stamp`

<a id="entry-layer-ribbon-stamp"></a>

印章

在状态、审批或评审卡片角落附加倾斜三环印章装饰。

绘制三层清晰同心圆环与透明居中大写文字横幅，带轻微盖章入场动画（遵循减少动态效果偏好），默认继承宿主语义色。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

配合宿主语义色（color: 'success'、'error'、'warn'）或直接指定 color；印章文字保持 1–2 个简短词。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `size` → `tilt` → `color` → `left`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `APPROVED` | 印章文字或节点（简写，默认 APPROVED）<br>支持简写 |
| `entryAnimation` | `string` | `jam-stamp-slap 260ms 240ms cubic-bezier(0.22, 1, 0.36, 1) both` | 入场动画 |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | 出场动画 |
| `top` | `numberOrString` | `0.625rem` | 顶部偏移 |
| `right` | `numberOrString` | `1rem` | 右侧偏移 |
| `size` | `numberOrString` | `5.5rem` | 印章直径<br>Unit: `rem` |
| `tilt` | `numberOrString` | `14deg` | 倾斜角度<br>Unit: `deg` |
| `color` | `string` | 未提供 | 印泥颜色覆盖（默认跟随宿主语义前景色） |
| `left` | `numberOrString` | 未提供 | 左侧偏移（设置后改为左上定位） |

Tilted triple-ring ink stamp with a transparent banner interior for approval, QA, draft, or status cards. Inherits the host semantic color (`color: "success"`, `"error"`, `"warn"`) or accepts an explicit `color` override.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Release v2.0',
        color: 'success',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.stamp(APPROVED)']
    },
    {
        type: 'card',
        cap: 'Security review',
        color: 'error',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.stamp(content:BLOCKED;tilt:10deg)']
    }
];
```

### `ribbon.corner`

<a id="entry-layer-ribbon-corner"></a>

斜角丝带

在宿主右上或左上角附加带 3D 背面折耳的 45° 斜角丝带。

在角落裁切绘制 45° 斜向丝带，并在宿主边缘外侧绘制深色三角形折耳阴影。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

保持宿主 overflow: visible 以显示边缘外的折耳。适合 NEW、BETA、TOP PICK 等简短标签。

这是附加装饰，不是布局区域。确保宿主的 overflow 允许显示超出其边界的部分。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `position` → `size` → `fold` → `background` → `color`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `NEW` | 丝带文字或节点（简写，默认 NEW）<br>支持简写 |
| `entryAnimation` | `string` | `fade-in 220ms 160ms ease-out both` | 入场动画 |
| `exitAnimation` | `string` | `fade-out 180ms ease-in both` | 出场动画 |
| `top` | `numberOrString` | 未提供 | 顶部偏移 |
| `right` | `numberOrString` | 未提供 | 右侧偏移 |
| `onclick` | `function` | 未提供 | 斜角飘带点击回调（仅对飘带启用指针事件、button 语义与 Enter/Space 键盘触发，并阻止事件冒泡到宿主） |
| `position` | `string` | `top-right` | 角落位置（top-right 或 top-left）<br>选项: `top-right`, `top-left` |
| `size` | `numberOrString` | `6rem` | 斜角区域尺寸<br>Unit: `rem` |
| `fold` | `numberOrString` | `0.25rem` | 背面折耳厚度<br>Unit: `rem` |
| `background` | `string` | 未提供 | 丝带背景色覆盖 |
| `color` | `string` | 未提供 | 丝带文字颜色覆盖 |

Classic 45-degree diagonal corner sash with 3D folded back-ear shadows wrapping behind the host corner. Supports `top-right` and `top-left` placement.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Pro Plan',
        styles: ['css(min-width:14rem;min-height:6rem;overflow:visible)', 'layer.ribbon.corner(TOP PICK)']
    },
    {
        type: 'card',
        cap: 'Preview',
        styles: ['css(min-width:14rem;min-height:6rem;overflow:visible)', 'layer.ribbon.corner(content:BETA;position:top-left)']
    }
];
```

### `ribbon.dogear`

<a id="entry-layer-ribbon-dogear"></a>

折角

在宿主右上角附加静息半遮、悬停翻开露出的仿真折角。

绘制与宿主表面一致的卷曲折页和带浅底与固定尺寸标记的右上角三角区域；静息时折痕斜边遮住标记左下半部，悬停宿主时折角平滑翻开以完整露出标记（遵循减少动态效果偏好）。

使用具有可用几何尺寸的宿主，并加载框架图层样式。图层尺寸和堆叠取决于宿主及所选变体。

创建独立的子图层；撤销其样式所有权时移除所创建的图层，而不是宿主。

配合宿主语义色（如 color: 'success'、'warn'）或传入 color 调整底层三角色；若宿主使用自定义背景色，可同步设置 surface。

这是附加装饰，不是布局区域。内容保持单个图标或字符，以确保适配右上三角空间。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `top` → `right` → `radius` → `onclick` → `size` → `hoverSize` → `glyphSize` → `color` → `surface`.

公共参数: [layer.ribbon](#entry-layer-ribbon).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `content` | `functionOrAny` | `★` | 藏在折角三角内的图标或简短标记<br>支持简写 |
| `entryAnimation` | `string` | `fade-in 200ms ease-out both` | 入场动画 |
| `exitAnimation` | `string` | `fade-out 160ms ease-in both` | 出场动画 |
| `top` | `numberOrString` | 未提供 | 顶部偏移 |
| `right` | `numberOrString` | 未提供 | 右侧偏移 |
| `onclick` | `function` | 未提供 | 折角点击回调（传入后自动启用指针事件、button 语义与 Enter/Space 键盘触发，并阻止事件冒泡到宿主） |
| `size` | `numberOrString` | `1.5rem` | 静息折角尺寸<br>Unit: `rem` |
| `hoverSize` | `numberOrString` | `2.625rem` | 悬停宿主时展开的折角尺寸<br>Unit: `rem` |
| `glyphSize` | `numberOrString` | `1rem` | 藏在折角内标记的固定字号（折角翻开时保持原尺寸以实现揭开露出效果）<br>Unit: `rem` |
| `color` | `string` | 未提供 | 底层三角填充色覆盖 |
| `surface` | `string` | 未提供 | 折页表面色覆盖 |

Folded paper dog-ear corner that half-covers a fixed-size glyph at rest and peels back on host hover to reveal it. Pass `onclick` to turn the folded corner into a keyboard-accessible action trigger.

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Pinned note',
        styles: ['css(min-width:14rem;min-height:6rem)', 'layer.ribbon.dogear(★)']
    },
    {
        type: 'card',
        cap: 'Quality A (click corner)',
        color: 'success',
        styles: [
            'css(min-width:14rem;min-height:6rem)',
            Styles.layer.ribbon.dogear({
                content: 'A',
                onclick() {
                    this.cap = 'Quality A — details opened';
                }
            })
        ]
    }
];
```
