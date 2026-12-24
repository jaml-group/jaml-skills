# common.color

<!-- Generated from native authoring; do not edit. -->

[English](color.md)

`Styles.color.*` — 语义化前景色与 HSL 色彩调节。

---

## 变体

<a id="variants"></a>

### `color`

<a id="entry-color"></a>

颜色

为路径选中的目标设置前景色。

通过依赖路径的样式方式转发 color 和可选的颜色通道参数。

使用语义化颜色预设实现随主题变化的前景色角色；根路径 color.accent 具有独立的颜色配置契约。

根据预期目标选择宿主、插槽内容或插槽包装元素的路径；插槽包装元素与分配给它的内容是不同的目标。

位置参数顺序: `h` → `s` → `l` → `a` → `color`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `h` | `numberOrString` | 色相 |
| `s` | `numberOrString` | 饱和度 |
| `l` | `numberOrString` | 亮度 |
| `a` | `numberOrString` | 透明度<br>编辑提示（非运行时限制）: `{"control":"slider","min":0,"max":1,"step":0.01,"group":"paint"}` |
| `color` | `string` | 颜色<br>支持简写<br>`{"cssKey":"color"}`<br>编辑提示（非运行时限制）: `{"control":"color","tokenBucket":"sys","group":"paint"}` |

通过色相偏移以及饱和度、亮度和透明度的乘数调节元素颜色。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Tinted',
        styles: ['color(h:30;s:1.2;l:1.1)']
    }
];
```

### 语义化前景色预设

<a id="semantic-foreground-presets"></a>

这些无参数路径从当前活动主题中设置 `color`，而非将元素绑定到字面颜色值。

| 路径               | 颜色令牌                    | 说明                 |
| ------------------ | --------------------------- | -------------------- |
| `color.default`    | `--jam-color-fg-default`    | 默认前景色           |
| `color.strong`     | `--jam-color-fg-strong`     | 强前景色             |
| `color.subtle`     | `--jam-color-fg-subtle`     | 次要前景色           |
| `color.muted`      | `--jam-color-fg-muted`      | 弱化前景色           |
| `color.faint`      | `--jam-color-fg-faint`      | 极弱化前景色         |
| `color.primary`    | `--jam-color-fg-primary`    | 主色语义前景色       |
| `color.secondary`  | `--jam-color-fg-secondary`  | 次色语义前景色       |
| `color.tertiary`   | `--jam-color-fg-tertiary`   | 第三色语义前景色     |
| `color.quaternary` | `--jam-color-fg-quaternary` | 第四色语义前景色     |

`color.primary`、`color.secondary`、`color.tertiary` 与 `color.quaternary` 还会附加 `.jam-colored` 标记，以防父级角色样式覆盖显式设置的语义前景色。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Theme-aware emphasis',
        styles: ['color.strong']
    }
];
```

### 对比度前景色预设

<a id="contrast-foreground-presets"></a>

`color.on.*` 命名空间提供专用于对应彩色背景的前景色，不同于在普通表面上使用 `fg.*` 系列的 `color.primary|secondary|tertiary|quaternary`。`color.on` 本身仅作为命名空间，不可直接调用。

| 路径                  | 颜色令牌                    | 对应背景                |
| --------------------- | --------------------------- | ----------------------- |
| `color.on.primary`    | `--jam-color-on-primary`    | `background.primary`    |
| `color.on.secondary`  | `--jam-color-on-secondary`  | `background.secondary`  |
| `color.on.tertiary`   | `--jam-color-on-tertiary`   | `background.tertiary`   |
| `color.on.quaternary` | `--jam-color-on-quaternary` | `background.quaternary` |

上述带点名称均为原生样式路径。在紧凑 CSS 中，请使用对应的无点值：`css(color:onprimary)`、`css(color:onsecondary)`、`css(color:ontertiary)` 与 `css(color:onquaternary)`。

