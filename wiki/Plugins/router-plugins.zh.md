# `Plugins.router` / `Plugins.subRouter`

<!-- Generated from native authoring; do not edit. -->

[English](router-plugins.md)

面向顶层与嵌套路由出口的完整客户端 SPA 路由能力。`Plugins.router` 在元素上安装根路由器；`Plugins.subRouter` 在最近的 `.jam-router-installed` 祖先或全局 `rambutan` 下安装被动子路由器。

---

## 路由器参数

<a id="router-args"></a>

<a id="entry-router"></a>

元素路由

在调用方提供的内容宿主上接入由 URL 驱动的路由解析。

提供 type 时使用该值；未提供时沿用共享的 AbstractRouter type。hash 选择哈希路由，其他值选择历史路由；提供的 type 也会修改该共享默认值。其余选项继续转发，并设置宿主、添加标记、初始化路由器。

路由内容决定视觉呈现；插件本身不创建导航栏或页面设计。

提供合适的内容宿主、路由及内容配置，并确定 URL 模式。基于历史记录的部署需要兼容的服务器回退行为。

移除时销毁所拥有的路由器，并清除宿主的路由引用、标记和插件数据。路由器销毁时会移除其路由/加载监听器及所拥有的子路由状态。

按底层 jam.AbstractRouter 约定提供路由和加载策略。明确导航控件与嵌套内容的归属；此元数据采用开放转发结构。

撤销不会恢复共享路由类型、浏览器 URL/历史记录或宿主原有内容。开放字段可被接受，并不代表会校验所有路由字段，或保证取消所有应用任务。

参数转发至 `jam.AbstractRouter`；未声明字段的类型、默认值和补全尚不可用。空参数表不表示拒绝参数。

宿主: `HTMLElement`.

状态: `plug`, `unplug`.

开发示例需在提供对应场景的匹配版本 Playground 中打开：

- `#/testground?jaml=intent-router`

参数通过开放契约转发给 `jam.AbstractRouter`。目前尚不支持字段级补全以及推断类型/默认值；空的运行时配置不会拒绝所转发的选项。

路由定义与导航行为请参阅[路由指南](./router.zh.md)。

## `Plugins.subRouter` 参数

<a id="pluginssubrouter-args"></a>

参数通过开放契约转发给 `jam.AbstractRouter`。目前尚不支持字段级补全以及推断类型/默认值；空的运行时配置不会拒绝所转发的选项。

路由定义与导航行为请参阅[路由指南](./router.zh.md)。

## 路由选项

<a id="route-options"></a>

| 字段             | 类型                | 说明                                                   | 备注                                       |
| ---------------- | ------------------- | ------------------------------------------------------ | ------------------------------------------ |
| `path`           | `string`            | URL 路径，支持 `:param` 参数段与 `:param(.*)` 通配段   | 必须以 `/` 开头；索引路由允许使用 `''`     |
| `name`           | `string`            | 显示名称                                               | —                                          |
| `title`          | `string`            | 浏览器标签页标题                                       | 启用 `syncTitle` 时生效                    |
| `icon`           | `string`            | 路由图标                                               | —                                          |
| `render`         | `Function`          | 路由激活时调用；`this.container` 为出口容器            | 必须保持幂等                               |
| `resources`      | `string[]`          | 该路由需懒加载的 JS/CSS 文件                           | 进入时加载，离开时卸载                     |
| `broker`         | `string`            | 路由作用域消息通信的命名代理                           | 默认：根据路径推导                         |
| `params`         | `Dictionary`        | 路由的默认参数                                         | —                                          |
| `preserveParams` | `boolean \| number` | 跨导航持久化渲染参数                                   | 数值为 TTL（毫秒），布尔值表示 7 天        |
| `syncParams`     | `string[]`          | 通过 messenger 同步的参数键名                          | —                                          |
| `group`          | `string`            | 用于组织管理的路由分组                                 | —                                          |
| `onEnter`        | `Function`          | 进入路由时调用                                         | —                                          |
| `onLeave`        | `Function`          | 离开路由时调用                                         | —                                          |
| `subRouter`      | `AbstractRouter`    | 该路由的运行时子路由器                                 | 由 `Plugins.subRouter` 设置                |
| `hide`           | `boolean`           | 在导航界面中隐藏                                       | —                                          |
| `styles`         | `StyleOption[]`     | 在该路由期间应用的样式                                 | —                                          |

## 导航

<a id="navigation"></a>

在持有该出口的路由器上执行导航。`Plugins.router` 通过 `element.jamrouter` 暴露实例；应用级单例 `rambutan` 是独立的路由器所有者：

```javascript
const outlet = document.getElementById('route-outlet');
outlet.jamrouter.switchTo('/users/42');
// Use rambutan.switchTo(...) for routes registered on the global router.
```

## 示例

<a id="example"></a>

以下为应用集成示例。请将它们挂载到由该路由器掌控 URL 并提供初始路由的应用中；切勿在已自行管理路由的文档 Playground 内再安装额外的根路由器。

```javascript
export default {
  type: 'container',
  id: 'route-outlet',
  styles: ['size.fullsize'],
  plugins: [
    Plugins.router({
      type: 'history',
      routes: [
        {
          path: '/',
          name: 'Home',
          render: function() {
            jaml(this.container, {
              type: 'wrapper',
              cap: 'Home Page',
              components: [
                { type: 'indicator', cap: 'Welcome', value: 'Dashboard' }
              ]
            })
          }
        },
        {
          path: '/users/:id',
          name: 'User Detail',
          render: function(params) {
            const userId = params.id
            jaml(this.container, {
              type: 'wrapper',
              cap: `User ${userId}`,
              components: [
                { type: 'indicator', cap: 'ID', value: userId }
              ]
            })
          }
        }
      ]
    })
  ]
}
```

### 嵌套路由出口

<a id="nested-route-outlet"></a>

```javascript
export default {
  type: 'container',
  plugins: [
    Plugins.router({
      routes: [
        {
          path: '/settings/:section(.*)',
          name: 'Settings',
          render() {
            jaml(this.container, {
              type: 'container',
              plugins: [
                Plugins.subRouter({
                  routes: [
                    { path: '', name: 'General', render() { jaml(this.container, { type: 'label', cap: 'General' }) } },
                    { path: '/profile', name: 'Profile', render() { jaml(this.container, { type: 'label', cap: 'Profile' }) } }
                  ]
                })
              ]
            })
          }
        }
      ]
    })
  ]
}
```
