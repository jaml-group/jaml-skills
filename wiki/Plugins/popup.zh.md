# `Plugins.popup`

<!-- Generated from native authoring; do not edit. -->

[English](popup.md)

## `popup.more`

<a id="entry-popup-more"></a>

直属子项的更多操作

为原生容器中指定的直属子项提供尾部操作菜单。

按单个目标类名匹配，可带前导点。每个匹配的子项在 extra 插槽中获得一个带 jam-extra-btn jam-silent 类的 button-ghost。在支持悬停的精细指针设备上，按钮静止时脱离文档流，不占用标题宽度或弹性间距且仍可通过键盘聚焦；悬停子项时进入文档流并淡显，键盘聚焦或菜单展开时保持可见。在粗指针或不支持悬停的设备上静止时即在文档流中可见。同步 getcontent(target) 在每次打开时返回原生 JAML 内容或节点。click2Hide 沿用原生下拉弹窗默认值与事件顺序，不包装回调。 默认将下拉弹窗右边缘与触发按钮对齐，禁用基于光标的弹窗与箭头对齐；可通过原生选项覆盖。

使用支持行内 extra 插槽的原生直属子项。键盘可以直接聚焦注入的按钮。为菜单项提供无障碍名称与 role=menuitem。

仅拥有注入的按钮以及每次插件应用的一个弹窗。移除、容器重新挂载和卸载会同步子项生命周期；替换及待打开状态的清理不会关闭更新的弹窗。保留调用方 extra 内容与 onchildadd 回调。

仅处理直属子项，不监听仅类名发生的变化。不提供异步内容协议或标题遮罩。重叠目标类应使用单一插件所有者。其他选项转发给 PapayaPopup；应用身份、权限和操作逻辑留在 getcontent。

位置参数顺序: `target` → `getcontent` → `triggerStyles` → `click2Hide` → `clickElsewhere2Hide`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `target` | `string` | 标识适用直属子项的单个类名。 |
| `getcontent` | `function` | 每次打开时接收当前子项并返回弹窗内容的同步回调。 |
| `triggerStyles` | `array` | 在 icon.more 之后应用于注入按钮的附加原生样式。 |
| `click2Hide` | `boolean` | 转发原生点击关闭选项；省略时保留下拉弹窗默认 false 及现有回调顺序。 |
| `clickElsewhere2Hide` | `boolean` | 转发原生外部点击关闭选项；省略时保留 true。 |

## `popup.submenu`

<a id="entry-popup-submenu"></a>

嵌套弹出菜单

悬停 100 毫秒后打开，提前离开取消。点击及 ArrowRight/Enter/Space 立即打开。离开项目时创建安全三角形，最多保护 300 毫秒且不续期。返回项目或进入子菜单移除保护。点击三角形关闭该子菜单分支并消耗点击。超时只移除保护。默认向右展开并顶部对齐，空间不足时由原生定位选择另一侧。启用 click2Hide 时，子菜单操作项在回调后关闭全部祖先弹窗；打开下一级子菜单的项目不会关闭祖先菜单。顶部对齐会计入首项的内部偏移。

应用于 PapayaPopup 内的菜单内容。提供原生菜单项，每个菜单使用一个子菜单控制器。子菜单内容可应用同一插件实现嵌套。

父菜单开始隐藏、销毁、项目移除及卸载插件时取消任务并关闭后代。Escape/ArrowLeft 关闭当前子菜单并恢复项目焦点。键盘操作清除三角形保护。 每次打开均创建新弹窗。正常关闭先播放收起动画再销毁，所有祖先弹窗和已开始关闭的分支均可完成动画。尚未显示的弹窗及强制清理立即销毁。

