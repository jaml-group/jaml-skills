# layer.canvas

<!-- Generated from native authoring; do not edit. -->

[English](canvas.md)

`Styles.layer.canvas.*` — 基于 Canvas 的粒子与视觉特效。

所有三种粒子变体在客户端尺寸或设备像素比变化时都会重建；几何尺寸未变的尺寸变化通知则会保留当前动画。深色模式、全局强调色以及元素颜色变更时会强制重建。重建操作带有 100 ms 防抖。

---

## 粒子形状参考

<a id="particle-shapes-reference"></a>

`shape` 选项接受下表中的任意键名、自定义函数、HTML 字符串，或特殊值 `'random'`。

| 形状        | 说明                                                          |
| ----------- | ------------------------------------------------------------- |
| `circle`    | 实心圆                                                        |
| `square`    | 实心正方形                                                    |
| `triangle`  | 三边形                                                        |
| `rhombus`   | 四边形（菱形）                                                |
| `hexagon`   | 六边形                                                        |
| `star`      | 六角星                                                        |
| `pentagram` | 五角星                                                        |
| `tetragram` | 四角星                                                        |
| `diamond`   | 两角菱星（通过 `drawStar` 绘制双尖角）                        |
| `heart`     | 心形，`factor` 控制凹陷深度                                   |
| `snowflake` | 六瓣雪花（仅描边，不填充）                                    |
| `spindle`   | 纺锤 / 水滴形                                                 |
| `sprinkle`  | 圆角矩形（彩屑糖针）                                          |
| `raindrop`  | 雨滴 / 泪滴形                                                 |
| `bubble`    | 径向渐变气泡，`factor` 控制中心透明度，`blur` 控制边缘柔和度  |
| `spade`     | 扑克牌黑桃符号                                                |
| `club`      | 扑克牌梅花符号                                                |
| `clover`    | 三叶草                                                        |
| `flower`    | 多瓣花朵，`factor` 控制花瓣数量（4-16）                       |
| `butterfly` | 双翅蝴蝶，`factor` 控制翅膀张开程度（0-1）                    |
| `fish`      | 带鱼尾与鱼眼的鱼形                                            |
| `footprint` | 带四个脚趾的动物爪印                                          |
| `random`    | 每次随机挑选一种形状（不包含 `square`）                       |

**自定义函数形状** — 传入如下签名的函数：

```
function(ctx: CanvasRenderingContext2D, size: number, color: chroma.Color, factor: number) => void
```

该函数以 `(0, 0)` 为中心绘制图形，并可选择返回一个在 `ctx.save()` / `restore()` 之后执行的后处理函数。

**HTML 字符串形状** — 传入 HTML 字符串（例如 `'<svg>...</svg>'` 或 `'<img src=...>'`）。元素会被渲染到缓存 Canvas 中，再以图像形式绘制。

---

## onTick 回调 API

<a id="ontick-callback-api"></a>

提供 `onTick` 时，Canvas 会启动动画循环，并在每一帧连同指针交互数据一并调用该回调。

```
onTick(particle, progress, iterator, cursor, particles)
```

| 参数        | 类型     | 说明                                                                           |
| ----------- | -------- | ------------------------------------------------------------------------------ |
| `particle`  | `object` | 粒子对象。可逐帧修改其可变属性以驱动粒子动画。                                 |
| `progress`  | `number` | 当前粒子的动画进度，范围 0-1（已按 `animaEasing` 与 `animaDirection` 缓动处理）。 |
| `iterator`  | `number` | 当前粒子的动画迭代次数（每经过一个周期递增一次）。                             |
| `cursor`    | `object` | 相对于元素的光标 / 指针数据（见下文）。                                        |
| `particles` | `array`  | 场景中的全部粒子对象。                                                         |

**`this` 上下文** — 回调调用时的 `this` 绑定为渲染粒子的元素，可直接访问 `this.clientWidth`、`this.clientHeight` 等属性。

### 粒子对象（`particle`）

<a id="particle-object-particle"></a>

可变属性（每帧赋新值即可驱动动画）：

