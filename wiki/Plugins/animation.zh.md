# AvocadoAnimation — 动画引擎

[English](animation.md)

基于 `requestAnimationFrame` 的动画引擎，驱动着 jam-ui 的大部分动画。它提供丰富的命名缓动曲线（`TimingBeziers`）、用于生成缓动函数的工具函数，以及支持完整生命周期控制（启动、暂停、恢复、取消、完成）的动画类。

---

## TimingBeziers — 命名缓动曲线

<a id="timingbeziers--named-easing-curves"></a>

所有缓动名称都会映射到三次贝塞尔控制点 `[x1, y1, x2, y2]`。内置运行时令牌层会在令牌初始化期间将它们转换为完整的 CSS timing-function 值，并通过 `Tokens.timing.*` 和 `--jam-timing-*` 对外暴露。

| 名称         | 控制点                       | 说明                              |
| ------------ | ---------------------------- | --------------------------------- |
| `linear`     | `[0, 0, 1, 1]`               | 匀速运动。                        |
| `ease`       | `[0.25, 0.1, 0.25, 1]`       | CSS `ease` — 起止较慢、中段较快。 |
| `easeIn`     | `[0.42, 0, 1, 1]`            | 缓入加速。                        |
| `easeOut`    | `[0, 0, 0.58, 1]`            | 快启缓出。                        |
| `easeInOut`  | `[0.42, 0, 0.58, 1]`         | 缓入缓出，中段较快。              |
| `boing`      | `[0.5, 0.5, 0.55, 1.68]`     | 带俏皮弹性过冲的回弹效果。        |
| `urging`     | `[0.23, 1, 0.32, 1]`         | 柔和缓出，收尾细腻。              |
| `bouncing`   | `[0.44, 0.42, 0.16, 1.25]`   | 带回弹感的减速曲线。              |
| `decelerate` | `[0.23, 1, 0.32, 1]`         | `urging` 的同义词。               |
| `accelerate` | `[0.55, 0.055, 0.675, 0.19]` | 渐进加速。                        |
| `smooth`     | `[0.645, 0.045, 0.355, 1]`   | 平滑自然的运动曲线。              |
| `sine`       | `[0.445, 0.05, 0.55, 0.95]`  | 正弦缓动。                        |
| `sineIn`     | `[0.47, 0, 0.745, 0.715]`    | 正弦缓入。                        |
| `sineOut`    | `[0.39, 0.575, 0.565, 1]`    | 正弦缓出。                        |
| `sineInOut`  | `[0.445, 0.05, 0.55, 0.95]`  | 正弦缓入缓出。                    |
| `crisp`      | `[0.77, 0, 0.175, 1]`        | 利落干脆、几乎无过冲。            |
| `overshoot`  | `[0.68, -0.55, 0.265, 1.55]` | 显著过冲并回弹。                  |
| `runup`      | `[0.68, -0.55, 0.5, 0.5]`    | 主运动前先蓄力回拉。              |
| `quartOut`   | `[0.165, 0.84, 0.44, 1]`     | 四次方缓出（减速更明显）。        |
| `velvet`     | `[0.19, 1, 0.22, 1]`         | 丝滑柔和的缓出曲线。              |
| `gear`       | `[0.55, 0.085, 0.68, 0.53]`  | 机械齿轮般的加速感。              |
| `plateau`    | `[0.25, 0.5, 0.75, 0.5]`     | 匀速推进，起止略作停顿。          |

---

## 类型

<a id="types"></a>

```ts
type AnimationOption = {
    duration: number;
    direction?: PlaybackDirection; // 'normal' | 'reverse' | 'alternate' | 'alternate-reverse'
    frameRate?: number; // Target FPS
    frameCount?: number; // Total frames (overrides frameRate)
    repeat?: number | 'no-repeat' | 'infinite';
    easing?: string | [number, number, number, number];
    delay?: number;
    step: (progress: number, rawProgress?: number, iteration?: number, elapsed?: number) => void;
    done?: () => void;
};
```

---

## AvocadoAnimation 类

<a id="avocadoanimation-class"></a>

### 构造函数

<a id="constructor"></a>

```typescript signature
new AvocadoAnimation(option: AnimationOption)
```