位置参数顺序: `target` → `getcontent` → `triangleDebug`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `target` | `string` | 未提供 | 菜单容器内用于打开子菜单的项目类名。匹配的 Jam 按钮和菜单项会在末端显示原生尖括号箭头。 |
| `getcontent` | `function` | 未提供 | 同步 getcontent(item) 返回原生页描语言内容或节点。 |
| `triangleDebug` | `boolean` | `false` | 使用 var(--jam-color-primary-mask) 显示裁剪的指针保护区域，默认关闭。 |

弹出层插件用于附加提示框（tooltip）、帮助信息、浮动提示或更多操作弹出层。各变体各自负责目标发现与交互生命周期，而原生弹出层基础设施负责显示与关闭。

---

## `popup.tip`

<a id="entry-popup-tip"></a>

悬停显示详情

使用 tip 弹出层配置显示委托式悬停提示。

为委托式悬停目标复用一个拥有的弹出层。默认在宿主内查找最近的匹配元素，并忽略同一目标内部的移动；设置 hoverClosest:false 可改为仅直接匹配事件目标。除非指定 subTip:false，子提示可暂时替换已显示的主提示；返回时恢复主内容。启用 dismissOn:'click' 后，行激活会取消待显示提示或开始原生隐藏；聚焦行在焦点离开前保持已关闭状态，且不会消耗下一次 Escape。

安装在容纳目标的元素上，并标注预期目标。

重复应用不会重复添加监听器。content(target, popup) 在原生延迟后同步执行；onshowstart 在内容挂载连接完成且定位与 onshow 之前触发（首次打开时处于待定位隐藏状态，调用 detail.popup.hide(0) 即使在同容器可见悬浮切换时也会在替代内容绘制前抑制显示并跳过 onshow；取消后的内容会在退场完成时以 hide、被新目标接管时以 replace 或销毁时以 destroy 原因释放一次）；onshow 在挂载和定位就绪后触发。onhidestart 停止异步任务并保留退场视觉。oncontentretire 以 replace、hide 或 destroy 为原因，对每份已创建内容执行一次最终释放，包括 onshowstart 或 onshow 前被取消的内容。插槽或子提示切换不触发最终释放。卸载移除监听器并销毁弹出层，沿用同一释放路径。保留在 DOM 中的目标自身或其祖先变为隐藏时，取消待显示提示或沿同一生命周期隐藏已显示提示。

设置 hoverClosest:false 时，嵌套后代不会继承祖先的悬停匹配。工厂未执行就没有需要释放的内容。生命周期回调接收者为 null，detail 是冻结快照，但其引用的 DOM 对象仍可变化。不支持返回 Promise 的内容工厂。子提示需要主弹出层已经显示。hoverClosest 不新增键盘帮助，也不改变焦点行为。dismissOn:'click' 不改变行激活行为、普通点击下拉弹窗策略或焦点匹配。

