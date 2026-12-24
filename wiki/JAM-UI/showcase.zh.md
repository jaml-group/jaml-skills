# showcase

[English](showcase.md)

**类型：** `"showcase"`（`SequoiaShowcase`，`<jam-showcase>`）

当需要在 JAML 中展示可交互的 3D 产品装配体、硬件模型或过程式 3D 场景（支持轨道旋转、爆炸视图、具名镜头机位与 3D 投影引出标注）时，使用 `showcase`。`SequoiaShowcase` 会按需懒加载随浏览器运行时一同部署的 Three.js 伴随模块 `jam-showcase-3d.mjs`，确保核心包保持轻量。

支持两种数据源模式：

1. **流式过程式 3D（`kind:showcase` 数据行或 `sceneRows`）：** 通过严格的 JSON `| [...]` 元组逐行流式构建有界 3D 装配体（包含材质、基础与复合几何体、阵列/镜像宏、镜头机位与标注），无需准备外部 `.glb` 文件。
2. **外部 GLB 模型（`src`）：** 加载 `.glb` / `.gltf` 资源（自动启用 `MeshoptDecoder`，并可通过 `decoders` 按需配置 Draco 与 KTX2 解码器）。

两种模式共享爆炸拆解、部件点选/隔离/分离、选中描边、投影标注、平滑镜头切换、键盘操控（可聚焦 `<canvas>` 支持方向键 `Arrow*` 旋转、`+`/`-` 缩放、`0`/`r` 复位、`Escape` 取消拖拽）以及按需 `toDataURL()` 截图导出。

请始终为 `<jam-showcase>` 指定明确的非零视口高度（如 `style: { width: '100%', height: '24rem' }`）；高度为零的视口会等待尺寸变化后再渲染。加载与异常期间，元素会同步反映 `jam-showcase-state="idle|loading|ready|error"`，并提供 `<slot name="loading">` 与 `<slot name="error">` 插槽。

## 参数

<a id="parameters"></a>

