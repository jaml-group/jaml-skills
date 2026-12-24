# showcase

<!-- Generated from native authoring; do not edit. -->

[English](showcase.md)

## `showcase.stage`

<a id="entry-showcase-stage"></a>

为三维展台元素附加可复用的舞台、IBL 环境、阴影与轨道控制样式配方。

位置参数顺序: `stage`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `stage` | `dictionary` | 舞台配置，支持背景色、环境预设或 environmentUrl、环境光强度、曝光、底座、阴影、高亮描边与轨道控制。 |

## `showcase.callouts`

<a id="entry-showcase-callouts"></a>

为三维展台元素附加可复用的部件标注显示策略。

位置参数顺序: `showCallouts`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `showCallouts` | `booleanOrString` | 标注显示模式：'always'、'auto'、'selected'、'exploded'、'never' 或布尔值（true 等同 'always'，false 等同 'never'）。 |

## `showcase.lighting`

<a id="entry-showcase-lighting"></a>

为三维展台元素附加可复用的光照样式配方。

位置参数顺序: `lighting`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `lighting` | `dictionary` | 光照配置，支持环境光、主光强度/颜色/位置、阴影以及可选的辅光与轮廓光。 |

## `showcase.materials`

<a id="entry-showcase-materials"></a>

为三维展台元素附加可复用的按部件 PBR 材质样式配方。

位置参数顺序: `materials`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `materials` | `dictionary` | 按部件 ID 映射的 PBR 材质覆盖，支持基础物理参数、贴图及按图元数组配置。 |