位置参数顺序: `tipAttr` → `subTip` → `subTipAttr` → `selector` → `content` → `showDelay` → `hideDelay` → `type` → `onshow` → `dynamic` → `position` → `bias` → `snapTo` → `autoFlip` → `focus` → `onhidestart` → `oncontentretire` → `hoverClosest` → `dismissOn` → `onshowstart`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `tipAttr` | `string` | `jam-tip` | 用于读取提示内容的属性名。 |
| `subTip` | `boolean` | 未提供 | 主弹出层显示期间启用子提示替换。省略或 true 时启用；false 时禁用。 |
| `subTipAttr` | `string` | `jam-sub-tip` | 子提示内容的属性名。 |
| `selector` | `string` | 未提供 | 显示提示的元素选择器。 |
| `content` | `functionOrString` | 未提供 | 静态内容，或在原生显示延迟后同步执行的 content(target, popup)，返回受支持的插槽内容；不支持返回 Promise。 |
| `showDelay` | `number` | 未提供 | 显示前的延迟（毫秒）。 |
| `hideDelay` | `number` | 未提供 | 隐藏前的延迟（毫秒）。 |
| `type` | `string` | 未提供 | 弹出层配置类型。 |
| `onshow` | `function` | 未提供 | 内容挂载且原生定位就绪后，接收冻结的 { target, content, container, popup } 快照。可在此启动绘制后逻辑；使用 detail，不依赖 this（接收者为 null）。 |
| `dynamic` | `boolean` | 未提供 | 保持内容和位置动态更新。 |
| `position` | `string` | 未提供 | 弹出层位置。 |
| `bias` | `numberOrString` | 未提供 | 弹出层位置偏移。 |
| `snapTo` | `string` | 未提供 | 吸附目标。<br>选项: `cursor`, `target` |
| `autoFlip` | `boolean` | 未提供 | 允许自动翻转位置。 |
| `focus` | `boolean` | `false` |  |
| `onhidestart` | `function` | 未提供 | 开始隐藏时接收本次展示的快照。停止订阅并使异步写入失效，但保留视觉内容以完成退场动画。接收者为 null。 |
| `oncontentretire` | `function` | 未提供 | 接收展示快照及 reason（replace、hide 或 destroy），每份已创建内容恰好回调一次。在此释放内容资源，包括 onshow 前被取消的结果。接收者为 null。 |
| `hoverClosest` | `boolean` | `true` | 默认 true。在插件宿主内匹配最近的选择器祖先，在其后代间移动保留显示延迟，嵌套匹配目标仍各自独立；设为 false 则仅直接匹配事件目标。不改变焦点行为。 |
| `dismissOn` | `string` | 未提供 | 可选的点击关闭方式。'click' 在捕获阶段处理宿主内最近匹配行的激活，仅通过原生退场路径关闭该行待显示、已显示或由焦点触发的提示。省略时保留原有行为；点击仍会执行行操作。<br>选项: `click` |
| `onshowstart` | `function` | 未提供 | 内容挂载连接完成且在定位和 onshow 之前接收冻结的 { target, content, container, popup } 快照。首次打开时仍处于待定位隐藏状态（opacity: 0）；可在此启动异步订阅、同步写入缓存状态，或调用 detail.popup.hide(0)（在同容器可见悬浮切换时同样会立即抑制显示）以在替代内容绘制前取消。使用 detail，不依赖 this（接收者为 null）。 |

悬停在 `jam-tip` 目标上时显示提示框（可通过 `tipAttr` 或 `selector` 配置）。默认情况下（`hoverClosest:true`），指针匹配会在插件宿主内解析最近的选择器祖先：在控件的标题、图标或行内后代元素之间移动时，会保留待触发延迟与当前可见展示，而嵌套的匹配目标仍保持相互独立。设置 `hoverClosest:false` 可改为仅直接检测事件目标。该选项不会改变焦点匹配或键盘行为。

当 `subTip` 省略或为 `true` 时，启用子提示替换；`subTip:false` 将其禁用。`jam-sub-tip` 目标会临时替换已显示的主提示内容；移回主目标时恢复其原始内容。子提示切换与直接插槽更新不会终止该逻辑展示的生命周期。

```javascript jaml-playground
export default {
    type: 'container',
    plugins: ['popup.tip(subTip:true;showDelay:200)'],
    components: [
        {
            type: 'checkbox',
            cap: 'Admin',
            tip: 'Grants full system access.',
            data: [
                { name: 'read', value: 1, tip: 'View content' },
                { name: 'write', value: 2, tip: 'Edit content' },
                { name: 'delete', value: 3, tip: 'Remove content' }
            ]
        }
    ]
};
```

### 激活与隐藏目标

<a id="activation-and-hidden-targets"></a>

设置 `dismissOn:'click'` 可在目标行被激活时关闭对应的提示框；省略该项则保留现有行为。捕获阶段的事件委托会在宿主内解析最近的选择器匹配项，并在该行的激活回调运行前仅取消该行待显示的、可见的或获焦的提示展示，但不会取消点击事件本身。工厂函数尚未运行的待显示内容不会被创建；可见提示框则通过原生隐藏机制退出，并在退出动画期间保留其内容。启用 `focus:true` 时，已激活的行在焦点移出前保持关闭状态：悬停在其后代元素上不会立即重新打开提示框，且提示框也不会消费下一次 Escape 按键。

