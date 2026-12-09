# ImbuInterval — 更智能的 setInterval

[English](interval.md)

`ImbuInterval` 是一个支持暂停/恢复以及可选时钟边界对齐的托管定时器。在浏览器中可使用 `jam.setInterval` 及配套辅助函数，或从 `@jam/jam-ui` 导入。它们不会替换浏览器的 `window.setInterval`，也不共享其句柄 ID。

构造和恢复时会立即执行一次回调而无需等待间隔；`fixedRate: true` 可能会通过框架调度器推迟回调执行。引擎不会等待回调返回的 Promise；异步重叠、错误处理与取消逻辑由应用自行负责。

## 托管定时器 API

<a id="managed-timer-api"></a>

| 函数                                                                | 签名                                                                                               | 说明                                  |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `jam.setInterval(callback, interval, fixedRate?, alignToInterval?)` | `(callback: Function, interval: number, fixedRate?: boolean, alignToInterval?: boolean) => number` | 创建托管定时器。返回句柄 ID（整数）。 |
| `jam.clearInterval(handler)`                                        | `(handler: number) => void`                                                                        | 停止并移除该定时器。                  |
| `jam.pauseInterval(handler)`                                        | `(handler: number) => void`                                                                        | 暂停该定时器但不移除。                |
| `jam.runInterval(handler)`                                          | `(handler: number) => void`                                                                        | 恢复已暂停的定时器。                  |

所有托管句柄都存储在 `jam.ImbuInterval.cache`（一个 `Map<number, ImbuInterval>`）中。请务必使用配套的托管辅助函数进行清理。模块化用法可以从 `@jam/jam-ui` 导入 `ImbuInterval` 及这些辅助函数。

## 构造函数

<a id="constructor"></a>

```typescript signature
new ImbuInterval(callback: Function, interval: number, fixedRate?: boolean, alignToInterval?: boolean)
```

| 参数              | 类型       | 默认值  | 说明                                                                                                               |
| ----------------- | ---------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `callback`        | `Function` | —       | 每次定时触发时调用的函数。                                                                                         |
| `interval`        | `number`   | —       | 间隔时长（毫秒）。                                                                                                 |
| `fixedRate`       | `boolean`  | `false` | 为 `true` 时，通过框架调度器推迟调用（通常为微任务；同步模式下同步执行）。它不会等待 Promise，也不会阻止重叠执行。 |
| `alignToInterval` | `boolean`  | `false` | 为 `true` 时，将后续触发向时钟边界对齐。首次调用与恢复时的调用仍会立即执行。                                       |

## 实例方法

<a id="instance-methods"></a>

| 方法       | 签名         | 说明                                               |
| ---------- | ------------ | -------------------------------------------------- |
| `pause()`  | `() => void` | 暂停定时器（清除当前待执行的 `setTimeout`）。      |
| `run()`    | `() => void` | 立即执行一次并继续后续调度。仅应在暂停状态下调用。 |
| `finish()` | `() => void` | 暂停定时器并将其从静态缓存中移除。                 |

## 属性

<a id="properties"></a>

| 属性        | 类型      | 说明                                                                                       |
| ----------- | --------- | ------------------------------------------------------------------------------------------ |
| `io`        | `number`  | 构造时分配的唯一句柄 ID。                                                                  |
| `interval`  | `number`  | 间隔时长（毫秒）。                                                                         |
| `fixedRate` | `boolean` | 回调调用是否使用框架调度器。                                                               |
| `paused`    | `boolean` | 获取/设置暂停状态。设为 `true` 会清除待执行的超时任务；设为 `false` 会立即调用并继续调度。 |

## 工作原理

<a id="how-it-works"></a>

`ImbuInterval` 在每次调用后调度下一次超时任务。当 `fixedRate: false` 时，同步回调会在调度该超时任务之前运行。当 `fixedRate: true` 时，回调通过框架调度器触发，但下一次超时任务不会等待异步工作完成即被调度。两种模式都不会串行化回调返回的 Promise。

暂停或结束会取消当前已调度的超时任务；但不会取消已经入队的回调或回调已启动的工作。对已在运行中的定时器再次调用恢复可能会创建另一条调度链路，因此只应恢复处于暂停状态的定时器。当回调同步运行时，应避免在回调内部调用暂停或结束：该次调用结束后仍会继续调度下一次超时任务。

当 `alignToInterval` 为 `true` 时，一次调用之后的延迟会瞄准下一个时钟边界；受浏览器调度影响，实际执行仍可能偏晚：

```
alignToInterval = true, interval = 1000
Time.now() = 10:00:00.300
Initial callback at 10:00:00.300
Next tick scheduled for 10:00:01.000
```

## 示例

<a id="examples"></a>

### 基础定时器

<a id="basic-interval"></a>

```ts
const handler = jam.setInterval(() => {
    console.log('Tick');
}, 1000);

// Later: stop it
jam.clearInterval(handler);
```

### 避免异步任务重叠

<a id="avoid-overlapping-asynchronous-work"></a>

对于应用提供的异步操作，在其仍在执行时应显式跳过后续触发：

```ts
let inFlight = false;
const handler = jam.setInterval(() => {
    if (inFlight) {
        return;
    }
    inFlight = true;
    Promise.resolve()
        .then(() => doExpensiveWork())
        .catch((error) => console.error(error))
        .finally(() => {
            inFlight = false;
        });
}, 1000);

// Stops future scheduled ticks; cancel the operation separately if needed.
jam.clearInterval(handler);
```

### 时钟边界对齐定时

<a id="clock-aligned-timing"></a>

立即运行一次，随后对齐到每个半分钟边界（:00 和 :30）：

```ts
jam.setInterval(
    () => {
        updateClockDisplay();
    },
    30000,
    false,
    true /* alignToInterval */
);
```

### 暂停与恢复

<a id="pause-and-resume"></a>

```ts
const handler = jam.setInterval(() => {
    pollServer();
}, 5000);

// Pause when user goes idle
jam.pauseInterval(handler);

// Resume when user returns
jam.runInterval(handler);
```

### 直接使用 ImbuInterval 类

<a id="using-the-imbuinterval-class-directly"></a>

```ts
import { ImbuInterval } from '@jam/jam-ui';

const interval = new ImbuInterval(
    () => console.log('Tick'),
    2000,
    false, // fixedRate
    true // alignToInterval
);

interval.pause();
interval.run();
interval.finish(); // removes from cache
```

### 检查暂停状态

<a id="checking-paused-state"></a>

```ts
const handler = jam.setInterval(myCallback, 1000);
console.log(jam.ImbuInterval.cache.get(handler)?.paused); // false
jam.pauseInterval(handler);
console.log(jam.ImbuInterval.cache.get(handler)?.paused); // true
```