| 属性       | 类型               | 说明                                                                                                     |
| ---------- | ------------------ | -------------------------------------------------------------------------------------------------------- |
| `x`        | `number`           | X 坐标（px）                                                                                             |
| `y`        | `number`           | Y 坐标（px）                                                                                             |
| `vx`       | `number`           | 不属于内置类型，但可动态附加以实现基于速度的动画                                                         |
| `vy`       | `number`           | 不属于内置类型，但可动态附加以实现基于速度的动画                                                         |
| `opacity`  | `number`           | 不透明度乘数（0-1，与 `alpha` 复合生效）                                                                 |
| `size`     | `number`           | 粒子尺寸（px）                                                                                           |
| `rotation` | `number`           | 旋转角度（度）                                                                                           |
| `scaleX`   | `number`           | 水平缩放比例                                                                                             |
| `scaleY`   | `number`           | 垂直缩放比例                                                                                             |
| `factor`   | `number`           | 形状专属因子（花瓣数量、翅膀张开度、心形凹陷深度等）                                                     |
| `index`    | `number`           | 粒子索引（从 0 开始）                                                                                    |
| `initial`  | `object`           | **只读。**初始值快照（`x`、`y`、`size`、`rotation`、`scaleX`、`scaleY`、`opacity`、`factor`、`blur`）。 |
| `color`    | `chroma.Color`     | 粒子颜色                                                                                                 |
| `alpha`    | `number`           | 基础透明度（与 `opacity` 复合生效）                                                                      |
| `blur`     | `number`           | 模糊半径（px）                                                                                           |
| `originX`  | `number \| string` | 变换原点 X（px 或 `'50%'`）                                                                              |
| `originY`  | `number \| string` | 变换原点 Y（px 或 `'50%'`）                                                                              |

### 光标数据（`cursor`）

<a id="cursor-data-cursor"></a>

每帧根据 `jam.cursorPos` 相对于元素边界矩形的位置计算得出：

| 属性   | 类型     | 说明                                                |
| ------ | -------- | --------------------------------------------------- |
| `x`    | `number` | 光标相对于元素的 X 坐标（距左边缘的 px 值）         |
| `y`    | `number` | 光标相对于元素的 Y 坐标（距上边缘的 px 值）         |
| `dist` | `number` | 光标到当前粒子的距离（px）                          |
| `deg`  | `number` | 从当前粒子指向光标的角度（度，0 = 向右，90 = 向下） |

只要提供了 `onTick`，就会**始终**计算光标交互数据，无需额外开启开关。

### 使用 `jam.easeProgress` 为各属性独立缓动

<a id="per-property-easing-with-jameaseprogress"></a>

传入 `onTick` 的 `progress` 已经过 `animaEasing` 与 `animaDirection` 变换；在其上调用 `jam.easeProgress` 会施加第二次变换。若要为不同属性应用独立曲线，请在粒子样式上将 `animaEasing` 设为 `'linear'`、`animaDirection` 设为 `'normal'`，再于 `onTick` 内部按需调用各自的缓动曲线：

```
jam.easeProgress(progress, iterator, easing, direction?, scale?)
```

| 参数        | 类型     | 说明                                                                                                                                      |
| ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `progress`  | `number` | 来自 `onTick` 的缓动进度值（0–1）                                                                                                         |
| `iterator`  | `number` | 来自 `onTick` 的迭代次数                                                                                                                  |
| `easing`    | `string` | 缓动名称：`'linear'`、`'sineInOut'`、`'overshoot'`、`'bouncing'`、`'crisp'`、`'boing'`、`'easeOut'` 等（完整列表见 [animation.zh.md](../animation.zh.md)） |
| `direction` | `string` | 播放方向：`'normal'`、`'reverse'`、`'alternate'`、`'alternate-reverse'`。默认值：`'normal'`                                               |
| `scale`     | `number` | 总进度范围的缩放系数。默认值：`1`                                                                                                         |

这样可以分别为位置、不透明度、旋转和缩放赋予各自独立的动态质感：

```javascript
onTick(particle, progress, iterator, cursor) {
    // Position: smooth back-and-forth
    const posEase = jam.easeProgress(progress, iterator, 'sineInOut', 'alternate');
    particle.x = particle.initial.x + posEase * 120;

    // Opacity: quick snap at start
    particle.opacity = 0.3 + jam.easeProgress(progress, iterator, 'crisp') * 0.7;

    // Rotation: bouncy overshoot
    particle.rotation = jam.easeProgress(progress, iterator, 'overshoot') * 360;
}
```

---

## 交互示例：自定义形状 + 光标跟随

<a id="interactive-example-custom-shapes--cursor-following"></a>

