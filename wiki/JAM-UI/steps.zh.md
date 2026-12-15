# steps

[English](steps.md)

**类：** `ShaddockSteps` · **类型：** `steps` · **继承自：** [`list`](./list.zh.md)

使用 `steps` 展示按顺序排列的操作步骤或流程阶段。当读者需要勾选完成任务时，请使用[清单](./list.zh.md#checklists)。

## 记录

<a id="records"></a>

提供一个扁平的 `data` 记录数组。为每条记录指定稳定的 `id`，并在 `name` 或 `cap` 中提供标题；还可附加可选的 `prose` 字段，在步骤标题下方（状态说明之前）展示补充说明文字，适配纵向、蛇形与横向布局。ID 按字符串比较，因此 `7` 与 `"7"` 会发生冲突。记录中不要包含 `children`。

| 参数         | 类型                       | 默认值 | 说明                                                                                                          |
| ------------ | -------------------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| `data`       | `ListRecord[]`             | `[]`   | 带可选 `prose` 与 `status` 的有序记录列表。                                                                   |
| `cap`        | `string`                   | —      | 步骤序列上方的标题。                                                                                          |
| `current`    | `string \| number \| null` | `null` | 当前阶段的 ID，独立于状态。设为 `null` 可清除。                                                               |
| `connect`    | `boolean`                  | `true` | 是否包含默认的标记连接导轨。初始化时设为 `false` 可省略。                                                     |
| `showStatus` | `boolean`                  | `true` | 是否在每个步骤标签下方显示本地化状态说明。设为 `false` 时在视觉上隐藏但仍供辅助技术读取，同时标记仍显示状态。 |
| `itemDef`    | `object`                   | —      | 列表项单元格定义。请在为 `data` 赋值之前设置。参见[富内容项](./list.zh.md#rich-items)。                       |

记录变化时请替换整个 `data`。参见[共享记录更新规则](./list.zh.md#updating-records)。

## 操作指南

<a id="how-to-instructions"></a>

用于操作步骤说明时，省略所有记录中的 `status`。元素将显示带强调色外环的编号标记和默认连接导轨。操作指南步骤不显示状态说明。

<!-- generated-reply-demo:ordered:start -->

````text
```text jamll-content
{ type: 'steps', cap: 'Reset the router' }
    | {"id":"unplug","name":"Unplug the router for 30 seconds"}
    | {"id":"plug","name":"Plug it back in and wait for the light to turn steady"}
    | {"id":"connect","name":"Reconnect your device to the network"}
```
````

<!-- generated-reply-demo:ordered:end -->

## 进度

<a id="progress"></a>

要汇报进度，请至少为一条记录设置 `status`。整个序列随后会显示本地化状态说明，未设置状态的记录将显示为 `wait`。将 `showStatus: false` 可获得紧凑列表样式：标记仍然传达状态，本地化状态说明仍对辅助技术可见；切换 `showStatus` 会实时更新布局和连接导轨。使用 `status` 表示视觉状态及其标准说明，将具体阶段文案或阻塞详情放在 `name` 中。`process` 步骤会显示加载旋转指示器。`current` 独立于状态高亮当前查看的步骤，其入向导轨带有流动动效。在减少动态效果（reduced motion）模式下动效会停止。

| `status`  | 英文说明（en） | 颜色    |
| --------- | -------------- | ------- |
| `wait`    | Waiting        | normal  |
| `process` | In progress    | success |
| `finish`  | Completed      | success |
| `warning` | Warning        | warn    |
| `error`   | Error          | error   |
| `skipped` | Skipped        | mute    |

<!-- generated-reply-demo:progress:start -->

````text
```text jamll-content
{ type: 'steps', cap: 'Order 4821', current: 'address' }
    | {"id":"placed","name":"Placed","status":"finish"}
    | {"id":"packed","name":"Packed","status":"finish"}
    | {"id":"address","name":"Address verification","status":"process"}
    | {"id":"dispatch","name":"Dispatch — blocked until the address is confirmed","status":"warning"}
    | {"id":"delivery","name":"Delivery — waiting for dispatch","status":"wait"}
```
````

<!-- generated-reply-demo:progress:end -->

`steps.horizontal` 将序列排列为单行，在元素内部横向滚动，并在隐藏步骤的边缘处渐隐。使用时请指定宽度。

`steps.winding` 使标记在左右两侧交替排列。与 `steps.horizontal` 组合时，会形成标记上下交替的横向条带。

```javascript jaml-playground
export default {
    type: 'steps',
    cap: 'Onboarding',
    current: 'account',
    styles: ['steps.winding'],
    data: [
        { id: 'invite', name: 'Invite accepted', status: 'finish' },
        { id: 'account', name: 'Account set up', status: 'warning' },
        { id: 'training', name: 'Training' },
        { id: 'review', name: 'First review', status: 'skipped' }
    ]
};
```

应用负责管理 `status` 和 `current`；该元素仅用于展示，不执行导航逻辑。

---

## 样式

<a id="styles"></a>

`steps` 继承了表格展示样式，这些样式也可通过 `steps.*` 使用。

| 样式                                                             | 效果                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| `steps.horizontal`                                               | 单行横向滚动。需要完整序列：不支持虚拟化或 Show more。             |
| `steps.winding`                                                  | 交替排列标记位置，适用于纵向或与 `steps.horizontal` 组合使用。     |
| [`steps.connected`](../Styles/steps.zh.md#entry-steps-connected) | 标记之间的默认连接导轨。初始化元素时设置 `connect: false` 可省略。 |
| `table.gridline`                                                 | 项目分隔线。                                                       |
| `table.stripy`                                                   | 交替项目背景色。                                                   |

参数与前置条件请参阅 [steps 样式参考](../Styles/steps.zh.md)。

---

## 限制

<a id="limits"></a>

屏幕阅读器验收以及 Chromium 以外的浏览器尚未验证。在浅色模式下，彩色状态说明的实测对比度约为 3.8:1，数字编号在其浅色底上的对比度约为 3.2:1。
