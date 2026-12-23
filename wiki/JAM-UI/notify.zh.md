# notify

[English](notify.md)

**类：** `NutmegNotify` · **类型：** `"notify"` · **继承：** `AbstractElement` · **全局对象：** `nutmeg`

`NutmegNotify` 管理整个通知栈：展示形态、级别默认值、关闭/固定控件以及定时关闭。可通过 `nutmeg`、`jam.notify()` 或 `NutmegNotify.appendNotify()` 触发；当通知需要承载其他原生用途（如指标展示或操作按钮）时，可将 JAML 作为内容传入。当前开发运行时使用 `tooltip` 样式角色配置；早期构建版本使用 `modal`。在依赖该配置之前，请先确认目标运行时版本。

## 选择通知内容

<a id="choose-the-notification-content"></a>

在决定布局之前，先根据所需的信息与交互类型选择方案：

| 目的                         | 起点选择                                                                                                  | 应用层负责的内容                                       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 报告已完成的操作或错误       | 纯文本 `nutmeg.success(message)`、`nutmeg.error(message)` 或 `jam.notify(message, options)`               | 结果、严重级别、字面或本地化后的文本以及有意义的 ID。  |
| 在触发控件旁确认某项操作     | 通过 [jam.popup](../utils.zh.md#jampopuptarget-content-option-type) 展示锚定的 [Papaya 弹窗](popup.zh.md) | 锚点、激活/关闭策略，以及离开控件后反馈是否仍需可见。  |
| 提供恢复操作或展示结构化内容 | 将原生按钮、指示器或有语义的 JAML 组合作为通知内容                                                        | 操作资格判断、业务状态以及任何异步恢复或截止期限规则。 |
| 保留校验结果、进度或未决决策 | 拥有该状态的表单字段、进度元素或决策视图                                                                  | 保持必要信息持续可得；瞬态通知不是这些状态的所有者。   |

纯文本结果提示本身已经具备原生展示所有者。不要仅仅为了显示文本、设置级别或获取关闭按钮，就把消息包在容器和标签里。应用的通知适配器在没有可选操作时，也应保留这条纯文本路径。在重造展示结构之前，请优先选用原生选项与样式。

### 纯消息与字面文本

<a id="plain-messages-and-literal-text"></a>

```javascript
nutmeg.success('Settings saved.', { id: 'settings-save' });

// Treat external text as data, including apparent HTML or binding syntax.
const message = 'Connection failed: <server> {{detail}}';
nutmeg.error(document.createTextNode(message), { id: 'connection-error' });
```

传入 `Text` 节点会保持为纯通知模式；传入 JAML 内容对象则会进入自定义内容模式。字面 `Text` 节点处理需要[插槽内容与字面文本](JAM-UI.zh.md#slot-content-and-literal-text)中描述的更新运行时；较旧的打包版本可能会重新解析 `Text`。作者编写的 HTML 字符串依然保留 HTML 解析能力。应用自撰的消息应在展示前通过应用的本地化模块翻译；不要把任意外部错误文本当作消息键去翻译。

### 结构化或交互式内容

<a id="structured-or-interactive-content"></a>

当通知正文承载另一种用途时，适合使用自定义内容：[下方的指示器示例](#interactive-notification-demo)表示一项指标，而恢复按钮表示一项可执行操作。切勿只因为通知属于业务应用就强行使用自定义内容。

集成示例：提供 `openConnectionSettings()` 用于跳转到应用的连接设置页。原生按钮负责恢复操作；Nutmeg 仍负责通知外壳。点击按钮时先请求关闭该通知再进行跳转。

```javascript
const notice = jam.notify(
    {
        type: 'button',
        cap: 'Connection failed — Open settings',
        onclick() {
            notice.remove();
            openConnectionSettings();
        }
    },
    { id: 'connection-recovery', level: 'error', duration: 8000 }
);
```

对于 `jam.notify()` 和 `nutmeg.*`，传入受识别的 JAML 对象会自动选择 `isCustom: true`。这会跳过自动级别图标、卡片标题和级别装饰；但级别仍会提供对应颜色。全局 `NutmegNotify.styles` 仅作用于纯通知。单条通知的 `styles`、原生关闭/固定控件、原生 `actions` 操作按钮以及返回的通知实例均可直接使用。当只需在普通文本旁提供行内操作按钮（如撤销、重试）时，优先使用原生的 `actions?: NotifyAction[]` 选项以保留级别图标、标题与聚焦自动暂停；仅在需要更复杂布局时再使用自定义 JAML 内容。

### 标识、生命周期与验证

<a id="identity-lifetime-and-verification"></a>

对同一操作的重复结果使用稳定且有意义的 `id`。常规的同 ID 更新会复用现有通知并重置其原生持续时间。请保持该 ID 的内容模式稳定：将已有 ID 在纯文本模式与自定义内容模式之间切换不会重新初始化全部模式专属默认值。请为不同展示形态使用不同 ID，或在目标运行时上验证切换行为。异步结果的顺序控制与取消应由操作所有者负责，避免较旧的结果覆盖更新的反馈。通知 ID 并不是应用层的操作令牌。

`duration` 仅控制原生自动关闭，不决定业务资格：悬停会延迟移除，固定则会保留通知。限时撤销（Undo）操作必须自行检查截止期限与资格，排除重复的进行中请求，且仅在成功或退役后才结案；失败情况应保留重试能力。即使通知依然可见，也请遵循[归档与撤销状态流转](#archive-and-undo)。同一操作的重复结果与已进入待移除状态的通知属于不同的生命周期场景，后者应在消费端运行时上进行验证。当所属应用所有者销毁时，应同步清理其持有的待处理操作与通知。

除可见文本外，还应验证所选用的组合形态：纯消息路径应保持原生纯文本模式与默认值，字面外部文本应保持原样，重复 ID 不应创建重复通知。对于交互式内容，应实际操作控件，验证过期结果替换以及截止时间与退役规则。仅在内容确实需要时才使用自定义组合。

---

## 归档与撤销

<a id="archive-and-undo"></a>

对于可逆的归档操作，可将原生撤销（Undo）按钮组合为[交互式通知内容](#structured-or-interactive-content)。应用层负责记录本身、原先所属集合/位置、请求标识以及后端恢复资格。通知 ID 仅用于标识反馈条目，不代表请求或恢复授权。

| 状态或结果 | 应用行为与反馈                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| 归档进行中 | 拦截重复触发。乐观移除列表行有助于响应体验，但应展示进行中反馈，并在后端确认归档前保持撤销按钮不可用。               |
| 归档成功   | 对齐已归档状态；保存后端返回的恢复标识以及实际截止时间/资格，并为该操作提供撤销入口。                                |
| 归档失败   | 将该行与权威状态对齐，仅退役该操作已过时的进行中或撤销反馈，并展示失败信息与重试路径。                               |
| 恢复进行中 | 发送前检查当前资格并获取恢复进行中门控；等待结果期间保持恢复反馈可见。                                               |
| 恢复失败   | 释放门控；保留已归档状态，在仍具资格时允许显式重试。遇到结果不确定的情况，在重复发送可能已提交的请求前应先核对状态。 |
| 恢复成功   | 将文档恢复至原集合与位置，且仅退役匹配该操作的通知。迟到的回调不得移除共用同一 ID 的更新反馈。                       |
| 资格过期   | 使撤销在视觉上明确不可用并拒绝后续触发。独立于通知悬停、固定状态或原生持续时间来退役恢复操作。                       |

请使用显式的操作状态机，而不是首次点击即置位的永久“已使用”标志：这样既能阻止进行中的重复点击，也能让失败的恢复操作保持可重试。当点击撤销后需要在失败时保留反馈时，设置 `click2Hide: false`。原生 `duration` 和同 ID 刷新只属于展示计时，并非后端截止期限，无法延长恢复资格。

操作所有者的生命周期必须长于已关闭的通知，或将其进行中的请求移交给另一个应用所有者。当反馈被关闭、替换或其视图被销毁时，仍应保持完成与恢复路径可达。关于取消与过期视图更新，参见[异步操作归属](../JAML/purpose-and-composition.zh.md#own-asynchronous-operations)。

## `nutmeg` — 全局代理（推荐 API）

<a id="nutmeg--global-proxy-preferred-api"></a>

`nutmeg` 是 `NutmegNotify` 类的代理对象。可以直接把级别名称作为方法调用，也可以将任意有效的 CSS 颜色名作为方法调用，以创建自定义颜色的调试通知。

```javascript
nutmeg.info('File saved successfully');
nutmeg.success('Account created!');
nutmeg.warn('Your session expires in 5 minutes');
nutmeg.error('Failed to connect to server');
nutmeg.hurray('You just reached level 10!');

// Any valid chroma color name creates a custom-colored debug notification
nutmeg.gold('Special event!');
nutmeg.coral('Custom highlight');
```

所有方法均接受可选的 `NotifyOption` 作为第二个参数。

### `nutmeg.info(content, option?)`

### `nutmeg.log(content, option?)`（`info` 的别名）

<a id="nutmeglogcontent-option-alias-for-info"></a>

### `nutmeg.success(content, option?)`

### `nutmeg.warn(content, option?)`

### `nutmeg.error(content, option?)`

### `nutmeg.hurray(content, option?)`

### `nutmeg.debug(content, option?)`

```javascript
nutmeg.error('Upload failed', {
    id: 'upload-error',
    duration: 5000,
    type: 'card'
});
```

---

## 静态 API — `NutmegNotify`

<a id="static-api--nutmegnotify"></a>

### `NutmegNotify.config(option: NotifyInitOption)`

在显示任何通知之前配置全局默认值。在应用启动时调用一次。

```javascript
NutmegNotify.config({
    position: 'right',
    order: 'descend',
    paddingTop: '4rem',
    defaultDuration: 4000,
    defaultType: 'card'
});
```

### `NutmegNotify.appendNotify(option: NotifyOption)`

以编程方式创建并显示一条通知，返回 `NutmegNotify` 实例。如果已存在相同 `id` 的通知，则就地更新（可选抖动提示）。连续相同的通知（类型、级别与内容均一致）会自动去重。

```javascript
const notify = NutmegNotify.appendNotify({
    content: 'New message received',
    level: 'info',
    duration: 3000,
    type: 'banner',
    id: 'new-msg'
});
```

### `NutmegNotify.clear()`

移除当前所有通知。

### `NutmegNotify.show()` / `NutmegNotify.hide()`

显示或隐藏通知容器元素。

### `NutmegNotify.count`

只读属性。当前活动通知的数量。

### 静态属性

<a id="static-properties"></a>

| 属性                           | 类型                                  | 默认值       | 说明                                                 |
| ------------------------------ | ------------------------------------- | ------------ | ---------------------------------------------------- |
| `NutmegNotify.notifies`        | `NutmegNotify[]`                      | `[]`         | 包含所有活动通知实例的数组。                         |
| `NutmegNotify.defaultContent`  | `string`                              | 回退文本     | 未提供内容时的回退内容。                             |
| `NutmegNotify.defaultDuration` | `number`                              | `3000`       | 默认自动关闭时间（毫秒）。                           |
| `NutmegNotify.entryDuration`   | `number`                              | `400`        | 入场/退场动画持续时间（毫秒）。                      |
| `NutmegNotify.order`           | `'descend' \| 'ascend'`               | `'descend'`  | 堆叠顺序。                                           |
| `NutmegNotify.defaultType`     | `'banner' \| 'card'`                  | `'banner'`   | 默认展示样式。                                       |
| `NutmegNotify.styles`          | `StyleOption[]`                       | `[]`         | 应用于纯通知的全局样式。                             |
| `NutmegNotify.onupdate`        | `(count, toRemove, toAppend) => void` | —            | 通知列表发生变化时触发的回调。                       |
| `NutmegNotify.levels`          | `object`                              | _（见下文）_ | 各级别图标/标题/颜色默认值，可通过 `config()` 覆盖。 |

---

## 实例属性与方法

<a id="instance-properties--methods"></a>

| 属性 / 方法         | 类型                 | 默认值            | 说明                                                                 |
| ------------------- | -------------------- | ----------------- | -------------------------------------------------------------------- |
| `notify.level`      | `NotifyLevel`        | `'info'`          | 两种模式下均设置颜色；纯文本模式下还会应用自动图标、卡片标题与装饰。 |
| `notify.type`       | `'banner' \| 'card'` | `defaultType`     | 展示样式。                                                           |
| `notify.content`    | `any`                | —                 | 正文内容（插槽）。                                                   |
| `notify.pin`        | `boolean`            | `false`           | 为 `true` 时通知保持固定，不会自动关闭。                             |
| `notify.closable`   | `boolean`            | `true`            | 是否显示关闭按钮。                                                   |
| `notify.click2Hide` | `boolean`            | `false`           | 点击内容后开始关闭流程；参见下文“点击关闭”一节。                     |
| `notify.pinnable`   | `boolean`            | `false`           | 是否显示固定/取消固定切换按钮。                                      |
| `notify.linkTo`     | `HTMLElement`        | —                 | 设置后，点击通知会定位到关联的元素。                                 |
| `notify.isCustom`   | `boolean`            | `false`           | 跳过自动级别图标、卡片标题与装饰；保留级别颜色。                     |
| `notify.createTime` | `Date`               | _（自动）_        | 只读的创建时间戳。                                                   |
| `notify.duration`   | `number`             | `defaultDuration` | 自动关闭延迟时间（毫秒）。                                           |
| `notify.remove()`   | 方法                 | —                 | 从通知栈中移除此通知。                                               |

---

## `NotifyOption` 字段

<a id="notifyoption-fields"></a>

| 字段           | 类型                 | 默认值                                  | 说明                                                                                                                                         |
| -------------- | -------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `content`      | `any`                | —                                       | 正文文本、传入的 `Text`/`Element` 节点，或通过 `jam.notify()` / `nutmeg.*` 传入的 JAML。                                                     |
| `cap`          | `string`             | 级别默认值                              | 标题/头部文本（在 `card` 类型中显示）。                                                                                                      |
| `icon`         | `string`             | 级别默认值                              | 图标（Emoji 或文本）。                                                                                                                       |
| `level`        | `NotifyLevel`        | `'info'`                                | 严重级别：`'debug'`、`'info'`、`'success'`、`'warn'`、`'error'`、`'hurray'`。                                                                |
| `type`         | `'banner' \| 'card'` | `defaultType`                           | 展示样式。`'banner'` 较紧凑，`'card'` 带背景层次并展示图标、标题与内容。                                                                     |
| `duration`     | `number`             | `defaultDuration`                       | 自动关闭延迟时间（毫秒）。                                                                                                                   |
| `id`           | `string`             | —                                       | 唯一 ID。使用相同 ID 重复调用会更新现有通知。                                                                                                |
| `styles`       | `StyleOption[]`      | —                                       | 应用于此通知的附加样式。                                                                                                                     |
| `shake`        | `boolean`            | `true`                                  | 当匹配到已有 `id` 时是否抖动提示。                                                                                                           |
| `linkTo`       | `HTMLElement`        | —                                       | 要关联的目标元素。要求目标元素具备 `id`。                                                                                                    |
| `closable`     | `boolean`            | `true`                                  | 显示关闭按钮。                                                                                                                               |
| `click2Hide`   | `boolean`            | `false`                                 | 开启点击内容关闭，独立于悬停暂停过期机制。                                                                                                   |
| `pinnable`     | `boolean`            | `false`                                 | 显示固定按钮。                                                                                                                               |
| `actions`      | `NotifyAction[]`     | —                                       | 在 `slot="actions"` 中渲染的原生操作按钮列表（`{ cap, icon?, color?, variant?, closeOnClick?, attrs?, styles?, onclick(notify, event) }`）。 |
| `pauseOnFocus` | `boolean`            | `actions` 非空时为 `true`，否则 `false` | 焦点位于通知内部时暂停自动关闭倒计时，焦点移出通知后恢复倒计时。                                                                             |

---

## 原生操作按钮与 `pauseOnFocus`

<a id="native-action-buttons-and-pauseonfocus"></a>

在 `NotifyOption` 中传入 `actions?: NotifyAction[]` 即可在 `slot="actions"` 渲染随主题适配的操作按钮，同时无需将通知切换为 `isCustom: true`：

```javascript
nutmeg.info('Item archived', {
    id: 'archive-item',
    duration: 6000,
    actions: [
        {
            cap: 'Undo',
            color: 'primary',
            onclick(notify) {
                restoreArchivedItem();
            }
        }
    ]
});
```

-   每个 `NotifyAction` 支持 `{ cap, icon?, color?, variant?, closeOnClick?: boolean, attrs?, styles?: StyleOption[], onclick: (notify, event) => void | boolean | Promise<void> }`。传入 `color` 时使用 `type: 'button'`，否则使用 `type: 'button-ghost'`；提供 `icon` 时会自动附加实心图标样式，传入的 `styles` 会追加在其后（例如切换为 `Styles.icon.chars(...)`）。
-   点击操作按钮会阻止冒泡（不触发 `click2Hide`），调用 `onclick(notify, event)`；除非设置了 `closeOnClick: false` 或 `onclick` 同步返回 `false`，否则完成后自动关闭通知。
-   携带 `actions` 的通知不会与前一条相同内容的通知合并去重，并默认启用 `pauseOnFocus`（`focusin` 清除过期计时，`focusout` 移出通知后重新调用 `delayRemove()`）。也可显式传入 `pauseOnFocus: true` / `false` 覆盖默认行为。

---

## 点击关闭

<a id="click-dismissal"></a>

在更新后的开发运行时中，可向 `jam.notify(content, options)` 传入 `click2Hide: true`，以便在点击普通内容或其中的操作控件后关闭通知。该选项默认为 `false`。关闭流程会在同步点击处理器执行完毕后启动，绕过悬停暂停的过期计时并播放正常退场动画；它不会等待操作返回的 Promise，也不会再次触发该操作。退场中的内容会变为惰性（`inert`）。

原生关闭按钮和固定按钮仍保持各自原有行为。点击内容同样会关闭已固定的通知。处于禁用、只读、惰性或 ARIA 禁用状态的点击路径不会触发关闭。调用 `event.preventDefault()` 可取消关闭；仅阻止事件冒泡不会取消。资格判断在处理器运行前捕获，因此原本启用的操作即便在等待异步工作时将自身禁用，仍会正常关闭通知。

在操作期间触发同 ID 刷新或内容替换，会使先前排队的关闭操作失效。复用 ID 会保留未传入的选项，因此需要显式传入 `click2Hide: false` 才能关闭该行为。刷新一条已连接且正等待过期移除的通知会重新激活它。相同内容去重不会合并 `click2Hide` 设置不同的通知。应用操作仍需自行负责过期判断、权限校验、异步失败与过期结果处理；切勿让较旧的异步回调移除更新的同 ID 通知。

集成片段（应用自行提供现有内容与操作处理器）：

```js
jam.notify(content, { id: 'operation-result', closable: true, click2Hide: true });
```

---

## `NotifyInitOption` 字段

<a id="notifyinitoption-fields"></a>

| 字段              | 类型                            | 默认值      | 说明                                                       |
| ----------------- | ------------------------------- | ----------- | ---------------------------------------------------------- |
| `position`        | `'left' \| 'center' \| 'right'` | `'center'`  | 通知栈的位置。                                             |
| `order`           | `'descend' \| 'ascend'`         | `'descend'` | 堆叠顺序 — `'descend'` 最新在顶部，`'ascend'` 最新在底部。 |
| `paddingTop`      | `string`                        | `'1rem'`    | 容器顶部偏移量（CSS 值）。                                 |
| `defaultDuration` | `number`                        | `3000`      | 默认自动关闭时间（毫秒）。                                 |
| `defaultType`     | `'banner' \| 'card'`            | `'banner'`  | 默认展示样式。                                             |
| `levels`          | `Partial<levels>`               | —           | 覆盖各级别的图标、标题与颜色。                             |
| `styles`          | `StyleOption[]`                 | `[]`        | 应用于纯通知的全局样式。                                   |

---

## 级别默认值

<a id="level-defaults"></a>

| 级别      | 图标 | 标题 | 颜色        | 说明                                  |
| --------- | ---- | ---- | ----------- | ------------------------------------- |
| `debug`   | 🐛   | 调试 | _（无）_    | 诊断消息                              |
| `info`    | 🔈   | 提示 | `'info'`    | 一般信息                              |
| `success` | ✅   | 成功 | `'success'` | 成功确认                              |
| `warn`    | ⚠️   | 警告 | `'warn'`    | 警告 / 注意                           |
| `error`   | ❌   | 错误 | `'error'`   | 错误 / 失败                           |
| `hurray`  | 🎉   | 恭喜 | _（无）_    | 庆祝消息（`card` 类型会附带彩屑粒子） |

可通过 `NutmegNotify.config({ levels: { info: { icon: 'ℹ️', cap: 'Info' } } })` 覆盖。

---

## 插槽

<a id="slots"></a>

| 插槽              | 说明                                                 |
| ----------------- | ---------------------------------------------------- |
| `label`           | 图标 + 标题头部区域（通过 `Templates.label` 渲染）。 |
| `content`（默认） | 通知正文内容。                                       |
| `time`            | 时间戳显示（仅 `card` 类型，自动填充相对时间）。     |
| `actions`         | 由 `NotifyOption.actions` 填充的原生操作按钮容器。   |

---

## 示例

<a id="examples"></a>

### 保存后发送通知

<a id="notification-after-saving"></a>

集成示例：提供一个返回 Promise 的应用 `save()` 函数。Promise 成功完成后显示成功提示；保存被拒绝时显示错误提示。

```javascript
export default {
    type: 'button',
    cap: 'Save',
    onclick: async function () {
        try {
            await save();
            nutmeg.success('Saved!');
        } catch (e) {
            nutmeg.error(document.createTextNode(`Save failed: ${e.message}`));
        }
    }
};
```

### 可固定的常驻卡片通知

<a id="persistent-card-notification-with-pin"></a>

```javascript
// Show a pinnable card notification
nutmeg.warn('Session expiring soon', {
    type: 'card',
    pinnable: true,
    duration: 10000,
    id: 'session-warn'
});
```

### 自定义颜色通知

<a id="custom-colored-notification"></a>

```javascript
// Any valid color name works
nutmeg.gold('Special achievement!', { duration: 5000 });
nutmeg.coral('Custom event triggered');
```

### 带 ID 的常驻错误通知

<a id="persistent-error-with-id"></a>

```javascript
// Show the error
nutmeg.error('Network unavailable', { id: 'network', duration: 99999 });

// Dismiss it once network is restored
NutmegNotify.notifies.find((n) => n.id === 'network')?.remove();
```

### 关联元素通知（点击定位）

<a id="linked-notification-click-to-locate"></a>

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'input',
            cap: 'Email',
            id: 'email-field',
            ref: 'emailInput',
            rules: { required: true }
        },
        {
            type: 'button-cta',
            cap: 'Submit',
            onclick: function () {
                const input = this.model.ref.emailInput;
                if (!input.value) {
                    nutmeg.warn('Please fill in your email', {
                        linkTo: input,
                        id: 'email-field-notify'
                    });
                }
            }
        }
    ]
};
```

### 连续进度通知

<a id="sequential-progress-notifications"></a>

```javascript
// Show step-by-step progress
nutmeg.info('Step 1: Validating input...', { id: 'progress' });

setTimeout(() => {
    nutmeg.info('Step 2: Processing...', { id: 'progress' });
}, 1000);

setTimeout(() => {
    nutmeg.success('All steps completed!', { id: 'progress' });
}, 2000);
```

### 应用初始化

<a id="app-initialization"></a>

```javascript
NutmegNotify.config({
    position: 'right',
    defaultDuration: 4000,
    defaultType: 'card',
    paddingTop: '5rem'
});
```

---

## 交互式通知演示

<a id="interactive-notification-demo"></a>

在同一个演示中展示通知级别、可固定通知、自定义内容以及自动触发通知：

```javascript jaml-playground
nutmeg.config({ paddingTop: '3rem' });

export default {
    type: 'card',
    styles: ['interact.movable', 'interact.resizable'],
    components: [
        {
            type: 'button',
            cap: 'Pinnable Info',
            icon: '🔈',
            onclick() {
                nutmeg.info('You can pin this', { pinnable: true, duration: 3000 });
            }
        },
        {
            type: 'button',
            cap: 'Success',
            icon: '✅',
            onclick() {
                nutmeg.success('Operation completed!', { duration: 2000 });
            }
        },
        {
            type: 'button',
            cap: 'Non-closable Error',
            icon: '❌',
            onclick() {
                nutmeg.error('Critical failure', { closable: false, duration: 5000 });
            }
        },
        {
            type: 'button',
            cap: 'Warning',
            icon: '⚠️',
            onclick() {
                nutmeg.warn('Please save your work', { duration: 4000 });
            }
        },
        {
            type: 'button',
            cap: 'Literal error text',
            onclick() {
                nutmeg.error(document.createTextNode('Connection failed: <server> {{detail}}'), { id: 'literal-error' });
            }
        },
        {
            type: 'button',
            cap: 'Custom Content',
            icon: '⏱️',
            onclick() {
                nutmeg.info({ type: 'indicator', cap: 'Timer', value: 3000, unit: 'ms', icon: '⏱️' }, { pinnable: true });
            }
        }
    ],
    onafterrender() {
        nutmeg.success('Demo loaded');
    }
};
```
