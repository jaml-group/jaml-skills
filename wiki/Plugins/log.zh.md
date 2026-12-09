# LimeLog — 日志工具

[English](log.md)

`LimeLog` 封装了 `console.*` 方法，为日志添加带时间戳和级别的前缀。浏览器单例 `lime` 还支持以颜色字符串作为方法名，用于输出带颜色背景的调试日志。可通过 `jam.LimeLog` 访问该类，或从 `@jam/jam-ui` 导入。

## 日志级别

<a id="log-levels"></a>

日志级别定义在 `LimeLog.LEVEL` 上。它们用于标记消息并配置调试行为，而不是普通日志方法的输出过滤阈值。

| 级别   | `value` | 名称     |
| ------ | ------- | -------- |
| PROMPT | `0`     | `PROMPT` |
| DEBUG  | `1`     | `DEBUG`  |
| TRACE  | `2`     | `TRACE`  |
| INFO   | `2`     | `INFO`   |
| WARN   | `3`     | `WARN`   |
| ERROR  | `4`     | `ERROR`  |

无论 `logLevel` 为何值，普通的 `log`、`info`、`warn`、`error`、`debug` 和 `trace` 调用都会照常派发；浏览器控制台可能会应用其自身的过滤设置。`debugMode` 会启用 `unreachable` 中的调试器断点，并在开发模式下共同启用 `prompt`。关闭调试模式时，`unreachable` 仍会输出一条错误日志，且本身不会抛出异常。

## 全局 API：`lime.*`

<a id="global-api-lime"></a>

| 方法 / 属性            | 类型 / 签名                | 说明                                                                           |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| `lime.log(...args)`    | `(...args: any[]) => void` | 以 INFO 级别输出带时间戳前缀的日志。                                           |
| `lime.info(...args)`   | `(...args: any[]) => void` | 以 INFO 级别输出日志。                                                         |
| `lime.warn(...args)`   | `(...args: any[]) => void` | 以 WARN 级别输出日志。                                                         |
| `lime.error(...args)`  | `(...args: any[]) => void` | 以 ERROR 级别输出日志。                                                        |
| `lime.debug(...args)`  | `(...args: any[]) => void` | 以 DEBUG 级别输出日志。                                                        |
| `lime.trace(...args)`  | `(...args: any[]) => void` | 以 TRACE 级别输出日志。                                                        |
| `lime.prompt(...args)` | `(...args: any[]) => void` | 以 PROMPT 级别输出日志；除非处于 `debugMode && development` 模式，否则无操作。 |
| `lime.print(...args)`  | `(...args: any[]) => void` | 无前缀的纯 `console.log`。                                                     |
| `lime.unreachable()`   | `(...args: any[]) => void` | 在调试模式下触发 `debugger`，随后以 ERROR 级别输出日志。                       |

## 静态配置

<a id="static-configuration"></a>

| 属性                | 类型              | 说明                                                                   |
| ------------------- | ----------------- | ---------------------------------------------------------------------- |
| `LimeLog.logLevel`  | `number \| Level` | 获取当前 `Level`；可设置为 `Level` 或精确数值。未知数值会回退到 INFO。 |
| `LimeLog.debugMode` | `boolean`         | 便捷 getter/setter。将级别设为 `DEBUG`（`true`）或 `INFO`（`false`）。 |

## 基于颜色的代理行为

<a id="color-based-proxy-behavior"></a>

有效的颜色字符串可用来选择彩色背景徽章。此类调用会使用带 PROMPT 标签的 `console.debug`，不受 `lime.prompt` 门控限制：

```js
lime['hsl(120 61% 50%)']('Server started on port', 8080);
// => [2025-06-15 10:30:00.123][PROMPT][module.js] Server started on port 8080
//    (rendered with a tinted, translucent background badge)
```

## 构造函数

<a id="constructor"></a>

```typescript signature
new LimeLog(logger?: string)
```

如果未提供 `logger` 名称，会自动从调用栈中推断调用文件路径。

## 导出辅助函数

<a id="exported-helpers"></a>

也可直接通过具名导出导入：

```ts
import { debug, error, info, log, print, trace, unreachable, warn } from '@jam/jam-ui';
```

## 示例

<a id="examples"></a>

### 基本用法

<a id="basic-usage"></a>

```ts
// Global singleton
lime.log('Application started');
lime.info('Loading module', moduleName);
lime.warn('Deprecated API used');
lime.error('Failed to connect', err);

// Dispatched to console.debug regardless of debugMode
lime.debug('State tree:', state);
```

### 切换调试模式

<a id="toggling-debug-mode"></a>

```ts
// Enable debug mode
jam.LimeLog.debugMode = true;
lime.prompt('Shown in development mode with debugMode enabled');

// Use numeric level
jam.LimeLog.logLevel = 3; // WARN; disables debugMode
lime.info('Still dispatched'); // Ordinary methods are not filtered
lime.warn('Warning');
lime.error('Error');
```

### 使用 unreachable

<a id="using-unreachable"></a>

```ts
function exhaustiveCheck(x: never): never {
    lime.unreachable('Unexpected value:', x);
    throw new Error('Unexpected value');
}
```

### 颜色编码的调试标记

<a id="color-coded-debug-markers"></a>

```js
lime['hsl(348 83% 47%)']('Critical path entered');
lime['hsl(146 50% 36%)']('Optimization applied');
lime['hsl(43 74% 49%)']('Timer fired');
```

### 创建带作用域的日志记录器

<a id="creating-a-scoped-logger"></a>

可以为特定模块创建新的实例：

```ts
import { LimeLog } from '@jam/jam-ui';

const logger = new LimeLog('MyModule');
logger.info('Module initialised');
```