```javascript jaml-playground
export default jaml.wrapper({
    styles: [
        'size.fullsize',
        'css(background:#02040a;width:100%;height:100%)',
        Styles.layer.canvas.particles({
            countRange: [20, 80],
            distribution: 'halton',
            sizeRange: [20, 30],
            alphaRange: [0.5, 1],
            hueRange: [-70, 70],
            // Custom shape: glowing head + gradient tail
            shape: function (ctx, size, color, factor) {
                const pulse = 1 + Math.sin(Date.now() * 0.01) * 0.1;
                const head = size * 0.2 * pulse;
                const tail = size * (1 + factor);
                // Gradient tail
                const grad = ctx.createLinearGradient(0, 0, 0, tail);
                grad.addColorStop(0, color);
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(-head, 0);
                ctx.bezierCurveTo(-head, tail * 0.5, 0, tail, 0, tail);
                ctx.bezierCurveTo(0, tail, head, tail * 0.5, head, 0);
                ctx.fill();
                // Bright nucleus
                ctx.beginPath();
                ctx.arc(0, 0, head, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
                // Outer glow
                ctx.beginPath();
                ctx.arc(0, 0, head * 2, 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.globalAlpha = 0.2;
                ctx.fill();
                ctx.globalAlpha = 1;
            },
            // Steering + screen wrap behavior
            onTick(particle, progress, iterator, cursor) {
                if (particle.vx === undefined) {
                    particle.vx = (Math.random() - 0.5) * 2;
                    particle.vy = (Math.random() - 0.5) * 2;
                }
                const near = cursor.dist < 500 && cursor.x >= 0 && cursor.y >= 0;
                if (near) {
                    // Steer toward cursor
                    const rad = (cursor.deg * Math.PI) / 180;
                    particle.vx += (Math.cos(rad) * 6 - particle.vx) * 0.05;
                    particle.vy += (Math.sin(rad) * 6 - particle.vy) * 0.05;
                    particle.factor = Math.min(1, particle.factor + 0.05);
                } else {
                    // Drift
                    particle.vx += Math.sin(progress + particle.index) * 0.02;
                    particle.vy += Math.cos(progress + particle.index) * 0.02;
                    particle.vx *= 0.98;
                    particle.vy *= 0.98;
                    particle.factor = Math.max(0, particle.factor - 0.01);
                }
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.rotation = (Math.atan2(particle.vy, particle.vx) * 180) / Math.PI + 90;
                // Screen wrap
                if (particle.x < -60) particle.x = this.clientWidth + 60;
                if (particle.x > this.clientWidth + 60) particle.x = -60;
                if (particle.y < -60) particle.y = this.clientHeight + 60;
                if (particle.y > this.clientHeight + 60) particle.y = -60;
            }
        })
    ]
});
```

---

## 变体

<a id="variants"></a>

### `canvas.particles`

<a id="entry-layer-canvas-particles"></a>

粒子

使用可配置的粒子图像或逐粒子运动。

在具有尺寸的画布中构建粒子形状。在 `renderer: 'canvas'` 下，每次动画绘制前 `onTick` 接收粒子状态、归一化进度、迭代次数、指针信息与粒子集合。在 `renderer: 'webgl'` 下，兼容配置可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 直接在 GPU 上渲染并驱动动画，无需 `onTick`。

为宿主提供可测量的宽高，并使用支持二维画布上下文的浏览器（启用 `renderer: 'webgl'` 时还需支持 WebGL）。

初始应用创建粒子。后续尺寸通知仅在客户区宽度、高度或设备像素比变化时重建；几何尺寸不变时保留动画。深色模式、强调色及元素颜色变化强制重建。重建沿用 100 ms 防抖并取消之前的动画；移除时取消待执行工作并释放所属资源。

纯 CSS 图像可使用 `layer.background.bubbles` 或 `layer.background.gradient`。使用 `layer.scroller.particles` 滚动重复的粒子画布，使用 `onTick` 自定义 2D 逐粒子更新，或使用 `renderer: 'webgl'` 获得 GPU 驱动的景深、运动与指针交互效果。