```javascript jaml-playground
export default [
    {
        type: 'card',
        styles: ['background.primary', 'color.on.primary'],
        components: [{ type: 'label', cap: 'On primary' }]
    }
];
```

### `accent`

<a id="entry-color-accent"></a>

主题强调色

为组件或普通宿主设置局部强调色。

使用提供的 color，或根据强调色参数生成颜色；设置 AbstractElement.color 或直接应用强调色变量，并在移除时清除该强调色。

共享语义优先使用语义主题颜色；来自可复用业务数据的强调色可使用已注册的配色。

位置参数顺序: `color` → `h` → `s` → `l` → `temp` → `bias` → `seq`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `color` | `string` | 未提供 | 颜色<br>支持简写 |
| `h` | `number` | 未提供 | 色相 |
| `s` | `number` | 未提供 | 饱和度 |
| `l` | `number` | 未提供 | 亮度 |
| `temp` | `string` | 未提供 | 色温<br>选项: `warm` — 暖色, `cool` — 冷色 |
| `bias` | `number` | 未提供 | 偏移 |
| `seq` | `boolean` | `false` | 序列 |

为元素设置强调色（支持 AbstractElement 颜色系统）。

```javascript jaml-playground
export default [
    {
        type: 'button',
        cap: 'Accented',
        styles: ['color.accent(color:#ff6600)']
    }
];
```

### `syncWithMap`

<a id="entry-color-syncwithmap"></a>

同步地图颜色

使地图标注的强调色与其所在区域匹配。

将标注的强调色同步为 Medlar 或 Mulberry 中命名着色区域的不透明颜色。标注坐标或地图颜色变化时会更新。

需要地图祖先，以及能解析为着色区域颜色的命名坐标。

移除样式或卸载标注时会解除同步，并恢复原先设置的强调色。

坐标没有对应的着色区域颜色时，标注使用自身的强调色或继承地图的强调色。

### `valueMap`

<a id="entry-color-valuemap"></a>

值映射

将数值编码为色阶上的强调色。

在 valuechange 和初次应用时，根据 valueRange 归一化宿主值，并使用选定 mode 求值由 colorRange 构建的 Chroma 色阶。

提供数值和非零范围；配色应能有效表达数据含义。

位置参数顺序: `valueRange` → `colorRange` → `mode`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `valueRange` | `array` | `[0,100]` | 值范围 |
| `colorRange` | `array` | `["red","green"]` | 颜色范围 |
| `mode` | `string` | `lch` | 模式<br>选项: `rgb`, `lch`, `hsl`, `lab`, `lrgb` |

将输入值映射到色阶上的颜色。

```javascript jaml-playground
export default [
    {
        type: 'input',
        cap: 'Mapped',
        value: 50,
        styles: [Styles.color.valueMap({ valueRange: [0, 100], colorRange: ['hsl(0 100% 50%)', 'hsl(120 100% 25%)'], mode: 'lch' })]
    }
];
```

### `stateMap`

<a id="entry-color-statemap"></a>

状态映射

将离散的元素状态映射为强调色。

在 statechange 和初次应用时，若当前状态是 colors 中的键，则应用调整后的颜色。

未映射的状态保留当前强调色。harmony 参数已声明，但此回调不读取它。

位置参数顺序: `colors` → `harmony`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `colors` | `dictionary` | 未提供 | 颜色映射<br>支持简写 |
| `harmony` | `boolean` | `true` | 颜色和谐 |

将元素状态映射到强调色。

```javascript jaml-playground
export default {
    type: 'indicator',
    cap: 'Score',
    value: 72,
    valueStates: {
        pass: 'value >= 60',
        failed: 'value < 60'
    },
    styles: ["color.stateMap({colors:{pass:'green',failed:'red'}})"]
};
```

`valueStates` 推导出 `pass` 或 `failed`；`color.stateMap` 监听该状态并应用对应的强调色。请在颜色映射中定义所有可达状态，以免未映射状态保留先前的强调色。

## `color.faint`

<a id="entry-color-faint"></a>

极弱化色