| 参数            | 类型                                                                                       | 默认值   | 说明                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`           | `string`                                                                                   | `""`     | 外部 GLB/glTF 模型 URL。使用过程式 `sceneRows` 或 JAMLL `\| [...]` 数据行时请省略。                                                                                                                                                                                                                                                                                                                           |
| `decoders`      | `{ dracoPath?: string; ktx2Path?: string }`                                                | —        | GLB 模式下按需启用 `DRACOLoader` 与 `KTX2Loader` 的解码器资源路径。                                                                                                                                                                                                                                                                                                                                           |
| `sceneRows`     | `unknown[][]`                                                                              | `[]`     | 以数组形式传入的过程式 3D 元组列表。**在 JAMLL 中于 `{ type: 'showcase' }` 下缩进书写 `\| [...]` 数据行时，必须省略 `sceneRows`。**                                                                                                                                                                                                                                                                           |
| `explode`       | `number`                                                                                   | `0`      | 归一化爆炸视图展开比例，钳制在 `0..1`。                                                                                                                                                                                                                                                                                                                                                                       |
| `showCallouts`  | `'auto' \| 'always' \| 'selected' \| 'exploded' \| 'never' \| 'none' \| boolean`           | `'auto'` | 引出标注显示模式。支持模式字符串与布尔值：`true` 等同 `'always'`，`false` 或 `'none'` 等同 `'never'`。`'always'` 显示全部可见的已命名部件标签，`'selected'` 仅显示当前选中部件，`'exploded'` 在 `explode > 0` 或存在分离部件时显示，`'auto'` 显示带 `jam-showcase-part` 插槽的子元素及选中部件，`'never'` 隐藏全部标注。未显式标注的多副本 `repeat`/`mirror` 克隆部件默认抑制自动标注，直至显式标注或被选中。 |
| `stage`         | `object`                                                                                   | `{}`     | 舞台环境与控制器配置：`{ environment?: 'plain' \| 'studio' \| 'dashboard' \| 'substation', environmentUrl?: string, environmentIntensity?: number, shadows?: boolean, highlight?: boolean, controls?: { damping?: boolean } }`。`'studio'` 提供中性 IBL 环境光，配合 `shadows: true` 启用柔化地面投影；`environmentUrl` 支持加载 `.hdr`/`.exr` 环境贴图（`environmentIntensity` 默认 `0.65`）。               |
| `lighting`      | `object`                                                                                   | `{}`     | 灯光覆写：`{ ambient?: number, intensity?: number, color?: string, position?: [x, y, z], shadows?: boolean, fill?: { intensity?: number, color?: string }, rim?: { intensity?: number, color?: string } }`。                                                                                                                                                                                                  |
| `shots`         | `Record<string, { position: [number, number, number]; target: [number, number, number] }>` | `{}`     | 具名镜头机位映射，供 `goToShot(key)` 切换；也可由 `\| ["shot", ...]` 数据行自动注册。                                                                                                                                                                                                                                                                                                                         |
| `camera`        | `{ position: [number, number, number]; target: [number, number, number] }`                 | —        | 显式覆盖当前相机位姿。                                                                                                                                                                                                                                                                                                                                                                                        |
| `parts`         | `Record<string, object>`                                                                   | `{}`     | 按部件 ID 覆写配置（例如 `{ [partId]: { label: '光学镜片' } }`）。                                                                                                                                                                                                                                                                                                                                            |
| `selectedPart`  | `string`                                                                                   | `""`     | 当前高亮选中的部件 ID。                                                                                                                                                                                                                                                                                                                                                                                       |
| `isolatedPart`  | `string`                                                                                   | `""`     | 仅聚焦孤立展示的部件 ID。                                                                                                                                                                                                                                                                                                                                                                                     |
| `focusGroup`    | `string`                                                                                   | `""`     | 当前深入检视的子装配分组 ID。                                                                                                                                                                                                                                                                                                                                                                                 |
| `hiddenParts`   | `string[]`                                                                                 | `[]`     | 隐藏的部件 ID 列表。                                                                                                                                                                                                                                                                                                                                                                                          |
| `detachedParts` | `string[]`                                                                                 | `[]`     | 单独拉出分离的部件 ID 列表。                                                                                                                                                                                                                                                                                                                                                                                  |
| `partDepth`     | `number`                                                                                   | `0`      | 装配层级展开深度。                                                                                                                                                                                                                                                                                                                                                                                            |
| `materials`     | `object`                                                                                   | `{}`     | 材质覆写字典。                                                                                                                                                                                                                                                                                                                                                                                                |
| `animation`     | `object`                                                                                   | `{}`     | GLB 内置骨骼/关键帧动画播放配置。                                                                                                                                                                                                                                                                                                                                                                             |

`SequoiaShowcase` 继承 `AbstractElement` 的全部通用参数（`id`、`ref`、`class`、`style`、`styles`、`plugins`、`vars`、`showIf`、`attrs` 及生命周期回调）。带有 `attrs: { 'jam-showcase-part': '<partId>' }` 的直接子元素会通过具名插槽替换该部件默认生成的标注卡片。

## 方法与事件

<a id="methods-and-events"></a>

| 成员                                  | 签名                                                                         | 说明                                                                                                                                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `goToShot(name, options?)`            | `(name: string, options?: { animate?: boolean; duration?: number }) => void` | 平滑缓动切换至 `shots[name]`（默认 350ms；在 `prefers-reduced-motion: reduce` 下立即定位；用户拖拽时立即取消）。                                                        |
| `explodeTo(amount)`                   | `(amount: number) => void`                                                   | 设置 `explode`（`0..1`）并触发 `onexplodechange`。                                                                                                                      |
| `fit()` / `resetCamera()`             | `() => void`                                                                 | 自动适配当前装配体视野（`resetCamera()` 恢复默认视角）。                                                                                                                |
| `getCameraPose()` / `setCameraPose()` | `() => Pose \| undefined` / `(pose: Pose, options?) => void`                 | 读取或设置实时相机位姿。                                                                                                                                                |
| `getParts()`                          | `() => Array<{ id, label, visible, anchor, children }>`                      | 返回已挂载装配部件及其投影锚点信息。                                                                                                                                    |
| `whenReady(timeoutMs?)`               | `(timeoutMs?: number) => Promise<{ state, ready, error? }>`                  | 在展台进入 `'ready'`、`'error'` 或空 `'idle'` 状态后兑现（默认超时 `15000` ms）。                                                                                       |
| `getSceneMetrics()`                   | `() => ShowcaseSceneMetrics`                                                 | 返回实时视口尺寸、相机位姿与投影、全局世界 `Box3`、二维投影包围盒与占比、完整部件树（`worldBox`、`viewportRect`、`opcode`、`geometryType`、`hasNaN`）以及实时标注矩形。 |
| `pickPart(id)`                        | `(id: string) => void`                                                       | 选中指定部件并触发 `onpartclick`。                                                                                                                                      |
| `detachPart(id, detached?)`           | `(id: string, detached?: boolean) => void`                                   | 切换单个部件的分离状态。                                                                                                                                                |
| `isolatePart(id?)`                    | `(id?: string) => void`                                                      | 隔离展示单个部件（传入 `""` 取消隔离）。                                                                                                                                |
| `enterGroup(id)` / `leaveGroup()`     | `(id: string) => void` / `() => void`                                        | 进入或退出多级子装配分组。                                                                                                                                              |
| `appendSceneRows(rows)`               | `(rows: unknown[][]) => void`                                                | 向实时 3D 场景增量追加过程式元组。                                                                                                                                      |
| `setSceneRows(rows)` / `clearScene()` | `(rows: unknown[][]) => void` / `() => void`                                 | 原地替换或清空全部过程式 3D 元组，无需重建画布。                                                                                                                        |
| `toDataURL(type?, quality?)`          | `(type?: string, quality?: number) => string`                                | 按需同步渲染一帧并导出画布图像。                                                                                                                                        |

事件：`onshowcaseready()`、`onshowcaseerror(error)`、`onpartclick(id)`、`onselectedpartchange(id)`、`onexplodechange(amount)`、`oncamerachange(pose)`、`onshotchange(name)`。

如需自动化 3D 几何验证，可调用 `jam.agent.inspectShowcase(target?, options?)`：默认等待 `whenReady()`，基于 `getSceneMetrics()` 检出第一层 3D 几何与标注异常，并在传入 `includeImage: true` 时导出多视角拼图 PNG。可复用的样式与插件配方详见 [Styles.showcase](../Styles/showcase.zh.md) 与 [Plugins.showcaseCallouts](../Plugins/showcaseCallouts.zh.md)。

## 流式过程式 3D（JAMLL 数据行）

<a id="streamed-procedural-3d-jamll-data-lines"></a>

在 JAMLL 围栏块（`text jamll-artifact`、`text jamll-content`、`text jamll-playground` 或 `text jamll-patch`）中，`{ type: 'showcase' }` 支持缩进的 `| ` 严格 JSON **过程式 3D 元组**（`kind: 'showcase'`）。数据行按字面 JSON 解析（不经 JavaScript 求值），逐行流式注入 Three.js 场景，并支持通过 `@data <ref> append`（原地修改材质/位姿或追加部件）与 `@data <ref> replace`（整景原地替换而不重建组件）进行增量修补。

| 元组格式                                                                                        | 用途                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `\| ["mat", id, opts?]`                                                                         | 定义或更新具名 PBR 材质（`color`、`emissive`、`metalness`、`roughness`、`emissiveIntensity`、`opacity`、`clearcoat`、`transmission`、`wireframe`、`flatShading`、`side: 'front' \| 'back' \| 'double'`）。颜色支持 CSS 颜色（如 `hsl(38 74% 52%)`）、主题令牌名（如 `primary-default`）或 `0..1` 的 `[r, g, b]` 数组；复用已有 `id` 会原地更新材质。 |
| `\| ["group", id, opts?]`                                                                       | 创建层级父分组节点（`pos`、`rot`、`scale`、`parent`、`label`、`offset`、`anchor`、`hidden`）。                                                                                                                                                                                                                                                       |
| `\| ["box", id, w, h?, d?, opts?]`                                                              | 以原点为中心的立方体/长方体（省略 `h`/`d` 时默认等于 `w`）。                                                                                                                                                                                                                                                                                         |
| `\| ["cylinder", id, radius, height, opts?]` / `["cylinder", id, rTop, rBottom, height, opts?]` | 沿 Y 轴竖直排列的圆柱体或圆台（`segments`：`8..96`）。                                                                                                                                                                                                                                                                                               |
| `\| ["cone", id, radius, height, opts?]`                                                        | 沿 Y 轴竖直排列的圆锥体（`segments`：`8..96`）。                                                                                                                                                                                                                                                                                                     |
| `\| ["sphere", id, radius, opts?]` / `["sphere", id, rx, ry, rz, opts?]`                        | 球体或椭球体（`segments`：`8..96`）。                                                                                                                                                                                                                                                                                                                |
| `\| ["ring", id, outerR, height, innerR, opts?]`                                                | 绕 Y 轴水平平放的倒角圆环带（要求 `innerR < outerR`）。                                                                                                                                                                                                                                                                                              |
| `\| ["torus", id, radius, tube?, opts?]`                                                        | 圆环面（`tube` 默认为 `radius * 0.25`）。**默认位于 XY 平面**——详见下方朝向提示。                                                                                                                                                                                                                                                                    |
| `\| ["capsule", id, radius, length, opts?]`                                                     | 沿 Y 轴竖直排列的胶囊体（`segments`：`8..96`）。                                                                                                                                                                                                                                                                                                     |
| `\| ["extrude", id, points2d, depth?, opts?]`                                                   | 二维多边形拉伸体（`3..128` 个 `[x, y]` 顶点，`depth` 默认 `0.2`，可选 `bevel: true`），已自动旋转平放于 XZ 平面。                                                                                                                                                                                                                                    |
| `\| ["lathe", id, points2d, opts?]`                                                             | 绕 Y 轴旋转体（`2..128` 个 `[radius, y]` 轮廓点，要求 `radius >= 0`）。                                                                                                                                                                                                                                                                              |
| `\| ["tube", id, points3d, radius?, opts?]`                                                     | 沿 `2..128` 个三维点 `[x, y, z]` 生成的平滑 Catmull-Rom 管状体（`radius` 默认 `0.05`，可选 `closed: true`、`tubularSegments`：`8..192`）。                                                                                                                                                                                                           |
| `\| ["shot", name, [px, py, pz], [tx, ty, tz], opts?]`                                          | 注册具名镜头机位（可选 `active: true` 立即切换、`animate: true` 平滑过渡）。                                                                                                                                                                                                                                                                         |
| `\| ["callout", partId, label, opts?]`                                                          | 设置或覆写指定部件的引出标签文案与可选 `anchor: [x, y, z]`。                                                                                                                                                                                                                                                                                         |
| `\| ["set", partId, patchObject]`                                                               | 原地修改已有部件的位姿（`pos`、`rot`、`scale`）、材质（`mat` 或 PBR 字段）、`label`、`offset`、`anchor` 或 `hidden`。                                                                                                                                                                                                                                |
| `\| ["remove", partId]`                                                                         | 按 ID 移除已有部件。                                                                                                                                                                                                                                                                                                                                 |

### 变换、阵列与镜像选项（`opts`）

<a id="transform-repeat-and-mirror-options-opts"></a>

所有几何体元组尾部均可附带可选 JSON 选项对象：

-   **定位与层级：** `pos: [x, y, z]`、`rot: [rx, ry, rz]`（欧拉角，单位为**角度**）、`scale: n | [sx, sy, sz]`、`parent: groupId`、`label: string`、`offset: [dx, dy, dz]`（自定义爆炸方向向量）、`anchor: [x, y, z]`、`hidden: boolean`。
-   **材质：** `mat: matId`（复用已命名材质；若同时附带行内 `color`、`metalness`、`roughness`、`emissive`、`opacity`、`clearcoat` 或 `transmission`，仅克隆该实例的材质）。
-   **阵列与对称宏：** `repeat`（`1..128`）、`spacing: [dx, dy, dz]`（逐副本线性位移）、`rotStep: [rx, ry, rz]`（逐副本递增角度并绕原点公转），以及 `mirror: 'x' | 'y' | 'z'`（沿对应轴对称复制）。未提供 `label` 或 `["callout", ...]` 的多副本 `repeat`/`mirror` 阵列在 `showCallouts: 'always'` / `true` 下会默认抑制自动生成的 `id~1` 克隆标注，直至通过 `label`、`callout`、`set`、`parts[id].label`、插槽子元素显式命名或被用户选中。

> **朝向须知（`torus` 与 Y 轴图元的区别）：** `cylinder`、`cone`、`capsule`、`ring` 与 `lathe` 均默认沿 Y 轴竖直朝上，`extrude` 默认水平平放于 XZ 平面；而 **`torus` 默认立于 XY 平面**（如同朝向 `+Z` 竖立的轮圈）。若要让圆环水平环绕竖直底座、灯柱或灯罩，必须显式设置 `"rot": [90, 0, 0]`——若只需平放的倒角环带，亦可直接使用 `ring`。

### 强制安全与规模预算

<a id="enforced-safety-budgets"></a>

过程式 `showcase` 元组采用严格校验（非法行直接抛出 `JamllDataError`）：最多 **64** 个具名材质、**256** 个部件实例（含 `repeat` 与 `mirror` 展开后总数）、单行 `repeat` 上限 **128**、轮廓/曲线点上限 **128**、径向分段 `segments` 上限 **96**（`tubularSegments` 上限 **192**），坐标绝对值不超过 `10000`，尺寸须为正数，且仅接受白名单选项键（拒绝 `on*` 键以及颜色字段中的 `url(...)`）。

## 示例

<a id="example"></a>

流式构建一盏过程式 3D 台灯，并接入 `goToShot(key)` 机位按钮与爆炸视图切换：

```text jamll-artifact id=desk-lamp v=1
{ type: 'container', styles: ['layout.flex(direction:column;gap:0.75rem)'], style: { width: '100%' } }
  { type: 'container', styles: ['layout.flex(direction:row;wrap:wrap;gap:0.5rem;align:center)'] }
    { type: 'button-ghost', cap: '主视角', onclick() { document.getElementById('lamp-3d')?.goToShot('hero'); } }
    { type: 'button-ghost', cap: '俯视', onclick() { document.getElementById('lamp-3d')?.goToShot('top'); } }
    { type: 'button-ghost', cap: '灯罩特写', onclick() { document.getElementById('lamp-3d')?.goToShot('detail'); } }
    { type: 'button-secondary', cap: '切换爆炸图', onclick() { const el = document.getElementById('lamp-3d'); if (el) el.explodeTo(el.explode > 0 ? 0 : 0.65); } }
  { type: 'showcase', ref: 'lamp', id: 'lamp-3d', showCallouts: 'always', stage: { environment: 'studio', shadows: true, highlight: true }, style: { width: '100%', height: '24rem' } }
    | ["mat", "matte", {"color": "hsl(214 20% 22%)", "metalness": 0.25, "roughness": 0.68}]
    | ["mat", "brass", {"color": "hsl(40 72% 54%)", "metalness": 0.85, "roughness": 0.22}]
    | ["mat", "warmGlow", {"color": "hsl(42 95% 88%)", "emissive": "hsl(38 92% 62%)", "emissiveIntensity": 0.85, "roughness": 0.3}]
    | ["cylinder", "base", 0.55, 0.62, 0.14, {"mat": "matte", "pos": [0, 0.07, 0], "label": "配重底座"}]
    | ["torus", "collar", 0.57, 0.025, {"mat": "brass", "pos": [0, 0.14, 0], "rot": [90, 0, 0], "label": "黄铜饰圈"}]
    | ["cylinder", "stem", 0.045, 0.045, 1.15, {"mat": "brass", "pos": [0, 0.72, 0], "label": "立柱灯杆"}]
    | ["lathe", "shade", [[0.14, 0.42], [0.46, 0.26], [0.58, 0]], {"mat": "matte", "pos": [0, 1.05, 0], "side": "double", "label": "旋压灯罩"}]
    | ["sphere", "bulb", 0.12, {"mat": "warmGlow", "pos": [0, 1.18, 0], "label": "暖光球泡"}]
    | ["shot", "hero", [2.2, 1.65, 2.4], [0, 0.78, 0], {"active": true}]
    | ["shot", "top", [0.1, 3.2, 0.6], [0, 0.78, 0]]
    | ["shot", "detail", [1.1, 1.3, 1.2], [0, 1.12, 0]]