已被持有的目标若变为隐藏状态（包括因祖先元素隐藏所致），则会取消待显示的提示框，或通过原生隐藏机制关闭已显示的提示框。此规则同样适用于浮动提示（floating-tip）与 `title` 配置。对于常规命令式点击下拉框展示，则不施加可见性要求。

### 内容生命周期

<a id="content-lifecycle"></a>

`content(target, popup)` 为同步函数，返回受支持的弹出层插槽内容。原生延迟与目标资格检查会先行执行；不支持返回 `Promise`。弹出层保留对延迟、定位和退出动画的控制权。

- `onshowstart(detail)` 在内容挂载并连接完成后运行，早于定位与 `'showing'`（`onshow`）。首次打开时，定位完成前位置仍处于待定状态（`opacity: 0`）；在同一容器内可见悬停切换目标时，调用 `detail.popup.hide(0)` 可在替换内容绘制前抑制可见性并跳过 `onshow`。被取消的内容仍会收到一次 `oncontentretire`：退出完成时 `reason` 为 `'hide'`，退出期间被其他目标接管时为 `'replace'`，卸载清理时为 `'destroy'`。
- `onshow(detail)` 在内容已挂载且原生定位就绪后运行。
- `onhidestart(detail)` 在开始隐藏时运行。请在此停止订阅并使挂起的写入失效，同时保留视觉内容以供退出动画使用。
- `oncontentretire(detail)` 在确认替换、隐藏完成或销毁时恰好触发一次，以释放逻辑内容。即使 `onshowstart` 或 `onshow` 从未运行，也请在此防御性地取消订阅并销毁自有资源。

前三个回调会接收一个冻结的 `{ target, content, container, popup }` 快照；回收回调在此基础上增加 `reason: 'replace' | 'hide' | 'destroy'`。该快照标识对应那一次展示，而非后续可变的弹出层字段；其中引用的 DOM 对象仍保持实时有效。回调调用时的 `this` 为 `null`：请读取 `detail`，不要使用 `this`。

若工厂函数从未执行，则不存在需要回收的已创建内容。若其返回结果在挂载前、`onshowstart` 期间或 `onshow` 之前被取消，仍会触发回收回调。仅将替换内容加入队列并不会回收当前可见内容；被取消的退出流程也不能回收后续接替的内容。临时子提示或 `setContent`/`reapplyContent` 插槽变更不构成新的逻辑内容生命周期。

下面的 JavaScript 集成片段接收一个调用方自有的 `EventTarget`（名为 `updates`）以及一个可选的同步 `readCache(target)` 函数。在 `onshowstart` 中启动订阅可在定位与入场淡入前填充缓存状态（若目标无内容可预览，则通过 `popup.hide(0)` 取消展示），`onhidestart` 负责停止更新，`oncontentretire` 负责释放资源。

```javascript
function liveTip(updates, readCache) {
    const _owners = new WeakMap();
    const _stop = (content) => _owners.get(content)?.abort();
    return Plugins.popup.floatingTip({
        selector: '.row',
        hoverClosest: true,
        subTip: false,
        content(target) {
            const _content = document.createElement('span');
            _content.textContent = target.textContent;
            _owners.set(_content, new AbortController());
            return _content;
        },
        onshowstart({ target, content, popup }) {
            const _cached = readCache?.(target);
            if (_cached === null) {
                _stop(content);
                popup.hide(0);
                return;
            }
            if (_cached !== undefined) {
                content.textContent = String(_cached);
            }
            updates.addEventListener(
                'change',
                (event) => {
                    content.textContent = String(event.detail);
                },
                { signal: _owners.get(content).signal }
            );
        },
        onhidestart({ content }) {
            _stop(content);
        },
        oncontentretire({ content }) {
            _stop(content);
            _owners.delete(content);
            content.remove();
        }
    });
}
```

