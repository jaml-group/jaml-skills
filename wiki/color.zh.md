# 色彩与 Lumi 系统

[English](color.md)

JAM-UI 为浅色和深色模式提供自适应色彩配置。全局**强调色**（`jam.accolor`）会基于**配色方案**（`jam.colorScheme`）生成一组**颜色集**（`jam.colorSet`）。元素可以继承该色彩配置，也可以建立局部色彩配置；字面量 CSS 颜色不会自动变为自适应颜色。

---

## 核心概念

<a id="core-concepts"></a>

### 强调色（`jam.accolor`）

<a id="accent-color-jamaccolor"></a>

全局 UI 调色板的基础颜色。除非元素指定了局部 `color`，否则将继承其父元素的色彩配置。

```javascript
jam.accolor; // → chroma.Color — current accent color
jam.accolor = 'hsl(210 70% 55%)'; // set accent color globally
```

如需在首次渲染时即呈现品牌色，请在渲染前设置 `jam.accolor`。后代元素会继承该全局色彩配置，`jam.colorSet` 也会据此重新生成；后续对 `jam.accolor` 的赋值同样会更新当前激活的色彩配置。当元素应使用全局强调色时，请省略该元素的 `color`，因为设置 `color` 会刻意创建一个局部强调色配置。在 CSS/样式表达式中使用 `jam.ac()`，获取派生调色板颜色时使用 `jam.colorSet`；切勿将未调用的 `jam.ac` 构建器直接作为元素颜色传入。

### 颜色集（`jam.colorSet`）

<a id="color-set-jamcolorset"></a>

根据强调色与当前激活的配色方案生成的一组颜色数组，常用于图表、指示器和多色元素。

```javascript
jam.colorSet; // → ColorSet (array of chroma.Color)
jam.colorSet[0]; // first derived color
jam.colorSet[2].css(); // CSS string
jam.colorSet[2].hex(); // hex string
```

### 配色方案（`jam.colorScheme`）

<a id="color-scheme-jamcolorscheme"></a>

根据强调色生成颜色集的算法，共有 12 种方案可选：

| 方案                 | 特征                        |
| -------------------- | --------------------------- |
| `sequential`         | 平滑的亮度/饱和度渐变       |
| `monochromatic`      | 单一色相，不同亮度          |
| `analogous`          | 色轮上的相邻色相            |
| `complementary`      | 互补色相                    |
| `splitComplementary` | 基础色 + 互补色两侧的相邻色 |
| `dopamine`           | 高饱和度、多样色相          |
| `neon`               | 明亮、强烈的霓虹色调        |
| `pastel`             | 柔和、低饱和度的粉彩色调    |
| `jewel`              | 浓郁、深沉的宝石色调        |
| `morandi`            | 柔和、带灰调的高级莫兰迪色  |
| `cubehelix`          | 感知均匀的螺旋渐变          |
| `shade`              | 单色亮度渐变                |

```javascript
jam.colorScheme = 'pastel'; // switch scheme
```

### 深色模式（`jam.darkMode`）

<a id="dark-mode-jamdarkmode"></a>

自动根据系统偏好检测，也可以按元素或全局强制指定。

```javascript
jam.darkMode; // → boolean — active body mode, including an explicit override
jam.getSystemDarkMode(); // → boolean — current system preference
jam.darkMode = true; // force dark mode globally
// Per-element via param:
const lightCard = { type: 'card', darkMode: false };
```

当某个示例有意强制指定全局模式时，请在渲染前设置 `jam.darkMode`，以便首次渲染即使用该色彩配置。否则请保持未设置状态，以跟随当前系统或主题状态。后续再赋值同样受支持，但会在首次绘制之后才切换色彩配置。

---

## Lumi 系统

<a id="the-lumi-system"></a>

