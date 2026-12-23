# layer.scroller

<!-- Generated from native authoring; do not edit. -->

[English](scroller.md)

`Styles.layer.scroller.*` — 自动滚动的背景图层效果。

---

## 变体

<a id="variants"></a>

### `scroller`

<a id="entry-layer-scroller"></a>

滚动装饰

在宿主内容后使用重复背景。

创建两个相差半个周期的背景图层。scroll true 启用无限的定向 CSS 循环；fromStart 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

scroll 默认为 false。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 overflow。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing` → `image` → `position` → `size` → `repeat` → `attachment` → `color` → `background`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `down` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `10000` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |
| `image` | `arrayOrString` | 未提供 | 图片<br>`{"cssKey":"backgroundImage"}` |
| `position` | `arrayOrString` | 未提供 | 位置<br>`{"cssKey":"backgroundPosition"}` |
| `size` | `arrayOrString` | 未提供 | 尺寸<br>`{"cssKey":"backgroundSize"}` |
| `repeat` | `arrayOrString` | 未提供 | 重复<br>`{"cssKey":"backgroundRepeat"}` |
| `attachment` | `string` | 未提供 | 背景附着方式<br>`{"cssKey":"backgroundAttachment"}` |
| `color` | `string` | 未提供 | 背景色<br>`{"cssKey":"backgroundColor"}` |
| `background` | `arrayOrString` | 未提供 | 背景色<br>支持简写<br>`{"cssKey":"background"}` |

自动滚动背景。两份背景副本（主副本与次副本）循环衔接，实现无缝滚动效果。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller(direction:up;scroll:true;duration:12000;color:var(--jam-ac-color);opacity:0.08)', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Scrolling up' }]
    },
    {
        type: 'wrapper',
        styles: ['layer.scroller(direction:left;scroll:true;duration:8000;color:hsla(0,0%,100%,0.05))', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Scrolling left' }]
    }
];
```

### `scroller.text`

<a id="entry-layer-scroller-text"></a>

文字

在宿主内容后使用重复文字跑马灯。

创建两个文字图层；auto duration 根据内容字符串长度调整。scroll true 启用无限的定向 CSS 循环；fromStart 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

scroll 默认为 false。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 overflow。文字为循环而复制；关键可读内容应放在宿主中，而不是依赖移动的装饰副本。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `string` | `Hello World` | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `down` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `auto` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |

滚动文本内容。将文本字符拆分并在背景上滚动显示。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller.text(content:JAM UI;scroll:true;direction:up;duration:auto;opacity:0.1)', 'css(position:relative;width:20rem;height:20rem;padding:1rem;font-size:2rem)'],
        components: [{ type: 'label', cap: 'Scrolling text' }]
    }
];
```

### `scroller.particles`

<a id="entry-layer-scroller-particles"></a>

粒子

在宿主内容后使用重复的粒子场。

创建两个可作为整体图层移动的粒子画布；逐粒子动画（2D `onTick` 或 `renderer: 'webgl'` 下的 GPU 动画）保持独立。`scroll: true` 启用无限的定向 CSS 循环；`fromStart` 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

`scroll` 默认为 `false`。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 `overflow`。默认 `renderer: 'canvas'` 下，仅当 `onTick` 为函数时启用逐粒子动画（仅设置时长与缓动不会驱动粒子运动），且 WebGL 专属参数（`depth*`、`motion*`、`pointer*`、`sceneRotation*`、`blink*`、`pulse*`）会被忽略。设置 `renderer: 'webgl'` 时，可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 在 GPU 上直接驱动动画而无需 `onTick`；但只要传入了 `onTick` 函数、设置了 `gridGap`、`distribution` 为 `'fill'` 或 `blurRange` 非零，均会回退至 2D `canvas` 渲染。随机重建可能改变粒子排列。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `down` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `10000` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |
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
| `circular` | `boolean` | 未提供 | 圆形 |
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

滚动粒子系统。可配置的粒子在背景中持续运动。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller.particles(scroll:true;direction:up;duration:10000;countRange:[10,20];sizeRange:[4,12];shape:circle;alphaRange:[0.2,0.6])', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Particle scroll' }]
    }
];
```

### `scroller.bubbles`

<a id="entry-layer-scroller-bubbles"></a>

气泡

在宿主内容后使用上升气泡装饰。

使用气泡形状、向上方向和柔和的透明粒子范围创建两个放大的粒子画布。scroll true 启用无限的定向 CSS 循环；fromStart 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

