# click

<!-- Generated from native authoring; do not edit. -->

[English](click.md)

`Styles.click.*` — 点击触发的行为。

---

## 变体

<a id="variants"></a>

### `click.toFront`

<a id="entry-click-tofront"></a>

点击置顶

在父级堆叠上下文中，将已定位的内容移到前方。

立即将宿主前移；连接就绪后安装 mousedown 监听器，在后续按下鼠标时再次前移。在父级下的可排序后代之间设置内联 z-index 和排序/置顶标记。

改变堆叠顺序，不移动 DOM 节点，也不更换其父级。

提供合适的定位和共享堆叠上下文，并使框架 z-index 主题变量可用。

拆卸时移除 mousedown 监听器和 sortable 标记，使剩余的 sortable 提升到前面，并清除插件数据。待执行的连接就绪回调不能重新安装过期监听器。不恢复先前的内联 z-index 值。

可用于已定位的同级卡片或窗口；布局、父级变更及模态焦点需单独管理。

这不是全局置顶或焦点锁定的模态管理器。已置顶节点会提前返回；任意更换父级的情况不会自动协调。

宿主: `HTMLElement`.

状态: `mousedown`.

开发示例需在提供对应场景的匹配版本 Playground 中打开：

- `#/testground?jaml=intent-click-toFront`

立即及在 `mousedown` 时于父级堆叠上下文中提升宿主层级。移除该样式会解绑其监听器，并防止待执行的连接就绪回调重新安装该监听器；不会恢复先前的内联 z-index 值。无参数。

```javascript jaml-playground
export default [
    {
        type: 'card',
        cap: 'Click to bring to front',
        styles: ['click.toFront']
    },
    {
        type: 'card',
        cap: 'Also comes to front',
        styles: ['click.toFront']
    }
];
```

### `click.able`

<a id="entry-click-able"></a>

可点击按钮外观

为自定义宿主提供框架的可点击按钮外观，交互语义由应用负责。

组合 clickable 类与 stylize=button；不安装激活处理函数。

指针、悬停和按下状态的外观由主题与框架样式表提供。

宿主需具备预期的交互及无障碍语义；加载主题和框架样式。

常规类插件和属性插件会跟踪并恢复其外观改动。

若目标控件是按钮，优先使用原生按钮。使用自定义宿主时，需自行提供激活、焦点和语义属性。

样式不会添加键盘激活、tabIndex、无障碍角色、禁用行为或点击回调。

宿主: `HTMLElement`.

状态: `hover`, `active`.

开发示例需在提供对应场景的匹配版本 Playground 中打开：

- `#/testground?jaml=intent-click-able`

使元素呈现可点击外观——通过 `.jam-clickable` 类添加 `cursor: pointer`，并通过 `stylize` 属性应用按钮风格化处理。无参数。

```javascript jaml-playground
export default [
    {
        type: 'label',
        cap: 'Clickable label',
        styles: ['click.able']
    },
    {
        type: 'card',
        cap: 'Clickable card',
        styles: ['click.able']
    }
];
```

### `click.bouncing`

<a id="entry-click-bouncing"></a>

悬停与按压弹跳

为控件提供悬停和按压弹跳反馈。

添加 hover-bouncing 与 active-bouncing 类，由框架样式表提供视觉效果。

视觉反馈不会安装点击操作。

为点击添加弹跳动画。同时添加 `.jam-hover-bouncing` 和 `.jam-active-bouncing` 类。无参数。

```javascript jaml-playground
export default [
    {
        type: 'button',
        cap: 'Bounce on click',
        styles: ['click.bouncing']
    },
    {
        type: 'card',
        cap: 'Bouncing card',
        styles: ['click.bouncing']
    }
];
```

---

## 用法

<a id="usage"></a>

```javascript jaml-playground
export default {
    type: 'card',
    cap: 'Clickable',
    styles: ['click.able', 'click.toFront']
};
```