---

## `popup.floatingTip`

<a id="entry-popup-floatingtip"></a>

悬浮提示

使用 floatingTip 弹出层配置显示委托式悬停提示。

为委托式悬停目标复用一个拥有的弹出层。默认在宿主内查找最近的匹配元素，并忽略同一目标内部的移动；设置 hoverClosest:false 可改为仅直接匹配事件目标。除非指定 subTip:false，子提示可暂时替换已显示的主提示；返回时恢复主内容。启用 dismissOn:'click' 后，行激活会取消待显示提示或开始原生隐藏；聚焦行在焦点离开前保持已关闭状态，且不会消耗下一次 Escape。

安装在容纳目标的元素上，并标注预期目标。

重复应用不会重复添加监听器。content(target, popup) 在原生延迟后同步执行；onshowstart 在内容挂载连接完成且定位与 onshow 之前触发（首次打开时处于待定位隐藏状态，调用 detail.popup.hide(0) 即使在同容器可见悬浮切换时也会在替代内容绘制前抑制显示并跳过 onshow；取消后的内容会在退场完成时以 hide、被新目标接管时以 replace 或销毁时以 destroy 原因释放一次）；onshow 在挂载和定位就绪后触发。onhidestart 停止异步任务并保留退场视觉。oncontentretire 以 replace、hide 或 destroy 为原因，对每份已创建内容执行一次最终释放，包括 onshowstart 或 onshow 前被取消的内容。插槽或子提示切换不触发最终释放。卸载移除监听器并销毁弹出层，沿用同一释放路径。保留在 DOM 中的目标自身或其祖先变为隐藏时，取消待显示提示或沿同一生命周期隐藏已显示提示。

设置 hoverClosest:false 时，嵌套后代不会继承祖先的悬停匹配。工厂未执行就没有需要释放的内容。生命周期回调接收者为 null，detail 是冻结快照，但其引用的 DOM 对象仍可变化。不支持返回 Promise 的内容工厂。子提示需要主弹出层已经显示。hoverClosest 不新增键盘帮助，也不改变焦点行为。dismissOn:'click' 不改变行激活行为、普通点击下拉弹窗策略或焦点匹配。

位置参数顺序: `tipAttr` → `subTip` → `subTipAttr` → `selector` → `content` → `showDelay` → `hideDelay` → `type` → `onshow` → `dynamic` → `position` → `bias` → `snapTo` → `autoFlip` → `focus` → `onhidestart` → `oncontentretire` → `hoverClosest` → `dismissOn` → `onshowstart`.

