# 用 JAML 思考：意图与组合

[English](purpose-and-composition.md)

JAML 描述的是一块 UI 的用途。请从业务意图和它所代表的数据出发，再选择拥有该意图的元素或模块。它的原生部件、状态与行为本身就已经是一套可供定制的组合。

一个 `input` 负责编辑某个值，包括标题、图标和控件；数值输入框还可以拥有单位。一个 `indicator` 负责表达某个指标，包括图标、标题、数值和单位。即便指标以磁贴形态呈现，它依然可以只是一个 `indicator`。容器负责表达真实的关系——例如将独立操作归组，或排布多个模块；它无需重新拼装每个子元素原有的部件。

## 先明确对象的业务含义

<a id="decide-what-the-object-means"></a>

将这套推理方法应用于页面、构建器（builder）、CC 以及框架提供的 UI。在编写 JAML 定义之前，先用一句话概括每个单元：“编辑告警阈值”、“展示已完成订单”或“选择统计周期”。这就是标准的组合顺序，其他文档也会链接到此处。请按顺序逐步推演：

1. **意图与数据。** 明确它代表的数值、记录或操作、其归属者以及相关状态。
2. **交互与呈现。** 决定用户如何以及在何处操作、需要投入多少注意力、反馈方式与返回路径。在选择具体表面或辅助函数前，先应用[保留上下文的选择方式](#choose-interaction-and-presentation)。
3. **先确定操作归属者，再看局部部件。** 先检查是否已有原生构建器、CC 或行为归属者组合了这项操作，再阅读参与元素的参数、继承行为和插槽。复用它们已经拥有的标题、图标、数值、单位和控件。
4. **定制与特化。** 应用受支持的样式角色、有序样式/插件以及绑定器。当补充内容契合所选[归属者的契约](#choose-the-owner-before-the-slot)时，再通过具名插槽或层（layer）进行扩展。
5. **组合。** 将彼此独立的意图编排到一起。当某个反复出现的业务模块具备清晰的输入、行为和生命周期契约时，再将其提取为 CC 或构建器。

| 需求                       | 起始组合                                                        | 推理依据                                                                 |
| -------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 编辑文件夹路径             | 放在操作对话框内容中的单个 `input`（带 `cap` 和 `placeholder`） | 字段拥有自身部件；应用拥有提交逻辑；呈现归属者提供所需的关闭与焦点策略。 |
| 编辑百分比                 | 单个带 `cap`、`icon` 和 `unit` 的 `input-number`                | 这些部件共同描述同一个可编辑值。                                         |
| 展示带统计周期和状态的指标 | 使用原生部件并显式通过插槽添加补充内容的 `indicator`            | 额外上下文丰富了指标信息，而未改变其核心意图。                           |
| 选择一个影响多个模块的周期 | 由一个选择归属者发布状态，各模块分别消费该状态                  | 选择器无需知晓接收方是谁。                                               |
| 以多种方式展示同一份数据集 | 由一个 `data` 归属者发布数据集，各消费者对其进行绑定或投影      | 拉取与刷新只需有一个逻辑归属者。                                         |

这是一套选型方法，而非禁止使用容器、标签、事件或自定义组件。只要某项组合的职责合理，就应当保留。归属不明确时，请查阅[原生能力选型](../choosing-native-capabilities.zh.md)。

## 先选归属者，再选插槽

<a id="choose-the-owner-before-the-slot"></a>

元素的意图来源于它所支持的部件与行为。把文件名放进 `label` 只会让它显示文件名，而文件预览契约则需要合适的归属者。多个控件可以围绕同一条记录，却分别归属不同的操作。

在选择插槽之前，先问清楚这项附加内容对宿主起什么作用。统计周期或状态可以限定一个指标的含义；加减按钮在通过受支持的契约操作同一个值时，可以扩展一个数值输入元素。插槽只提供内容放置的位置，而状态归属、键盘行为、布局和清理仍属于各自的归属者。请阅读所选归属者与扩展契约中关于这些职责的说明。

对于属于所选宿主的操作，优先尝试其文档记录的原生 `extra` 插槽。在目标运行时中让该操作处于可见状态，检查渲染后的无障碍树，确认宿主与操作均具有预期的角色和名称，然后分别验证焦点顺序和激活行为。当包裹器或同级元素承担独立职责，或者用于解决原生组合中实际观察到的语义、交互或布局缺口时，保留它才是合理的。可参考[可关闭标签页](tabs.zh.md#verify-a-closable-tab)中的具体验证步骤。

以文件预览工具栏为例：文件名标签展示文本，元数据描述文件，缩放输入框编辑缩放比例，预设项选择缩放比例，下载按钮执行动作。把这些职责归组到一个合适的工具栏/容器，或显式组合它们的模块中。

下面是一份概念性的归属草图，并非可运行的定义或新的工具栏 API：

```text
preview toolbar / meaningful group
  filename label
  file information
  zoom input, with its value display and supported +/- additions
  zoom presets, using the same scale owner
  Download action
```

复用输入元素原生的标题/图标/控件/单位，而不要把它们拆成同级元素重新搭建；保留指标上恰当的 `layer` 标注；在确实用于组合不同职责的地方保留分组，并以所承担的职责来评判每一个容器与插槽。

一个可复用的文件摘要或预览 CC 可以通过显式的 props/data、操作与生命周期契约来承担更广泛的业务意图。标签也可能有受支持的附加内容，因此同样需要评估它们的作用。评审的关键问题在于：每一项职责是否都有合适的归属者，包括将它们联结起来的自定义组合本身。

## 先确定交互与呈现方式

<a id="choose-interaction-and-presentation"></a>

在挑选 API 之前，先确定用户体验。识别触发点、受影响的对象、状态变化以及用户当前的注意力位置。计算完成操作并返回原处需要额外消耗多少视线移动、指针移动、导航跳转和重复决策。选择能够达成目标、同时保留清晰反馈与键盘可达性的最小交互方式。

| 用户需求             | 首选起点                                             | 需要确立的决策                                                                 |
| -------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| 常规可撤销命令       | 直接执行并在附近给出反馈；在支持恢复时提供“撤销”     | 恢复必须还原真正受影响的状态。                                                 |
| 编辑单个局部值       | 空间允许时采用行内编辑；否则在对象旁弹出锚定浮层     | 保持目标对象可见，保留草稿，并在结束后恰当归还焦点。                           |
| 确认局部后果         | 在触发控件附近给出简短确认                           | 确认确实有必要弹窗把关；明确说明操作名称与后果。                               |
| 需要独占注意力的决策 | 使用带有明确打断语义和关闭策略的模态对话框           | 解释为何此时不应允许在其他位置继续操作；验证焦点限制、背景交互阻断与恢复路径。 |
| 持续性的辅助工作     | 在能保留有用上下文且提供足够工作空间时使用面板或抽屉 | 评估任务范围、持续时间、可用空间与返回路径；验证所选运行时的能力。             |

确认是一种决策，浮层（popup）是一种锚定呈现方式，而模态性决定周围交互是否仍保持可用。抽屉的模态性与内容同样应由任务本身决定——每一项都应从任务出发选择。当视口尺寸或锚点不可用迫使改用其他呈现方式时，仍需保留目标对象的身份标识和清晰的返回路径。

把进度提示和可恢复错误放在操作附近。常规成功通常只需要值已更新或简短反馈；重要操作才值得明确说明后果并提供相应级别的反馈，而是否采用模态则需要单独论证。务必核对所选归属者实际的生命周期与焦点契约。

## 先选完整操作，再拆局部组件

<a id="choose-the-whole-operation-before-its-parts"></a>

即使选用了正确的原生字段，如果外层操作本身被不必要地手工拼装，依然不够理想。以“重命名会话”为例，首先应选择行内编辑或在会话旁弹出锚定浮层。当所选编辑器需要“保存/取消”操作时，在自己拼装标题栏、输入框、分隔线和操作行之前，先评估可编辑的 [`jaml.yesNoDialog`](../utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options) 定义。它的提示区接受原生 JAML 内容（包括输入框），同时自带确认操作与键盘决策逻辑。需要标题或表面时可以让 `card` 承担，而决策本身保留其专属归属者。

### 在会话旁就地重命名

<a id="rename-beside-the-conversation"></a>

用户此时已经定位到目标会话。如果弹出居中模态框，用户不得不把视线移到别处完成编辑，之后再找回原来的那一行。对于这类简短的局部任务，行内输入框或紧凑的锚定编辑器能够让名称、操作与结果紧邻在一起。点击“保存”即可直接提交新名称。

| 时机       | 预期行为                                                                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 打开       | 捕获会话标识和当前名称。将浮层锚定到稳定的行或控件上，而不是选中后即消失的菜单项。在自有内容就绪后将焦点移至编辑字段。                                                                       |
| 编辑       | 使用单个原生输入框及其标题与校验规则。按 Enter 提交，按 Escape 取消，同时保留可见的“保存/取消”控件。                                                                                         |
| 保存       | 先执行校验，再对指针点击与键盘提交共用同一把挂起门控（pending gate）。在附近展示进度，并明确请求进行期间是否允许关闭。                                                                       |
| 失败       | 当该编辑器仍是当前实例时，保留草稿、错误信息与重试路径在同一位置。用户离开后，保留恢复状态，但不要自动重新打开编辑器或抢回焦点。                                                             |
| 成功或取消 | 成功时更新所捕获的会话；取消时丢弃未提交的草稿。仅关闭相匹配的编辑器实例，并在适当时将焦点归还给仍然有效的来源元素。在实例被替换、所在行被移除或组件已销毁后，拦截延迟返回的结果和焦点操作。 |

这是一份需要实现并验证的交互契约，并不意味着单个辅助函数会自动包办每一步。对于浮层方案，先基于可编辑定义构造响应式模型，再将其构建出的元素交给 [`jam.popup`](../utils.zh.md#jampopuptarget-content-option-type)，或使用封装了这些步骤的现有适配器。请阅读[共享浮层的内容、焦点与关闭时机](../JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing)：直接传入定义对象不会构造响应式 Model，`onafterrender` 也不是浮层已可见的就绪信号，且后续的另一次呈现可能会替换掉共享浮层。锚点定位与焦点归还都需要经过键盘和视口检查。

需要紧凑的“保存/取消”按钮时，使用该构建器的 [`options.actions`](../utils.zh.md#jamlyesnodialogprompt-onyes-onno-styles-options) 区域，而不要重新拆装其生成的子节点。让提示区保持全宽，并独立选择横向或纵向排布按钮。对于模态编辑器，请使用[按退场动画精准关闭指定模态框](../utils.zh.md#close-a-specific-modal-after-its-exit-animation)以及定义中的 `onunmount` 钩子，确保清理过程既保留退场动画，又不会误关更新的模态框。

在连接回调之前，请对照[辅助函数输入、模型归属与关闭行为](../utils.zh.md#dialog-and-popup-ownership)。尤其要注意：浮层接收的是显式拥有模型的已构建元素；`renderModal` 接收的是 JAML 定义并由其自行创建模型。请区分“定义本身”与“呈现的生命周期”：

-   对于简短的局部确认，[`jam.popupYesNo`](../utils.zh.md#jampopupyesnotarget-prompt-onyes-onno-option) 会在目标附近展示决策，并在调用回调之前请求关闭浮层。它不会等待异步保存完成。
-   对于确实值得打断用户的即时决策，[`jam.modalYesNo`](../utils.zh.md#jammodalyesnocontainer-prompt-onyes-onno-styles-option) 会展示确认框，在调用所选回调前启动关闭流程，且只结算一次。它不会等待返回的 Promise。请复用消费端运行时的[模态焦点与背景归属者](../utils.zh.md#modal-focus-and-background)，仅在存在已验证缺口时才编写适配器。
-   对于“执行保存、失败时保持打开、成功后关闭”的流程，请将可编辑定义与所选的浮层或模态呈现归属者结合使用。应用负责校验、指针与键盘共用的挂起门控、失败反馈、当前对话框身份校验以及取消策略；呈现归属者继续负责焦点、清理及所需的背景阻断策略。即便回调内部启动了异步保存，托管型辅助函数的关闭时机依然保持不变。
-   对于多步骤编辑器，请分别使用步骤、编辑与进度对应的归属者。未加修饰的 Enter 确认处理器可能会与多行编辑或步骤导航冲突。这类需求正是使用自定义组合的合理依据。

下面这段浮层集成片段假定运行时已初始化、产品规则要求名称非空，且应用已提供包含上述校验、挂起门控与生命周期检查的 `submitRename(model)` 和 `cancelRename(model)`。该片段只构建内容；挂载与保存仍由各自归属者负责。

```javascript
const renameDialog = jaml.yesNoDialog({ type: 'input', cap: 'Name', valueKey: 'draft', rules: { required: true } }, submitRename, cancelRename, ['layout.autoalign'], { yesCap: 'Save', noCap: 'Cancel', actions: {} });
const model = new jam.Model(renameDialog);
model.vars.draft = currentName;
const renameContent = model.build();
```

会话名称属于运行时数据；上面按 key 写入 `vars` 的方式能够原样保留形似绑定器的文本。参见[字面量数据边界](binder.zh.md#runtime-data-and-authored-definitions)。在注册好自有的就绪与清理处理器后，呈现适配器即可用稳定锚点调用 `jam.popup(anchor, renameContent)`。适配器持有该模型，并在其拥有的呈现结束时（包括被替换或归属者销毁）通过 `model.destroy()` 释放它。延迟返回的结果绝不能关闭其他浮层，或把焦点归还到另一个会话上。

输入框负责可编辑名称和标题，构建器负责决策内容，应用负责业务操作与失败反馈，宿主负责呈现。在适配已有呈现辅助函数时，保持这些边界不变，复用其焦点管理与操作行。

## 清晰归属异步操作

<a id="own-asynchronous-operations"></a>

编辑器的呈现生命周期与业务请求的生命周期是分离的。提交前应先捕获受影响的记录与请求标识；即便浮层、表格行或面板已消失，也要让请求归属者存活到结果完成对账为止。编辑器代数（generation）用来保护视图更新与焦点归还，而服务端操作与已提交的变更保持各自的生命周期。

在编写处理器之前，先明确以下状态转换：

| 状态转换                 | 归属与行为                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| 就绪 → 提交中            | 按产品的真实规则执行校验。发送请求前获取一把指针与键盘操作共用的挂起门控；将请求绑定到已捕获的记录。                                 |
| 提交中 → 失败            | 释放挂起门控，以便用户可以主动重试。在当前编辑器中保留草稿与错误提示；用户离开后保留可发现的恢复入口，但不要自动重新打开或抢夺焦点。 |
| 提交中 → 成功            | 对受影响的记录进行对账更新。只有相匹配的当前呈现实例才能关闭自身、更新草稿/基线或归还焦点。                                          |
| 挂起期间取消、替换或销毁 | 要么在所有受支持的关闭路径上禁止关闭，要么解绑当前呈现并保留操作归属者，同时明确声明采用哪一种策略。服务端取消必须以服务端确认为准。 |
| 响应丢失或结果不确定     | 先与后端对账，再将其视作失败或重试可能已提交的操作；仅当接口本身提供幂等契约时才依赖幂等机制。                                       |

将“挂起门控”与“永久结算”区分开：失败的尝试必须允许重试，而已完成的决策或已退役的操作必须拒绝重复执行。可见的禁用态只是视觉反馈，真正执行约束的是共享处理器门控。务必遵循所选辅助函数真实的取消与就绪契约：对于浮层焦点，请在 [`showing`](../JAM-UI/popup.zh.md#helper-content-focus-and-dismissal-timing) 中同时匹配自有的目标与内容，再检查可见性、DOM 连接状态与聚焦资格。

### 为当前加载编写提示文案

<a id="write-captions-for-the-current-load"></a>

当目标运行时提供 `Styles.load.prompts([...])` 时，使用界面语言编写简短提示文案，明确说出用户正在等待的工作或对象。例如对于没有分阶段进度更新的问卷导入，可以使用 `Styles.load.prompts(['Importing survey data…', 'Preparing survey results…'])`。

由于该数组会按定时器循环播放，每条提示在等待过程中的任意时刻都应当合乎语境。当操作能够上报真实阶段时，在对应阶段开始时调用 `element.setLoadingText('Checking spreadsheet columns…')`。`map3d` 则自带其[本地化地形加载提示文案](../JAM-UI/map-3d.zh.md#terrain-loading-and-readiness)。

### 带有真实撤销功能的归档

<a id="archive-with-a-real-undo"></a>

只要后端支持恢复文档及其原有位置，归档就可以作为直接的行内操作。通知组件负责呈现恢复动作，而应用负责归档、恢复以及超时截止时间。请按照[归档与撤销状态流转](../JAM-UI/notify.zh.md#archive-and-undo)处理从发起请求、服务端确认、恢复、失败到过期的全过程。只有在服务端确认归档之后，“撤销”才具备生效资格。

### 确认不可逆的共享变更

<a id="confirm-an-irreversible-shared-change"></a>

当删除多条共享规则时，先捕获它们的标识以及用户审阅过的后果（包括受影响的排队任务）。服务端必须**在执行破坏性操作的同时以原子方式**校验已确认的范围及其版本号或等效前置条件。如果接口无法强制执行该条件，请如实报告缺失的后端契约，而不是声称该确认能防止并发变更。

发生冲突时，应保留决策入口，刷新对象标识与影响后果，并要求用户重新显式确认。当挂起中的呈现被关闭时，仍需保留请求归属者；即使旧视图不再处于当前状态，也应对服务端已接受的结果完成对账。依据所需注意力选择是否采用模态，当失败必须保持决策框打开时，使用[可编辑决策定义](../utils.zh.md#dialog-and-popup-ownership)。

对于持续型编辑器，将草稿所绑定的记录与用户在别处当前查看的记录分开维护。延迟到达的保存结果可以更新其捕获的那条记录，但只有当可见编辑器仍拥有同一份草稿/请求时，才允许更新该编辑器的基线。

## 单个输入元素本身就是一种组合

<a id="one-input-is-already-a-composition"></a>

这个完整示例用于编辑百分比。该元素自身拥有标题、图标、控件、单位与校验规则，`label.atTop` 则改变这些既有部件的排布方式。

```javascript jaml-playground
export default {
    type: 'input-number',
    cap: 'Capacity warning',
    icon: '⚠️',
    value: 80,
    unit: '%',
    rules: { required: true, min: 1, max: 100 },
    styles: ['label.atTop', 'css(width:20rem;max-width:100%)']
};
```

这里无需维护额外的标题标签或单位标签来手动同步。对于“添加工作区”这类操作，同样应先评估[操作归属者](#choose-the-whole-operation-before-its-parts)，再提供一个原生的路径输入元素。仅在需要归组独立职责时使用容器，并守住提交与呈现的边界——给容器加上形似对话框的样式并不等于实现了对话框契约。

关于数值模式下的单位与校验契约，参见 [input](../JAM-UI/input.zh.md)。校验提示默认在失焦（blur）时以浮层反馈形式触发；上下文帮助信息则通过 `help` 配合 [`popup.helper`](../Plugins/popup.zh.md#popuphelper) 提供，而不会隐式生成行内辅助文本或错误提示行。

## 单个文档复用按钮与卡片的原生部件

<a id="one-document-reuses-button-and-card-parts"></a>

“打开此文档”是针对单条记录的操作。原生按钮拥有它的图标、标题和激活行为；打开后呈现的卡片拥有文档页眉和正文，`extra` 插槽承载“保存副本”操作，`interact.closable` 提供原生关闭控件。按钮的原生部件已完整覆盖图标与文件名。

下面这个完整示例展示了一篇预设文本文档。其中的模态框仅用来演示文档与插槽组合；在实际场景中，请依照[交互与呈现方式](#choose-interaction-and-presentation)选择合适表面，不要将其当作所有预览场景的默认做法。将指针悬停在按钮上即可触发“保存副本”，也可以先打开文档，再在卡片页眉中使用同一操作；两条路径都会下载展示的文本。悬停快捷操作只是便捷入口，打开后的卡片依然保留了无需悬停即可触达的可见操作。

```javascript jaml-playground
const report = {
    name: 'Quarterly notes.txt',
    icon: '📄',
    text: 'Quarterly notes\n\nRevenue grew 12%.\nThe next review is scheduled for Monday.'
};
const saveCopy = () => jam.downloadAsFile(report.name, report.text);

function openDocument() {
    jam.renderModal(document.body, {
        type: 'card',
        cap: document.createTextNode(report.name),
        icon: report.icon,
        styles: ['interact.closable', 'css(position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:30rem;max-width:calc(100vw - 2rem))'],
        components: [
            { type: 'button-ghost', cap: 'Save copy', icon: '↓', slot: 'extra', onclick: saveCopy },
            { type: 'label', cap: document.createTextNode(report.text), styles: ['css(white-space:pre-wrap)'] }
        ]
    });
}

export default {
    type: 'button-ghost',
    class: 'document-open',
    cap: document.createTextNode(report.name),
    icon: report.icon,
    onclick: openDocument,
    plugins: [
        Plugins.shortcut({
            selector: '.document-open',
            optionsGetter: () => [{ name: 'Save copy', icon: '↓', onclick: saveCopy }]
        })
    ]
};
```

按钮原生的标题插槽承载文件名，图标插槽承载文档图标；卡片中未指定插槽的标签有意进入正文区，而操作按钮显式进入 `extra`。面对外部名称或内容时，使用[字面量插槽文本](../JAM-UI/JAM-UI.zh.md#slot-content-and-literal-text)；加载外部记录时，使用[运行时数据写入](binder.zh.md#runtime-data-and-authored-definitions)。同时请确认文档中关于字面量 `Text` 节点的运行时要求。

若要以另一种形态呈现同一条记录，保持其数据与操作契约不变，仅调整原生部件、样式或操作位置即可：紧凑列表可使用[悬停快捷操作](../Plugins/shortcut.zh.md#entry-shortcut)；磁贴可直接露出可见操作；预览视图可将操作置于[卡片页眉的 `extra` 插槽](../JAM-UI/card.zh.md#slots)。请结合预期的交互方式以及键盘/触控可达性审慎决定位置。额外的元数据只要契合宿主契约并明确了排布方式，也可以放入受支持的插槽或 `layer` 中。非可激活的文档文本可用标签展示，而更丰富的文件摘要或控件组则需要各自的组合契约。添加控件时，即使它们针对同一份文档，也应遵循[先选归属者再选插槽](#choose-the-owner-before-the-slot)的推理方式。

[`interact.closable`](../Styles/interact.zh.md#entry-interact-closable) 默认会移除可关闭宿主；如果关闭时必须更新状态或请求确认，请提供其回调。[`jam.renderModal`](../utils.zh.md#jamrendermodalcontainer-option-config) 负责模态框的挂载与关闭，示例则显式指定了定位样式。该示例将模态框挂载在文档作用域，因此即使触发按钮被移除，模态框仍会保留直至被关闭。页面或 CC 应使用其自有宿主，或在归属者结束时移除自己打开的模态框。清理逻辑应放在卸载钩子中，因为原生关闭按钮与遮罩层/Escape 关闭属于不同的关闭路径。同时请核实消费端运行时的[模态焦点与背景契约](../utils.zh.md#modal-focus-and-background)，其适用范围及旧版产物限制仍然有效。

## 同一个指标可以有多种呈现方式

<a id="one-metric-can-have-several-presentations"></a>

下面两个指标表达的是同一类业务事实。它们共享的 `childStyles` 配方提供了呈现样式与统计周期标注，每个指标则各自提供指标数据；行内变体改变了原生部件的排布方式。

```javascript jaml-playground
export default {
    type: 'wrapper',
    stylize: 'list',
    styles: ['layout.flex(align:top-left;wrap:wrap;gap:1rem)'],
    childStyles: ['params(stylize:tile)', 'css(width:20rem;max-width:100%;padding:l;gap:s)', 'value.major()', 'cap.main(0.75)', Styles.addChild(() => jame({ type: 'label', cap: 'Last 30 days', slot: 'layer', styles: ['cap.sub(0.75)'] })), 'rule(selector:jam-label;gridRow:3;gridColumn:var(--jam-cap-col) / -1)'],
    components: [
        { type: 'indicator-number', cap: 'Completed orders', icon: '📦', value: 128, unit: 'orders' },
        { type: 'indicator-number', cap: 'Completed orders', icon: '📦', value: 128, unit: 'orders', styles: ['indicator.inline'] }
    ]
};
```

`indicator` 自身已经拥有一套网格布局。新增的标签通过显式的 `layer` 插槽和局部定位规则融入其中；`--jam-cap-col` 会自动跟随原生标题列。`layer` 仅表示一个附加内容插槽，其叠层或背景处理取决于你添加的样式。务必为附加元素指定显式插槽，因为未指定插槽的子元素会落入指标的数值插槽。

`Styles.addChild` 会随配方一起挂载与移除该标注，工厂函数在每次使用时都会创建全新内容。如果附加内容需要响应业务数据变化，请在 JAML 的 `components` 中声明带 `slot: 'layer'` 的子元素并按常规方式绑定；`jame()` 元素工厂不会建立 JAML 模型绑定。你还可以扩展局部配方，将标签（tags）等其他表达元素放入所需的网格单元；添加定位规则时请核对所选的布局变体。

JAML 的组合词汇表涵盖元素类型、参数与插槽、语义角色、有序样式/插件以及绑定器。样式既能排布部件，也能添加内容并附着行为。重复的视觉呈现应复用样式，重复的业务组合则应封装为 CC 或构建器。参见 [indicator](../JAM-UI/indicator.zh.md)、[指标样式](../Styles/indicator-style.zh.md)与[样式归属与组合](../Styles/styles.zh.md#style-ownership-and-composition)。

## 组合独立的业务模块

<a id="compose-independent-business-modules"></a>

CC 可以将单一业务意图与数据契约打包在一起。页面只需传入数据并连接状态，而无需重建模块内部结构。这让独立编写的模块能够轻松拼装并排展示，包括由智能体挑选或组合而成的模块。

在下面的示例中，同一个 CC 消费一条指标记录和当前选中的统计周期。其内部 prop 名称与调用方的变量名完全解耦；两个实例接收不同的记录，并监听同一个发布的周期状态。

```javascript jaml-playground
jaml.register('periodMetric', {
    type: 'indicator-number',
    props: { metricRecord: null, selectedPeriod: 'month' },
    cap: '{{metricRecord.caption}}',
    icon: '{{metricRecord.icon}}',
    value: '{{metricRecord.values[selectedPeriod]}}',
    unit: '{{metricRecord.unit}}',
    styles: ['indicator.vertical', 'value.major()', 'css(padding:l;min-width:12rem)']
});

export default {
    type: 'container',
    styles: ['layout.flex(direction:column;gap:1rem)'],
    vars: {
        reportPeriod: 'month',
        revenue: { caption: 'Revenue', icon: '💰', unit: 'USD', values: { week: 12000, month: 48000 } },
        orders: { caption: 'Completed orders', icon: '📦', unit: 'orders', values: { week: 120, month: 480 } }
    },
    components: [
        {
            type: 'buttongroup-radio',
            valueKey: 'reportPeriod',
            data: [
                { name: 'Week', value: 'week' },
                { name: 'Month', value: 'month' }
            ]
        },
        {
            type: 'wrapper',
            stylize: 'list',
            styles: ['layout.flex(wrap:wrap;gap:1rem)'],
            components: [
                { type: 'periodMetric', props: { metricRecord: '{{revenue}}', selectedPeriod: '{{reportPeriod}}' } },
                { type: 'periodMetric', props: { metricRecord: '{{orders}}', selectedPeriod: '{{reportPeriod}}' } }
            ]
        }
    ]
};
```

按钮组自身拥有选中态，无需额外叠加 `check.*` 样式就会清晰标出选中项。它发布 `reportPeriod`，各指标则消费自己的 `selectedPeriod` prop。每个指标只依赖已发布的值；第三个消费者只需绑定到同一个发布值即可接入。这就是通过状态关系实现的控制反转。

外层容器负责排布选择器与指标集合，包裹器负责排布彼此独立的模块——这些都是有意义的职责。各指标仍保留自己的标题、图标、数值和单位，而无需页面替它们拼装这些部件。有关可写记录与实例归属，参见 [CC 属性与响应式别名](component.zh.md#props-as-reactive-aliases)；嵌套编辑还有额外的共享要求。

## 让数据归属与业务意图对齐

<a id="align-data-ownership-with-the-business-purpose"></a>

职责聚焦的后端接口往往与 UI 所代表的业务单元一一对应。让渲染模块声明自己所需的数据以及要展示的投影视图，将请求配置、刷新机制与生命周期保留在恰当的归属者身上，并逐一核对接口实际返回的载荷结构是否匹配每个元素。

**“谁渲染，谁获取”描述的是模块数据需求的归属。** 私有渲染器可以自行拉取数据；当多个消费者需要同一份逻辑共享数据集时，优先使用虚拟的 `data` 组件负责拉取并发布一个键名，由各消费者独立渲染该共享值。

下面这个可运行示例通过 data URL 拉取一小段内嵌 JSON 数据集，因此无需后端服务。`data` 组件发布获取到的记录，表格和计数指标则以不同形式消费同一份数据集。

```javascript jaml-playground
const shipmentUrl =
    'data:application/json,' +
    encodeURIComponent(
        JSON.stringify([
            { order: 'A-101', destination: 'Osaka' },
            { order: 'A-102', destination: 'Taipei' }
        ])
    );

export default {
    type: 'container',
    styles: ['layout.flex(direction:column;gap:1rem)'],
    vars: { shipments: [] },
    components: [
        { type: 'data', valueUrl: shipmentUrl, valueKey: 'shipments' },
        { type: 'indicator-number', cap: 'Shipments in batch', value: jaml.var('shipments', (rows) => rows.length), unit: 'orders' },
        { type: 'table', dataWatcher: 'shipments' }
    ]
};
```

面对远程数组接口时，将 data URL 替换为对应端点的请求配置即可。完整的接口前提条件、刷新与投影示例请参阅[私有运行时数据与共享数据](state-and-data.zh.md#private-runtime-data)。`dataWatcher` 面向支持选项数据的消费元素并会自动归一化为数组；如上所示，指标应显式订阅数据集并派生数值。该转换函数监听的是整个数组的替换，而不仅仅是某个嵌套路径的变化。

请求去重属于底层的效率优化机制，数据集归属应独立于该机制进行决策。请将[请求共享与缓存限制](state-and-data.zh.md#request-sharing-and-cache-limits)纳入请求策略之中。直接事件驱动控制、私有拉取器与共享数据归属者依然都是受支持的方案。

## 既评审语法，也评审设计推理

<a id="review-the-reasoning-as-well-as-the-syntax"></a>

在搭建新的组件树之前以及评审实现代码时，请按以下清单复核一遍：

1. **明确操作意图与保留要求。** 确立用户要做什么或了解什么、数据/状态的归属者，以及相关的挂起、失败、键盘、焦点与清理行为。对照[交互与呈现方式](#choose-interaction-and-presentation)：在比较具体 API 之前，位置、所需注意力与返回路径必须与任务相匹配。
2. **对比完整的原生候选方案。** 既检查匹配的构建器、CC 或行为归属者，也检查其中的元素部件。在采纳或放弃之前先阅读其契约，并记录最终选定的归属者以及剩余需要自建的具体缺口。
3. **穿透辅助函数追踪组合结构。** 检查应用构建器/CC 以及共享模态框、字段、设置行或通知辅助函数实际返回的 JAML 定义。简短的调用点背后可能依然藏着重复的容器/标签拼装。渲染后的 DOM 可以帮助定位问题，但编排结构应依据定义本身来评判。
4. **同时排查重复部件与过载宿主。** 对每一个包裹器、标签与插槽附加项，明确其职责并与所选[归属者的契约](#choose-the-owner-before-the-slot)比对。复用本就属于输入框或指标的部件，保留独立的说明文案、分组、布局与集成边界；同时检查每个呈现者是否只承担自身应有的职责。
5. **核验最终交付的行为。** 将交付的交互、呈现和归属者与初始设计逐项比对。从真实触发点走到操作完成与返回原处，审视是否存在多余移动、不必要阻断或重复确认。演练所承诺的全部状态、真实控件与宿主生命周期，包括[挂起、重试、离开与并发变更](#own-asynchronous-operations)；若声称可复用，还需验证另一种呈现方式或独立实例。报告已检查的范围以及尚未验证的行为。

下表列出的是值得重点审视的候选模式，而非一概判错的结论：

| 编写模式                             | 对照原生方案                                   | 保留自定义组合的合理理由                           |
| ------------------------------------ | ---------------------------------------------- | -------------------------------------------------- |
| 在通用输入包裹器旁另放标题标签       | 原生输入框的 `cap`、`icon`、控件与受支持的单位 | 独立的说明性内容或一组彼此区分的字段               |
| 用多个标签共同表示同一个数值         | 指标部件、插槽/层（layer）与指标样式           | 独立文档或各自具备独立操作的内容                   |
| 重复拼装提示区、分隔线和取消/确认行  | 可编辑确认构建器与相匹配的呈现归属者           | 步骤或编辑器契约与默认决策行为不兼容               |
| 为纯文本通知包裹自定义内容           | 纯文本通知 API                                 | 确实包含交互性或结构化内容，并已权衡文档说明的取舍 |
| 多个按钮配手动选中状态与事件处理器   | 原生选择组及其状态契约                         | 彼此独立的命令，或选择组未实现的协同交互           |
| 仅为了外观而添加的包裹器             | 归属者的样式角色、样式/插件与受支持的插槽      | 真实的布局、滚动、生命周期或外部宿主边界           |
| 在文件名标签上挂载元数据、缩放和下载 | 由参与归属者共同组成的有意义分组或模块         | 拥有完整操作契约（而不仅是标题）的显式模块         |

一条有价值的评审意见应当指出位置、意图、当前归属者、原生候选方案、已覆盖的契约、剩余缺口以及保留检查项。职责合理的容器是正确的选择，而语法合法的组件树同样需要接受“是否存在重复部件”和“呈现者是否过载”的评审。
