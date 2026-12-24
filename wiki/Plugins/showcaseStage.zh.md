# showcaseStage

<!-- Generated from native authoring; do not edit. -->

[English](showcaseStage.md)

## `showcaseStage`

<a id="entry-showcasestage"></a>

配置三维展台的舞台环境、HDR/EXR 环境贴图地址、曝光度、展示底座、阴影、选中描边与轨道交互限制。

位置参数顺序: `stage`.

| 参数 | 类型 | 契约 |
| --- | --- | --- |
| `stage` | `dictionary` | 舞台配置字典，包含 background、environment（'plain' \| 'studio' \| 'dashboard' \| 'substation'）、environmentUrl、environmentIntensity、exposure、platform、shadows、highlight 与 controls。 |