Lumi 为 CSS 颜色提供随模式变化的亮度与透明度（alpha）表达式。`lumiO` 和 `lumiL` 辅助函数用于生成供 HSL 构建器使用的亮度分量；调色板生成与[色彩调优](#color-tuning)则另行采用 OKLCH 变换。

### 工作原理

<a id="how-it-works"></a>

**lumiO**（"O" = opposite，反向）用于构建一个 CSS 亮度表达式：在浅色模式下，`level` 越大越亮；在深色模式下，`level` 越大越暗。编写自适应颜色时可使用它；若已有语义令牌能表达预期视觉效果，应优先使用语义令牌。自适应本身并不能自动保证每一组前景/背景组合都具备足够对比度。

```
Light mode: lumiO(level) =   4.5%  + 2.0% × level   → higher level = lighter
Dark mode:  lumiO(level) = 106.5%  − 2.0% × level   → higher level = darker (opposite)
```

偏移量随 `level` 参数线性缩放——数值越高，越朝当前模式的方向推进：

```javascript
jam.lumiO(0); // base (light: 4.5% near-black, dark: 106.5% near-white)
jam.lumiO(46); // dark card surface in dark mode (~14.5%), light surface in light mode
jam.lumiO(5); // subtle offset from base
```

### Lumi 函数

<a id="lumi-functions"></a>

| 函数                      | 返回值                      | 说明                                                                                  |
| ------------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
| `jam.lumiO(level, bias?)` | `string`（CSS `calc(...)`） | 随模式变化的亮度分量；深色模式下 `level` 方向反转。                                   |
| `jam.lumiL(level, bias?)` | `string`（CSS `calc(...)`） | 具有独立基准值、且在两种模式下 `level` 方向一致的亮度分量。                           |
| `jam.lumiA(level)`        | `string`（CSS `calc(...)`） | 用于 CSS 颜色或透明度的随模式变化的 alpha 分量。                                      |
| `jam.lumiText(level)`     | `string`（CSS HSL）         | 完整的中性色，等价于 `jam.hsl(0, 0, jam.lumiO(level))`。                              |
| `jam.inDarkMode(el)`      | `boolean`                   | 指定元素当前所处的模式。检查 `body` 模式请使用 `jam.darkMode` 或 `jam.isDarkMode()`。 |

如需进行数值计算，请使用 `jam.getLumiO(level, darkMode?, bias?)`、`jam.getLumiL(level, darkMode?, bias?)` 或 `jam.getLumiA(level, darkMode?)`。它们返回数值并默认使用当前激活的 `body` 模式。亮度值为小数比例；而 CSS 构建器会保留 `calc(...)` 表达式，以便 CSS 能响应上下文变化。

### 为什么使用 lumiO 而不是硬编码颜色？

<a id="why-use-lumio-instead-of-hardcoded-colors"></a>

```javascript
// Fixed foreground — does not follow mode changes
{
    color: 'hsl(0 0% 20%)';
}

// Adaptive foreground and background — verify their rendered contrast
{
    background: jam.hsl(0, 0, jam.lumiO(48));
    color: jam.lumiText(1); // same as jam.hsl(0, 0, jam.lumiO(1))
}

// ✅ In a JavaScript-authored style string, interpolate the returned lightness component
`css(background:hsl(0 0% ${jam.lumiO(10)}))`;
```

> **经验法则：** 若已有视觉角色对应的语义令牌，请优先使用语义令牌。仅在需要构造自适应亮度分量时使用 `lumiO`，其 `level` 方向在深色模式下会自动反转。

对于有明确意图的字面量颜色，请使用 CSS HSL 表示法，如 `hsl(210 70% 55%)` 或 `hsl(210 70% 55% / 0.5)`。当颜色需要随模式自适应时，应使用语义令牌或将 `jam.hsl(...)` 与 `jam.lumiO(...)` 组合，而不是分别维护浅色与深色两套字面量。`jam.hsl()` 构建器出于兼容性考虑，会返回逗号分隔的 CSS HSL/HSLA 语法。

CSS 自定义属性 `--jam-lumi-o-*` 和 `--jam-lumi-l-*` 提供了供 CSS 表达式继承的亮度上下文。

### CSS 中的 Lumi 开关

<a id="lumi-switches-in-css"></a>

当某条 CSS 声明需要在浅色和深色模式下使用不同值时，可以在 CSS 计算中使用以下内置无单位开关变量。

| CSS 变量         | 浅色模式 | 深色模式 |
| ---------------- | -------: | -------: |
| `--jam-lumi-s`   |        1 |        0 |
| `--jam-lumi-o-s` |        0 |        1 |

当计算需要百分比时，将开关乘以 `100%`。下面的边框在深色模式下使用柔和轮廓色（subtle outline），在浅色模式下使用弱化轮廓色（muted outline）：

```css
.jam-tile-style {
    border-color: color-mix(in srgb, var(--jam-color-outline-subtle) calc(100% * var(--jam-lumi-o-s)), var(--jam-color-outline-muted));
}
```

当组件发布了局部 Lumi 配置时，请将该计算写在组件本身或其继承该 Lumi 变量的后代元素上。定义在 `body` 上的自定义属性会在后代继承前就基于 `body` 的模式完成解析。关于模式特定的样式规则，请参阅[主题样式表](./Theme/stylesheets.zh.md#mode-selectors)。

---

## 颜色值（`ColorType`）

<a id="color-values-colortype"></a>

`ColorType` 表示字符串或 `chroma.Color`。具体支持的解析能力取决于使用方；CSS 变量需要具备元素上下文的解析器。

| 格式         | 示例                                                              | 说明                                                        |
| ------------ | ----------------------------------------------------------------- | ----------------------------------------------------------- |
| CSS 命名颜色 | 任意有效的 CSS 颜色名称                                           | 原生元素/样式解析可能会将其调整以适配当前调色板。           |
| 十六进制     | CSS 十六进制颜色字符串                                            | 颜色解析器支持；编写示例时建议使用 HSL。                    |
| RGB/RGBA     | CSS `rgb()` / `rgba()` 表达式                                     | 颜色解析器支持；编写示例时建议使用 HSL。                    |
| HSL/HSLA     | `'hsl(217 91% 60%)'`                                              | 颜色解析器同时支持现代空格语法和逗号分隔语法。              |
| CSS 变量     | `'var(--jam-ac-color)'`                                           | 依赖元素上下文；命令式解析请使用 `jam.calcColor(el, value)` |
| chroma.Color | `jam.color('hsl(0 100% 50%)')`                                    | 仅限 JS                                                     |
| `'random'`   | 随机颜色                                                          | 适合原型搭建                                                |
| 语义名称     | `'info'`、`'success'`、`'warn'`、`'error'`、`'mute'`、`'disable'` | 预定义语义色                                                |

### 样式中的颜色解析

<a id="color-resolution-in-styles"></a>

当通过元素的单数 JAML `style`、`css(...)`、`Styles.props(...)`、作用域规则或已注册的全局样式应用样式时，属性值会经过属性感知的令牌替换。属性感知的系统令牌别名会优先解析；以下颜色模式将作为支持颜色的 CSS 声明的回退解析规则。属性到令牌的映射语法请参阅 [css / 带状态前缀的 CSS](Styles/common/css.zh.md#property-aware-token-values)。

| 模式                                        | 正则表达式                      | 解析结果                                             | 说明                               |
| ------------------------------------------- | ------------------------------- | ---------------------------------------------------- | ---------------------------------- |
| `ac` / `acN` / `ac[N]`                      | `^ac(\[?[0-9]\]?)?$`            | `buildColorVar(index)` → `hsl(var(--jam-ac-h), ...)` | 强调色或颜色集索引                 |
| `onac` / `onacN` / `onac[N]`                | `^onac(\[?[0-9]\]?)?$`          | `buildAcLumiTextVar(index)` → 适配强调色的文本色     | 在对应强调色背景上清晰可读的文本色 |
| `lumitextN` / `lumitext(N)`                 | `^lumitext\(?[0-9]+\)?$`        | `lumiText(N)` → `hsl(0, 0%, lumiO(N))`               | 完整的中性色，而非单个亮度分量     |
| `colortext` / `colortextN` / `colortext[N]` | `^colortext(\[?[0-9]\]?)?$`     | `buildColorTextVar(index)` → 颜色集文本色            | 对应颜色集条目派生的文本色         |
| CSS 命名颜色                                | `^[a-zA-Z]+$`（有效 chroma 色） | `getAdjustedColor(el, value).css()`                  | 自动调整以适配强调色               |
| 语义名称                                    | 如 `success`、`warn`、`error`   | `getAdjustedColor(el, value).css()`                  | 通过 ColorSet 语义映射进行调整     |
| 自定义颜色                                  | `customColors` 中的键           | `getAdjustedColor(el, value).css()`                  | 通过 `registerCustomColors()` 调整 |

样式字符串中的规范名称均为小写；出于兼容性考虑，匹配不区分大小写。带索引的 `ac`、`onac` 和 `colortext` 形式接受 `0` 到 `9` 的 `N`。`lumitext(N)` 取代了旧的 `lumiO(N)` 简写，因为其解析结果是一个完整的颜色；仅在 JavaScript 中需要可复用的亮度分量时使用 `jam.lumiO(N)`。

**哪些 CSS 属性会触发颜色回退解析：** 任何规范化名称中包含 `color` 的属性都会执行颜色解析，此外还包括其值可能包含颜色的简写属性：`background`、物理与逻辑边框各边、`outline`、`text-decoration`、`column-rule`、`list-style`、`shadow`、`box-shadow` 和 `text-shadow`。

```json jaml-playground
{
    "type": "button",
    "cap": "Styled",
    "styles": ["css(background:ac;color:onac;border:0.0625rem solid ac[1])"]
}
```

---

## 颜色工具函数

<a id="color-utility-functions"></a>

### `jam.color(value)`

将字面量颜色、JAML 语义名称或已注册的自定义颜色解析为 `chroma.Color`。语义色与自定义颜色均基于已初始化的全局调色板解析，该函数不具备元素上下文，也不会解析 CSS `var()` 或 `calc()` 表达式。无法识别的输入会回退为随机颜色，因此切勿将其用于校验外部颜色输入。

```javascript
jam.color('hsl(217 91% 60%)'); // → chroma.Color
jam.color('success'); // → semantic color from the global palette
jam.color('random'); // → random chroma.Color
```

### `jam.getColor(value)`

`jam.color()` 的别名，具有相同的全局解析逻辑和无效输入回退行为。

### `jam.calcColor(el, value)`

在元素作用域内解析 CSS 颜色表达式，并将其转换为 `chroma.Color`。诸如 `success` 之类的 JAML 语义名称及已注册的自定义名称不是 CSS 颜色表达式，不会在此处解析；不受支持的输入会抛出异常。`calcColor()` 仅执行一次 `jam.parseCSSVariable()`；由自定义属性替换引入的新 `var()` 或 `calc()` 表达式不会被递归展开。对于已知的无环依赖链，请先通过有界且带循环保护的 `parseCSSVariable()` 调用序列完成展开，再将结果传给 `calcColor()`。

如需解析带作用域的语义色，请优先使用原生元素的 `color` 属性或 `jam.getAdjustedColor(el, value)`。后者会使用该元素的调色板来解析语义名称，并将有彩色的 CSS 颜色名称调整至该调色板；已注册的自定义颜色仍沿用其全局调整契约。请在主题就绪且元素已获得预期色彩上下文之后再读取颜色。

### `jam.adjustColor(color, adjustments)`

调整颜色的各项属性。

```javascript
jam.adjustColor('hsl(0 100% 50%)', { h: 30, s: 0.8, l: 0.6, a: 0.5 });
```

### `jam.randomColor(option?)`

按约束条件生成随机颜色。

```javascript
jam.randomColor(); // completely random
jam.randomColor({ temp: 'warm' }); // warm colors only
jam.randomColor({ temp: 'cool' }); // cool colors only
jam.randomColor({ seq: true, bias: 35 }); // sequential (avoids similar consecutive)
```

### `jam.isChromaColor(value)`

判断一个值是否为 `chroma.Color` 实例。

### `jam.hsl(h, s, l, a?)`

根据数值参数构建兼容旧版 Chromium 的 CSS `hsl()` 或 `hsla()` 字符串，使用逗号分隔各通道，并将饱和度与亮度格式化为百分比。

```javascript
jam.hsl(0, 0, 95); // opaque neutral; returns a comma-separated CSS HSL string
jam.hsl(220, 1, 0.5, 0.8); // translucent color; returns a CSS HSLA string
```

### `jam.getAccentColor(el?)`

以 `chroma.Color` 形式获取指定元素的强调色（默认为 `document.body`）。

### `jam.getColorName(color)`

根据颜色值获取对应的 CSS 命名颜色字符串。

### `jam.buildColorSet(baseColor, scheme?, darkMode?)`

基于基础色和配色方案构建一个 `ColorSet` 数组。

```javascript
jam.buildColorSet(jam.color('hsl(120 100% 25%)'), 'monochromatic');
```

### `jam.scale(colors, count)`

在 LCH 色彩空间中对一组 `ColorType` 值进行插值，并返回一个包含 `count` 个颜色的规范化 `ColorSet`。

```javascript
const ramp = jam.scale(['hsl(221.21 83.19% 53.33%)', 'hsl(142.09 70.56% 45.29%)'], 5);
ramp.toCSS();
```

## 色彩调优

<a id="color-tuning"></a>

色彩调优会对调用方传入的颜色执行相对 OKLCH 变换，绝不会重建一套毫无关联的绝对调色板。

### `jam.tuneColor(color, chromaFactor, lightnessPull?, chromaFloor?)`

返回一个调优后的 `chroma.Color`。

| 参数            | 类型           | 说明                                   | 备注                            |
| --------------- | -------------- | -------------------------------------- | ------------------------------- |
| `color`         | `chroma.Color` | 原始颜色                               | 若 OKLCH 色相有定义，将予以保留 |
| `chromaFactor`  | `number`       | OKLCH 色度的缩放倍数                   | 结果会钳制在 `0`–`0.4` 之间     |
| `lightnessPull` | `number`       | 将亮度拉向白色（`> 0`）或黑色（`< 0`） | 默认值：`0`                     |
| `chromaFloor`   | `number`       | 相乘之后的最小色度下限                 | 默认值：`0`                     |

```javascript
const tuned = jam.tuneColor(jam.getColor('hsl(243.4 75.36% 58.63%)'), 1.5, 0.05, 0.08);
```

### 调优器预设

<a id="tuner-presets"></a>

`ColorTuner` 与 `jam.colorTuners` 暴露了六个具名预设回调：

| 预设       | 效果意图                 |
| ---------- | ------------------------ |
| `none`     | 保持原始颜色不变         |
| `dopamine` | 提高色度并略微提升亮度   |
| `neon`     | 更大幅度地提升色度与亮度 |
| `pastel`   | 降低色度并向白色靠拢     |
| `jewel`    | 提高色度并向黑色靠拢     |
| `morandi`  | 大幅降低色度并提升亮度   |

### `jam.tuneColorSet(colors, tuner)` / `jam.tuneColorSet(colors, chromaFactor, lightnessPull?)`

先通过 `ColorSet.from(...)` 将 `ColorType[]` 输入规范化，再对每个得到的 `chroma.Color` 进行调优，并返回一个新的 `ColorSet`。

```javascript
const source = ['hsl(0 84.24% 60.2%)', 'hsl(217.22 91.22% 59.8%)', 'hsl(142.09 70.56% 45.29%)'];
const pastel = jam.tuneColorSet(source, 'pastel');

const custom = jam.tuneColorSet(source, (color) => jam.tuneColor(color, 1.2, -0.04));
```

回调接收每一个规范化后的 `chroma.Color`。传入的数组与已有 `ColorSet` 实例不会被原地修改。

### `jam.registerCustomColors(colorMap)`

通过 `name: color-string` 字典注册自定义命名颜色。解析时会将传入颜色与全局颜色集的第一项进行混合；注册并不承诺原样保留精确的品牌色。对于常规的成功/警告/错误反馈，请优先使用原生语义名称。

```javascript
jam.registerCustomColors({ '1000kv': 'hsl(240 100% 50%)', '800kv': 'hsl(272 100% 50%)' });
// Use the registered name through native color resolution: { color: '1000kv' }
```

### `jam.modifyColor(color, option)`

修改颜色并返回一个 `chroma.Color` 对象（不同于返回 CSS 字符串的 `adjustColor`）。

### `jam.isDarkColor(color)`

判断一个颜色是否为深色。

### `jam.isSameColor(c1, c2)`

在允许容差的范围内比较两个颜色是否相等。

### `jam.toRGB(color)` / `jam.toHSL(color)` / `jam.toHex(color)`

将颜色字符串转换为目标格式：`toRGB()` 返回 RGB 对象，`toHSL()` 返回 HSL 对象，`toHex()` 返回十六进制字符串。

```javascript
jam.toHex('hsl(210 70% 55%)'); // hexadecimal string
jam.toRGB('hsl(210 70% 55%)'); // RGB object with r, g, b and alpha accessors
```

当前限制：这些旧版转换器可能会在满强度通道处产生误差；例如 `hsl(0 0% 100%)` 会转换出错。当需要在通道边界处确保精确转换时，请优先使用 `jam.getColor(color)` 配合 `.rgb()`、`.rgba()`、`.hsl()`、`.hex()` 或 `.css()`。

### `jam.toGradientObject(type, arg, ...colorStops)`

构建线性或径向 ECharts 渐变对象。当 `type` 为 `'linear'` 时，`arg` 为角度值，遵循下文的方向规则。当 `type` 为 `'radial'` 时，`arg` 为 CSS 径向描述符；末尾的 `at <x> <y>` 用于设置归一化圆心，省略时默认为 `0.5, 0.5`。径向渐变的半径固定为 `r: 1`。

```javascript
jam.toGradientObject('linear', -45, 'hsl(243.4 75.36% 58.63%)', 'hsl(187.94 85% 53.33%)');
jam.toGradientObject('radial', 'ellipse at 25% 75%', 'hsl(0 0% 100%)', 'hsl(243.4 75.36% 58.63%)');
```

### `jam.toEchartsGradient(deg, ...colorStops)`

`jam.toGradientObject('linear', deg, ...colorStops)` 的兼容辅助函数。

```typescript
type EchartsGradientColorStop = ColorType | [ColorType, number | string];
```

-   普通的 `ColorType` 会通过 `jam.getColor(color).css()` 规范化，并自动分配计算得到的偏移量（offset）。
-   元组用于显式提供 `[color, offset]`。数字字符串会被解析为数值；诸如 `'35%'` 之类的百分比会通过 `jam.toNumber(offset, true)` 转换为小数。
-   缺失或无效的偏移量会在最近的显式偏移量之间均匀分布。开头的连续省略段从 `0` 开始，结尾的连续省略段到 `1` 结束，若全部省略则从 `0` 到 `1` 均匀分布。
-   显式偏移量会按传入值原样保留，不会被钳制或重排，因此供 ECharts 使用的偏移量通常应保持在 `0`–`1` 范围内且按升序排列。
-   若只提供一个色标，该颜色会保留在首位，并在末尾追加一个透明中性色标 `hsla(0, 0%, lumiO(50), 0)`。普通的首个色标会解析为偏移量 `0`；显式提供的首个偏移量会被保留。

```javascript
const gradient = jam.toEchartsGradient(-45, ['hsl(243.4 75.36% 58.63%)', '10%'], 'hsl(187.94 85% 53.33%)', ['hsl(210 40% 98.04%)', 0.8], 'hsl(222.22 47.37% 11.18%)');

gradient.colorStops.map(({ offset }) => offset);
// → [0.1, 0.45, 0.8, 1]

jam.toEchartsGradient(90, 'hsl(243.4 75.36% 58.63%)');
// → first color at 0, transparent lumiO(50) neutral at 1
```

角度会归一化到 `[0, 360)` 区间内；负值和超过 360° 的旋转角度都会自动回绕。ECharts 的 Y 轴向下为正，因此方向按顺时针递增：`0°` 从左到右，`90°` 从上到下，`180°` 从右到左，`270°` 从下到上。其余角度使用正弦/余弦方向向量裁剪至 ECharts 归一化单位正方形的首条边界，并将坐标四舍五入至 12 位小数。返回对象始终包含 `type: 'linear'` 和 `global: false`。

### `jam.applyAccentColor(el, color)` / `jam.applyColorProfile(el, color, scheme?)`

将强调色或完整的色彩配置应用到元素子树。

### `jam.applyDarkMode(el, value)` / `jam.unapplyDarkMode(el)`

对元素子树强制应用深色模式或撤销覆盖。

```javascript
jam.applyDarkMode(myCard, true); // force dark mode
jam.unapplyDarkMode(myCard); // revert to auto
```

---

## 强调色辅助工具

<a id="accent-color-helpers"></a>

### `jam.ac` — 强调色 CSS 构建器

<a id="jamac--accent-color-css-builder"></a>

`jam.ac` 是一个支持索引访问的 Proxy，用于为强调色及其颜色集构建 CSS `var()` / `hsl()` 字符串。它**不是** `chroma.Color`——需要 `chroma.Color` 时请使用 `jam.accolor`。

每个索引 `jam.ac[n]` 都会返回颜色集索引 `n` 对应的构建函数：

```javascript
jam.ac(); // → 'var(--jam-ac-color)'
jam.ac[0](); // → 'var(--jam-ac-color-01)' — first color-set entry
jam.ac[0](1, 1, '85%'); // → 'hsl(...)' — accent color at 85% lightness (a string replaces the channel; a number multiplies it)
jam.ac[2](1, 0.5, jam.lumiO(44)); // → color set[2], half saturation, lumi-adjusted
jam.ac[3](1, 1, 0.8, 0.5); // → set[3], 0.8 × its lightness, 50% alpha
```

### 主题令牌颜色构建器

<a id="theme-token-color-builders"></a>

主题模块使用由 `@jam/jam-ui` 导出的令牌感知构建器：`acToken`、`colorTextToken`、`acLumiOPart`、`hslToken`、`lumiOPart` 和 `surfaceToken`。它们保留了与 `jam.ac` 相同的强调色/颜色集自适应能力，同时还附带一个 `.build()` 方法，用于针对当前激活的主题或色板解析令牌。

```javascript
import { acLumiOPart as acLumiO, acToken as ac, colorTextToken as colorText, hslToken as hsl, lumiOPart as lumiO, surfaceToken as surface } from '@jam/jam-ui';

const primary = ac();
const secondary = ac[1]();
const foreground = colorText[0]();
const onPrimary = hsl(0, 0, acLumiO(1));
const neutralSurface = surface(46);
```

`surfaceToken(level, bias?, alpha?)` 会基于 `lumiO` 刻度创建一个低色度、感知强调色的表面色。请在 `sys.color` 中使用这些构建器；在运行时样式表达式中请使用 `jam.ac`。有关语义色家族、状态名称及生成的 CSS 变量，请参阅[主题色彩](Theme/color.zh.md)。

### `onac` — 样式字符串简写

<a id="onac--style-string-shorthand"></a>

`onac` 是可在样式字符串中使用的便捷简写（例如 `css(color:onac)`）。它**不是** `jam.*` JS API——`replaceTokenValue()` 会将其委托给颜色回退逻辑，由该逻辑调用 `buildAcLumiTextVar()` 生成适配强调色的文本色。

对应的 JS API 是 `jam.acLumiText(level)` 或 `jam.getAcLumiText(color, level)`。

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Adaptive contrast',
    styles: ['css(background:ac;color:onac)']
};
```

等价的 JavaScript 值为 `jam.acLumiText(1)`（或 `jam.getAcLumiText(color, 1)`）。

### `jam.acLumiO(level)` / `jam.acLumiO[n](level)`

返回一个 CSS `calc(...)` 亮度分量，其明暗方向跟随当前激活的强调色或颜色集条目 `n`。请将其作为 `jam.hsl(...)` 的亮度参数使用。它只负责适配亮度方向，不会提供强调色的色相或饱和度。样式字符串中没有对应的 `acLumiO(N)` 简写。

```javascript
jam.hsl(0, 0, jam.acLumiO(1)); // neutral foreground oriented against the active accent
jam.hsl(0, 0, jam.acLumiO[2](1)); // oriented against color-set entry 2
```

### `jam.lumiText(level)`

返回指定 `lumiO` 层级的中性灰，等价于 `jam.hsl(0, 0, jam.lumiO(level))`。它**不接受**颜色参数；若要根据背景色获取可读文本色，请使用 `jam.getAcLumiText(color, level)` 或 `jam.acLumiText(level)`。

```javascript
jam.lumiText(1); // near-white in dark mode, near-black in light mode
jam.lumiText(46); // dark gray in dark mode, light gray in light mode
// Equivalent to: jam.hsl(0, 0, jam.lumiO(level))
```

### `jam.acLumiText` / `jam.getAcLumiText` / `jam.getAcLumiO`

返回指定 lumi 步长下的中性文本色，其亮度方向跟随当前强调色或传入颜色。与 `lumiText(level)` 一样，结果不含强调色的色相或饱和度；区别在于决定亮度方向的依据不同。

-   **`jam.acLumiText(level)`** — 位于步长 `level` 的强调色适配文本色。带索引版本 `jam.acLumiText[n](level)` 对应颜色集索引 `n`。
-   **`jam.getAcLumiText(color, level)`** — 针对任意颜色在步长 `level` 下生成的 lumi 适配文本色。
-   **`jam.getAcLumiO(color, level)`** — 根据 `color` 是深色还是浅色调整后的底层 `lumiO` 值，供 `getAcLumiText` 内部调用。

```javascript
jam.acLumiText(5); // accent text at lumi step 5
jam.getAcLumiText(someColor, 3); // lumi-adapted text for any color at step 3
jam.getAcLumiO('hsl(223.5 47.62% 16.47%)', 1); // lumiO(1) adjusted for dark/light of given color
```

### `jam.lumiO` / `jam.lumiL` / `jam.lumiA`

**`jam.lumiO(level, bias?)`** — "O" = opposite（反向）。一个 `level` 方向会在浅色与深色模式之间反转的 CSS 亮度表达式。当语义令牌尚未覆盖所需场景、需要构造自适应颜色时使用。

可选的 `bias` 字符串会追加到 `calc` 表达式中用于微调——例如 `'+10%'` 在结果上增加 10%，`'* 1.2'` 将结果缩放为 1.2 倍。

```javascript
jam.lumiO(1); // CSS expression; evaluates to 6.5% in light mode, 104.5% before CSS clamping in dark mode
jam.lumiO(46, '+10%'); // high level → dark in dark mode, light in light mode — good for card/surface backgrounds, with '+10%' bias

// Real-world usage in JAML:
style: 'background:' + jam.hsl(222, 0.48, jam.lumiO(46)); // dark card bg in dark mode
style: 'border-color:' + jam.hsl(218, 0.67, jam.lumiO(30)); // subtle border
```

**`jam.lumiL(level, bias?)`** — "L" = level（层级）。一套独立的亮度配置，其基准值（base）和步进值（dev）均不同于 `lumiO`。与 `lumiO` 不同，它的步进方向在深色模式下**不会**自动翻转——基准值在不同模式下有不同起点，但步进始终朝同一方向移动。当你需要一套独立于 `lumiO` 反向行为的亮度刻度时可使用它。

可选的 `bias` 字符串用法与 `lumiO` 一致。

```javascript
jam.lumiL(1); // light: ~25.5%, dark: ~-10.5%
jam.lumiL(5, '+10%'); // further offset, with '+10%' bias
```

**`jam.lumiA(level)`** — 一个 CSS alpha 表达式，用于随模式自适应的半透明遮罩或叠加层。

```javascript
jam.lumiA(1); // CSS expression; evaluates to 0.02 in light mode, 0.27 in dark mode
jam.getLumiA(1, false); // numeric 0.02, suitable for JavaScript calculations
jam.lumiA(5); // more opaque
```

### `jam.inDarkMode(el)`

检查指定元素当前激活的模式。该辅助函数要求传入元素；若要检查 `body` 的当前模式，请使用 `jam.darkMode` 或 `jam.isDarkMode()`；若要获取系统偏好，请使用 `jam.getSystemDarkMode()`。

```javascript
jam.isDarkMode(); // → boolean — active body mode
jam.inDarkMode(myElement); // → boolean — mode at the supplied element
```

### `jam.lumiText(level)`

指定 `lumiO` 层级的中性灰。与上文相同——此处再次列出，便于与其他 lumi 函数归类查阅。

### `jam.colorSetVars`

颜色集中每个颜色对应的 CSS 自定义属性引用数组，便于在样式表规则中引用。

```javascript
jam.colorSetVars; // → ['var(--jam-ac-color-01)', 'var(--jam-ac-color-02)', ...]
```

### 语义色

<a id="semantic-colors"></a>

可自动适配强调色主题的预定义命名颜色：

```
'primary', 'secondary', 'tertiary', 'quaternary',
'success', 'pass', 'fail', 'danger', 'warn', 'info',
'cta', 'normal', 'error', 'warning', 'mute', 'disable'
```

在常规组合中使用语义色来传达状态与强调，同时配合清晰的文本标题或其他状态提示。

元素的 `color` 用于建立其局部色彩配置，而主题配方或前景样式则决定该配置的具体呈现方式。带主题的按钮本身已经内置了配套的表面/前景配色：

```json jaml-playground
{
    "type": "button",
    "cap": "Success",
    "color": "success"
}
```

对于放置在普通表面上的失败提示标签，请将语义上下文与前景预设搭配使用：

```javascript jaml-playground
export default {
    type: 'label',
    cap: 'This turn failed',
    color: 'error',
    styles: ['color.primary']
};
```

`color.primary` 会从该上下文中选取 `fg.primary`，用于文本以及继承前景色（`currentColor`）的图标。在实心强调色背景上的文本/图标请使用对应的 `color.on.*` 预设，例如将 `color.on.primary` 与 `background.primary` 配对。请参阅[前景预设](Styles/common/color.zh.md#semantic-foreground-presets)和[表面/前景配对](Theme/color.zh.md#foregrounds)。当[字体资源可用](Styles/common/icon.zh.md#entry-icon-solid)时，Font Awesome 图标也可以通过 `icon.solid(color:currentColor)` 跟随所选前景。

`text(color:error)` 同样受支持：它会在目标元素上直接解析该语义调色板颜色，但不会选用主题的 `fg.primary` 前景处理。若意图是获得可读的语义强调效果，请使用上面的上下文 + 预设搭配方式。

同一个前景令牌在不同语境下有不同的访问形式：主题编写中使用 `sys.color.fg.primary`；应用 JavaScript 中使用 `Tokens.color.fg.primary`；CSS 中使用 `var(--jam-color-fg-primary)`；而 `color.primary` 则是原生样式路径。解析方式与运行时访问请参阅[令牌消费](Theme/tokens.zh.md#consuming-tokens)。

对于会动态变化的状态，应从同一个既有状态持有者派生颜色和标题。例如给定模型持有的布尔值 `failed`，标签可以绑定 `color: '{{failed ? "error" : "success"}}'` 与 `cap: '{{failed ? "Failed" : "Succeeded"}}'` 并保留 `color.primary`，无需引入第二个状态持有者。状态归属请遵循[状态与数据组合](JAML/state-and-data.zh.md)。请将局部色彩配置应用在预期作用域上：标题上的 `color` 不会影响同级的诊断信息元素。

---

## ColorProfile 配置

<a id="colorprofile-configuration"></a>

`ColorProfile` 控制强调色如何生成颜色集。请在渲染前进行全局配置。

| 属性                              | 类型          | 默认值       | 说明                   |
| --------------------------------- | ------------- | ------------ | ---------------------- |
| `ColorProfile.count`              | `number`      | `10`         | 颜色集中的颜色数量     |
| `ColorProfile.defaultColorScheme` | `ColorScheme` | `sequential` | 新建配置的默认配色方案 |
| `ColorProfile.acFix`              | `number`      | `0.18`       | 强调色的亮度修正系数   |
| `ColorProfile.setFix`             | `number`      | `0.09`       | 颜色集的亮度修正系数   |

当生成的颜色在深色模式下被修正时，JAM-UI 会先应用亮度修正，再略微降低结果的饱和度。浅色模式的修正仅调整亮度。

```javascript
ColorProfile.count = 6; // smaller color set
ColorProfile.defaultColorScheme = 'pastel'; // default to pastel
```

---

## ColorSet API

`jam.colorSet` 是一个 `ColorSet` 实例——即附带扩展方法的 `Array<chroma.Color>`。

### 实例方法

<a id="instance-methods"></a>

| 方法                                                        | 说明                                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| `colorSet.toCSS()`                                          | 返回 CSS 颜色字符串数组                                                     |
| `colorSet.tune(tuner)`                                      | 应用具名预设或回调函数，返回一个新的规范化 `ColorSet`                       |
| `colorSet.tune(chromaFactor, lightnessPull?, chromaFloor?)` | 应用相对 OKLCH 变换，返回一个新的 `ColorSet`                                |
| `colorSet.toneDown(darkMode, lumi?, chroma?)`               | 将所有颜色柔和化并朝目标亮度与色度靠拢，返回一个新的 `ColorSet`             |
| `colorSet.level(key, target, threshold?, factor?)`          | 将指定颜色属性（如 `'oklch.l'`）归一化至目标值附近，返回一个新的 `ColorSet` |

### 实例属性

<a id="instance-properties"></a>

| 属性                         | 类型      | 说明                                                         |
| ---------------------------- | --------- | ------------------------------------------------------------ |
| `colorSet.averageChroma`     | `number`  | 所有颜色的平均色度                                           |
| `colorSet.averageLuminance`  | `number`  | 平均 OKLCH 亮度                                              |
| `colorSet.luminanceVariance` | `number`  | OKLCH 亮度的方差                                             |
| `colorSet.monotune`          | `boolean` | 若所有颜色的色相几乎一致（方差 < 10°），则为 `true`          |
| `colorSet.on`                | `Proxy`   | 为语义色生成清晰可读的文本色，例如 `jam.colorSet.on.success` |

### `colorSet.getVariance(key, target?)`

获取任意颜色属性的均值、方差和标准差。

```javascript
const [mean, variance, stdDev] = jam.colorSet.getVariance('oklch.l');
```

### `ColorSet.from(iterable)`

从任意可迭代对象或类数组 `ColorType` 集合创建 `ColorSet`。每个条目都会被规范化为 `chroma.Color`。

```javascript
const colors = ColorSet.from(['hsl(0 100% 50%)', 'hsl(221.21 83.19% 53.33%)', jam.color('hsl(50.59 100% 50%)')]);
```

---

## Lumi 系统深入解析

<a id="how-the-lumi-system-works-deep-dive"></a>

Lumi 使用**两套配置**——一套用于浅色模式，一套用于深色模式。每套配置包含六个参数值，遵循 `base + dev * level` 公式：

```
light mode:
  lumiO(level) =   4.5% + 2.0% × level   ← base changes and dev reverses in dark mode
  lumiL(level) =  24.0% + 1.5% × level   ← separate profile, does NOT flip like lumiO
  lumiA(level) =   0.01 + 0.01 × level   ← alpha for overlays

dark mode:
  lumiO(level) = 106.5% − 2.0% × level   ← changed base, reversed level direction
  lumiL(level) = -12.0% + 1.5% × level   ← base shifts, dev stays same direction
  lumiA(level) =   0.26 + 0.01 × level   ← alpha for overlays
```

这些配置通过可继承的 CSS 自定义属性对外提供。`--jam-lumi-o-base` 与 `--jam-lumi-o-dev` 保存当前激活上下文的值；两套模式配置也可通过 `--jam-lumi-o-base-lt`、`--jam-lumi-o-dev-lt`、`--jam-lumi-o-base-dk` 和 `--jam-lumi-o-dev-dk` 直接访问。普通后代元素直接继承上下文即可，无需在每个节点上单独定义亮度配置。

> **核心要点：** `lumiO` = "opposite"（反向）——**低层级反向程度最强。** `lumiO(1)` 在深色模式下接近纯白，在浅色模式下接近纯黑。随着 `level` 增大，颜色逐渐远离反向端、向当前模式的自然背景靠拢：高层级（40–50）在深色模式下生成深色，在浅色模式下生成浅色。**1–50** 是一个实用的编写刻度范围，而非运行时校验上限；CSS 会在解析颜色时自动钳制越界的亮度值。
>
> **前景与背景：** 为保证表面上的文本清晰可读，请使用反差明显的 `lumiO` 层级——前景用低层级（如 `lumiO(1)`），背景用高层级（如 `lumiO(46)`）。反向的层级方向会让两端表达式同步适配模式；仍需在两种模式下实际核验前景/背景对比度。
>
> **`lumiL`** 是一套独立的配置，两种模式下的基准值不同，但步进方向**不会**翻转——不同于基准值和步进符号都会随模式切换的 `lumiO`。它适用于需要不同于 `lumiO` 亮度刻度的场景。

---

## 综合示例

<a id="putting-it-together"></a>

```javascript jaml-playground
export default {
    type: 'wrapper-vertical',
    components: [
        {
            type: 'button-cta',
            cap: 'Accent colored',
            // Uses accent color — auto-adapts to dark mode
            color: jam.accolor
        },
        {
            type: 'tags',
            cap: 'Color set swatch',
            template: { type: 'input-color', value: '{value}' },
            // Each color input uses a different color from the set
            data: jam.colorSet.toCSS()
        },
        {
            type: 'input-color',
            cap: 'Change accent',
            value: jam.accolor,
            onvaluechange: function (v) {
                jam.accolor = v; // updates entire UI palette
            }
        }
    ]
};
```

## 系统主题与已保存的选择

<a id="system-theme-and-saved-choices"></a>

`jam.setAccentColor('system')` 会保存符号化的系统选择，并在主题启动时解析其颜色。主题面板提供 System、Random 和 Theme 颜色按钮。更改强调色或颜色集时会清除当前选中的色板标记；再次选中该色板会重新应用其强调色、颜色集以及深色模式默认值。

`jam.SystemTheme.getDarkMode()` 和 `jam.SystemTheme.getAccentColor()` 是宿主集成方法，`jam.getSystemDarkMode()` 和 `jam.getSystemAccentColor()` 会委托给它们。强调色方法返回一个 Chroma 颜色对象。Electron 会读取 preload 桥接暴露的 `getSystemTheme()` 快照；浏览器则使用 `prefers-color-scheme` 和 CSS `AccentColor`，并在不可用时回退到经过调整的 `Highlight`（该回退色可能与操作系统强调色有所不同）。

嵌入宿主可以覆盖这两个方法，随后在其自动模式变化时调用 `jam.setDarkMode('auto')`，在强调色变化时调用 `jam.refreshSystemAccentColor()`。后者仅在当前激活了系统强调色选择时才生效。JAML IDE 预览正是通过这两个方法跟随 IDE 主题变化的，同时用户显式选择的预览主题仍保持有效。

### 自动模式、持久化与 Studio

<a id="automatic-mode-persistence-and-studio"></a>

Studio 使用基于自适应 `lumiO` 值构建的语义令牌。请直接使用 `--jam-color-surface-default`、`--jam-color-fg-default` 及其他[主题令牌](Theme/tokens.zh.md#consuming-tokens)，不要另行维护第二套浅色/深色调色板。切换模式时只会更新 `body` 的亮度上下文与已解析的令牌层，而不会重建应用控件。

已保存的模式选择存储在 `jam-darkmode@milo` 中：`true` 表示深色，`false` 表示浅色，`'auto'` 表示跟随系统。原生[主题面板](JAML/component.zh.md#theme-panel-composition-and-readiness)会发布该值。应用如需显式设置，可在正常主题初始化完成后调用 `milo.pub('jam-darkmode', value)`。`jam.setDarkMode(value)` 只负责应用模式行为，自身并不会将参数保存为新的偏好设置，切勿将其作为第二个持久化持有者。浏览器的自动模式会监听 `prefers-color-scheme`；手动切换模式必须停止该订阅。在发布手动覆盖功能前，请确认运行时包含自动监听器清理修复，并验证 Auto → Light → OS Dark 切换流程。

请等待 `jam.themeReady` 初始化完成后，再选择已注册的 Studio 主题及其所属色板。不要在每次渲染或每次打开面板时覆盖已保存的模式。选择主题色板可能会显式改变模式，而 Studio 的色板则未指定模式。关闭设置弹窗仅释放其自身视图，不会释放应用的 `body` 主题或全局偏好持有者。

在面板中更改主题选择时会先确认操作，随后持久化 `jam-theme`，并在文档处于聚焦状态时调用 `Theme.reload()`。其默认重载行为是页面跳转刷新。嵌入宿主必须提供符合其预期的重载契约并保留应用状态；切换主题与就地切换 Dark/Light/Auto 控件是彼此独立的。

## 元素颜色就绪与节点移动

<a id="element-color-readiness-and-moves"></a>

在更新后的开发运行时中，元素的 `color` 属性会保留最新一次赋值，直到元素自身及其父级色彩配置准备就绪。当元素挂载或移动时，语义色和索引色会基于实际的父级调色板重新解析；替换或清除颜色时会释放其持有的订阅。真正的断开连接和销毁操作会使待处理的颜色任务失效。字面量颜色在后续模式切换和节点移动中会保持赋值时的源模式。全局自定义颜色注册仍保留既有的调整语义。请务必在主题真正就绪后再设置 `colors`/`colorScheme` 调色板；延迟生效的 `color` setter 并不能使过早的调色板初始化变得安全。

在连接或移动时解析 Shadow Host 并不会建立向其 Shadow 后代元素的实时传播。自定义 Shadow 宿主拥有者必须在自身调色板变更时自行安排更新。旧版构建产物可能不包含启动/移动相关修复：请核验实际提供的运行时，并测试真实的局部调色板变更、重新挂载与销毁清理，而不要靠添加随意的帧延迟来规避。
