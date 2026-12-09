# 可选终端表面

[English](terminal-surface.md)

`@jam/terminal-surface` 在原生 JAML 容器中承载非 React 的 xterm 终端模拟器。当需要支持 ANSI 解析、光标移动与终端输入的交互式终端屏幕时，请选择此扩展，并在屏幕周围使用原生 JAML 按钮、标签与布局。代码编辑器或 Markdown 渲染器无法替代终端。

这是一个单独交付的开发扩展，并非内置元素，也不附属于核心框架版本承诺。使用前需先加载其 JavaScript 模块与 xterm 样式表。经过验证的引擎组合为 xterm 6.0.0 与 addon-fit 0.11.0。加载该扩展本身不会创建进程，也不会建立传输连接。

## 归属权

<a id="ownership"></a>

终端表面负责管理其模拟器、有序解析任务、本地几何尺寸与监听器。应用则负责进程/会话标识、传输层、渲染确认、输入发送权限、保留策略、剪贴板操作以及进程关闭。挂载 JAML 容器仅创建一个禁用输入的屏幕。

在显式连接型应用中，选中终端时可以仅展示元数据，而不创建或挂载传输视图。通过显式的 Connect 操作获取控制权。只要该连接仍处于授权状态，就必须转发全部文本 `onData` 事件，包括模拟器协议回复；普通的失焦（blur）不得抑制这些回复。断开连接、失去控制权、传输中断、页面导航和隐藏视图都可能撤销该意图，在保留进程的同时解绑传输层。重连与关闭进程属于各自独立的应用操作。切勿仅凭焦点状态或保留的可写标志来推断输入权限。

断开连接后保留的屏幕会处于陈旧状态。如果宿主（Host）或其他已连接的控制器都没有响应终端查询，程序在断开期间可能会等待或超时。保持进程存活并不保证其能够继续推进。

## 创建与注册

<a id="creation-and-registration"></a>

该模块导出 `createTerminalSurface(host, options)` 与 `registerTerminalSurface(jam)`。前者在可测量的宿主容器中创建命令式表面；后者在 `Plugins` 中注册 `terminalSurface` 插件。在构造使用该插件的 JAML 选项前必须先完成注册。每个宿主容器只应保留一个表面所有者。

选项/插件参数如下：

| 参数                           | 含义                                                             |
| ------------------------------ | ---------------------------------------------------------------- |
| `label`                        | 供无障碍访问的终端标签；默认 `Terminal`。                        |
| `scrollback`                   | 模拟器保留的历史行数；默认 `1000`。请传入应用的实际限制。        |
| `theme`                        | 已解析的 xterm 主题颜色值，而非令牌名称或未解析的 CSS 变量。     |
| `onData(data)`                 | 输入启用时的出站文本，包括协议回复。它不区分用户键入与终端响应。 |
| `onSelectionChange(selection)` | 引擎报告选区变化后的当前选中文本。                               |
| `onReady(surface)`             | 新挂载表面就绪时的插件回调。重复挂载会创建彼此独立的表面实例。   |
| `onDispose(surface)`           | 标识已释放表面的插件回调。请按实例身份清除引用。                 |

插件负责挂载/卸载/销毁时的清理；直接调用者必须自行调用 `dispose()`。所有回调均为同步执行。`onData` 或 `onSelectionChange` 抛出的错误会通过浏览器错误通道上报，不会中断解析；`onReady` 失败时只会清理其自身对应的表面，而不会销毁更新的替代表面。移除容器绝不意味着关闭进程。外部数据应直接传入表面方法，切勿将其插值到 JAML 定义或可执行代码中。

以下集成片段需要已加载核心运行时、该可选 ESM 模块及其样式表，以及供模型挂载的 `host`。应用需从自身交付的资源中解析模块 URL。该片段有意仅创建终端屏幕：

```javascript
const { registerTerminalSurface } = await import(terminalSurfaceModuleUrl);
registerTerminalSurface(jam);

let currentSurface;
const model = new jam.Model({
    type: 'container',
    styles: ['css(display:block;width:100%;height:20rem)'],
    plugins: [
        Plugins.terminalSurface({
            label: 'Terminal screen',
            scrollback: 1000,
            onReady(surface) {
                currentSurface = surface;
            },
            onDispose(surface) {
                if (currentSurface === surface) {
                    currentSurface = undefined;
                }
            }
        })
    ]
});
model.render(host);
// After the plugin's onReady callback, the application can supply a snapshot.
// model.destroy() releases the screen; the transport/process has its own owner.
```

## 表面操作

<a id="surface-operations"></a>