| 参数              | 类型                                                     | 默认值        | 说明                                                        |
| ----------------- | -------------------------------------------------------- | ------------- | ----------------------------------------------------------- |
| `mode.duration`   | `number`                                                 | —             | 动画时长（毫秒）。必填。                                    |
| `mode.direction`  | `PlaybackDirection`                                      | `'normal'`    | 播放方向。                                                  |
| `mode.repeat`     | `number \| 'no-repeat' \| 'infinite'`                    | `'no-repeat'` | 重复行为。                                                  |
| `mode.delay`      | `number`                                                 | `0`           | 启动前延迟（毫秒）。负值表示提前跳过对应进度。              |
| `mode.easing`     | `string \| [number, number, number, number]`             | `'linear'`    | 来自 `TimingBeziers` 的命名缓动，或自定义三次贝塞尔控制点。 |
| `mode.frameRate`  | `number`                                                 | —             | 目标每秒帧数（例如 `30`）。                                 |
| `mode.frameCount` | `number`                                                 | —             | 总帧数（同时设置时会覆盖 `frameRate`）。                    |
| `mode.step`       | `(progress, rawProgress?, iteration?, elapsed?) => void` | —             | 每帧调用一次，传入经缓动计算的进度值。必填。                |
| `mode.done`       | `() => void`                                             | —             | 动画完成时调用。                                            |

### 实例属性

<a id="instance-properties"></a>

| 属性        | 类型                                                     | 默认值        | 说明               |
| ----------- | -------------------------------------------------------- | ------------- | ------------------ |
| `duration`  | `number`                                                 | —             | 动画时长（毫秒）。 |
| `direction` | `PlaybackDirection`                                      | `'normal'`    | 当前播放方向。     |
| `repeat`    | `number \| 'no-repeat' \| 'infinite'`                    | `'no-repeat'` | 重复次数。         |
| `delay`     | `number`                                                 | `0`           | 启动延迟（毫秒）。 |
| `easing`    | `string \| [number, number, number, number]`             | `'linear'`    | 当前缓动配置。     |
| `step`      | `(progress, rawProgress?, iteration?, elapsed?) => void` | —             | 每帧回调。         |
| `done`      | `() => void \| undefined`                                | —             | 完成回调。         |

### 实例方法

<a id="instance-methods"></a>

#### `start(): this`

从头启动（或重新启动）动画。会遵循 `delay` 属性。

```typescript signature
start(): this
```

#### `pause(): this`

将动画暂停在当前帧。已耗时会被保留，以便调用 `resume()` 时从同一位置继续。

```typescript signature
pause(): this
```

#### `resume(): this`

恢复已暂停的动画。

```typescript signature
resume(): this
```

#### `cancel(): this`

取消动画并将已耗时重置为零。不会触发 `done` 回调。

```typescript signature
cancel(): this
```

#### `finish(): this`

强制结束动画：先调用 `cancel()`，然后触发 `done` 回调。

```typescript signature
finish(): this
```

---

## 工具函数

<a id="utility-functions"></a>

### `cubicBezier(x1, y1, x2, y2)`

创建一个三次贝塞尔缓动函数。

```typescript signature
cubicBezier(x1: number, y1: number, x2: number, y2: number): (progress: number) => number
```

| 参数     | 说明           |
| -------- | -------------- |
| `x1, y1` | 第一个控制点。 |
| `x2, y2` | 第二个控制点。 |

返回一个适用于 `[0, 1]` 区间内 `t` 的缓动函数 `(t: number) => number`。

当 `x1 === y1 && x2 === y2` 时，走快速路径直接返回恒等函数（`t => t`）；否则使用牛顿迭代法，并在需要时回退到二分查找以保证数值精度。

### `getEasingFunc(easing)`

将命名缓动或控制点数组解析为缓动函数。结果会被缓存。

```typescript signature
getEasingFunc(easing: keyof typeof TimingBeziers | [number, number, number, number]): (progress: number) => number
```

支持以下形式：

-   来自 `TimingBeziers` 的命名缓动（通过 `camelCase` 实现大小写不敏感匹配）
-   自定义 `[x1, y1, x2, y2]` 数组
-   `linear(...)` — 分段线性插值
-   `steps(n, position)` — 离散阶梯缓动（CSS `steps()`）

### `getEasingCSS(name)`

将命名缓动或控制点数组转换为 CSS `cubic-bezier(...)` 字符串。

```typescript signature
getEasingCSS(name: string | number[]): string
```

| 输入                   | 输出                              |
| ---------------------- | --------------------------------- |
| `'urging'`             | `'cubic-bezier(0.23,1,0.32,1)'`   |
| `[0.25, 0.1, 0.25, 1]` | `'cubic-bezier(0.25,0.1,0.25,1)'` |

### `easeProgress(progress, iteration, easing?, direction?, scale?)`

对原始进度值应用缓动与播放方向。

```typescript signature
easeProgress(
  progress: number,
  iteration: number,
  easing?: string | [number, number, number, number] | ((p: number) => number),
  direction?: PlaybackDirection,
  scale?: number
): number
```

