# effect

<!-- Generated from native authoring; do not edit. -->

[English](effect.md)

`Styles.effect` 提供挂载于容器宿主上的交互式视觉效果。使用 `Styles.effect.spotlight` 可聚焦突出一个或多个条目及其关联节点与 Lychee 连接，同时淡化容器中的其他元素。

## 聚光灯聚焦

<a id="spotlight"></a>

<a id="entry-effect-spotlight"></a>

聚焦高亮目标元素及其关联连接

在容器内突出显示一个或多个焦点条目及其关联节点与连接，同时淡化其余无关内容。

为宿主内的条目打上聚光灯状态属性，按配置的不透明度淡化非焦点条目与无关 Lychee 连接，强调关联连接，并在同容器内为焦点目标挂载复用定位器。

需提供 selector、items 或 resolveTarget，以便聚光灯识别宿主容器中的候选条目。

卸载或移除该样式时，会自动解绑指针监听、清理聚光灯属性与淡化 CSS 自定义属性、恢复连接强调与淡化状态，并销毁全部复用定位器。

适合与 layout.connections 及 interact.panNZoom 组合使用，确保节点、连线标签与定位框在平移缩放期间保持对齐；可通过 Styles.effect.spotlight.get(host) 或 jam.getSpotlight(host) 获取控制器并调用 lock()、unlock() 或 refresh()。

编程调用 lock() 会优先于悬停状态，直至调用 unlock() 解除。当 locator 为 frame 或 crosshair 时，复用定位器会挂载到宿主容器内部，从而与局部坐标变换和缩放保持一致。

位置参数顺序: `selector` → `items` → `resolveTarget` → `related` → `connections` → `trigger` → `dim` → `locator` → `locatorOptions` → `canHover` → `onChange` → `badges`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `selector` | `string` | 未提供 | 匹配宿主内可聚焦条目的 CSS 选择器 |
| `items` | `function` | 未提供 | 返回宿主内全部可聚焦元素列表的函数 |
| `resolveTarget` | `function` | 未提供 | 将指针事件目标解析为宿主内可聚焦后代元素的函数 |
| `related` | `function` | 未提供 | 根据当前焦点集合返回关联元素与 Lychee 连接的函数 |
| `connections` | `boolean` | `true` | 是否淡化无关 Lychee 连接并强调关联连接 |
| `trigger` | `string` | `hover` | 聚光灯交互的触发模式<br>选项: `hover` — 悬停（自动响应指针悬停，同时支持编程锁定）, `manual` — 手动（仅通过编程接口锁定与解锁） |
| `dim` | `number` | `0.16` | 应用于无关条目和连接的不透明度（0 到 1） |
| `locator` | `string` | `frame` | 焦点元素的同容器定位器样式<br>选项: `frame` — 边框（在焦点目标周围显示强调框）, `crosshair` — 十字准星（在焦点目标上显示十字定位线）, `none` — 无（仅淡化与关系强调，不显示定位器） |
| `locatorOptions` | `dictionary` | 未提供 | 传递给每个复用定位器实例的附加配置项 |
| `canHover` | `function` | 未提供 | 控制指针悬停是否允许激活聚光灯的守卫函数 |
| `onChange` | `function` | 未提供 | 聚光灯模式或焦点元素变化时触发的回调 |
| `badges` | `any` | 未提供 |  |

将 `Styles.effect.spotlight` 应用于包含卡片、节点或图表元素的容器。悬停命中条目时，其余无关兄弟元素会自动淡化，并在同容器内为焦点元素挂载定位框。

```javascript jaml-playground
export default {
    type: 'container',
    styles: [
        'layout.flex(gap:m)',
        Styles.effect.spotlight({
            selector: '[data-item]',
            dim: 0.2,
            locator: 'frame'
        })
    ],
    components: [
        { type: 'card', attrs: { 'data-item': 'ingest' }, cap: 'Ingest', styles: ['padding(m)'] },
        { type: 'card', attrs: { 'data-item': 'ledger' }, cap: 'Ledger', styles: ['padding(m)'] },
        { type: 'card', attrs: { 'data-item': 'notify' }, cap: 'Notify', styles: ['padding(m)'] }
    ]
};
```

在选中态或分步导览场景下，可通过 `Styles.effect.spotlight.get(host)`（或 `jam.getSpotlight(host)`）获取控制器实例，并调用 `lock(focalElements, related, overrides)` 或 `unlock()`。编程锁定在解除前不受指针移动影响，`related` 可同时返回关联元素与 Lychee 连线实例。
