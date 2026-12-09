# locator

[English](locator.md)

**类：** `LoganLocator` · **类型：** `"locator"` · **继承：** `AbstractElement`

视觉定位/高亮元素，用于在目标元素周围绘制边框、准星或轴线。常用于教程引导、操作演练、焦点指示和悬停效果。

---

## JAML 用法

<a id="jaml-usage"></a>

定位器通常通过全局单例 `logan` 以命令式方式使用，也可以通过 JAML 创建为 `<jam-locator>`。

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'button',
            cap: 'Highlight Me',
            ref: 'targetBtn',
            onclick: function () {
                logan.show(this, { breathe: true });
            },
            onunmount() {
                logan.hide();
            }
        }
    ]
};
```

---

## 参数

<a id="params"></a>

继承 [AbstractElement](./JAM-UI.zh.md) 的全部参数。在构造时选择 `type`。每次调用 `show(target, options)` 时传入呈现选项：省略的几何与样式选项会使用下方的 `show` 默认值，而不会保留构造时的值。已启动的呼吸动画具有独立的生命周期，请参阅下方的复用注意事项。在该 API 边界上，数值几何量以像素为单位；请使用 `jam.rem()` 将编写的 rem 尺寸转换为像素。

| 参数         | 类型                                           | 默认值                | 说明                                                                                                                |
| ------------ | ---------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `type`       | `'frame' \| 'axisx' \| 'axisy' \| 'crosshair'` | `'crosshair'`         | 定位器形状，在构造时设定。`frame` = 完整边框，`axisx` = 水平带，`axisy` = 垂直带，`crosshair` = 四角括号。          |
| `size`       | `number`                                       | `0`（自动）           | 定位器角标/括号尺寸（像素）；为 `0` 时根据目标自动推导。                                                            |
| `width`      | `number \| 'auto'`                             | `3`                   | 边框宽度（像素）。`'auto'` 使用目标边框宽度，最小值为 `2`。                                                         |
| `bias`       | `number`                                       | `2`                   | 与目标元素的偏移距离（像素）。                                                                                      |
| `radius`     | `number \| number[] \| 'auto'`                 | `'auto'`              | 圆角半径。`'auto'` 匹配目标的圆角半径。传入数组可按角分别设置：`[top-left, top-right, bottom-left, bottom-right]`。 |
| `glow`       | `number`                                       | `5`                   | 发光模糊半径（px）。设为 `0` 可禁用。                                                                               |
| `easing`     | `string`                                       | `'ease'`              | 位置/尺寸过渡的 CSS 缓动函数。支持命名缓动：`'bouncing'`、`'smooth'`、`'crisp'` 等。                                |
| `duration`   | `number`                                       | `120`                 | 过渡持续时间（ms）。                                                                                                |
| `delay`      | `number`                                       | `0`                   | 显示前的延迟时间（ms）。                                                                                            |
| `breathe`    | `boolean`                                      | `false`               | 启动循环呼吸动画。可通过 `hide()` 或 `stay()` 停止。                                                                |
| `color`      | `ColorType`                                    | —                     | 强调色。若未设置，则同步目标元素的强调色。                                                                          |
| `container`  | `Element \| Function`                          | 目标的 `offsetParent` | 挂载定位器的容器元素。                                                                                              |
| `clipTarget` | `HTMLElement \| Function`                      | container             | 用于裁剪定位器的参考元素。                                                                                          |

---

## 实例方法

<a id="instance-methods"></a>

| 方法                                   | 说明                                                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `logan.show(target, option?)`          | 在 `target` 周围显示定位器。`option` 对象接受除 `type` 之外的所有 LocatorOption 字段（`type` 需在构造时设定）。 |
| `logan.hide()`                         | 带过渡动画地隐藏定位器。                                                                                        |
| `logan.stay()`                         | 保持定位器可见，并停止待执行的延迟/呼吸定时器。                                                                 |
| `logan.breathe()`                      | 启动呼吸脉冲动画周期。                                                                                          |
| `logan.updatePosition(rect?, option?)` | 重新计算并更新位置。                                                                                            |
| `logan.updateWith(target, option?)`    | 在一次调用中同时更新目标和样式（用于手动定位）。                                                                |

---

## 示例

<a id="examples"></a>

### 准星定位器

<a id="crosshair-locator"></a>

在构造时设定 `type` 以创建准星形状的定位器：

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'button',
            cap: 'Show Crosshair',
            onmount() {
                this.walkthroughLocator = new jam.LoganLocator({ type: 'crosshair' });
            },
            onclick() {
                this.walkthroughLocator.show(this, { glow: jam.rem(0.5) });
            },
            onunmount() {
                this.walkthroughLocator.hide();
                this.walkthroughLocator.destroy();
            }
        }
    ]
};
```