| 方法                                    | 契约                                                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `replaceSnapshot({ data, cols, rows })` | 取代更早的公开操作，等待已在执行中的解析任务完成，按给定几何尺寸重置并解析替换屏幕内容。                |
| `write(data)`                           | 按顺序解析文本输出。数据为终端输出，而非 HTML 或可执行 JAML。                                           |
| `cancelPending()`                       | 取消未完成的操作结果；已在执行中的解析无法撤回。请使用新快照建立替换内容，或调用 `dispose` 放弃模拟器。 |
| `setInputEnabled(enabled)`              | 门控所有出站文本。初始为禁用；禁用时同时失焦。启用时不会自动聚焦。                                      |
| `focus()` / `blur()`                    | 独立于输入权限和传输归属权控制键盘焦点；禁用的屏幕仍可获得焦点。                                        |
| `getSelection()`                        | 返回选中文本供应用自有的复制操作使用。不会写入剪贴板。                                                  |
| `measure()`                             | 为当前测量视口提议尺寸，或返回 `undefined`；不会调整大小，也不会联系宿主（Host）。                      |
| `getDimensions()`                       | 读取当前模拟器的行列尺寸。                                                                              |
| `resize({ cols, rows })`                | 将显式本地尺寸调整排在解析任务之后执行；不会调整 PTY 尺寸。                                             |
| `setTheme(theme)`                       | 按顺序通过引擎受支持的主题 API 应用已解析颜色。                                                         |
| `dispose()`                             | 禁用输入，将待定操作以已释放状态结算，并释放自有资源。                                                  |

`replaceSnapshot`、`write`、`resize` 和 `setTheme` 均返回 Promise，兑现为 `{ status: 'completed' }` 或 `{ status: 'cancelled', reason: 'superseded' | 'cancelled' | 'disposed' }`。无效输入与引擎故障会导致拒绝。完成的写入表示解析器已完成处理，而非浏览器已完成绘制或宿主（Host）已确认接收。已取消的结果不得用于确认新的传输帧。请在完成回调周围维护应用的代际/身份校验，仅确认仍然处于当前状态的精确修订。取消不承诺抹除已经解析的字节，也不会解除卡死的解析屏障。后续操作会等待真实的解析回调；若引擎停止推进，请销毁并创建新的表面。单独取消操作不会禁用输入。

请在快照按其权威尺寸完成后再执行适配（fit）。应用需将测量尺寸钳制到宿主（Host）限制范围内，应用本地尺寸调整，并且仅为可见且可写的所有者发送 PTY 尺寸调整。断开连接的屏幕与只读观察者不得驱动 PTY 几何尺寸。该表面不会自动安装尺寸或主题观察器；由应用提供这些更新并负责释放其观察器。

## 主题、终端协议与限制

<a id="theme-terminal-protocols-and-limits"></a>

请在使用点从应用当前激活的主题解析前景/背景、光标与选区颜色。该表面不会导入调色板，也不会订阅全局主题状态。主题或色板变更后，需重新传入新的已解析颜色值。

xterm 仍是唯一的 ANSI/OSC 解析器。更改主题会建立新的默认颜色，并可能覆盖程序设置的调色板覆写；请勿假设程序覆写会在主题更新后继续保留。OSC 重置行为遵循引擎的当前默认值。屏幕快照不保证恢复所有终端程序调色板或仅存在于浏览器中的状态。

该扩展不添加任何 OSC 剪贴板操作或受信任的标题标记。OSC 8 链接激活使用惰性的受支持引擎处理器，因此不会弹出提示或触发导航；也不会加载自动链接检测插件。终端字符串依然代表终端控制输入：这里并非进程的隔离边界。剪贴板与导航策略归应用所有。

`setInputEnabled(false)` 会同时抑制模拟器生成的协议回复与用户输入。在已授权且启用的情况下，即使终端失焦，文本 `onData` 仍保持活跃。旧版二进制鼠标报告不会作为文本转发；现有的文本回调并非二进制传输 API。

在合适场景下，请使用引擎的选区行为并配合显式的原生复制操作。请保留 shell 的 Ctrl+C 行为。输入法（IME）、粘贴、平台快捷键、键盘退出、辅助技术以及全屏程序交互均需要应用级验收；模拟输入检查并不能证明操作系统层面的 IME 兼容性。在页面导航前请禁用输入并使旧连接失效。禁用输入并不承诺清空正在进行的 IME 组合输入；跨连接切换并放弃组合输入时，请销毁并重新创建表面，而不是立即重新启用旧模拟器。该扩展的原生浏览器检查不隐含对真实 PTY、多客户端、跨浏览器或大输出量性能的保证。
