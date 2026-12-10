# `Plugins.composable`

<!-- Generated from native authoring; do not edit. -->

[English](composable-plugins.md)

---

## `composable.composable`

<a id="entry-composable-composable"></a>

组态化

安装由配置驱动的仪表盘或卡片组合。

需要显式传入配置数组，创建仪表盘组合并在全局路由器注册生成的路由。缺少 config 或其值不是数组时跳过初始化，不会自动加载已存储的配置。

需要可组合配置结构和全局路由器；资源卡片可能加载声明的模块。

这是具有共享或全局状态的应用组合设施，不是小型局部布局装饰器。此插件没有对应的路由移除回调。

位置参数顺序: `config` → `basePath`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `config` | `any` | 组态化配置 |
| `basePath` | `functionOrString` | 模块组 JSON 资源的基础 URL 前缀，或返回该前缀的函数。保留资源路径所需的末尾分隔符。 |

仪表盘编排引擎，用于渲染可编辑的网格布局。终端用户可对卡片（微件）进行拖拽、调整尺寸与关闭操作；布局配置的保存与恢复由应用自行负责。

通过共享路由器为每项页面配置注册路由。

需显式传入数组形式的 `config`；若配置缺失或非数组，将跳过初始化。`basePath` 可选，用于指定模块组资源前缀。路由生命周期与持久化仍由应用负责。

每项页面配置支持以下字段：

| 字段    | 类型       | 说明             | 备注                |
| ------- | ---------- | ---------------- | ------------------- |
| `path`  | `string`   | 页面路由路径     | —                   |
| `name`  | `string`   | 显示名称         | —                   |
| `icon`  | `string`   | 页面图标         | —                   |
| `size`  | `number[]` | 网格尺寸         | 默认：`[24, 12]`    |
| `gap`   | `number`   | 网格间距         | —                   |
| `cards` | `object[]` | 卡片定义数组     | —                   |

`cards` 中每张卡片支持以下字段：

| 字段       | 类型               | 说明                                                     |
| ---------- | ------------------ | -------------------------------------------------------- |
| `id`       | `string`           | 卡片唯一标识                                             |
| `resource` | `object \| string` | JAML 配置对象或懒加载资源 URL                            |
| `coord`    | `object`           | `{ rowStart, colStart, rowSpan, colSpan }` 网格坐标    |
| `src`      | `string`           | iframe 源 URL（`resource` 的替代项）                     |

每张渲染出的卡片都会自动赋予 `stylize: 'tile'`，因此无论卡片来自内联资源、懒加载资源还是 iframe，都会获得当前活动主题的 `tile` 角色样式。

该集成能力需要应用自行持有路由器并导航至已配置的路由，不支持独立预览渲染。

```javascript
export default {
    type: 'container',
    styles: ['size.fullsize'],
    plugins: [
        Plugins.composable.composable({
            config: [
                {
                    path: '/dashboard',
                    name: 'Dashboard',
                    size: [24, 12],
                    cards: [
                        {
                            id: 'card-1',
                            resource: {
                                type: 'card',
                                cap: 'Revenue',
                                components: [{ type: 'indicator', value: 128450, unit: 'USD', formatter: (v) => `$${v.toLocaleString()}` }]
                            },
                            coord: { rowStart: 0, colStart: 0, rowSpan: 4, colSpan: 6 }
                        },
                        {
                            id: 'card-2',
                            resource: {
                                type: 'card',
                                cap: 'Users',
                                components: [{ type: 'indicator', value: 3842, icon: '👥' }]
                            },
                            coord: { rowStart: 0, colStart: 6, rowSpan: 4, colSpan: 6 }
                        }
                    ]
                }
            ]
        })
    ]
};

```
