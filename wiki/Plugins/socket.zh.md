# StrawberrySocket — WebSocket 管理器

[English](socket.md)

`StrawberrySocket` 是继承自 `AbstractConnect` 的 WebSocket 连接管理器。它提供 `openReady` Promise 和连接生命周期钩子。重连与退避策略由应用自行负责。

## 构造选项

<a id="constructor-options"></a>

```typescript signature
new StrawberrySocket(option: SocketOption)
```

`SocketOption` 扩展了 `ConnectOption`，并增加了 WebSocket 专属字段：

| 选项         | 类型                          | 说明                                                                                        | 备注                           |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------ |
| `url`        | `string`                      | WebSocket 服务端 URL。                                                                      | 必填。继承自 `ConnectOption`。 |
| `onopen`     | `(event: Event) => void`      | 连接建立时调用。                                                                            |                                |
| `onclose`    | `(event: CloseEvent) => void` | 连接关闭时调用。                                                                            |                                |
| `onmessage`  | `(payload: string) => void`   | 收到原始消息数据时调用。尽管类型声明为字符串，二进制消息仍可能传入 Blob 或 ArrayBuffer 值。 |                                |
| `ontimeout`  | `() => void`                  | 连接尝试超时时调用。                                                                        | 继承自 `ConnectOption`。       |
| `onerror`    | `(error: any) => void`        | 发生错误时调用。                                                                            | 继承自 `ConnectOption`。       |
| `binaryType` | `BinaryType`                  | 设置 `socket.binaryType`（例如 `'arraybuffer'`）。                                          | 可选。                         |

## 方法

<a id="methods"></a>

| 方法                             | 签名                                                               | 说明                                                                     |
| -------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `connect()`                      | `() => Promise<any>`                                               | 发起连接；默认成功结果为原生 WebSocket。继承的成功回调可能会改变该结果。 |
| `close()`                        | `() => void`                                                       | 优雅地关闭 WebSocket 连接。                                              |
| `send(arg)`                      | `(arg: any) => Promise<void>`                                      | 发送消息。若连接尚未打开，会等待 `openReady`。                           |
| `abort(reason?)`                 | `(reason?: string) => void`                                        | 中止连接并取消重连定时器。                                               |
| `addEventListener(event, cb)`    | `(event: keyof WebSocketEventMap, callback: EventHandler) => void` | 添加原生 WebSocket 事件监听器。                                          |
| `removeEventListener(event, cb)` | `(event: any, callback: EventHandler) => void`                     | 移除原生 WebSocket 事件监听器。                                          |

## 属性

<a id="properties"></a>

| 属性         | 类型                      | 说明                                               |
| ------------ | ------------------------- | -------------------------------------------------- |
| `socket`     | `WebSocket \| null`       | 底层的 `WebSocket` 实例。                          |
| `openReady`  | `Promise<void>`           | 连接建立时兑现，连接关闭时重置。                   |
| `readyState` | `number`                  | 当前 WebSocket 就绪状态（或 `WebSocket.CLOSED`）。 |
| `binaryType` | `BinaryType \| undefined` | 接收数据所用的二进制类型。                         |

## 重连与生命周期

<a id="reconnection-and-lifetime"></a>

本运行时不会自动重连，也不实现重试或退避策略。名为 `reconnectInterval`、`maxReconnectAttempts`、`reconnectDecay` 或 `reconnect: true` 的设置均不会启用重连。重试时机、连接替换与资源释放均归应用所有。

`openReady` 仅在成功建立连接时兑现，并在关闭时重新创建。它不会在每次失败或中止的连接尝试中拒绝，因此如果没有成功打开，调用 `send()` 可能会一直处于待定状态。访问 `openReady` 本身不会发起连接。连接就绪也并不保证套接字会持续保持打开：请 `await send()` 并处理失败情况。在其所属对象销毁时，请关闭或中止已启动的连接，并释放应用自有的重试定时器与监听器。

## 示例

<a id="examples"></a>

### 基础 WebSocket 连接

<a id="basic-websocket-connection"></a>

```ts
const socket = new StrawberrySocket({
    url: 'wss://api.example.com/ws',
    onopen: (event) => {
        console.log('Connected');
    },
    onclose: (event) => {
        console.log('Disconnected:', event.code);
    },
    onmessage: (payload) => {
        console.log('Received:', payload);
    },
    onerror: (error) => {
        console.error('Socket error:', error);
    }
});

socket.connect();
```

### 发送与接收消息

<a id="sending-and-receiving-messages"></a>

```ts
const socket = new StrawberrySocket({
    url: 'wss://chat.example.com',
    onmessage: (payload) => {
        const msg = JSON.parse(payload);
        displayMessage(msg);
    }
});

await socket.connect();

// Objects are auto-serialized
socket.send({ type: 'join', channel: 'general' });
socket.send('plain text message');

// Sending binary data
socket.send(new Uint8Array([0x00, 0x01, 0x02]));
```

### 在连接打开前安全发送

<a id="safe-send-before-connection-is-open"></a>

对于应用已经启动的连接，在发送前等待连接打开。若连接随后关闭，该操作仍可能失败：

```ts
async function sendMessage(socket: StrawberrySocket, msg: any) {
    // This is handled internally by send(), but openReady is also exposed
    await socket.openReady;
    await socket.send(msg);
}
```

### 使用原生事件监听器

<a id="using-native-event-listeners"></a>

```ts
const socket = new StrawberrySocket({ url: 'wss://example.com/ws' });
await socket.connect();

socket.addEventListener('message', (event) => {
    console.log('Native message event:', event.data);
});
```

### 带自定义原因中止连接

<a id="aborting-with-custom-reason"></a>

```ts
socket.abort('User navigated away');
// Closes the started connection; dispose application-owned retry timers separately
```

### 二进制类型配置

<a id="binary-type-configuration"></a>

```ts
const socket = new StrawberrySocket({
    url: 'wss://example.com/ws',
    binaryType: 'arraybuffer'
});
// Received binary data will be returned as ArrayBuffer
```