公共参数: [popup.tip](#entry-popup-tip).

跟随光标移动的浮动提示框变体，无箭头。类型默认为 `PopupType.floatingTip`。接受与 `popup.tip` 完全相同的参数。

```javascript jaml-playground
export default {
    type: 'container',
    plugins: [Plugins.popup.floatingTip({ showDelay: 100 })],
    components: [
        {
            type: 'indicator',
            cap: 'Hover me',
            value: 42,
            tip: 'This tip follows your cursor'
        }
    ]
};
```

---

## `popup.title`

<a id="entry-popup-title"></a>

悬停title替换

用框架悬停弹出层替换原生 title 提示。

捕获带 title 目标上的 mouseenter，暂时清空原生 title，并在拥有的弹出层中显示其文本。移动到另一个带 title 的目标时，先恢复前一个目标。

离开或卸载当前目标时，恢复被抑制的 title。卸载插件时也恢复当前 title、移除监听器并销毁拥有的弹出层，取消待显示内容。重新应用同一实例不会重复添加监听器；不同宿主保留独立状态。 保留在 DOM 中的 title 目标自身或其祖先变为隐藏时，原生关闭路径会取消待显示弹窗或隐藏已显示弹窗。

恢复时保留较新的非空 title 或已移除的 title 属性。外部再次赋予相同空 title 的操作无法与插件抑制区分。悬停提示本身不提供键盘或焦点帮助。

位置参数顺序: `showDelay`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `showDelay` | `number` | `2000` | 显示前的延迟（毫秒）。 |

使用框架弹出层替换目标原生的 `title` 提示框。它会在交互期间临时抑制原生 `title`，并在指针移出、目标卸载、目标切换或移除插件时予以恢复。新设置的非空 `title` 或已被移除的 `title` 属性都会得到保留；外部主动赋值的空 `title` 则无法与插件的抑制状态区分。

移除插件会解绑监听器并销毁其弹出层（包括待显示的弹出层）。重复应用不会产生重复监听器。如需显式指定提示内容，请使用 `popup.tip`；当产品有要求时，请提供支持键盘与焦点访问的无障碍帮助信息。

```javascript jaml-playground
export default {
    type: 'container',
    plugins: ['popup.title(showDelay:200)'],
    components: [
        {
            type: 'button',
            cap: 'Save',
            attrs: { title: 'Save all changes to the server (Ctrl+S)' }
        }
    ]
};
```

---

## `popup.helper`

<a id="entry-popup-helper"></a>

帮助信息

显示附加到原生标题的帮助文本。

cap 触发方式为帮助标题添加装饰并处理点击。label 触发方式创建可聚焦的问号标签，在悬停或聚焦时显示帮助，并跟踪标题和帮助变化。

使用具有 cap 插槽和帮助内容的原生元素。

卸载时移除监听器、辅助标签和弹出层。

用户需要独立且可通过键盘聚焦的帮助入口时，选择 trigger label。

位置参数顺序: `trigger` → `showDelay` → `hideDelay` → `position` → `bias` → `autoFlip` → `container`.

| 参数 | 类型 | 默认值 | 契约 |
| --- | --- | --- | --- |
| `trigger` | `string` | `cap` | 点击标题或悬停问号标签。<br>选项: `cap`, `label` |
| `showDelay` | `number` | 未提供 | 显示前的延迟（毫秒）。 |
| `hideDelay` | `number` | 未提供 | 隐藏前的延迟（毫秒）。 |
| `position` | `string` | 未提供 | 弹出层位置。 |
| `bias` | `numberOrString` | `-10` | 弹出层位置偏移。 |
| `autoFlip` | `boolean` | 未提供 | 允许自动翻转位置。 |
| `container` | `functionOrString` | 未提供 | 弹出层容器解析函数。 |

点击时显示帮助内容。监听 `[jam-help] > [slot="cap"]` 元素的点击事件，并在弹出层中显示 `jam-help` 属性的内容。支持传入额外的 `PapayaPopup` 配置参数。

```javascript jaml-playground
export default {
    type: 'input',
    cap: 'API Key',
    help: 'Your API key can be found in the dashboard under Settings → API Keys. Keep it secret!',
    plugins: ['popup.helper']
};
```

---

## 动态提示框

<a id="dynamic-tooltip"></a>

在 `mousemove` 时更新内容、吸附至光标并停留在固定位置的提示框：

```javascript jaml-playground
export default {
    type: 'container',
    styles: ['size.fullsize', 'background.grid(gap:3rem;width:0.1rem)'],
    tip: 'move cursor',
    onmousemove(e) {
        document.getElementById('jam-popup-tip')?.setContent(
            jame({
                type: 'indicator',
                value: `X: ${e.pageX}, Y: ${e.pageY}`,
                style: { whiteSpace: 'nowrap' }
            })
        );
    },
    plugins: [
        Plugins.popup.tip({
            dynamic: true,
            position: 'bottom-right',
            bias: jam.rem(1),
            snapTo: 'cursor',
            autoFlip: false
        })
    ]
};
```
