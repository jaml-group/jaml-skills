# RambutanRouter — SPA 路由器

[English](router.md)

`RambutanRouter` 是一个单页应用路由器，同时支持基于 hash 和基于 history 的路由模式。它通过一个 `Proxy` 以全局对象 `rambutan` 暴露，并将属性访问委托给底层的 `AbstractRouter` 实例。

该路由器支持路径参数、路由生命周期钩子、渲染前资源加载、通过消息系统同步 URL 参数，以及跨导航保留参数。

使用内置的 [breadcrumb CC](../JAML/component.zh.md#breadcrumb-navigation) 来展示当前激活的路由链路及其同级选项。对于由应用状态维护的路径，更新后的 CC 也支持直接传入显式字面量条目，而无需引入另一个路由器。

## 全局 API：`rambutan.*`

<a id="global-api-rambutan"></a>

| 属性 / 方法                                         | 说明                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `rambutan.use(type)`                                | 切换路由模式——`'history'`（默认）或 `'hash'`。                                        |
| `rambutan.routes`                                   | 获取/设置路由映射表。设置时接受 `Record<string, Route>` 或 `Route[]`。                |
| `rambutan.addRoute(route)`                          | 添加单条路由定义。                                                                    |
| `rambutan.addRoutes(routes)`                        | 一次添加多条路由定义。返回 `this` 以支持链式调用。                                    |
| `rambutan.removeRoute(path)`                        | 按路径移除一条路由。                                                                  |
| `rambutan.switchTo(path, params?)`                  | 导航至指定路径，并可附带参数。                                                        |
| `rambutan.setParams(value, quietly?)`               | 更新 URL 参数。当 `quietly: true` 时仅保存参数而不触发路由解析。                      |
| `rambutan.updateParams(value)`                      | 静默更新 URL 参数（以 `quietly: true` 调用 `setParams`）。                            |
| `rambutan.currPath`                                 | 当前路由路径字符串。                                                                  |
| `rambutan.currRoute`                                | 当前的 `Route` 对象。                                                                 |
| `rambutan.prevRoute`                                | 上一条 `Route` 对象（最近一次导航之前）。                                             |
| `rambutan.currParams`                               | 获取当前路由的渲染参数。                                                              |
| `rambutan.type`                                     | 返回当前激活的路由器类型：`'history'` 或 `'hash'`。                                   |
| `rambutan.routeData`                                | 用于构建导航界面的 `RouteData` 数组。                                                 |
| `rambutan.routeDataSnapshot`                        | `{ routes, current }`，其中 `routes` 为可用导航数据，`current` 为当前面包屑路由数据。 |
| `rambutan.nestedRouteData`                          | 嵌套路由数据结构（按路径段分组），用于层级导航。                                      |
| `rambutan.getCurrentRouteData()`                    | 跨根路由器与子路由器的当前路由链。                                                    |
| `rambutan.getRouteData(parentPath?, pathOrRoutes?)` | 获取所有路由、`parentPath` 下的同级路由或指定路由集合的路由数据。                     |
| `rambutan.getNestedRouteData(path?)`                | 获取嵌套路由数据，可按指定路径限定范围。                                              |
| `rambutan.getRoutePathKey(path)`                    | 用于发布匹配路由下当前激活子路由路径的 Mango 键。                                     |
| `rambutan.currMatch`                                | 当前匹配对象：`{ route, params, ownParams, matchedPath, subPath }`。                  |
| `rambutan.resolveCurrent()`                         | 立即解析当前 URL 路径。                                                               |
| `rambutan.resolveCurrentSubRouter(params?)`         | 为当前匹配解析激活的子路由器。                                                        |
| `rambutan.is(path, params?)`                        | 检查当前路由是否匹配给定的路径和参数。                                                |
| `rambutan.getHash()`                                | 获取当前 URL hash。                                                                   |
| `rambutan.setHash(hash, quietly?)`                  | 设置 URL hash。                                                                       |
| `rambutan.resolvePath(path)`                        | 基于当前 `rootPath` 解析相对路径。                                                    |
| `rambutan.rootPath`                                 | 获取/设置根路径。会自动从 `<base>` 标签检测。                                         |
| `rambutan.registerTo(rootpath)`                     | 将路由器注册到指定根路径下（必须以 `/` 结尾）。                                       |
| `rambutan.syncTitle`                                | 获取/设置是否自动将 `document.title` 与路由名称同步。                                 |
| `rambutan.container`                                | 用于渲染路由内容的容器元素（或选择器）。                                              |
| `rambutan.resources`                                | 在任意路由渲染前加载的全局资源。                                                      |
| `rambutan.beforeSwitch`                             | 路由切换前调用的钩子。                                                                |
| `rambutan.afterSwitch`                              | 路由切换后调用的钩子。                                                                |
| `rambutan.beforeRender`                             | 路由渲染前调用的钩子。                                                                |
| `rambutan.afterRender`                              | 路由渲染后调用的钩子。                                                                |
| `rambutan.pathWatcher`                              | 路径变更监听器的 Mango 键。                                                           |

## 路由定义

<a id="route-definition"></a>

| 字段             | 类型                       | 说明                                                                                 |
| ---------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| `path`           | `string`                   | 以 `/` 开头的路由路径。支持 `:param` 与 `:param(.*)` 占位符；索引路由允许使用 `''`。 |
| `name`           | `string`                   | 面向用户的路由名称。                                                                 |
| `title`          | `string`                   | 文档标题（启用 `syncTitle` 时使用）。                                                |
| `icon`           | `string`                   | 用于导航界面的图标标识符。                                                           |
| `hide`           | `boolean`                  | 在导航中隐藏此路由。                                                                 |
| `render`         | `Function`                 | 以 `(router, params)` 调用的渲染函数。必须保持幂等。                                 |
| `resources`      | `string[]`                 | 渲染前需要加载的脚本/模块 URL 列表。                                                 |
| `params`         | `Dictionary`               | 该路由的默认参数。                                                                   |
| `preserveParams` | `boolean \| number`        | 跨导航持久化渲染参数。`true` 表示 7 天 TTL；传入数字则以毫秒为单位指定 TTL。         |
| `syncParams`     | `string[]`                 | 需要通过消息总线同步的参数键列表。                                                   |
| `broker`         | `string`                   | 消息代理名称（默认为去掉前导 `/` 的路径）。                                          |
| `group`          | `string`                   | 用于在导航中组织路由的分组名称。                                                     |
| `onEnter`        | `(router, params) => void` | 进入此路由时调用（在资源加载之前）。                                                 |
| `onLeave`        | `(router, params) => void` | 离开此路由时调用。                                                                   |
| `subRouter`      | `AbstractRouter`           | 由嵌套路由出口挂载的运行时子路由器。                                                 |
| `styles`         | `StyleOption[]`            | 该路由在导航中使用的额外样式。                                                       |

## 路径参数

<a id="path-parameters"></a>

在路由路径中使用 `:paramName` 语法定义参数：

```ts
rambutan.addRoute({
    path: '/users/:id',
    name: 'User Detail',
    render: (router, params) => {
        console.log('User ID:', params.id); // extracted from URL
    }
});

// Navigate: rambutan.switchTo('/users/42');
// params.id will be '42'
```

传递给 `switchTo` 或 `setParams` 的查询参数会使用 `encodeURIComponent` 进行序列化（路径斜杠压缩仅适用于路由路径，不适用于查询字符串），并按照与 [`jam.parseParams`](../utils.zh.md#web-utilities) 一致的 `URLSearchParams` 语义进行解码。保留字符（`+`、`#`、`&`、`=`、`/`、空格）以及无值标志在 `'hash'` 和 `'history'` 两种模式下都能一致地往返编解码。

## 路由生命周期钩子

<a id="route-lifecycle-hooks"></a>

导航生命周期按以下顺序执行：

1. `currRoute.onLeave()` — 在前一个路由上调用
2. `rambutan.beforeSwitch()` — 全局切换前钩子
3. `currRoute.onEnter()` — 在新路由上调用
4. 资源加载（来自 `resources` 和 `rambutan.resources` 的脚本/模块）
5. 初始主题就绪（`await jam.themeReady`）
6. `rambutan.beforeRender()` — 全局渲染前钩子
7. 路由渲染（`render()` / `moduleRender()`）
8. `rambutan.afterRender()` — 全局渲染后钩子
9. `rambutan.afterSwitch()` — 全局切换后钩子
10. `syncParams` — 将参数值发布到消息系统

## preserveParams

当路由上设置了 `preserveParams` 时，渲染期间传入的所有参数都会被保存，并在后续导航回该路由时自动恢复。参数通过 `milo.set()` 持久化：`preserveParams: true` 时默认 TTL 为 7 天，传入数字时则使用自定义 TTL（单位：毫秒）。

## syncParams

当 `syncParams` 为参数键数组时，这些参数值会以各自的键名发布到消息总线。这使得其他组件无需与路由器直接耦合即可响应参数变化。

## 示例

<a id="examples"></a>

### 使用 history 模式的基本配置

<a id="basic-setup-with-history-mode"></a>

```ts
rambutan.use('history');
rambutan.container = '#app';

rambutan.addRoutes([
    {
        path: '/',
        name: 'Home',
        render: () => jaml('#app', { type: 'text', value: 'Welcome' })
    },
    {
        path: '/about',
        name: 'About',
        render: () => jaml('#app', { type: 'text', value: 'About page' })
    }
]);
```

### 路径参数与 onEnter/onLeave 钩子

<a id="path-parameters-and-onenteronleave-hooks"></a>

```ts
rambutan.addRoute({
    path: '/products/:category/:id',
    name: 'Product Detail',
    title: 'Product',
    params: { tab: 'details' },
    onEnter: (router, params) => {
        console.log('Entering product:', params.category, params.id);
    },
    onLeave: (router, params) => {
        saveFormState(params.id);
    },
    render: (router, { category, id, tab }) => {
        jaml('#app', {
            type: 'container',
            components: [
                { type: 'text', value: `Category: ${category}, Product: ${id}` },
                { type: 'tabs', value: tab }
            ]
        });
    }
});

// Navigate: rambutan.switchTo('/products/electronics/42', { tab: 'specs' });
```

### 使用 switchTo 进行导航

<a id="navigation-with-switchto"></a>

```ts
// Simple navigation
rambutan.switchTo('/about');

// Navigation with parameters
rambutan.switchTo('/users/99', { section: 'profile' });
```

### 根据路由数据构建导航界面

<a id="building-a-navigation-ui-from-route-data"></a>

```ts
const data = rambutan.routeData;
// data = [
//   { icon: 'home', name: 'Home', value: '/', params: {}, group: undefined, switchable: true },
//   { icon: 'info', name: 'About', value: '/about', params: {}, group: undefined, switchable: true }
// ]

// Hierarchical navigation
const nested = rambutan.nestedRouteData;

// Breadcrumb/current route chain
const current = rambutan.routeDataSnapshot.current;
```

### 使用 syncParams 实现跨组件通信

<a id="using-syncparams-for-cross-component-communication"></a>

```ts
rambutan.addRoute({
    path: '/dashboard/:view',
    name: 'Dashboard',
    syncParams: ['view'],
    render: (router, { view }) => {
        // The 'view' parameter is published to the messenger
        // Other components can subscribe to 'view' changes
    }
});
```

### 跨导航保留参数

<a id="preserving-parameters-across-navigations"></a>

```ts
rambutan.addRoute({
    path: '/editor',
    name: 'Editor',
    preserveParams: true, // 7-day persistence
    // Or: preserveParams: 3600000 (1 hour)
    render: (router, params) => {
        // params.draft is restored on return
    }
});

rambutan.switchTo('/editor', { draft: 'my-document' });
// Navigate away and back: draft parameter is restored
```

### 资源与模块加载

<a id="resources-and-module-loading"></a>

```ts
rambutan.addRoute({
    path: '/admin',
    name: 'Admin Panel',
    resources: ['/modules/admin-panel.mjs'],
    render: (router, params) => {
        // render() is called after resources are loaded
        // The .mjs module can export a `render` function or a `default` component
    }
});
```

### 检查当前路由

<a id="checking-current-route"></a>

```ts
if (rambutan.is('/dashboard')) {
    console.log('Currently on dashboard');
}

if (rambutan.currPath === '/users' && rambutan.currParams.role === 'admin') {
    showAdminControls();
}
```
