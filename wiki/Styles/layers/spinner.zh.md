# layer.spinner

<!-- Generated from native authoring; do not edit. -->

[English](spinner.md)

使用百分比尺寸时，宿主需有可测量的高度；加载框架图层样式。需要旋转时，需明确启用 spin。

视觉变体的选择与应用忙碌或进度状态分别管理。由应用决定何时添加或移除图层；需要显示可量化进度时，使用进度元素。

这些装饰图层的忙碌状态、进度、播报和控件可用性由应用管理。每个旋转图层通过行内样式将 `--jam-spinner-animation` 设为其 CSS 旋转动画简写。若要在 `prefers-reduced-motion: reduce` 下停止旋转，请在局部样式表中为生成的图层设置 `--jam-spinner-animation: none !important`。使用旋转样式的 `class` 参数定位该图层。粒子和变体中的可选动画仍可能独立运行。

`Styles.layer.spinner.*` 提供装饰性的活动状态图层。在将其用作加载界面之前，请先阅读[装饰性活动状态与实际进度](../../choosing-native-capabilities.zh.md#decorative-activity-and-actual-progress)；以下条目说明各变体的激活方式与尺寸要求。

---

## 变体

<a id="variants"></a>

### `spinner.background`

<a id="entry-layer-spinner-background"></a>

背景

可用环形背景提供装饰性的活动反馈。

构建带遮罩的背景图层；spin 控制其旋转。

位置参数顺序: `background` → `backgroundMask` → `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `background` | `string` | `hsla(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l), 0.33)` | 背景 |
| `backgroundMask` | `string` | 未提供 | 背景遮罩 |
| `outer` | `number` | 未提供 | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `75` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | 未提供 | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | `4rem` | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>选项: `false` — 无, `true` — 顺时针, `normal` — 顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `10000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `linear` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |

旋转背景图层，围绕元素旋转一个圆环。

