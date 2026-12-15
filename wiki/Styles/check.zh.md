# check

<!-- Generated from native authoring; do not edit. -->

[English](check.md)

使用提供选中项、valuechange 和定位器方法的选项宿主，例如 radio、checkbox、buttongroup-radio 或 buttongroup-checkbox。普通 buttongroup 没有选择模式，应明确选择 radio 或 checkbox 子类型。第一个选中项提供定位目标。

由原生选项元素负责选择，并将其值绑定到应用状态。原生选中态已经可见；仅在需要不同视觉效果时添加一种 check 定位器。

这是一个视觉标记，不会为每个选中项创建标记。它不实现 tabs 键盘导航、ARIA 标签页语义或面板切换。

`Styles.check.*` 可选地为选项宿主报告的第一个选中项添加一个视觉定位器。原生单选框与按钮组的选中态无需这些样式即可清晰可见；仅在需要不同的选中态表现时才使用 `check.*`。选择状态归原生元素所有，必要时请明确选用单选或复选子类型。触发 `valuechange` 时，定位器会跟随第一个选中项；若无任何选中项则自动隐藏。关于时机与选择前提，请阅读下文条目。关于归属选择与单选组合，请参阅[选择原生能力](../choosing-native-capabilities.zh.md#selection-and-hover)。

---

## 通用参数

<a id="common-arguments"></a>

<a id="common-args-check-frame"></a>

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `size` | `number` | 未提供 | 大小 |
| `width` | `numberOrString` | 运行时决定 (number) | 边框宽度 |
| `bias` | `number` | `0` | 边框距离 |
| `glow` | `number` | `false` | 发光 |
| `radius` | `numberOrString` | 未提供 | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |
| `delay` | `number` | `200` | 延迟 |
| `breathe` | `boolean` | `false` | 呼吸 |
| `container` | `any` | 未提供 | 容器 |
| `clipTarget` | `any` | 未提供 | 裁剪目标 |
| `easing` | `string` | `bouncing` | 动画缓动 |
| `duration` | `number` | `400` | 动画时长 |
| `css` | `dictionaryOrString` | 未提供 | CSS |

## 变体

<a id="variants"></a>

### `check.frame`

<a id="entry-check-frame"></a>

框架

当选项元素已负责选择状态时，用边框标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css`.

公共参数: [check.frame](#common-args-check-frame).

环绕选中项的边框定位器。

```javascript jaml-playground
export default [
    {
        type: 'radio',
        cap: 'Select one',
        styles: ['check.frame(glow:4;duration:300;breathe:true)'],
        data: [
            { name: 'Option A', value: 'a' },
            { name: 'Option B', value: 'b' }
        ]
    },
    {
        type: 'radio',
        cap: 'Sharp frame',
        styles: ['check.frame(glow:0;radius:4;width:2)'],
        data: [
            { name: 'Option X', value: 'x' },
            { name: 'Option Y', value: 'y' }
        ]
    }
];
```

### `check.shade`

<a id="entry-check-shade"></a>

阴影

当选项元素已负责选择状态时，用背景底色标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css` → `track` → `pill`.

公共参数: [check.frame](#common-args-check-frame).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `numberOrString` | `auto` | 边框宽度 |
| `bias` | `number` | 未提供 | 边框距离 |
| `track` | `boolean` | `false` | 带同心内圆角的凹槽容器 |
| `pill` | `boolean` | `false` | 胶囊圆角 |

位于选中项后方的底色阴影定位器。参数与 `frame` 相同，`bias` 默认为 `'0.25rem'`。

```javascript jaml-playground
export default [
    {
        type: 'select',
        cap: 'Pick one',
        styles: ['check.shade(duration:200)'],
        data: [
            { name: 'Apple', value: 'a' },
            { name: 'Banana', value: 'b' },
            { name: 'Cherry', value: 'c' }
        ]
    }
];
```

### `check.underscore`

<a id="entry-check-underscore"></a>

下划线

当选项元素已负责选择状态时，用下划线标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

由原生选项元素负责选择，此样式仅提供可选外观。优先使用命名参数：check.underscore(width:3;glow:5)。位置参数顺序为 size、width、bias、glow、radius、delay、breathe、container、clipTarget、easing、duration、css；前两位不是 width 和 glow。数字尺寸使用 px，delay 和 duration 使用 ms；省略参数保留运行时解析的默认值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css` → `rail`.

公共参数: [check.frame](#common-args-check-frame).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `numberOrString` | 运行时决定 (number) | 下划线粗细，不是长度。传入以 px 为单位的数字，或 auto（取选中目标的边框宽度，至少 2 px）。默认值为运行时换算为像素的 0.1875rem；此参数可省略。 |
| `glow` | `number` | `false` | 发光模糊半径，单位 px。正数启用，0 关闭；解析后的默认值 false 同样关闭发光，这是运行时默认值，不表示必须传入布尔值。 |
| `radius` | `numberOrString` | 运行时决定 (number) | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |
| `rail` | `boolean` | `false` | 标签栏底部的细分隔导轨 |

选中项下方的可选下划线。参数与 `frame` 相同，`width` 默认为 `'0.1875rem'`。这仅是视觉表现，并非标签页/面板或键盘交互契约。

```javascript jaml-playground
export default [
    {
        type: 'radio',
        cap: 'Pick one',
        styles: ['check.underscore(duration:300;easing:ease-in-out)'],
        data: [
            { name: 'Tab 1', value: '1' },
            { name: 'Tab 2', value: '2' },
            { name: 'Tab 3', value: '3' }
        ]
    }
];
```

### `check.pipe`

<a id="entry-check-pipe"></a>

管道

当选项元素已负责选择状态时，用侧边条标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css`.

公共参数: [check.frame](#common-args-check-frame).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `bias` | `number` | 未提供 | 边框距离 |
| `radius` | `numberOrString` | 运行时决定 (number) | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |

选中项侧边的竖条指示器。参数与 `frame` 相同，`width` 默认为 `'0.1875rem'`，`bias` 默认为 `'0.25rem'`。

```javascript jaml-playground
export default [
    {
        type: 'radio',
        cap: 'Select item',
        styles: ['check.pipe(glow:3;duration:250)'],
        data: [
            { name: 'Item 1', value: '1' },
            { name: 'Item 2', value: '2' }
        ]
    }
];
```

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'radio',
    cap: 'Select one',
    styles: ['check.frame(glow:4;duration:300)'],
    data: [
        { name: 'Option A', value: 'a' },
        { name: 'Option B', value: 'b' }
    ]
};
```

---

## 组合示例

<a id="combos"></a>

在单个组件树中结合图标使用多种选中样式（shade、underscore、pipe）：

```javascript jaml-playground
export default jaml.wrapper({ styles: ['wrapper.vertical', 'group.gridline', 'layout.alignlabel'], optionsStyles: ['options.hidebox'] }, [
    jaml.radio('Themes', {
        styles: ['check.shade'],
        data: [
            { name: 'Light', icon: '☀️' },
            { name: 'Dark', icon: '🌙' },
            { name: 'System', icon: '💻' }
        ]
    }),
    jaml.radio('Tab', {
        styles: ['check.underscore'],
        data: [
            { name: 'Overview', icon: '🏠' },
            { name: 'Activity', icon: '📈' },
            { name: 'Settings', icon: '⚙️' }
        ]
    }),
    jaml.radio('Priority', {
        styles: ['check.pipe', 'options.vertical'],
        data: [
            { name: 'Low', icon: '🟢' },
            { name: 'Medium', icon: '🟡' },
            { name: 'High', icon: '🔴' }
        ]
    })
]);
```

## `check.accent`

<a id="entry-check-accent"></a>

强调底色

当选项元素已负责选择状态时，用滑动的强调色实底与反色文字标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css` → `track` → `pill`.

公共参数: [check.frame](#common-args-check-frame).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `numberOrString` | `auto` | 边框宽度 |
| `radius` | `numberOrString` | `auto` | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |
| `delay` | `number` | `0` | 延迟 |
| `track` | `boolean` | `false` | 带同心内圆角的凹槽容器 |
| `pill` | `boolean` | `false` | 胶囊圆角 |

## `check.segment`

<a id="entry-check-segment"></a>

分段器

当选项元素已负责选择状态时，用带同心凹槽与滑动浮起卡片的分段器标记当前选中项。

在 valuechange 时定位第一个选中的 DOM 项；没有选中项时隐藏现有定位器。首次创建定位器前使用配置的延迟；此样式不改变选中值。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `css` → `track` → `pill`.

公共参数: [check.frame](#common-args-check-frame).

新增与覆盖:

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `width` | `numberOrString` | `auto` | 边框宽度 |
| `radius` | `numberOrString` | `auto` | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |
| `delay` | `number` | `0` | 延迟 |
| `track` | `boolean` | `true` | 带同心内圆角的凹槽容器 |
| `pill` | `boolean` | `false` | 胶囊圆角 |