| 参数        | 类型                                                  | 默认值     | 说明                                                            |
| ----------- | ----------------------------------------------------- | ---------- | --------------------------------------------------------------- |
| `progress`  | `number`                                              | —          | 当前迭代周期的原始进度 `[0, 1]`。                               |
| `iteration` | `number`                                              | —          | 当前迭代索引（从 0 开始）。                                     |
| `easing`    | `string \| [number,number,number,number] \| Function` | `'linear'` | 要应用的缓动函数或名称。                                        |
| `direction` | `PlaybackDirection`                                   | `'normal'` | 播放方向（`'reverse'`、`'alternate'`、`'alternate-reverse'`）。 |
| `scale`     | `number`                                              | `1`        | 多周期进度的缩放系数。                                          |

---

## 样式工具函数

<a id="style-utilities"></a>

动画工具模块为样式系统中的入场/退场动画提供基础构建块。

### `animaArgs(overrides?)`

获取基础动画参数定义，并支持传入可选覆盖项。

```typescript signature
animaArgs(overrides?: Dictionary): Dictionary
```

默认参数：

| 参数              | 类型               | 默认值          | 说明                                                     |
| ----------------- | ------------------ | --------------- | -------------------------------------------------------- |
| `duration`        | `number \| string` | `200`           | 动画时长，单位为毫秒（或 `seq()` / `random()` 表达式）。 |
| `easing`          | `string`           | `'ease-in-out'` | 缓动名称。                                               |
| `delay`           | `number \| string` | `0`             | 延迟时间，单位为毫秒（或表达式）。                       |
| `fill`            | `string`           | `'backwards'`   | CSS `animation-fill-mode`。                              |
| `origin`          | `string`           | —               | CSS `transform-origin`。                                 |
| `triggerSelector` | `string`           | —               | 点击触发元素的 CSS 选择器。                              |
| `beforeApply`     | `Function`         | —               | 在应用动画样式之前调用的钩子函数。                       |
| `direction`       | `string`           | `'normal'`      | 动画播放方向。                                           |

### `getEasing(easing)`

将缓动名称转换为对应的 CSS `cubic-bezier(...)` 字符串。原始字符串值会原样返回。

### `buildTimeArg(delay, asString?, index?, refIndex?)`

将 `seq()` 与 `random()` 表达式字符串处理为具体的时间值。

### `getSqueezeArgs(direction)`

获取指定方向（`'top'`、`'bottom'`、`'left'`、`'right'`、`'center'`、`'middle'`）挤压动画所需的 CSS 自定义属性值。

### `buildEntryAnima(name, argOverrides?, ...plugins)`

构建入场动画的样式插件配置。

### `buildExitAnima(name, argOverrides?, ...plugins)`

构建退场动画的样式插件配置。

### `genieBeforeApply(type)`

返回一个 `beforeApply` 回调，根据光标位置（入场）或入场原点（退场）生成 `perspective-origin`，从而实现“神灯（genie）”动效。

---

## 命令式示例

<a id="imperative-examples"></a>

```ts
import { AvocadoAnimation, TimingBeziers, cubicBezier, getEasingFunc, getEasingCSS, easeProgress } from 'jam-ui';

// Basic animation
const anim = new AvocadoAnimation({
    duration: 600,
    easing: 'boing',
    repeat: 'no-repeat',
    step: (progress, rawProgress, iteration, elapsed) => {
        el.style.opacity = String(progress);
        el.style.transform = `translateY(${(1 - progress) * 50}px)`;
    },
    done: () => {
        console.log('animation complete');
    }
});

anim.start(); // begin
anim.pause(); // pause mid-way
anim.resume(); // continue
anim.cancel(); // stop and reset

// Infinite loop with alternate direction
const loop = new AvocadoAnimation({
    duration: 1000,
    easing: 'sineInOut',
    direction: 'alternate',
    repeat: 'infinite',
    step: (progress) => {
        el.style.transform = `scale(${0.8 + progress * 0.4})`;
    }
});
loop.start();

// Using easing functions
const myEasing = cubicBezier(0.68, -0.55, 0.265, 1.55); // overshoot
const t = myEasing(0.5); // ~0.37

const linearEasing = getEasingFunc('linear');
const eased = easeProgress(0.5, 0, 'urging', 'normal');

// CSS output
const css = getEasingCSS('boing');
// → "cubic-bezier(0.5,0.5,0.55,1.68)"

// Custom cubic-bezier
getEasingCSS([0.25, 0.1, 0.25, 1]);
// → "cubic-bezier(0.25,0.1,0.25,1)"

// Custom CSS easing with linear()
const fn = getEasingFunc('linear(0, 0.25, 0.5, 0.75, 1)');
console.log(fn(0.5)); // 0.375

// Steps easing
const stepFn = getEasingFunc('steps(4, jump-end)');
console.log(stepFn(0.3)); // 0.25
console.log(stepFn(0.5)); // 0.5
```

---

## 样式示例

<a id="style-example"></a>

```json jaml-playground
{
    "type": "button",
    "cap": "Animate",
    "styles": ["animation.entry.frombottom(duration:400;easing:bouncing)"]
}
```