默认 `renderer: 'canvas'` 下，仅当 `onTick` 为函数时启用逐粒子动画（仅设置时长与缓动不会驱动粒子运动），且 WebGL 专属参数（`depth*`、`motion*`、`pointer*`、`sceneRotation*`、`blink*`、`pulse*`）会被忽略。设置 `renderer: 'webgl'` 时，可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 在 GPU 上直接驱动动画而无需 `onTick`；但只要传入了 `onTick` 函数、设置了 `gridGap`、`distribution` 为 `'fill'` 或 `blurRange` 非零，均会回退至 2D `canvas` 渲染。随机重建可能改变粒子排列。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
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

可配置的粒子系统。在 Canvas 图层上渲染可自定义形状、颜色、尺寸与动画的粒子。

粒子的组合用法请参阅上方的形状参考表与 `onTick` 回调契约。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.canvas.particles(countRange:[20,40];sizeRange:[4,12];distribution:random;alphaRange:[0.3,0.8];hueRange:[0,360];satuRange:[0.5,1];lumiRange:[0.4,0.6])', 'css(position:relative;width:20rem;height:10rem)'],
        cap: 'Particles'
    },
    {
        type: 'wrapper',
        styles: ['layer.canvas.particles(countRange:[10,20];shape:star;distribution:gaussian;sizeRange:[8,16];alphaRange:[0.5,1])', 'css(position:relative;width:20rem;height:10rem)'],
        cap: 'Star particles'
    }
];
```

### `canvas.gradient`

<a id="entry-layer-canvas-gradient"></a>

渐变

使用柔和的多色画布背景。

绘制大型模糊三角形、方形和圆形，并叠加相对于强调色的颜色。

为宿主提供可测量的宽高，并使用支持二维画布上下文的浏览器（启用 `renderer: 'webgl'` 时还需支持 WebGL）。

初始应用创建粒子。后续尺寸通知仅在客户区宽度、高度或设备像素比变化时重建；几何尺寸不变时保留动画。深色模式、强调色及元素颜色变化强制重建。重建沿用 100 ms 防抖并取消之前的动画；移除时取消待执行工作并释放所属资源。

纯 CSS 图像可使用 `layer.background.bubbles` 或 `layer.background.gradient`。使用 `layer.scroller.particles` 滚动重复的粒子画布，使用 `onTick` 自定义 2D 逐粒子更新，或使用 `renderer: 'webgl'` 获得 GPU 驱动的景深、运动与指针交互效果。

默认 `renderer: 'canvas'` 下，仅当 `onTick` 为函数时启用逐粒子动画（仅设置时长与缓动不会驱动粒子运动），且 WebGL 专属参数（`depth*`、`motion*`、`pointer*`、`sceneRotation*`、`blink*`、`pulse*`）会被忽略。设置 `renderer: 'webgl'` 时，可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 在 GPU 上直接驱动动画而无需 `onTick`；但只要传入了 `onTick` 函数、设置了 `gridGap`、`distribution` 为 `'fill'` 或 `blurRange` 非零，均会回退至 2D `canvas` 渲染。随机重建可能改变粒子排列。 注意 `layer.canvas.gradient` 默认设置了 `gridGap: '-20%'` 与 `blurRange: ['15%', '25%']`，因此除非显式覆盖这两项默认值，否则 `renderer: 'webgl'` 会回退至 2D `canvas`。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `renderer` | `string` | `canvas` | 渲染后端（`canvas` 为 2D 画布；`webgl` 在参数兼容时使用 GPU 粒子渲染，否则自动回退至 `canvas`）<br>选项: `canvas`, `webgl` |
| `countRange` | `array` | `[10,10]` | 个数 |
| `sizeRange` | `array` | `["32%","64%"]` | 尺寸范围 |
| `blurRange` | `array` | `["15%","25%"]` | 模糊范围 |
| `rotateRange` | `array` | 未提供 | 旋转范围 |
| `shape` | `functionOrString` | 未提供 | 形状<br>选项: `snowflake`, `tetragram`, `pentagram`, `star`, `triangle`, `rhombus`, `square`, `hexagon`, `circle`, `raindrop`, `spindle`, `sprinkle`, `bubble`, `heart`, `spade`, `club`, `diamond`, `clover`, `flower`, `butterfly`, `fish`, `footprint` |
| `shapes` | `array` | `["triangle","square","circle"]` | 形状 |
| `distribution` | `string` | `random` | 分布<br>选项: `random`, `halton`, `gaussian`, `fill` |
| `hueRange` | `array` | `[-180,180]` | 颜色范围 |
| `satuRange` | `array` | `[1,2]` | 饱和度范围 |
| `lumiRange` | `array` | 未提供 | 亮度范围 |
| `alphaRange` | `array` | `[0.2,0.4]` | 透明度范围 |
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
| `allowOverflowY` | `boolean` | `true` | 允许 Y 轴溢出 |
| `allowOverflowX` | `boolean` | `true` | 允许 X 轴溢出 |
| `gridType` | `string` | 未提供 | 网格类型<br>选项: `honeycomb`, `square`, `isometric` |
| `gridGap` | `numberOrString` | `-20%` | 网格间距 |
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

渐变粒子预设。通过大型、重叠且带模糊效果的粒子营造类似渐变的视觉效果。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.canvas.gradient', 'css(position:relative;width:20rem;height:20rem;padding:1rem)'],
        cap: 'Gradient particles'
    }
];
```

