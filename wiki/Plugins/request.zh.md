# RaspberryRequest — HTTP 请求引擎

[English](request.md)

`RaspberryRequest`（全局暴露为 `raspberry`）是一个统一的 HTTP 请求引擎，支持两种内置后端：`fetch`（原生 `fetch` API）和 `axios`（在加载 Axios 库时可用）。它提供 Content-Type 自动检测、缓存、批量请求、Mock 回退以及自定义引擎注册能力。

## 全局 API：`raspberry.*`

<a id="global-api-raspberry"></a>

| 方法 / 属性                              | 说明                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `raspberry.use(type)`                    | 切换请求引擎——`'fetch'` 或 `'axios'`。                                                 |
| `raspberry.request(option)`              | 发送单个或批量 HTTP 请求。返回 `Promise<any>`。                                        |
| `raspberry.setHandlers(handlers)`        | 设置自定义数据转换处理器（函数数组）。                                                 |
| `raspberry.optionBuilder`                | 在每次请求前用于转换配置项的回调函数。                                                 |
| `raspberry.codeMessageHandler`           | 基于 HTTP 状态码的错误消息默认处理器。                                                 |
| `raspberry.textDataHandler`              | 文本类型响应数据的默认处理器。                                                         |
| `raspberry.shouldUseMock(method)`        | 设置一个断言函数，返回 `true` 时启用 Mock 回退。                                       |
| `raspberry.register(type, requestClazz)` | 按名称注册自定义请求引擎。接受 `AbstractRequest` 子类，或用作 `makeRequest()` 的函数。 |

## RequestOption

| 字段           | 类型                                   | 说明                                               | 备注                                                               |
| -------------- | -------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------ |
| `url`          | `string`                               | 请求 URL。                                         | 必填。                                                             |
| `method`       | `string`                               | HTTP 方法（`GET`、`POST`、`PUT`、`DELETE` 等）。   | 默认值：`'GET'`。                                                  |
| `type`         | `string`                               | 为本次调用覆盖请求引擎类型。                       | 例如 `'fetch'` 或 `'axios'`。默认使用全局配置的类型。              |
| `data`         | `any`                                  | 请求体。                                           | 普通对象会进行 JSON 序列化（非 GET 请求）；`FormData` 按原样发送。 |
| `params`       | `Record<string, any>`                  | URL 查询参数。                                     | 自动合并到 URL 中。                                                |
| `headers`      | `Record<string, string>`               | 自定义 HTTP 请求头。                               | 键名会自动转换为 Train-Case 格式。                                 |
| `timeout`      | `number`                               | 请求超时时间（毫秒）。                             | 通过连接超时同时适用于 fetch 和 axios。                            |
| `responseType` | `'blob'`                               | 强制返回 Blob 响应，跳过 Content-Type 自动检测。   | fetch 和 axios 均支持；会纳入请求缓存键标识中。                    |
| `urls`         | `(string \| Partial<RequestOption>)[]` | 批量 URL——`request()` 会并行发送所有请求。         | 每一项可以是 URL 字符串，或与父级配置合并的局部配置对象。          |
| `transform`    | `Function`                             | 转换单个响应，或以独立位置参数接收并转换批量结果。 | 单请求：`(data) => value`；批量：`(first, second, ...) => value`。 |
| `onsuccess`    | `(data: any) => any`                   | 单个和批量请求在 `transform` 之后执行的成功回调。  | 其返回值将成为请求最终兑现（fulfilled）的结果值。                  |
| `mock`         | `string \| object`                     | Mock 资源 URL 或响应对象。                         | 在满足条件的失败后使用；不会调用函数。                             |

对于单个请求，`transform(data)` 接收解析后的响应。对于 `urls`，`transform(first, second, ...)` 将每个结果作为独立参数接收。无论哪种情况，`onsuccess(data)` 都会接收转换后的值；如果后续调用方需要该值，请将其返回。

请通过 `onerror(error)` 处理失败情况。如果没有会抛出异常的处理器，普通请求失败可能会以错误对象或处理器返回值完成（fulfill），而不会拒绝（reject）。HTTP 连接错误会暴露 `code` 和 `message`；中止（abort）和超时（timeout）钩子则有各自的处理路径。仅凭 Promise 已完成（fulfilled）本身不足以证明 HTTP 响应成功。批量请求使用 `Promise.all`，因此其拒绝行为取决于各个子请求的处理器。取消请求与过期结果发布应遵循应用的请求/生命周期策略。

