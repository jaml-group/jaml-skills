# layer.crosshair

<!-- Generated from native authoring; do not edit. -->

[English](crosshair.md)

`Styles.layer.crosshair` — 锚定在宿主上的十字准星定位器覆盖层。

在宿主元素周围显示十字准星角标定位器。鼠标移入与移动时会触发呼吸效果，移出后恢复静止状态。定位器固定在宿主上，不会跟随光标坐标；如需跟随光标的装饰效果，请使用带 `follow: true` 的 [layer.follower](./follower.zh.md) 变体。

当启用 `prefers-reduced-motion: reduce` 时，定位器保持静止而不呼吸。`corners` 可将角标限定在指定的角落（如 `tr bl`），`ticks: false` 可移除在较宽或较高宿主上出现的中心刻度线。角标位于宿主边框盒上，因此默认的 `bias: 0` 会将其置于边框之上，正值 `bias` 则向外偏移。角标在所有宿主上保持统一长度（`2rem`，仅当宿主边长小于三倍角标长度时自动缩短）；可通过 `size` 指定其他长度。呼吸期间，每个角标向外移动的距离与其长度成比例；可通过 `travel` 以像素为单位设置该距离。主题通过 `--jam-locator-color` 和 `--jam-locator-glow-color` 为所有十字准星着色，并通过 `--jam-locator-rest-opacity` 设置静止不透明度（默认 `0.5`）；`color` 与 `restOpacity` 参数可为单个宿主覆盖这些值。

---

## 参数

<a id="args"></a>

<a id="entry-layer-crosshair"></a>

准心

用固定在宿主上的角框装饰响应指针活动，不跟随指针坐标。

创建以宿主为目标的 crosshair 定位标记。鼠标进入和移动时触发呼吸效果；鼠标离开时恢复稳定状态。

用于需要标示边界的宿主，并加载框架定位标记样式。

crosshair 子元素卸载时会移除其安装在宿主上的鼠标监听器。

在悬停目标之间移动的标记使用 hover.crosshair；选中项使用 check.frame；跟随指针的装饰使用 layer.follower 变体，并将 follow 设为 true。

不会选中宿主、移动应用内容，也不提供键盘或焦点行为。

位置参数顺序: `size` → `width` → `bias` → `glow` → `radius` → `delay` → `breathe` → `container` → `clipTarget` → `easing` → `duration` → `corners` → `ticks` → `color` → `restOpacity` → `travel`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `size` | `number` | 未提供 | 角标长度；默认 2rem，仅在小宿主上缩短 |
| `width` | `numberOrString` | `auto` | 边框宽度 |
| `bias` | `number` | `0` | 边框距离 |
| `glow` | `number` | `5` | 发光 |
| `radius` | `numberOrString` | `auto` | 圆角半径<br>auto：自动适配元素；数值表示半径，单位为 px。 |
| `delay` | `number` | `0` | 延迟 |
| `breathe` | `boolean` | `false` | 呼吸 |
| `container` | `any` | 未提供 | 容器 |
| `clipTarget` | `any` | 未提供 | 裁剪目标 |
| `easing` | `string` | 未提供 | 动画缓动 |
| `duration` | `number` | 未提供 | 动画时长 |
| `corners` | `string` | 未提供 | 显示的角<br>以空格分隔的 tl、tr、bl、br；省略时显示全部四角。 |
| `ticks` | `boolean` | `true` | 宽或高目标上的中点刻度 |
| `color` | `string` | 未提供 | 角标颜色 |
| `restOpacity` | `number` | 未提供 | 静止时的不透明度 |
| `travel` | `number` | 未提供 | 呼吸时的外移距离；默认跟随角标长度 |

```javascript jaml-playground
export default [
    {
        type: 'container',
        styles: ['layer.crosshair(glow:6;easing:bouncing;duration:400)'],
        components: [{ type: 'label', cap: 'Hover for breathing crosshair' }]
    },
    {
        type: 'container',
        styles: ['layer.crosshair(glow:0;width:2;radius:8)'],
        components: [{ type: 'label', cap: 'Sharp crosshair' }]
    }
];
```