请在 `mid` 与独立的内/外定位控制之间二选一。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Loading',
        styles: ['layer.spinner.background(spin:normal;duration:8000;width:3rem)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Slow spin',
        styles: ['layer.spinner.background(background:var(--jam-ac-color);spin:reverse;duration:15000)', 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

### `spinner.frets`

<a id="entry-layer-spinner-frets"></a>

分段圆环

可用分段圆环提供装饰性的活动反馈。

根据 fret 设置构建锥形渐变分段圆环；spin 控制其旋转。

位置参数顺序: `fretWidth` → `fretGap` → `fretCount` → `fretBackground` → `fretFrom` → `fretColors` → `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `fretWidth` | `numberOrString` | 未提供 | 分段宽度<br>单位默认是deg |
| `fretGap` | `numberOrString` | `10.5` | 分段间距<br>单位默认是deg |
| `fretCount` | `number` | 未提供 | 分段数量 |
| `fretBackground` | `string` | `var(--jam-ac-color)` | 背景<br>可以是颜色或者图片/渐变 |
| `fretFrom` | `number` | 未提供 | 起始<br>单位是deg |
| `fretColors` | `array` | 未提供 | 分段颜色<br>为不同 fret 分段指定颜色，数量受 fretCount 限制。 |
| `outer` | `number` | 未提供 | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `75` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | 未提供 | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | `1rem` | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>选项: `false` — 无, `true` — 顺时针, `normal` — 顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `10000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `linear` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |

分段品丝（fret）旋转加载器，每一段均可单独着色。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Fret spinner',
        styles: ['layer.spinner.frets(fretCount:8;fretWidth:3;spin:normal;duration:6000;width:2rem)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Colorful frets',
        styles: [Styles.layer.spinner.frets({ fretCount: 6, fretColors: ['hsl(0 100% 50%)', 'hsl(39 100% 50%)', 'hsl(60 100% 50%)', 'hsl(120 100% 25%)', 'hsl(240 100% 50%)', 'hsl(300 100% 25%)'], spin: 'normal', duration: 8000 }), 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

### `spinner.comet`

<a id="entry-layer-spinner-comet"></a>

彗星

可用彗星弧线提供装饰性的活动反馈。

构建可控制头部和尾部的渐变弧线。spin 控制旋转；animateLength 独立启用反复变化的弧长动画。

位置参数顺序: `cometLength` → `tailColor` → `headColor` → `cometBackground` → `cometBlur` → `cometFrom` → `roundHead` → `roundTail` → `animateLength` → `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `cometLength` | `number` | `100` | 弧长 |
| `tailColor` | `string` | `hsla(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l), 0.5)` | 尾色 |
| `headColor` | `string` | `hsla(var(--jam-ac-h), calc(var(--jam-ac-s) * 1.5), calc(var(--jam-lumi-o-base) + var(--jam-lumi-o-dev) * 15), 0.85)` | 头色 |
| `cometBackground` | `string` | 未提供 | 背景<br>可以是颜色或者图片/渐变,一旦设置,头尾颜色就失效了 |
| `cometBlur` | `number` | `0` | 模糊<br>单位: `px` |
| `cometFrom` | `number` | `0` | 起始<br>单位是deg |
| `roundHead` | `boolean` | `true` | 圆头 |
| `roundTail` | `boolean` | `false` | 圆尾 |
| `animateLength` | `booleanOrArray` | `false` | 弧长动画 |
| `outer` | `number` | 未提供 | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `75` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | 未提供 | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | `1rem` | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>选项: `false` — 无, `true` — 顺时针, `normal` — 顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `10000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `linear` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |

彗尾旋转加载器，具备发光头部与渐隐尾迹。

传入彗星背景时会覆盖头部与尾部的颜色设置。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Comet',
        styles: ['layer.spinner.comet(cometLength:80;spin:normal;duration:4000;width:2rem)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Pulsing comet',
        styles: ['layer.spinner.comet(animateLength:true;spin:normal;width:1.5rem)', 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

### `spinner.orbit`

<a id="entry-layer-spinner-orbit"></a>

轨道

可用沿轨道运动的圆点提供装饰性的活动反馈。

构建沿径向排列的圆点图像和可选的轨道。spin 控制图层旋转。

位置参数顺序: `showOrbit` → `orbitColor` → `orbitFrom` → `sphereCount` → `sphereRadius` → `sphereBackground` → `sphereColor` → `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `showOrbit` | `boolean` | `true` | 显示轨道 |
| `orbitColor` | `string` | `hsla(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l), 0.33)` | 颜色 |
| `orbitFrom` | `number` | `0` | 起始<br>单位是deg |
| `sphereCount` | `number` | `3` | 球数 |
| `sphereRadius` | `numberOrString` | `0.75` | 球半径<br>单位: `rem` |
| `sphereBackground` | `string` | `hsla(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l), 0.5)` | 球背景 |
| `sphereColor` | `string` | `hsl(var(--jam-ac-h), var(--jam-ac-s), var(--jam-ac-l))` | 球颜色 |
| `outer` | `number` | 未提供 | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `75` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | 未提供 | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | `0.2rem` | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>选项: `false` — 无, `true` — 顺时针, `normal` — 顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `10000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `linear` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |

轨道旋转加载器，多个球体沿圆形轨道环绕旋转。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Orbit',
        styles: ['layer.spinner.orbit(sphereCount:3;duration:3000;spin:normal)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Single sphere',
        styles: ['layer.spinner.orbit(sphereCount:1;sphereRadius:1.2rem;spin:normal;duration:2000)', 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

### `spinner.object`

<a id="entry-layer-spinner-object"></a>

物体

对象

可用环形排列的重复对象或文字提供装饰性的活动反馈。

依次优先使用 text 字符、objectJAML、objectHTML 创建重复内容。spin 控制绕环运动；内容和旋转设置仍由调用方管理。

位置参数顺序: `objectCount` → `objectHTML` → `objectJAML` → `objectRotation` → `objectGap` → `objectFrom` → `objectDelay` → `text` → `objectSize` → `fontStyle` → `colorMap` → `colorMode` → `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `objectCount` | `number` | `3` | 物体数 |
| `objectHTML` | `arrayOrString` | `<div></div>` | HTML |
| `objectJAML` | `dictionary` | 未提供 | JAML |
| `objectRotation` | `numberOrString` | `0` | 自转<br>自转的duration,正数顺方向自转,负数逆方向自转,"auto"看起来不转 |
| `objectGap` | `number` | 未提供 | 间距<br>单位是deg哦 |
| `objectFrom` | `number` | `0` | 起始<br>单位是deg |
| `objectDelay` | `number` | `200` | 延时<br>每个物体动画的延迟,会乘以顺序 |
| `text` | `string` | 未提供 | 文本 |
| `objectSize` | `numberOrString` | 未提供 | 大小<br>单位: `rem` |
| `fontStyle` | `string` | `font-size:1.6rem` | 字体样式 |
| `colorMap` | `array` | 未提供 | 颜色范围 |
| `colorMode` | `string` | `lch` | 模式<br>选项: `rgb`, `lch`, `hsl`, `lab`, `lrgb` |
| `outer` | `number` | 未提供 | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `100` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | 未提供 | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | `0` | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>`text` 非空时，启用旋转的任意 `spin` 值均使图层逆时针旋转。<br>选项: `false` — 无, `true` — 对象模式下顺时针, `normal` — 对象模式下顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `5000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `cubic-bezier(0.65, 0.19, 0.4, 0.84)` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |

对象/文本环形轮转加载器，将文本字符、HTML 或 JAML 对象沿圆环旋转。

文本内容优先级高于 `objectHTML` 和 `objectJAML`。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Text spinner',
        styles: ['layer.spinner.object(text:LOADING;duration:4000;spin:normal;fontStyle:font-size:2rem)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Object spinner',
        styles: ['layer.spinner.object(objectCount:6;objectHTML:["⚡","🔥","💧","🌪️","❄️","🌈"];duration:5000;spin:normal;objectSize:2rem)', 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

### `spinner.particles`

<a id="entry-layer-spinner-particles"></a>

粒子

可用环形粒子效果提供装饰性的活动反馈。

在尺寸调整设置过程中，按配置的内外半径创建环形粒子效果；粒子动画（2D 画布的 `onTick` 或 `renderer: 'webgl'` 下的 GPU 动画）与 `spin` 旋转分别运行。

位置参数顺序: `outer` → `mid` → `inner` → `size` → `width` → `spin` → `duration` → `delay` → `easing` → `animateDeg` → `fixedBackground` → `radialMask` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `outer` | `number` | `90` | 外边缘<br>外侧的边,单位是%,与中边参数互斥,若和内边同时设定则不需要指定宽度 |
| `mid` | `number` | `75` | 中间边缘<br>中边,单位是%,与外边/内边参数互斥,需要配合宽度使用 |
| `inner` | `number` | `70` | 内边缘<br>内边,单位是%,与中边参数互斥,若和外边同时指定,则不需要指定宽度 |
| `size` | `string` | `100%` | 尺寸<br>如果绑定元素不是正方形,spinner就会变成椭圆,如果不想这样,需要指定不是百分比的size |
| `width` | `string` | 未提供 | 宽度<br>若指定宽度,则外边/中边/内边3者指定1个即可 |
| `spin` | `booleanOrString` | `false` | 旋转<br>选项: `false` — 无, `true` — 顺时针, `normal` — 顺时针, `reverse` — 逆时针 |
| `duration` | `number` | `10000` | 时长 |
| `delay` | `number` | `0` | 延迟 |
| `easing` | `string` | `linear` | 缓动 |
| `animateDeg` | `booleanOrNumber` | `false` | 动画旋转角度 |
| `fixedBackground` | `boolean` | `false` | 固定背景 |
| `radialMask` | `arrayOrString` | 未提供 | 径向遮罩<br>径向遮罩,由[有,无,有,无]的长度数组组成,长度支持任意单位 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `renderer` | `string` | `canvas` | 渲染后端（`canvas` 为 2D 画布；`webgl` 在参数兼容时使用 GPU 粒子渲染，否则自动回退至 `canvas`）<br>选项: `canvas`, `webgl` |
| `countRange` | `array` | 未提供 | 个数 |
| `sizeRange` | `array` | 未提供 | 尺寸范围 |
| `blurRange` | `array` | 未提供 | 模糊范围 |
| `rotateRange` | `array` | 未提供 | 旋转范围 |
| `shape` | `functionOrString` | 未提供 | 形状<br>选项: `snowflake`, `tetragram`, `pentagram`, `star`, `triangle`, `rhombus`, `square`, `hexagon`, `circle`, `raindrop`, `spindle`, `sprinkle`, `bubble`, `heart`, `spade`, `club`, `diamond`, `clover`, `flower`, `butterfly`, `fish`, `footprint` |
| `shapes` | `array` | 未提供 | 形状 |
| `distribution` | `string` | `random` | 分布<br>选项: `random`, `halton`, `gaussian`, `fill` |
| `hueRange` | `array` | 未提供 | 颜色范围 |
| `satuRange` | `array` | 未提供 | 饱和度范围 |
| `lumiRange` | `array` | 未提供 | 亮度范围 |
| `alphaRange` | `array` | 未提供 | 透明度范围 |
| `circular` | `boolean` | `true` | 圆形 |
| `angleRange` | `array` | 未提供 | 角度范围 |
| `radiusRange` | `array` | 未提供 | 半径范围 |
| `factorRange` | `array` | 未提供 | 因子范围 |
| `pixelRatio` | `number` | 未提供 | 画布渲染像素比例覆盖值（默认跟随 `window.devicePixelRatio`） |
| `depthRange` | `array` | 未提供 | 归一化粒子深度范围 `[远, 近]`，取值 `[0, 1]`（仅 WebGL；默认 `[1, 1]`） |
| `depthSteps` | `numberOrString` | 未提供 | 深度分层数量或 `continuous` 连续深度（仅 WebGL；默认 `continuous`） |
| `depthNearScale` | `arrayOrNumber` | 未提供 | 近平面粒子场缩放比例，支持单值或 `[scaleX, scaleY]`（仅 WebGL；默认 `1`） |
| `depthFarScale` | `arrayOrNumber` | 未提供 | 远平面粒子场透视缩放比例，支持单值或 `[scaleX, scaleY]`（仅 WebGL） |
| `depthLength` | `number` | 未提供 | 深度纵深系数，控制三维透视与视差分离度（仅 WebGL；默认 `1`） |
| `depthVanishingPoint` | `number` | 未提供 | 深度透视投影的纵向灭点比例（仅 WebGL） |
| `depthFocusRange` | `array` | 未提供 | 归一化景深清晰区间 `[start, end]`，区间内模糊最小（仅 WebGL；默认 `[0, 1]`） |
| `depthBlurRange` | `array` | 未提供 | 景深外模糊半径范围 `[min, max]`（像素，仅 WebGL；默认 `[0, 0]`） |
| `depthBrightnessRange` | `array` | 未提供 | 按深度插值的亮度倍率范围 `[远, 近]`（仅 WebGL；默认 `[1, 1]`） |
| `motionMode` | `string` | `none` | GPU 程序化运动预设（`none`、`drift`、`fall`、`float`、`orbit`；仅 WebGL）<br>选项: `none`, `drift`, `fall`, `float`, `orbit` |
| `motionSpeedRange` | `array` | 未提供 | 线性运动速度范围 `[min, max]`（像素/秒；仅 WebGL） |
| `motionAngleRange` | `array` | 未提供 | 线性运动方向角度范围 `[min, max]`（度；仅 WebGL；`fall` 默认 `[90, 90]`，其余默认 `[0, 360]`） |
| `motionNoiseStrength` | `number` | 未提供 | 程序化噪点流场位移强度（像素；仅 WebGL） |
| `motionNoiseScale` | `number` | 未提供 | 程序化噪点流场的空间频率（仅 WebGL；默认 `0.004`） |
| `motionNoiseSpeed` | `number` | 未提供 | 程序化噪点流场随时间演化的速度（仅 WebGL；默认 `0.25`） |
| `motionOrbitSpeedRange` | `array` | 未提供 | 公转角速度范围 `[远, 近]`（弧度/秒；仅 WebGL；默认 `[6, 18]`） |
| `motionOrbitRadiusFactorRange` | `array` | 未提供 | 按环形半径插值的公转速度倍率范围 `[内, 外]`（仅 WebGL；需 `circular: true`；默认 `[1, 1]`） |
| `motionRadialSpeedRange` | `array` | 未提供 | 径向扩散或收缩速度范围 `[内, 外]`（仅 WebGL；需 `circular: true`；默认 `[0, 0]`） |
| `motionBoundaryMode` | `string` | 未提供 | GPU 粒子运动边界处理模式（`none`、`wrap`、`fall`、`radial`；仅 WebGL）<br>选项: `none`, `wrap`, `fall`, `radial` |
| `motionRotationXSpeedRange` | `array` | 未提供 | 单个粒子绕 X 轴翻滚角速度范围 `[min, max]`（度/秒；仅 WebGL） |
| `motionRotationYSpeedRange` | `array` | 未提供 | 单个粒子绕 Y 轴翻滚角速度范围 `[min, max]`（度/秒；仅 WebGL） |
| `motionRotationZSpeedRange` | `array` | 未提供 | 单个粒子绕 Z 轴自转角速度范围 `[min, max]`（度/秒；仅 WebGL） |
| `motionWindStrength` | `number` | 未提供 | 环境水平风力漂移强度（像素/秒；仅 WebGL；默认 `0`） |
| `motionWindGust` | `number` | 未提供 | 环境阵风扰动幅度（仅 WebGL） |
| `pointerMode` | `string` | `none` | 指针力场交互模式（`none`、`attract`、`repel`、`vortex`；仅 WebGL）<br>选项: `none`, `attract`, `repel`, `vortex` |
| `pointerRadius` | `number` | 未提供 | 指针力场影响半径（像素；仅 WebGL） |
| `pointerStrength` | `number` | 未提供 | 指针力场位移强度（像素；仅 WebGL） |
| `pointerDepthRange` | `array` | 未提供 | 受指针力场影响的归一化深度区间 `[start, end]`（仅 WebGL；默认 `[0, 1]`） |
| `pointerDepthFeather` | `number` | 未提供 | `pointerDepthRange` 边界羽化宽度，取值 `[0, 1]`（仅 WebGL；默认 `0.05`） |
| `pointerWindMode` | `string` | `none` | 指针速度风场模式（`none`、`global`、`local`；仅 WebGL）<br>选项: `none`, `global`, `local` |
| `pointerWindStrength` | `number` | 未提供 | 指针速度风场强度（像素；仅 WebGL；默认 `40`） |
| `pointerWindRadius` | `number` | 未提供 | `local` 指针风场影响半径（像素；仅 WebGL；默认沿用 `pointerRadius` 或 `180`） |
| `pointerWindDepthRange` | `array` | 未提供 | 受指针风场影响的归一化深度区间 `[start, end]`（仅 WebGL；默认 `[0, 1]`） |
| `pointerWindDepthFeather` | `number` | 未提供 | `pointerWindDepthRange` 边界羽化宽度，取值 `[0, 1]`（仅 WebGL；默认 `0.05`） |
| `pointerWindSmoothing` | `number` | 未提供 | 指针风场加速平滑时间（毫秒；仅 WebGL；默认 `80`） |
| `pointerWindDecay` | `number` | 未提供 | 指针停止后的风场衰减时间（毫秒；仅 WebGL；默认 `600`） |
| `pointerTilt` | `boolean` | `false` | 启用跟随指针的三维场景俯仰/偏航倾斜（仅 WebGL） |
| `pointerTiltFlipX` | `boolean` | `false` | 反转 `pointerTilt` 的水平偏航方向（仅 WebGL） |
| `pointerTiltFlipY` | `boolean` | `false` | 反转 `pointerTilt` 的垂直俯仰方向（仅 WebGL） |
| `pointerTiltMaxPitch` | `number` | 未提供 | `pointerTilt` 最大垂直俯仰角度（度；仅 WebGL；默认 `6`） |
| `pointerTiltMaxYaw` | `number` | 未提供 | `pointerTilt` 最大水平偏航角度（度；仅 WebGL；默认 `10`） |
| `pointerTiltSmoothing` | `number` | 未提供 | `pointerTilt` 平滑时间常数（毫秒；仅 WebGL；默认 `120`） |
| `pointerParallax` | `boolean` | `false` | 启用跟随指针的按深度视差位移（仅 WebGL） |
| `pointerParallaxFlipX` | `boolean` | `false` | 反转 `pointerParallax` 的水平位移方向（仅 WebGL） |
| `pointerParallaxFlipY` | `boolean` | `false` | 反转 `pointerParallax` 的垂直位移方向（仅 WebGL） |
| `pointerParallaxStrength` | `number` | 未提供 | `pointerParallax` 最大位移幅度（像素；仅 WebGL；默认 `24`） |
| `pointerParallaxSmoothing` | `number` | 未提供 | `pointerParallax` 平滑时间常数（毫秒；仅 WebGL；默认 `120`） |
| `pointerClickMode` | `string` | `none` | 点击冲击波交互模式（`none`、`ripple`、`burst`；仅 WebGL）<br>选项: `none`, `ripple`, `burst` |
| `pointerClickRadius` | `number` | 未提供 | 点击涟漪或爆发的最大扩散半径（像素；仅 WebGL；默认 `320`） |
| `pointerClickStrength` | `number` | 未提供 | 点击涟漪或爆发的位移强度（像素；仅 WebGL；默认 `56`） |
| `pointerClickDuration` | `number` | 未提供 | 点击涟漪或爆发的持续时间（毫秒；仅 WebGL；默认 `900`） |
| `pointerClickThickness` | `number` | 未提供 | 点击涟漪波环厚度（像素；仅 WebGL；默认 `28`） |
| `sceneRotationX` | `number` | 未提供 | 场景绕 X 轴的静态旋转角度（度；仅 WebGL） |
| `sceneRotationY` | `number` | 未提供 | 场景绕 Y 轴的静态旋转角度（度；仅 WebGL） |
| `sceneRotationZ` | `number` | 未提供 | 场景绕 Z 轴的静态旋转角度（度；仅 WebGL） |
| `sceneRotationXSpeed` | `number` | 未提供 | 场景绕 X 轴的持续旋转角速度（度/秒；仅 WebGL） |
| `sceneRotationYSpeed` | `number` | 未提供 | 场景绕 Y 轴的持续旋转角速度（度/秒；仅 WebGL） |
| `sceneRotationZSpeed` | `number` | 未提供 | 场景绕 Z 轴的持续旋转角速度（度/秒；仅 WebGL） |
| `allowOverflowY` | `boolean` | 未提供 | 允许 Y 轴溢出 |
| `allowOverflowX` | `boolean` | 未提供 | 允许 X 轴溢出 |
| `gridType` | `string` | 未提供 | 网格类型<br>选项: `honeycomb`, `square`, `isometric` |
| `gridGap` | `numberOrString` | 未提供 | 网格间距 |
| `durationRange` | `array` | 未提供 | 持续时间范围 |
| `blinkOpacityRange` | `array` | 未提供 | GPU 闪烁的粒子不透明度范围 `[min, max]`，取值 `[0, 1]`（仅 WebGL；默认 `[0, 1]`） |
| `blinkDurationRange` | `array` | 未提供 | GPU 闪烁周期时长范围 `[min, max]`（毫秒；仅 WebGL；正值启用闪烁） |
| `pulseScaleRange` | `array` | 未提供 | GPU 脉冲缩放倍率范围 `[min, max]`（仅 WebGL；默认 `[0.8, 1.2]`） |
| `pulseDurationRange` | `array` | 未提供 | GPU 脉冲周期时长范围 `[min, max]`（毫秒；仅 WebGL；正值启用脉冲） |
| `delayRange` | `array` | 未提供 | 延迟时间范围 |
| `animaEasing` | `string` | 未提供 | 缓动函数<br>选项: `linear`, `ease`, `easeIn`, `easeOut`, `easeInOut`, `boing`, `urging`, `bouncing`, `decelerate`, `accelerate`, `smooth`, `sine`, `sineIn`, `sineOut`, `sineInOut`, `crisp`, `overshoot`, `runup`, `quartOut`, `velvet`, `gear`, `plateau` |
| `animaDirection` | `string` | 未提供 | 动画方向<br>选项: `normal`, `reverse`, `alternate`, `alternate-reverse` |
| `frameRate` | `number` | 未提供 | 帧率<br>选项: `30`, `60`, `120`, `240` |
| `onTick` | `function` | 未提供 | 动画帧回调 |

粒子系统旋转加载器，以圆形布局渲染可配置的粒子。

```javascript jaml-playground
export default [
    {
        type: 'indicator',
        cap: 'Particles',
        styles: ['layer.spinner.particles(countRange:[8,16];sizeRange:[4,12];circular:true;spin:normal;duration:6000)', 'css(position:relative;width:10rem;height:10rem)']
    },
    {
        type: 'indicator',
        cap: 'Sprinkles',
        styles: ['layer.spinner.particles(shape:sprinkle;countRange:[20,30];sizeRange:[6,10];circular:true;spin:normal;duration:4000)', 'css(position:relative;width:10rem;height:10rem)']
    }
];
```

---

## 带响应式控件的交互式旋转加载器

<a id="interactive-spinner-with-reactive-controls"></a>

通过实时输入绑定控制轨道旋转加载器的数量、速度、颜色及动画开关：

```javascript jaml-playground
export default jaml.container(
    { styles: [Styles.layout.autoalign, 'css(gap:0.5rem)'] },
    [
        jaml.indicator('Orbit Spinner', {
            styles: [
                'css(position:relative;width:100%;height:10rem;backgroundColor:{{bg}};border-radius:1rem)',
                Styles.layer.spinner.orbit({
                    spin: '{{spin}}',
                    css: { aspectRatio: '1 / 1', width: 'auto', zIndex: 1 },
                    sphereColor: '{{fg}}',
                    duration: '{{duration}}',
                    sphereCount: '{{count}}'
                })
            ]
        }),
        jaml.input.number('Orbit Count', '{{count}}', { min: 0 }),
        jaml.input.number('Duration', '{{duration}}', { min: 0, step: 500 }),
        jaml.switch('Spin', '{{spin}}'),
        jaml.input.color('Sphere Color', '{{fg}}'),
        jaml.input.color('Background', '{{bg}}')
    ],
    { vars: { fg: jam.colorSet[2].css(), bg: jam.ac[3](1, 0.5, jam.lumiO(44)), duration: 2000, spin: true, count: 3 } }
);
```
