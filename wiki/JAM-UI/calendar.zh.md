# calendar

[English](calendar.md)

**类：** `CarambolaCalendar` · **类型：** `"calendar"` · **继承：** `AbstractOptionElement`

支持日、月、年视图切换的交互式日历。支持自定义单元格内容、日期标记与指示器，以及通过 JAML `coord`（输出 `jam-coord` 属性）进行子元素定位。日期单元格会自动识别周末与当前日期。

---

## JAML 用法

<a id="jaml-usage"></a>

```json jaml-playground
{
    "type": "calendar",
    "cap": "Schedule",
    "defaultValue": "()=>Date.now()",
    "valueKey": "selectedDate"
}
```

---

## 参数

<a id="params"></a>

继承 [AbstractOptionElement](./JAM-UI.zh.md#section-3--abstractoptionelement) 的全部参数。

| 参数           | 类型                                   | 默认值   | 说明                                                                |
| -------------- | -------------------------------------- | -------- | ------------------------------------------------------------------- |
| `value`        | `string \| Date \| number`             | —        | 已选日期。接受日期字符串、时间戳或 `Date` 对象。                    |
| `defaultValue` | `string \| Date \| number \| Function` | —        | 预选日期。传入 `"()=>Date.now()"` 可默认选中今天。                  |
| `showDate`     | `string \| number \| Date`             | 当前日期 | 控制当前显示的月份/年份/十年的日期。设置该值会导航日历。            |
| `showType`     | `number`                               | `0`      | 视图模式：`0` = 日视图，`1` = 月视图，`2` = 年视图。                |
| `changeType`   | `boolean`                              | `true`   | 是否允许点击标题栏在 日 → 月 → 年 视图之间循环切换。                |
| `ondatachange` | `(data) => void`                       | —        | 可见日期范围变化时触发。接收 `{ date, start, end }`（均为时间戳）。 |

---

## 视图类型

<a id="view-types"></a>

| 视图   | `showType`  | 列数 | 标题显示           |
| ------ | ----------- | ---- | ------------------ |
| 日视图 | `0`（默认） | 7    | 本地化的月份与年份 |
| 月视图 | `1`         | 3    | 当前年份           |
| 年视图 | `2`         | 4    | 十年范围           |

---

## 插槽

<a id="slots"></a>

| 插槽             | 说明                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `label`          | 通过 `Templates.label` 提供的标准标签区域（`icon`、`cap`、`extra`）。                    |
| `ctitle`         | 控制行中的标题/表头文本（自动填充）。                                                    |
| `current`        | 显示当前周期标签的居中按钮（自动填充）。点击可重置至今天。                               |
| `weekday`        | 星期表头单元格。使用 `weekConst` 中的星期名称预填充。                                    |
| `date`（绑定器） | 日期单元格网格。由选项渲染自动填充。                                                     |
| `mark`（默认）   | 标记/指示器覆盖层内容。结合 `coord` 与下方的重绘处理器将子元素定位到对应的日期单元格上。 |

按坐标定位的日历子项使用 `stylize: 'item'`。`calendar > item` 父上下文可识别归属日期的标签、指示器和标记，而无需引入单独的日历专用角色。

---

## 事件

<a id="events"></a>

| 事件     | 说明                                       |
| -------- | ------------------------------------------ |
| `redraw` | 在日历网格重建之后触发（视图切换或导航）。 |

---

## 实例方法

<a id="instance-methods"></a>

| 方法                        | 说明                                                                             |
| --------------------------- | -------------------------------------------------------------------------------- |
| `calendar.calculatePos(el)` | 根据子元素 `HTMLElement` 的 `jam-coord` 属性（日期字符串）将其定位到日历网格上。 |

---

## 本地化

<a id="localization"></a>

星期名称、月/年标题和导航标签均跟随当前生效的 JAML 语言环境。`CarambolaCalendar.weekConst` 是由语言环境派生的只读数组，不支持对其赋值。语言环境配置请参阅 [i18n](../Plugins/i18n.zh.md)。

---

## 示例

<a id="examples"></a>

### 基础日期选择

<a id="basic-date-selection"></a>

```javascript jaml-playground
export default {
    type: 'calendar',
    cap: 'Select Date',
    defaultValue: new Date(),
    valueKey: 'selectedDate',
    onvaluechange: function (date) {
        nutmeg.info(`Selected: ${new Date(date).toLocaleDateString()}`);
    }
};
```

### 带事件标记的日历

<a id="calendar-with-event-marks"></a>

日历拥有其日期单元格的 `data`，并会在初始化和导航期间重建它。应使用带 `coord` 的子元素来添加事件内容，不要用事件列表替换 `data`。在 `redraw` 之后重新计算已有标记的位置：初始子元素创建可能早于日期网格生成，且导航不会自动重新定位已有标记。当标记的日期不在当前可见的日网格内时，应将其隐藏。

```javascript jaml-playground
export default {
    type: 'calendar',
    cap: 'Events',
    styles: ['css(width:35rem;max-width:100%;height:28rem)'],
    showDate: '2024-03-01',
    on: {
        redraw() {
            for (const mark of this.querySelectorAll(':scope > [jam-coord]')) {
                mark.style.removeProperty('grid-row-start');
                mark.style.removeProperty('grid-column-start');
                this.calculatePos(mark);
                mark.style.display = this.showType !== 0 || !mark.style.gridRowStart ? 'none' : '';
            }
        }
    },
    components: [
        { type: 'label', stylize: 'item', coord: '2024-03-15', cap: 'Meeting', styles: ['css(align-self:end;justify-self:center;font-size:0.75rem;margin-bottom:0.25rem)'] },
        { type: 'label', stylize: 'item', coord: '2024-03-20', cap: 'Deadline', styles: ['css(align-self:end;justify-self:center;font-size:0.75rem;margin-bottom:0.25rem)'] },
        { type: 'label', stylize: 'item', coord: '2024-03-25', cap: 'Holiday', styles: ['css(align-self:end;justify-self:center;font-size:0.75rem;margin-bottom:0.25rem)'] }
    ],
    valueKey: 'eventDate'
};
```

### 坐标定位子项

<a id="coordinate-positioned-items"></a>

当添加指示器而非文本标签时，使用与上方相同的重绘处理器：

```json
{
    "type": "calendar",
    "cap": "Maintenance Schedule",
    "showDate": "2024-03-01",
    "components": [
        {
            "type": "indicator",
            "stylize": "item",
            "coord": "2024-03-15",
            "cap": "Inspection"
        },
        {
            "type": "label",
            "stylize": "item",
            "coord": "2024-03-20",
            "cap": "Release"
        }
    ]
}
```

### 使用按钮进行编程导航

<a id="programmatic-navigation-with-buttons"></a>

```javascript jaml-playground
export default {
    type: 'calendar',
    cap: 'Navigable',
    ref: 'cal',
    showDate: new Date('2024-06-15'),
    components: [
        {
            type: 'wrapper',
            styles: ['wrapper.buttonwrapper'],
            components: [
                {
                    type: 'button',
                    cap: 'Today',
                    onclick: function () {
                        this.model.ref.cal.showDate = new Date();
                    }
                },
                {
                    type: 'button',
                    cap: 'Next Month',
                    onclick: function () {
                        const d = this.model.ref.cal.showDate;
                        this.model.ref.cal.showDate = new Date(d.getFullYear(), d.getMonth() + 1, 1);
                    }
                }
            ]
        }
    ]
};
```

### 仅单视图日历（禁用视图切换）

<a id="view-only-calendar-disable-type-switching"></a>

```json jaml-playground
{
    "type": "calendar",
    "changeType": false,
    "valueKey": "date"
}
```

---

## 注意事项

<a id="notes"></a>

-   日历单元格带有 `jam-calendar-cell` 类以及位置提示类（`left`、`right`、`top`、`bottom`）。
-   周末单元格会获得 `weekend` CSS 类。上月/下月单元格会获得 `prev`/`next` 类。
-   对 `mark` 插槽中的子元素同时使用 `stylize: 'item'` 和 `coord`，即可标识并将其固定到特定日期上。