### `canvas.sprinkles`

<a id="entry-layer-canvas-sprinkles"></a>

散点装饰

使用密集的撒点纹理。

使用撒点形状的粒子、填充分布和较小的网格间隙；外观由同一粒子渲染器生成。

为宿主提供可测量的宽高，并使用支持二维画布上下文的浏览器（启用 `renderer: 'webgl'` 时还需支持 WebGL）。

初始应用创建粒子。后续尺寸通知仅在客户区宽度、高度或设备像素比变化时重建；几何尺寸不变时保留动画。深色模式、强调色及元素颜色变化强制重建。重建沿用 100 ms 防抖并取消之前的动画；移除时取消待执行工作并释放所属资源。

纯 CSS 图像可使用 `layer.background.bubbles` 或 `layer.background.gradient`。使用 `layer.scroller.particles` 滚动重复的粒子画布，使用 `onTick` 自定义 2D 逐粒子更新，或使用 `renderer: 'webgl'` 获得 GPU 驱动的景深、运动与指针交互效果。

默认 `renderer: 'canvas'` 下，仅当 `onTick` 为函数时启用逐粒子动画（仅设置时长与缓动不会驱动粒子运动），且 WebGL 专属参数（`depth*`、`motion*`、`pointer*`、`sceneRotation*`、`blink*`、`pulse*`）会被忽略。设置 `renderer: 'webgl'` 时，可通过 `motionMode`、`blinkDurationRange`、`pulseDurationRange`、`pointer*` 与 `sceneRotation*Speed` 在 GPU 上直接驱动动画而无需 `onTick`；但只要传入了 `onTick` 函数、设置了 `gridGap`、`distribution` 为 `'fill'` 或 `blurRange` 非零，均会回退至 2D `canvas` 渲染。随机重建可能改变粒子排列。 注意 `layer.canvas.sprinkles` 默认设置了 `gridGap: 3` 与 `distribution: 'fill'`，因此除非显式覆盖这两项默认值，否则 `renderer: 'webgl'` 会回退至 2D `canvas`。

