# `Plugins.event`

<!-- Generated from native authoring; do not edit. -->

[English](event.md)

---

## `event.scrollProgress`

<a id="entry-event-scrollprogress"></a>

滚动进度

通过消息器发布滚动位置和当前章节。

沿 direction 指定的轴发布比例进度和锚点，默认 y，水平滚动使用 x。updateAttr:true 时还复用滚动观察器，将四个物理溢出方向写入插件宿主，支持 overflow.css 和 overflow.direction.css，无需额外添加 interact.scrollWatcher。默认不发布属性。同一目标的订阅者共享一个滚动监听器和一组观察器。

使用可测量的滚动目标。宿主组件具有消息器时，插件复用其 broker；否则解析命名 broker，默认使用 mango，并在需要时创建该 broker。

卸载时释放共享目标订阅、已发布的键和拥有的消息器；启用属性发布时按所有权规则恢复属性，原有 scrolled 类保留既定卸载行为。其他订阅者仍可继续观察同一目标。

锚点发布值是 DOM 元素，且仅在找到锚点时发布；此插件不渲染进度指示器。 进度使用原始轴偏移，因此 RTL、反向起点或弹性越界可能产生 0–1 以外的值。锚点偏移顺序不对反向起点归一化；溢出方向标记独立进行归一化。

位置参数顺序: `key` → `broker` → `target` → `throttle` → `anchorSelector` → `gap` → `direction` → `updateAttr`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `key` | `string` | 未提供 | 进度发布键；非空时按原值使用。省略时使用解析后滚动目标的标识加 -scroll-prog。锚点键将末尾的 -prog 替换为 -anchor；没有该后缀时追加 -anchor。 |
| `broker` | `string` | 未提供 | 消息代理 |
| `target` | `any` | 未提供 | 目标 |
| `throttle` | `number` | `20` | 节流 |
| `anchorSelector` | `string` | 未提供 | 锚点选择器 |
| `gap` | `number` | `50` | 间隙 |
| `direction` | `string` | `y` | 进度和锚点轴（默认 y）<br>选项: `x`, `y` |
| `updateAttr` | `boolean` | `false` | 在宿主上发布溢出状态（默认 false） |

默认沿 `direction: 'y'` 发布小数形式的滚动进度；如需水平进度与锚点追踪，请使用 `'x'`。进度值保留所选轴上的原始偏移量除以可滚动范围的结果：通常位于 0–1 之间，但负起点滚动或弹性回弹滚动可能会产生超出该范围的值。锚点查找沿用所选轴上现有的基于偏移量的计算方式，不会对反向起点的锚点顺序进行归一化处理。

启用 `updateAttr: true`（默认 `false`）后，该插件还会通过其监听器订阅发布属性：测量 `target` 并在插件宿主上发布 `jam-overflow` 方向令牌。无论 `direction` 为何值，都会发布全部四个物理边缘的状态；`direction` 仅用于选择进度与锚点坐标，因此无需添加第二个监听器即可配合 `overflow.css(...)` 和 `overflow.left/right/top/bottom.css(...)` 使用。状态会在滚动以及观察到的布局或内容变化时刷新；进度广播沿用现有的滚动事件节流机制。事件插件、`interact.scrollWatcher` 与表格进度对同一目标共享同一个滚动监听器。卸载时会释放其订阅及属性归属，并在适用时恢复先前的溢出属性。

非空 key 就是进度订阅键：下面的示例发布到 pageProgress，锚点发布到 pageProgress-anchor。未指定 key 时，使用解析后滚动目标的标识加 -scroll-prog。锚点键将末尾的 -prog 替换为 -anchor；没有该后缀时追加 -anchor。订阅者应使用插件所在的 broker。anchorSelector 找到锚点时，锚点值为最后一个位于滚动位置上方的 DOM 元素。卸载插件时会清理这两个键。

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['css(height:20rem;overflow-y:auto)'],
    plugins: [
        Plugins.event.scrollProgress({
            key: 'pageProgress',
            anchorSelector: '.section'
        })
    ],
    components: [
        { type: 'wrapper', cap: 'Section 1', styles: ['css(height:15rem)'], class: 'section' },
        { type: 'wrapper', cap: 'Section 2', styles: ['css(height:15rem)'], class: 'section' },
        { type: 'wrapper', cap: 'Section 3', styles: ['css(height:15rem)'], class: 'section' }
    ]
};
```
