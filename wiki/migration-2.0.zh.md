# 迁移至 JAML 2.0

[English](migration-2.0.md)

JAML 2.0 扩展了原生布局、预览、流式渲染、响应式生命周期与编写支持能力。升级时请重新构建运行时，并配合使用版本匹配的语言服务器、MCP 及编辑器扩展产物；开发分支名称本身并不能标识一套兼容的构建产物。

-   分类框架事件现改用局部订阅。对于 `pannzoom`、生命周期以及命名插槽变更等通知，请将原生监听器与祖先节点捕获替换为触发元素上的 JAML 事件处理器、`.on`/`.off` 或 `jam.bindEvent`/`jam.unbindEvent`。原生浏览器事件保留原有行为；参见[事件订阅](JAM-UI/JAM-UI.zh.md#framework-event-subscriptions)。
-   运行时样式/插件描述符不再持有编写说明文案。请使用目录/检视桥接接口，而不要直接从运行时构建器读取 `.desc`。
-   框架自有的自定义 DOM 属性统一使用 `jam-` 前缀。请检查查询旧版内部标记的集成代码，优先使用公开属性/事件而非实现层内部标记。调用方自定义属性与第三方契约仍保持独立。
-   工作区注册表发现默认遵循 gitignore 规则。若有意纳入被忽略的文件，请显式配置 `respectGitignore`；`registryExclude` 仍以叠加方式生效。
-   模态呈现默认根据宿主宽度在对话框与底部抽屉之间自适应切换。当集成场景明确要求对话框形态时，请设置 `presentation: 'dialog'`。常驻抽屉与模态抽屉具有不同的关闭生命周期；参见[自适应模态呈现](utils.zh.md#adaptive-modal-presentation)。
-   未声明的样式/插件参数默认予以接受；显式设置 `allowUnknown: false` 仍可选择关闭此行为。已声明字段的校验与未知能力诊断继续生效。
-   `PostMessenger`（包括全局 `mayo`）现默认使用 `messageConfig.format: 'structured'`（原生 `postMessage` Structured Clone，兼容 CSP，无需表达式求值或异或编码），`WebSocketMessenger` 默认使用 `format: 'json'`。现有项目若需与仍采用旧版字符串格式的早期 Jam-UI 窗口/对端桥接，或依赖不可克隆的字面载荷，必须显式传入 `messageConfig: { format: 'legacy' }`（未指定 `format` 但传入自定义 `encode`/`decode` 时仍自动推断为 `'legacy'`）。独立 `PostMessenger` 实例还支持 `allowedOrigins`、`allowedSources`、`responderTopics`、`BridgeOptions` 重试以及 `request`/`respond` RPC；参见[绑定器与消息通信](JAML/binder.zh.md#brokers)。

## 自定义组件移除覆写

<a id="custom-component-removal-overrides"></a>

循环协调（loop reconciliation）现调用 `removeComponent` 所支持的数字索引重载，而不再传入子对象本身。自定义覆写必须继续支持数字、字符串和组件对象这几种参数，并保持常规的单个子项销毁与刷新行为。按数字索引移除会精准作用于当前槽位；当外部修改子数组导致存在重复或深相等条目时，不再隐含按“首个相等对象”移除的语义。普通按对象/引用移除则保持原有行为。此变更并未为可重入的列表修改引入事务隔离。

## 集成限制

<a id="integration-limits"></a>

网格（grid）尺寸调整需要受支持的显式轨道与定位、水平 LTR 布局以及有界行高；不受支持或存在歧义的布局不会变为可交互调整尺寸。参见 [grid](Styles/common/grid.zh.md)。

预览资源的生命周期归属于其预览会话。对于内容已更新或已撤销的资源，请使用变更后的版本号（revision）或显式失效机制。对于响应式的计算对象资源，请将描述符物化到数据中并使用字符串路径别名；来自 `jaml.var` 的计算对象属性可能会以原始绑定器的形式传递到后代。参见[文件预览定义](JAML/drawer-and-previewer.zh.md#file-preview-definitions)。

滚动准备与导航保留各自的取消边界和归属边界。应用层历史记录加载、选中态权威以及用户意图取消不会转移给几何辅助工具。参见[工具 API](utils.zh.md)。