此处的所有示例均依赖应用自行提供的对应端点、数据及可选库。

## Content-Type 处理

<a id="content-type-handling"></a>

引擎会自动检测响应的 Content-Type 并按如下方式解析：

| Content-Type                                        | 解析方式                                       |
| --------------------------------------------------- | ---------------------------------------------- |
| `application/json`                                  | `response.json()`                              |
| `application/x-www-form-urlencoded`                 | `Object.fromEntries(new URLSearchParams(...))` |
| `multipart/form-data`                               | `response.formData()`                          |
| `application/xml` / `text/xml`                      | `DOMParser` → XML 文档                         |
| `text/*`                                            | 文本（支持 JSON 自动检测）                     |
| 二进制类型（pdf、zip、doc、image、audio、video 等） | `Blob`                                         |

设置 `responseType: 'blob'` 可跳过 Content-Type 自动检测。fetch 后端会立即调用 `response.blob()`，而 axios 后端会将 `responseType: 'blob'` 透传给 axios。

## 批量请求（`urls`）

<a id="batch-requests-urls"></a>

当提供了 `option.urls` 时，引擎会通过 `Promise.all` 并行发送所有请求。父级配置中的 `url`、`transform` 和 `onsuccess` 字段不会下发到单个子请求，同时支持按 URL 覆盖配置项。

```ts
raspberry.request({
    method: 'GET',
    headers: { Authorization: 'Bearer token' },
    urls: ['/api/users', '/api/posts', { url: '/api/comments', params: { limit: 10 } }],
    transform: (users, posts, comments) => ({ users, posts, comments }),
    onsuccess: (data) => {
        console.log('All data:', data);
        return data;
    }
});
```

## Mock 回退

<a id="mock-fallback"></a>

```ts
raspberry.shouldUseMock((error) => {
    return error.message.includes('NetworkError');
});

raspberry.request({
    url: '/api/data',
    mock: { id: 1, name: 'Mock User' }
});
```

## 全局配置

<a id="global-configuration"></a>

```ts
// Set engine to axios (requires axios to be loaded globally)
raspberry.use('axios');

// Register a custom engine
raspberry.register('my-engine', async function () {
    // this is the AbstractRequest instance
    return fetch(this.url).then((res) => res.json());
});

// Set a global option builder
raspberry.optionBuilder = (option) => {
    option.headers = option.headers || {};
    option.headers['X-CSRF-Token'] = getCsrfToken();
    return option;
};
```

## 示例

<a id="examples"></a>

### 基础 GET 请求

<a id="basic-get-request"></a>

```ts
raspberry
    .request({
        url: '/api/users',
        method: 'GET',
        params: { page: 1, limit: 20 }
    })
    .then((users) => {
        console.log('Users:', users);
    });
```

### 带 JSON 请求体的 POST

<a id="post-with-json-body"></a>

```ts
raspberry.request({
    url: '/api/users',
    method: 'POST',
    data: { name: 'Alice', email: 'alice@example.com' },
    headers: { 'Content-Type': 'application/json' }
});
```

### 表单数据上传

<a id="form-data-upload"></a>

```ts
const formData = new FormData();
formData.append('file', fileInput.files[0]);

raspberry.request({
    url: '/api/upload',
    method: 'POST',
    data: formData
});
```

### URL 编码表单

<a id="url-encoded-form"></a>

```ts
raspberry.request({
    url: '/api/login',
    method: 'POST',
    data: { username: 'alice', password: 'secret' },
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});
```

### 二进制文件下载

<a id="binary-file-download"></a>

```ts
raspberry
    .request({
        url: '/api/download/report.pdf',
        method: 'GET',
        responseType: 'blob'
    })
    .then((blob) => {
        const url = URL.createObjectURL(blob);
        window.open(url);
    });
```

### 错误处理

<a id="error-handling"></a>

```ts
raspberry
    .request({
        url: '/api/protected',
        onerror(error) {
            throw error; // Make failure reject for this caller.
        }
    })
    .catch((error) => {
        console.error('Request failed:', error.code, error.message);
    });
```