位置参数顺序: `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `renderer` → `countRange` → `sizeRange` → `blurRange` → `rotateRange` → `shape` → `shapes` → `distribution` → `hueRange` → `satuRange` → `lumiRange` → `alphaRange` → `circular` → `angleRange` → `radiusRange` → `factorRange` → `pixelRatio` → `depthRange` → `depthSteps` → `depthNearScale` → `depthFarScale` → `depthLength` → `depthVanishingPoint` → `depthFocusRange` → `depthBlurRange` → `depthBrightnessRange` → `motionMode` → `motionSpeedRange` → `motionAngleRange` → `motionNoiseStrength` → `motionNoiseScale` → `motionNoiseSpeed` → `motionOrbitSpeedRange` → `motionOrbitRadiusFactorRange` → `motionRadialSpeedRange` → `motionBoundaryMode` → `motionRotationXSpeedRange` → `motionRotationYSpeedRange` → `motionRotationZSpeedRange` → `motionWindStrength` → `motionWindGust` → `pointerMode` → `pointerRadius` → `pointerStrength` → `pointerDepthRange` → `pointerDepthFeather` → `pointerWindMode` → `pointerWindStrength` → `pointerWindRadius` → `pointerWindDepthRange` → `pointerWindDepthFeather` → `pointerWindSmoothing` → `pointerWindDecay` → `pointerTilt` → `pointerTiltFlipX` → `pointerTiltFlipY` → `pointerTiltMaxPitch` → `pointerTiltMaxYaw` → `pointerTiltSmoothing` → `pointerParallax` → `pointerParallaxFlipX` → `pointerParallaxFlipY` → `pointerParallaxStrength` → `pointerParallaxSmoothing` → `pointerClickMode` → `pointerClickRadius` → `pointerClickStrength` → `pointerClickDuration` → `pointerClickThickness` → `sceneRotationX` → `sceneRotationY` → `sceneRotationZ` → `sceneRotationXSpeed` → `sceneRotationYSpeed` → `sceneRotationZSpeed` → `allowOverflowY` → `allowOverflowX` → `gridType` → `gridGap` → `durationRange` → `blinkOpacityRange` → `blinkDurationRange` → `pulseScaleRange` → `pulseDurationRange` → `delayRange` → `animaEasing` → `animaDirection` → `frameRate` → `onTick`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `class` | `string` | 未提供 | 类 |
| `content` | `any` | 未提供 | 内容 |
| `renderer` | `string` | `canvas` | 渲染后端（`canvas` 为 2D 画布；`webgl` 在参数兼容时使用 GPU 粒子渲染，否则自动回退至 `canvas`）<br>选项: `canvas`, `webgl` |
| `countRange` | `array` | 未提供 | 个数 |
| `sizeRange` | `array` | `[12,12]` | 尺寸范围 |
| `blurRange` | `array` | 未提供 | 模糊范围 |
| `rotateRange` | `array` | 未提供 | 旋转范围 |
| `shape` | `functionOrString` | `sprinkle` | 形状<br>选项: `snowflake`, `tetragram`, `pentagram`, `star`, `triangle`, `rhombus`, `square`, `hexagon`, `circle`, `raindrop`, `spindle`, `sprinkle`, `bubble`, `heart`, `spade`, `club`, `diamond`, `clover`, `flower`, `butterfly`, `fish`, `footprint` |
| `shapes` | `array` | 未提供 | 形状 |
| `distribution` | `string` | `fill` | 分布<br>选项: `random`, `halton`, `gaussian`, `fill` |
| `hueRange` | `array` | `[-180,180]` | 颜色范围 |
| `satuRange` | `array` | `[1,2]` | 饱和度范围 |
| `lumiRange` | `array` | 未提供 | 亮度范围 |
| `alphaRange` | `array` | `[0.5,0.5]` | 透明度范围 |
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
| `allowOverflowY` | `boolean` | `true` | 允许 Y 轴溢出 |
| `allowOverflowX` | `boolean` | `true` | 允许 X 轴溢出 |
| `gridType` | `string` | 未提供 | 网格类型<br>选项: `honeycomb`, `square`, `isometric` |
| `gridGap` | `numberOrString` | `3` | 网格间距 |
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

彩屑粒子预设。以填充分布排列小型彩屑状粒子。

```javascript jaml-playground
export default [
    {
        type: 'wrapper',
        styles: ['layer.canvas.sprinkles(countRange:[20,40];sizeRange:[4,12])', 'css(position:relative;width:20rem;height:10rem)'],
        cap: 'Sprinkles'
    },
    {
        type: 'wrapper',
        styles: ['layer.canvas.sprinkles(countRange:[50,80];sizeRange:[4,8];hueRange:[0,120])', 'css(position:relative;width:20rem;height:10rem)'],
        cap: 'Green sprinkles'
    }
];
```

---

## `layer.scroller.*` 粒子变体默认值

<a id="layerscroller-particle-variant-defaults"></a>

滚动图层除包含全部 `canvas.particles` 选项外，还以以下默认值提供粒子变体：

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

继承全部 `canvas.particles` 参数以及滚动图层参数：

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

带向上漂浮效果的气泡粒子预设：

`bubble` 形状将 `factor` 用作 `centerAlpha`（径向渐变中明亮中心点的透明度），并将 `blur` 用作边缘羽化半径。

### `scroller.stripy` 与 `scroller.grid`

<a id="scrollerstripy-and-scrollergrid"></a>

这两个变体采用基于背景的渲染方式而非粒子渲染，但共享同一套滚动图层参数（`direction`、`scroll`、`duration`、`easing`、`fromStart`）。

---

## 粒子形状展示

<a id="particle-shape-showcase"></a>

`onTick` 回调与自定义形状相结合可实现丰富的视觉效果。以下示例节选自真实的社区演示。

### 鱼群（shape: `'fish'`）

<a id="fish-school-shape-fish"></a>

利用 `onTick` 营造 3D 游动错觉——鱼群在行程末端通过 `scaleX` 翻转朝向、轻微摆动，并沿着自身旋转角度游动：

```javascript jaml-playground
export default jaml.wrapper({
    styles: [
        'size.fullsize',
        'css(background:linear-gradient(to bottom,#48D1CC,#0D47A1);width:100%;height:100%)',
        Styles.layer.canvas.particles({
            shape: 'fish',
            countRange: [60, 80],
            sizeRange: [25, 50],
            hueRange: [-180, 180],
            rotateRange: [-5, 5],
            durationRange: [2000, 3000],
            onTick(particle, progress, iterator) {
                const _alt = jam.easeProgress(progress, iterator, 'sineInOut', 'alternate');
                // Flip at stroke ends — fish turns sideways at progress=0 and progress=1
                const _phase = (progress + iterator - 0.5) * Math.PI;
                const _turn = Math.cos(_phase);
                particle.scaleX = Math.sign(_turn) * Math.pow(Math.abs(_turn), 0.4);
                // Swim forward along rotation
                const _rad = particle.initial.rotation * (Math.PI / 180);
                particle.x = particle.initial.x + Math.cos(_rad) * _alt * 120;
                particle.y = particle.initial.y + Math.sin(_rad) * _alt * 120;
                particle.opacity = 0.3 + Math.abs(_turn) * 0.7;
                // Body wiggle
                particle.rotation = particle.initial.rotation + Math.sin((progress + iterator) * Math.PI * 8) * 10;
            }
        })
    ]
});
```

### 飘浮花朵（shape: `'flower'`）

<a id="floating-flowers-shape-flower"></a>

花朵以过冲缓动绽放，同时相邻粒子沿相反方向旋转。本示例仅改变形状与旋转，不会随光标移动粒子：

```javascript jaml-playground
export default jaml.wrapper({
    styles: [
        'size.fullsize',
        'css(width:100%;height:100%)',
        Styles.layer.canvas.particles({
            shape: 'flower',
            countRange: [20, 80],
            sizeRange: [16, 48],
            hueRange: [-180, 180],
            durationRange: [3000, 6000],
            factorRange: [0, 1],
            onTick(particle, progress, iterator, cursor) {
                // Petal bloom controlled by factor
                particle.factor = jam.easeProgress(progress, iterator, 'overshoot', 'alternate');
                // Rotating petal animation
                particle.rotation = (particle.index % 2 ? 1 : -1) * jam.easeProgress(progress, iterator, 'linear') * 360;
            }
        })
    ]
});
```

### 惊悚汉字（shape：汉字字符）

<a id="kanji-horror-shape-a-chinese-character"></a>

演示 `shape` 可以是任意字符串——它会通过 Canvas 的 `fillText()` 渲染为文本。使用 `fontFamily` 指定书法字体、`blurRange` 营造幽影模糊、`canvas: true` 启用交互：

```javascript jaml-playground
export default jaml.wrapper({
    styles: [
        'size.fullsize',
        'css(width:100%;height:100%)',
        Styles.layer.canvas.particles({
            shape: '啊',
            countRange: [15, 25],
            sizeRange: [48, 96],
            fontFamily: 'kai,kaiti',
            blurRange: [2, 8],
            alphaRange: [0.2, 0.8],
            distribution: 'gaussian',
            frameRate: 30,
            onTick(particle, progress, iterator) {
                // Ghostly opacity pulse
                particle.opacity = particle.initial.opacity;
                if (particle.index % 2 === 0) {
                    particle.opacity += jam.easeProgress(progress, iterator, 'linear', 'alternate');
                }
                // Slow rotation
                particle.rotation = Math.min(particle.size * 0.02, iterator % 10) * Math.sin(progress * Math.PI);
                // Subtle cursor pull + random shake
                particle.x = particle.initial.x - (Math.random() - 0.5) * particle.size * 0.1;
                particle.y = particle.initial.y - (Math.random() - 0.5) * particle.size * 0.1;
            }
        })
    ]
});
```

## `layer.canvas.meshgradient`

<a id="entry-layer-canvas-meshgradient"></a>

网格渐变

在画布叠加层中渲染可动画化、支持指针交互的 WebGL 褶皱网格渐变背景。

使用程序化多色 WebGL 着色器绘制渐变场，支持褶皱、高光、颗粒、循环动画与指针形变；当 WebGL 不可用或上下文丢失时，自动回退为基于解析后调色板的 CSS 线性渐变。

为宿主提供可测量的宽高，并使用支持 WebGL 的浏览器（若 WebGL 不可用则呈现 CSS 渐变回退）。

挂载时初始化，通过 `ResizeObserver` 响应尺寸变化，响应主题切换事件（`darkmodechange`、`colorsetchange`、`accolorchange`）刷新色板；离屏、页面隐藏或启用减弱动态效果时自动暂停，卸载、销毁或移除样式时释放 WebGL 资源。

可与默认 `target: 'layers'` 的 `filter.glass` 搭配，使网格渐变层产生磨砂折射而前景内容保持清晰；也适合作为卡片与首屏区域的背景层。

`colors` 最多支持 8 色，省略时默认跟随当前主题色集。当 `motionDuration` 为 `0` 时，渲染循环在静止状态下休眠，仅在指针形变及平滑衰减期间唤醒。

位置参数顺序: `flow` → `zIndex` → `dropShadow` → `boxShadow` → `mask` → `filter` → `padding` → `borderRadius` → `transform` → `border` → `clipPath` → `animation` → `opacity` → `css` → `depth` → `class` → `attrs` → `rotateX` → `rotateY` → `translateY` → `slot` → `content` → `entryAnimation` → `exitAnimation` → `colors` → `seed` → `scale` → `rotation` → `warpStrength` → `foldStrength` → `foldCount` → `foldSpread` → `foldRadius` → `foldFalloff` → `pinchCenter` → `pinchStrength` → `shapeCenter` → `shapeSize` → `shapeFeather` → `randomness` → `shineStrength` → `lightAngle` → `grain` → `motionDuration` → `motionStrength` → `frameRate` → `pixelRatio` → `pointerStrength` → `pointerRadius` → `pointerSmoothing`.

公共参数: [layer.overlay](overlay.zh.md#entry-layer-overlay).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `flow` | `string` | `mesh` | 色彩流向<br>选项: `mesh`, `silk`, `petals` |
| `colors` | `array` | 未提供 | 渐变调色板（最多 8 色，默认跟随主题） |
| `seed` | `number` | 未提供 | 布局随机种子 |
| `scale` | `number` | 未提供 | 色场缩放 |
| `rotation` | `number` | 未提供 | 色场旋转角度 |
| `warpStrength` | `number` | 未提供 | 色场扭曲强度 |
| `foldStrength` | `number` | 未提供 | 褶皱强度 |
| `foldCount` | `number` | 未提供 | 褶皱数量（1 至 12） |
| `foldSpread` | `number` | 未提供 | 褶皱展开宽度（相对短边） |
| `foldRadius` | `number` | 未提供 | 褶皱影响半径（相对短边） |
| `foldFalloff` | `number` | 未提供 | 褶皱向平面衰减比例 |
| `pinchCenter` | `array` | 未提供 | 收拢中心（归一化坐标） |
| `pinchStrength` | `number` | 未提供 | 收拢强度 |
| `shapeCenter` | `array` | 未提供 | 曲面中心（归一化坐标） |
| `shapeSize` | `array` | 未提供 | 曲面尺寸（相对短边，省略则铺满） |
| `shapeFeather` | `number` | 未提供 | 曲面边缘透明羽化 |
| `randomness` | `number` | 未提供 | 褶皱随机变化幅度 |
| `shineStrength` | `number` | 未提供 | 高光强度 |
| `lightAngle` | `number` | 未提供 | 光照角度 |
| `grain` | `number` | 未提供 | 颗粒强度 |
| `motionDuration` | `number` | 未提供 | 完整动画周期（毫秒，0 为静态） |
| `motionStrength` | `number` | 未提供 | 动画幅度 |
| `frameRate` | `number` | 未提供 | 动画帧率 |
| `pixelRatio` | `number` | 未提供 | 像素比例 |
| `pointerStrength` | `number` | 未提供 | 指针形变强度 |
| `pointerRadius` | `number` | 未提供 | 指针影响半径（像素） |
| `pointerSmoothing` | `number` | 未提供 | 指针平滑时间（毫秒） |