### 带呼吸脉冲效果的边框

<a id="frame-with-breathing-pulse"></a>

全局单例 `logan` 默认预配置为边框（frame）定位器：

```javascript jaml-playground
export default {
    type: 'container',
    onunmount() {
        logan.hide();
    },
    components: [
        {
            type: 'indicator',
            cap: 'Important Metric',
            value: 128450,
            ref: 'metric',
            styles: ['css(padding:1rem)']
        },
        {
            type: 'button',
            cap: 'Locate',
            onclick: function () {
                const target = this.model.ref.metric;
                logan.show(target, {
                    size: jam.rem(1.5),
                    width: jam.rem(0.1875),
                    bias: jam.rem(0.5),
                    radius: jam.rem(0.75),
                    glow: jam.rem(0.375),
                    breathe: true,
                    easing: 'bouncing',
                    duration: 400
                });
            }
        }
    ]
};
```

### 轴线定位器

<a id="axis-line-locator"></a>

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'wrapper',
            cap: 'Row to highlight',
            ref: 'row',
            styles: ['css(padding:1rem)'],
            components: [{ type: 'indicator', cap: 'Item', value: 42 }]
        },
        {
            type: 'button',
            cap: 'Show Axis',
            onmount() {
                this.axisLocator = new jam.LoganLocator({ type: 'axisx' });
            },
            onclick() {
                this.axisLocator.show(this.model.ref.row, { width: jam.rem(0.125), glow: jam.rem(0.25) });
            },
            onunmount() {
                this.axisLocator.hide();
                this.axisLocator.destroy();
            }
        }
    ]
};
```

### 自定义颜色

<a id="custom-color"></a>

```javascript jaml-playground
export default {
    type: 'button',
    cap: 'Highlight',
    onunmount() {
        logan.hide();
    },
    onclick: function () {
        logan.show(this, {
            color: 'hsl(51 100% 50%)',
            glow: jam.rem(0.75),
            size: jam.rem(2)
        });
    }
};
```

---

## 注意事项

<a id="notes"></a>

-   `logan` 是以 `type: 'frame'` 创建的全局单例。如需其他定位器形状，请使用所需类型创建新的 `LoganLocator` 实例。
-   除非显式设置 `color`，否则定位器会自动将其强调色与目标元素同步。
-   对于较大目标（>=400px），会添加 `wide` 和 `high` CSS 类以按比例缩放四角括号。
-   复用正在呼吸的定位器且不需要继续呼吸时，请先调用 `stay()` 或 `hide()`。在下一次 `show()` 中传入 `breathe: false` 或省略该选项，不会停止既有的呼吸定时器。
-   `show()` 不会安排自动关闭。在释放目标或所属视图时请调用 `hide()`。对于自定义实例，先调用 `hide()` 停止定时器，再调用 `destroy()` 释放资源。每个所有者应复用单个实例，而不是每次点击都新建一个。
-   `logan` 是共享实例：显示它的所有者可在自身清理阶段调用 `hide()`，但不要销毁该全局单例。