```

### 原地修补既有过程式 3D 展示

<a id="patching-an-existing-procedural-showcase"></a>

后续迭代时无需整份重写新的产物版本，直接通过 `text jamll-patch` 配合 `@data <ref> append`（增量修改 `mat`/`set`/`remove`）或 `@data <ref> replace`（整景原地替换）更新既有 `ref`：

```text jamll-patch id=desk-lamp v=1 patch=1
@data lamp append
  | ["mat", "matte", {"color": "hsl(162 34% 26%)", "metalness": 0.2, "roughness": 0.58}]
  | ["set", "shade", {"pos": [0, 1.12, 0]}]
```

如需整套替换为新模型，使用 `@data <ref> replace` 即可原地重建：

```text jamll-patch id=desk-lamp v=1 patch=2
@data lamp replace
  | ["mat", "alloy", {"color": "hsl(210 18% 70%)", "metalness": 0.82, "roughness": 0.22}]
  | ["cylinder", "hub", 0.3, 0.3, 0.65, {"mat": "alloy", "label": "叶轮轴毂"}]
  | ["box", "blade", 0.9, 0.05, 0.2, {"mat": "alloy", "pos": [0.62, 0, 0], "rot": [18, 0, 0], "repeat": 6, "rotStep": [0, 60, 0], "label": "叶片"}]
```