使用主题的 faint 前景色角色。

根据 sys.color.fg.faint 设置 color。

将前景色角色与合适的表面组合；前景色预设不绘制背景。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.muted`

<a id="entry-color-muted"></a>

弱化色

使用主题的 muted 前景色角色。

根据 sys.color.fg.muted 设置 color。

将前景色角色与合适的表面组合；前景色预设不绘制背景。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.strong`

<a id="entry-color-strong"></a>

强调色

根据路径选择强调的前景色或强调色前景。

color.strong 使用 strong 前景色变量；嵌套的 color.accent 使用 primary 前景色变量，并添加 colored 类。

两者是不同的角色。根路径 color.accent 具有独立的颜色配置行为，不属于此共享预设组。

## `color.subtle`

<a id="entry-color-subtle"></a>

次要色

根据路径选择低调的前景色或具有 secondary 语义角色的前景色。

color.subtle 使用 subtle 前景色变量；color.secondary 使用 secondary 前景色变量，并添加 colored 类。

subtle 表示前景强调程度，secondary 表示语义颜色角色；两者不是别名。

## `color.default`

<a id="entry-color-default"></a>

默认颜色

使用主题的默认前景色角色。

根据 sys.color.fg.default 设置 color。

将前景色角色与合适的表面组合；前景色预设不绘制背景。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.primary`

<a id="entry-color-primary"></a>

主题强调色

应用完整路径指定的 primary 前景色、强调色表面或强调色背景下的文本样式。

color.primary 设置 primary 前景色变量和 colored 类；with.accent 添加 accent-background 类，在受支持的宿主上提供表面及匹配的前景色；on.accent 应用强调色背景下的文本变量。

前景色强调使用 color.primary；填充控件或表面使用 with.accent；内容位于已有强调色表面上时使用 on.accent。

这些路径共享元数据，但不能互换，也不重新定义主题变量。

## `color.tertiary`

<a id="entry-color-tertiary"></a>

第三色

使用主题的 tertiary 前景色角色。

根据 sys.color.fg.tertiary 设置 color，并添加 colored 类。

将前景色角色与合适的表面组合；前景色预设不绘制背景。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.secondary`

<a id="entry-color-secondary"></a>

次要色

根据路径选择低调的前景色或具有 secondary 语义角色的前景色。

color.subtle 使用 subtle 前景色变量；color.secondary 使用 secondary 前景色变量，并添加 colored 类。

subtle 表示前景强调程度，secondary 表示语义颜色角色；两者不是别名。

## `color.quaternary`

<a id="entry-color-quaternary"></a>

第四色

使用主题的 quaternary 前景色角色。

根据 sys.color.fg.quaternary 设置 color，并添加 colored 类。

将前景色角色与合适的表面组合；前景色预设不绘制背景。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.on.primary`

<a id="entry-color-on-primary"></a>

主色上的前景色

选择适用于 primary 表面角色的前景色。

根据 sys.color.on.primary 设置 color。

与 background.primary 或等效主题角色配合；此预设不创建该表面。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.on.tertiary`

<a id="entry-color-on-tertiary"></a>

第三色上的前景色

选择适用于 tertiary 表面角色的前景色。

根据 sys.color.on.tertiary 设置 color。

与 background.tertiary 或等效主题角色配合；此预设不创建该表面。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.on.secondary`

<a id="entry-color-on-secondary"></a>

次色上的前景色

选择适用于 secondary 表面角色的前景色。

根据 sys.color.on.secondary 设置 color。

与 background.secondary 或等效主题角色配合；此预设不创建该表面。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。

## `color.on.quaternary`

<a id="entry-color-on-quaternary"></a>

第四色上的前景色

选择适用于 quaternary 表面角色的前景色。

根据 sys.color.on.quaternary 设置 color。

与 background.quaternary 或等效主题角色配合；此预设不创建该表面。

这些是局部样式应用。可复用的调色板和色阶修改属于主题变量；应用预设不重新定义主题。