`scroll` 默认为 `false`。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 `overflow`。默认 `renderer: 'canvas'` 下，仅当 `onTick` 为函数时启用逐粒子动画（仅设置时长与缓动不会驱动粒子运动），且 WebGL 专属参数（`depth*`、`motion*`、`pointer*`、`sceneRotation*`、`blink*`、`pulse*`）会被忽略。设置 `renderer: 'webgl'` 时，可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 在 GPU 上直接驱动动画而无需 `onTick`；但只要传入了 `onTick` 函数、设置了 `gridGap`、`distribution` 为 `'fill'` 或 `blurRange` 非零，均会回退至 2D `canvas` 渲染。随机重建可能改变粒子排列。 注意 `layer.scroller.bubbles` 默认设置了 `blurRange: [0, '5%']`，因此除非将 `blurRange` 覆盖为 `[0, 0]`，否则 `renderer: 'webgl'` 会回退至 2D `canvas`。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `css` | `dictionaryOrString` | `{"height":"400%"}` | CSS |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `up` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `10000` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |
| `renderer` | `string` | `canvas` | 渲染后端（`canvas` 为 2D 画布；`webgl` 在参数兼容时使用 GPU 粒子渲染，否则自动回退至 `canvas`）<br>选项: `canvas`, `webgl` |
| `countRange` | `array` | 未提供 | 个数 |
| `sizeRange` | `array` | `["5%","10%"]` | 尺寸范围 |
| `blurRange` | `array` | `[0,"5%"]` | 模糊范围 |
| `rotateRange` | `array` | 未提供 | 旋转范围 |
| `shape` | `functionOrString` | `bubble` | 形状<br>选项: `snowflake`, `tetragram`, `pentagram`, `star`, `triangle`, `rhombus`, `square`, `hexagon`, `circle`, `raindrop`, `spindle`, `sprinkle`, `bubble`, `heart`, `spade`, `club`, `diamond`, `clover`, `flower`, `butterfly`, `fish`, `footprint` |
| `shapes` | `array` | 未提供 | 形状 |
| `distribution` | `string` | `random` | 分布<br>选项: `random`, `halton`, `gaussian`, `fill` |
| `hueRange` | `array` | 未提供 | 颜色范围 |
| `satuRange` | `array` | 未提供 | 饱和度范围 |
| `lumiRange` | `array` | 未提供 | 亮度范围 |
| `alphaRange` | `array` | `[0,0.5]` | 透明度范围 |
| `circular` | `boolean` | 未提供 | 圆形 |
| `angleRange` | `array` | 未提供 | 角度范围 |
| `radiusRange` | `array` | 未提供 | 半径范围 |
| `factorRange` | `array` | `[0.9,1]` | 因子范围 |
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

滚动气泡粒子。预设的气泡形态粒子系统，气泡向上漂浮。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller.bubbles(scroll:true;duration:16000)', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Bubbles' }]
    }
];
```

### `scroller.stripy`

<a id="entry-layer-scroller-stripy"></a>

条纹

在宿主内容后使用移动条纹。

创建两个条纹背景，默认调整移动方向的尺寸以对齐条纹重复。scroll true 启用无限的定向 CSS 循环；fromStart 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

scroll 默认为 false。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 overflow。条纹对齐在图层创建时测量宿主尺寸；选择角度和宽度时应考虑预期移动方向。

位置参数顺序: `alignStripy` → `convertWidth` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing` → `deg` → `color` → `width` → `gap` → `stops` → `fixed`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `alignStripy` | `boolean` | `true` | 自动对齐 |
| `convertWidth` | `boolean` | `true` | 转换宽度 |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `down` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `10000` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |
| `deg` | `number` | `135` | 角度<br>单位: `deg` |
| `color` | `string` | `var(--jam-ac-color)` | 颜色 |
| `width` | `string` | `5%` | 宽度 |
| `gap` | `string` | 未提供 | 间距 |
| `stops` | `array` | `["transparent","0.15rem","hsla(var(--jam-ac-h), var(--jam-ac-s), calc(var(--jam-lumi-o-base) + var(--jam-lumi-o-dev) * 40), 0.25)","0.15rem"]` | 颜色和宽度 |
| `fixed` | `boolean` | `false` | 固定 |

滚动条纹背景。交替着色的条纹无缝循环滚动。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller.stripy(scroll:true;direction:right;duration:8000;deg:45;width:3rem)', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Stripy scroll' }]
    }
];
```

### `scroller.grid`

<a id="entry-layer-scroller-grid"></a>

网格

在宿主内容后使用移动的装饰网格。

使用通用网格构建器创建两个网格背景。scroll true 启用无限的定向 CSS 循环；fromStart 改变初始相位。

为宿主提供可用几何尺寸，并加载框架图层样式。显式启用 scroll，并选择具有对应循环动画的方向：up、down、left 或 right。

拥有两个子图层；移除组合样式时移除其装饰。粒子变体还使用画布渲染器生命周期。

用于装饰性运动。用户控制的内容导航应使用滚动容器；这些样式不改变 scrollTop 或 scrollLeft。

scroll 默认为 false。此样式用循环动画覆盖每个子节点的动画，本身不添加宿主裁剪；请明确选择宿主 overflow。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `fromStart` → `direction` → `scroll` → `duration` → `easing` → `deg` → `color` → `width` → `gap` → `gapX` → `gapY` → `size`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `entryAnimation` | `string` | `unset` | 入场动画 |
| `fromStart` | `boolean` | `false` | 从开始 |
| `direction` | `string` | `down` | 方向 |
| `scroll` | `boolean` | `false` | 滚动 |
| `duration` | `numberOrString` | `10000` | 滚动时间 |
| `easing` | `string` | `linear` | 缓动 |
| `deg` | `numberOrString` | `90` | 角度<br>单位: `deg` |
| `color` | `string` | `var(--jam-ac-color)` | 颜色 |
| `width` | `string` | `0.0625rem` | 宽度 |
| `gap` | `string` | `3.125rem` | 间距 |
| `gapX` | `string` | 未提供 | X轴间距 |
| `gapY` | `string` | 未提供 | Y轴间距 |
| `size` | `string` | 未提供 | 宽度 |

滚动网格背景。重复的网格图案持续滚动。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.scroller.grid(scroll:true;direction:down;duration:12000;gap:2rem)', 'css(position:relative;width:20rem;height:20rem)'],
        components: [{ type: 'label', cap: 'Grid scroll' }]
    }
];
```
