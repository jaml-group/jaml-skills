# 运行与测试 JAML

[English](running-and-testing.md)

在编写页面之前，请先选定运行环境。Agent 技能用于教授编写方法并附带 Wiki 参考资料，而 Jam-UI 运行时负责执行应用。安装该技能并不会安装 Jam-UI 运行时，也不会配置 MCP 服务器。

## 选择起点

<a id="choose-a-starting-point"></a>

| 起点                         | 配置归属方                                       | 下一步                                                                                         |
| ---------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 现有 JAML 应用               | 该应用的 README 与所选运行时                     | 运行其文档记录的构建/服务命令，然后测试受影响的路由。若可用，配合 MCP copilot 使用。           |
| 已打包的 JAML Playground MCP | 所安装包的 README 与当前 MCP schema              | 配置 serve 模式、检查兼容性，然后启动或复用 playground。无需检出框架源码。                     |
| Jam-UI 框架源码检出          | 该检出仓库的 README 中 **Build & Test** 章节     | 配置经核验的 `@jam/skills` 源码链接，构建/启动开发服务器，并使用其真实 Playground/testground。 |
| 本 Wiki/技能仓库             | jaml-skills README 中 **Check and package** 章节 | 校验并打包技能；使用单独的兼容运行时验证示例。                                                 |

独立的 JAML 对象无需编译，但其宿主应用可能仍需针对 JavaScript 模块、依赖与静态资源执行构建。请在拥有这些构建产物的仓库中运行对应命令。

## 构建框架时链接 Wiki

<a id="link-the-wiki-when-building-the-framework"></a>

从源码构建框架时，`node_modules/@jam/skills` 必须是通过 npm link 指向所选 jaml-skills 检出目录的链接。先在文档检出目录执行 `npm link` 完成注册，预览依赖变更后，再在框架检出目录运行 `npm link @jam/skills --no-save`。关于依赖安装、链接解析器、现有目录树修复及准确构建命令，请遵循框架 README 的说明。

请确认解析后的路径指向预期的检出目录，其 `wiki/index.md` 与 `compatibility.json` 存在，且框架基线与当前构建所选版本一致。切换 Node/npm 版本或重新安装依赖后，请重复此项检查。修复过程中应保留现有改动及其他无关包的链接。Agent 技能目录的软链接并不能满足此项构建依赖。

消费方会在构建期间将链接的 Wiki 复制到其输出产物中。编辑 Wiki 页面后，只需触发下一次消费方构建，无需重新打包技能归档。已发布的 Playground/MCP 产物内置了对应的 Wiki 资源，不依赖你的本地链接。这也是当前源码页面与旧版服务页面可能存在差异的原因。

## 使用已打包的 MCP 运行

<a id="run-with-a-packaged-mcp"></a>

请参照已安装包的 README，在客户端的 MCP 设置中配置 `jaml-playground-mcp`。默认的 serve 模式由其自行托管一个 playground；`copilot` 模式则连接到已在运行的应用。安装 Agent 技能并不会自动注册上述任一服务器。除非明确需要远程访问并经过评审，否则请将本地开发控制服务保持在回环地址（loopback）上。

在对话中首次使用 MCP 之前，请先阅读已安装的 `jaml` 技能，并运行只读 CLI 命令：

```sh
jaml-playground-mcp skill-info --json
```

将输出的 `framework.version` 与已安装技能的 `version.json` → `framework.version` 进行比对。非空且一致的基线视为通过。技能自身的独立发布版本号仅供参考。基线不一致或缺失时需要进行兼容性审查；安装了最新版技能并不能证明版本匹配。在执行任何经授权的更新之前，请保留已安装的本地修正。

使用 playground 时：

1. 使用当前工具 schema 启动或复用 playground 及其文档规定的浏览器归属实例。
2. 如果其中已有用户内容，在修改之前先读取 `getjaml`。使用 `setjaml` 提交完整示例，并遵循服务端的渲染契约。
3. 验证新的渲染结果。`browserSync` 成功仅确认命令已被接收，并不代表渲染已完成。

对于现有应用，使用 copilot 的 `open_page` 与 `wait_ready`。要求 `jamReady:true` 且 `agentReady:true`，并在交互前检查返回的任何 `error`。源码或路由变更后，需重新验证受影响的页面。

超时并不会取消已排队的浏览器变更操作。重新提交前请先读取当前状态。检查改动时应使用新的 body/选择器/JID 作用域；沿用旧缓存的匹配定位器不能证明新渲染已完成。

## 验证结果

<a id="verify-the-result"></a>

首次冒烟测试可使用完整的 [Local activity 示例](building-ui.zh.md#a-small-composable-slice)。它组合了原生卡片、指标器、状态标签和操作按钮。在 Wiki 查看器中可直接运行其 playground 代码块；在编辑器或 MCP playground 中，提交完整的导出对象。框架源码检出还提供其 README 中记录的真实 testground 路由。

检查以下可观测序列：

1. **挂载：** 卡片可见且尺寸非零；指标初始为 **0**，状态为 **Ready**。在框架 testground 中，需验证测试夹具挂载于 `#result` 之下。
2. **交互：** 点击 **Record a press**，观察到变为 **1 / Recorded**。将焦点移至该按钮并通过键盘触发，计数应再次递增。
3. **检查：** 查看截图、相关换行/重叠情况、控制台报错以及失败的资源请求。若模块返回了错误的 content type，请读取失败的响应体。
4. **重置：** 重新加载场景并确认回到 **0 / Ready**。此示例管理的是本地状态，不预期持久化。

针对实际功能，应演练其有意义的业务行为：表单的校验与提交、确认框的确认与取消路径、指标的数据刷新，或自有订阅的重新挂载与清理。在添加新结构之前，优先使用元素原生的标题（caption）、图标（icon）、值（value）、单位（unit）和命名插槽。参见[用 JAML 思维设计](JAML/purpose-and-composition.zh.md)与[选择原生能力](choosing-native-capabilities.zh.md)。

在报告中区分不同类型的证据：静态解析/注册表校验、资源/打包检查以及实时交互检查各自证明的结论不同。记录所测试的运行时、路由/场景、预期与实测结果，以及任何遗留失败项。构建完成后，应在运行中的页面上确认渲染和交互效果。

## 如果页面无法加载

<a id="if-the-page-does-not-load"></a>

-   **源码构建失败：** 先检查所需的 Node 版本和 Wiki 链接，再查看第一条构建错误。打包失败后，开发监听进程可能仍在继续监听端口。
-   **模块请求返回了 HTML：** 检查请求的 URL、响应体/类型、选用的服务器以及实际输出文件。缺失的模块或过期构建产物可能被 HTML 回退掩盖；仅凭 MIME 错误无法判断缺失了哪个依赖。
-   **Wiki 与源码不一致：** 检查链接的检出目录以及该端口所服务的构建产物，然后重新构建消费方资源。安装 Agent 技能不会刷新正在运行的 Wiki。
-   **MCP 报告就绪但示例未出现：** 检查报错和当前 DOM/状态；应直接验证新渲染结果，不要把命令确认当作渲染完成。
-   **静态校验通过但 UI 异常：** 检查几何布局、资源加载和原生归属/生命周期。应修复实际观察到的故障，而不是削弱校验或添加无关的框架覆写。
