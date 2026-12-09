# 静态校验

[English](validation.md)

共享的 JAML 语言校验器是一项可选的机械式检查工具。当对语法、元素/参数契约或绑定写法不确定时可以使用它；若回复内容熟悉且使用完整准确的现行契约，则无需例行调用该工具。明确要求的校验与项目规定的必选检查仍然适用。该校验器仅解析编写的源码，不会执行代码，也不会启动浏览器。JSON、JavaScript 模块和显式 JAMLL 记录共用同一套元素、绑定、样式/插件及参数诊断规则。

请先确定回复策略并明确所需的业务输入。校验结果无法判断 UI 是否有用，也无法补齐缺失的业务事实。请将[任务输入](JAML/conversational-ui.zh.md#check-the-tasks-inputs)与 API 探索分开处理，仅检索用于解释诊断信息或回答未决问题所需的契约。

## 选择格式

<a id="select-the-format"></a>

使用 `validate_jaml` MCP 工具时，传入原始源码及其格式：

```json
{
    "format": "jamll",
    "source": "{ type: 'container', vars: { count: 3 } }\n  { type: 'indicator', cap: 'Count', value: '{{count}}' }"
}
```

`.jamll` 文件名同样会选择 JAMLL 格式。每条元素记录必须是单个物理行上的完整表达式。缩进用于提供子项与[数据行](Plugins/markdown.zh.md#jamll-data-lines)，而内联 `components` 会保留原有顺序并排在缩进追加项之前。数据行按字面 JSON 解析。JAMLL 输入中不要包含 Markdown 代码围栏或 `export default`。在未指定格式时，以花括号开头的源码按 JSON 处理，否则按 JavaScript 处理；绝不会从这种有歧义的前缀推断为 JAMLL。

## 不使用 MCP 运行

<a id="run-without-mcp"></a>

`jaml` 技能内置了轻量级 Node 启动器 `scripts/validate.mjs`。请从已安装的技能目录解析该路径。它会在当前项目或技能所在目录旁查找已安装的 `@jam/jaml-language-core`，或随 `@jam/jaml-playground-mcp` 打包的 language core。它不会下载任何包，也不包含第二套校验器。请使用暴露了结构化 `validate` 命令的兼容安装；缺少该命令或版本过旧属于工具/环境限制，不能视作校验通过。

```sh
node /path/to/installed/jaml/scripts/validate.mjs reply.jamll
node /path/to/installed/jaml/scripts/validate.mjs - --format jamll --strict
```

第二条命令从标准输入读取源码。安装了 language-core 时，`jaml-lsp validate` 接受相同的参数。`--max-diagnostics N` 用于限制返回的诊断条数（默认 200，上限 500）。输入大小上限为 8 MiB。单次命令会输出 JSON：识别成功且无错误时退出码为 0，存在错误或未能识别时退出码为 1；命令/环境失败则返回非零退出码。退出码为 0 时仍可能伴随警告和未检查表达式。

如需重复校验，可保持一个 `validate --jsonl` 进程常驻。每行标准输入为一个 JSON 请求，包含 `source` 以及可选的 `format`、`fileName`、`strict` 和 `maxDiagnostics`；每行标准输出为对应结果，若请求无效则返回 `error` 对象。`source` 中的换行符需进行 JSON 转义。该模式在多次请求间共享语言元数据，同时会刷新项目配置和注册信息。反复启动单次进程则会重复支付启动开销。

## 解读结果

<a id="interpret-results"></a>

-   `recognized` 用于区分合法识别的 JAML 与未识别输入。未识别不等于通过。
-   `valid` 表示已识别且没有静态**错误**（error）。请同时阅读 `counts`、`diagnostics`、`configError` 和 `truncated`；警告同样需要做出判断。
-   每条诊断均包含错误码、严重级别以及基于 0 的源码区间。报告未知类型时，可能是项目上下文中缺少某项运行时注册；应先核实其真实契约，而不是凭空捏造替代项。
-   `coverage.unchecked` 标出无法完整检查契约的 JAMLL 表达式或结构，包括动态记录和构建器输出。其中已知部分仍可能产生诊断。该列表为空并不证明运行时正确；它并非对 JavaScript 行为的穷尽审计。

请修复具体且受支持的诊断问题，并对修改后的源码重新校验。仅当缺失事实或疑似遇到分析器限制时，才去查阅对应的归属参考文档。静态校验无法证明所选能力符合用户意图、回调/生命周期正常工作、外部资源存在、图表文字不溢出，或数据与文案准确无误。构建器可能支持静态覆写检查，但其参数和返回定义仍可能部分处于未检查状态。运行时与视觉方面的结论仍需各自独立的证据支撑。
