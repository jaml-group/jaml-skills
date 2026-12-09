# map3d

[English](map-3d.md)

**类：** `MulberryMap` · **类型：** `"map3d"` · **继承自：** `AbstractElement`

声明 `type: 'map3d'`。Map 3D 会挂载为 `<jam-map3d>`。在 CSS 和 DOM 选择器中使用 `jam-map3d`。

使用 `map3d` 渲染局部高程曲面或一组地理板块。将配套模块 `jam-map-3d.mjs` 与 Jam-UI 浏览器运行时一同部署，并在浏览器可请求的 URL 下提供你自己的地形资源。以下示例使用 `/assets/terrain/` 作为应用自有的 URL 前缀。

| 场景                         | 资源                                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 简单地形（Simple terrain）   | 一份 `dem` GeoTIFF。可添加 `landCover` 以提供可选的地表覆盖着色。                                                                        |
| 区域地形（Regional terrain） | 一份 `dem` GeoTIFF 和一份 `mapJSON` FeatureCollection。可添加 `backgroundDem` 作为单独的共享起伏裁剪，以及法线贴图以提供可选的表面细节。 |

## 选项

<a id="options"></a>

两种场景均使用地图常规的元素样式与 `components`。为直属子项设置 `coord` 可按地理坐标放置并配置其[标签定位](#geographic-label-placement)。使用 `slot: 'layer'` 放置屏幕空间控件（例如相机工具栏）。

| 选项                                                   | 适用范围 | 默认值与行为                                                                                                                                              |
| ------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dem`                                                  | 两者     | 必填，主高程 GeoTIFF 的 URL。                                                                                                                             |
| `mapJSON`                                              | 区域     | 具名 WGS84 多边形 FeatureCollection 的 URL 或内联对象。提供该选项即选择区域场景。                                                                         |
| `customAreas`                                          | 区域     | `[]`。来自 `properties.name` 的名称列表，用于标识重点区域。                                                                                               |
| `landCover`                                            | 简单     | 可选，用于表面着色的分类栅格 URL。                                                                                                                        |
| `backgroundGeoJSON`                                    | 简单     | 主裁剪范围周边具名 WGS84 多边形 FeatureCollection 的 URL 或内联对象。                                                                                     |
| `backgroundDem`                                        | 两者     | 可选，更大范围的地形起伏 URL。在区域模式下默认使用 `dem`；在简单地形下为 `backgroundGeoJSON` 提供地形起伏。                                               |
| `backgroundMode`                                       | 两者     | `'flat'`、`'solid'`、`'wireframe'` 或 `'contours'`，默认 `'flat'`。简单地形在具备背景地理数据时使用这些模式。                                             |
| `contours`、`contourOptions`                           | 两者     | `contours: true` 为整张地图选择等高线模式。使用 `contourOptions` 配置[等高线层级](#contour-layers-and-opacity)。                                          |
| `connections`、`customCoords`、`scenery`、`lineOption` | 区域     | 连线与保存的地理坐标位置。参见[连线与标签](#connections-and-labels)。                                                                                     |
| `terrainScale`                                         | 区域     | `43`，限制在 1–80 之间。控制共享地形起伏的垂直缩放比例。                                                                                                  |
| `slabThickness`                                        | 区域     | 归一化的板块底座厚度，范围为 `0` 到 `1`。默认值 `0.31` 在初始视口适配时对应 `1rem` 底座厚度。                                                             |
| `slabOpacity`                                          | 区域     | 分别为着色区域与置灰区域覆盖[板块不透明度](#contour-layers-and-opacity)。                                                                                 |
| `elevationShading`                                     | 两者     | `true`。按高程应用着色倾向。                                                                                                                              |
| `viewMode`                                             | 区域     | `'map'` 或 `'globe'`，默认 `'map'`。                                                                                                                      |
| `initialCamera`                                        | 两者     | 用于首次地形渲染帧及 `resetCamera()` 的预设名称或[相机姿态](#initial-camera)。                                                                            |
| `showGrid`                                             | 区域     | `true`。显示区域网格。                                                                                                                                    |
| `showWorldBorders`、`worldBorders`、`worldDetails`     | 区域     | `showWorldBorders` 默认为 `false`。按[组装区域地图](#assemble-a-regional-map)中的说明提供可选的世界背景资源 URL。                                         |
| `spacing`                                              | 简单     | `78`，限制在 0–100 之间。控制图层间距。                                                                                                                   |
| `playing`                                              | 两者     | 省略时遵循减少动态效果偏好。使用 `true`、`false` 或 `'auto'` 进行[环绕旋转控制](#camera-readiness-and-events)。在简单地形下，该选项同时控制点阵扫描效果。 |
| `depthOfField`                                         | 两者     | 默认 `false`。使用 `true`、`'auto'` 或[对焦选项字典](#camera-readiness-and-events)。                                                                      |
| `indicatorRenderer`                                    | 两者     | `'auto'` 允许渲染器在支持时选用 HTML-in-canvas，并回退到 DOM；设为 `'dom'` 则强制使用 DOM 浮层。                                                          |
| `cameraLabel`                                          | 两者     | 供可聚焦相机画布使用的无障碍操作说明文本。默认值说明旋转与缩放按键。                                                                                      |

首次视口适配会校准板块的垂直尺寸。后续的视口适配与缩放会同步缩放地形起伏和底座，同时保持已校准的形态比例。

支持区域聚焦、自动着色或电力对象模型的构建版本还额外支持以下选项。

| 选项       | 适用范围 | 默认值与行为                                                                                                                                                                              |
| ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `silent`   | 区域     | `false`。设为 `true` 可禁用指针驱动的区域导航与悬停交互，同时保留相机控制和编程式聚焦。                                                                                                   |
| `coloring` | 两者     | `'adjacency'` 会依据相邻区域自动分配填充色；`'legacy'` 使用旧版调色板分配方式。默认自动调色板从前五个色板颜色开始。[`coloringConflicts`](map.zh.md#params) 报告未能错开颜色的相邻区域对。 |
| `objects`  | 两者     | `[]`。每项提供 `model`、WGS84 `coord`，以及可选的顺时针角度 `heading`、`scale`（默认 `1`）和 `minZoom`（默认 `0`，相对于适配视图）。                                                      |

对象模型名称包括 `cooling-tower`、`smokestacks`、`wind-turbine`、`solar-array`、`dam`、`pylon`、`utility-pole`、`substation` 和 `battery-storage`。地图会跳过未知或无法放置的条目。替换 `objects` 会实时更新当前场景。区域设备与导线动画使用独立时钟，且不依赖 `playing` 即可遵循减少动态效果偏好。

## 相机、就绪状态与事件

<a id="camera-readiness-and-events"></a>

### 初始相机

<a id="initial-camera"></a>

在地图定义上设置 `initialCamera` 以取景首帧地形绘制。在下方 URL 处提供[高程 GeoTIFF](#prepare-an-elevation-geotiff)。此示例将 `playing: false` 以保持开场画面静止。

```json
{
    "type": "map3d",
    "dem": "/assets/terrain/dem.tif",
    "initialCamera": { "preset": "showcase", "pitch": 32.5, "zoom": 1.4, "bearing": 15 },
    "playing": false,
    "styles": ["load.spinner"],
    "style": { "height": "24rem" }
}
```

可单独使用 `'showcase'`、`'top-down'` 或 `'low-angle'`，也可传入 `{ preset?, pitch?, zoom?, bearing? }` 覆盖单个字段。省略的字段取自所选预设（默认为 `'showcase'`）。数值字段接受有限数值（包含小数）。

-   `pitch` 为相对正上方俯视的角度（单位为度）。不同场景会应用各自的轨道角度限制；Globe 模式会将俯仰角限制在适配地理范围的地平线以内。
-   `zoom` 相对于地理适配比例。`1` 表示适配比例。区域 Map 与 Globe 模式将缩放限制在 0.75–3，简单 DEM 限制在 0.65–4。
-   `bearing` 为自地理正北顺时针计量的方位角（单位为度）。在 UTM 裁剪中，正北遵循适配目标处的当地子午线。

地理适配决定相机中心。对已挂载的地图赋值 `initialCamera`，会设定下一次地形挂载以及下一次无参 `resetCamera()` 的姿态。

### 地形加载与就绪

<a id="terrain-loading-and-readiness"></a>

Map3D 独立于呈现方式跟踪加载与就绪状态。在 `styles` 中应用 [`load.spinner`](../Styles/load.zh.md#entry-load-spinner) 或 [`load.progress`](../Styles/load.zh.md#entry-load-progress) 以展示其加载状态。

初始地形加载及显式调用 `reloadTerrain()` 会保持地形加载处于活跃状态，直到首次成功绘制到实时画布。若地图初始位于折叠面板中，则会一直保持待定状态，直到其画布可绘制为止。需要依赖已渲染地形的逻辑（包括相机和高程查询调用）应放在 `onterrainready()` 中。成功的 `reloadTerrain()` 同样在该首帧边界处完成。使用 `onterrainerror(error)` 处理失败（参数为 `Error`），并可调用 `reloadTerrain()` 重试当前数据源。可选的地表覆盖、材质纹理与渐进式等高线可在就绪之后再完成加载。

在地图的 `on` 字典中监听 `terrainloadstart`，可观察地形何时开始向加载指示器贡献状态。当前语言环境会为活跃阶段提供提示文案。在数据源处理阶段，文案会指出下一个待处理的数据源以及已处理数量。被背景复用的高程栅格仅计为一项。

| 阶段       | English                                            | 中文                                   |
| ---------- | -------------------------------------------------- | -------------------------------------- |
| 渲染器启动 | Loading the 3D renderer…                           | 正在加载三维渲染器…                    |
| 数据源处理 | Loading terrain elevation… (1/3 sources processed) | 正在加载地形高程数据…（已处理 1/3 项） |
| 场景构建   | Building the terrain scene…                        | 正在构建地形场景…                      |
| 首帧绘制   | Drawing the first frame…                           | 正在绘制首帧…                          |

通过 `setLoadingText(text)` 设置的应用自定义文案优先级更高。调用无参的 `setLoadingText()` 可恢复显示当前地形阶段文案。在地形加载稳定后，应用仍可保持其自身的加载贡献处于活跃状态。

### 相机控制与其他事件

<a id="camera-controls-and-other-events"></a>

| 公共 API                         | 行为                                                                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `resetCamera()`                  | 使用当前 `initialCamera` 恢复总览视角；若省略则恢复为 showcase 视角。                                                  |
| `resetCamera(pose)`              | 在本次调用中立即使用传入的预设或姿态对已加载的总览取景。                                                               |
| `fitRegions()`                   | 在区域地图上取景所有已加载区域并暂停环绕旋转。                                                                         |
| `sampleElevation(coord)`         | 读取 `[longitude, latitude]` 处的高程（单位：米）。                                                                    |
| `locateCoordinate(coord)`        | 读取高程并将地图定位针移动到该坐标。                                                                                   |
| `focusRegion(name)`              | 在支持区域聚焦的构建中，从总览聚焦到指定重点区域。若跳转不可用则返回 `false`。在不同重点区域间切换时请先回到总览。     |
| `returnToOverview()`             | 结束区域聚焦，恢复总览已保存的缩放比例，并在总览限制范围内沿用当前方位角和俯仰角。若已处于总览则返回 `false`。         |
| `regionNames` 与 `focusedRegion` | 在支持区域聚焦的构建中，分别读取总览的重点区域名称列表及当前激活的区域名称。总览状态下 `focusedRegion === undefined`。 |

区域聚焦会保留已加载的地形，并切换处于激活状态的路线与标签。`onregionclick({ name, adcode })` 报告被点击的区域。`onregionchange({ region, previousRegion })` 报告聚焦变化，其中总览以 `undefined` 表示。聚焦另一个区域之前请先调用 `returnToOverview()`。地图画布支持使用方向键旋转，并使用加号与减号键缩放。

设置 `onindicatorrendererchange(renderer)` 可监听渲染器切换至 `'html-in-canvas'` 或 `'dom'`。使用 `on: { terrainmotionchange(event) { /* ... */ } }` 可在 `event.detail` 中接收布尔值形式的实际播放状态。

在 `playing: 'auto'` 模式下，当用户旋转视图或与模型标注交互时，相机环绕旋转会暂停。在区域地图上，悬停着色板块、着色标签或路线标签同样会暂停旋转。空闲约两秒后环绕旋转会恢复。旋转期间仍可继续缩放。

使用 `depthOfField: true` 可获得 `0.6` 的清晰景深范围，或传入 `{ clearRange: 0.8 }` 指定可见深度中清晰部分的占比，取值范围为 `0` 到 `1`。使用 `'auto'` 或 `{ mode: 'auto', clearRange: 0.8 }` 时，会在缩放达到适配比例的 1.5 倍以上，或相机位于地平线 30° 以内时自动启用虚化。小幅阈值缓冲区可保证相机移动时效果平稳。点击或轻触地形，或用键盘聚焦模型锚点，即可选择光学对焦主体。自动模式在虚化暂时关闭时仍会保留所选对焦点。设置 `depthOfField: false` 可清除选择。

## 准备高程 GeoTIFF

<a id="prepare-an-elevation-geotiff"></a>

从以米为单位的裸地 DEM 开始，例如 [USGS 3DEP 高程产品](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services)。按需拼接图块并裁剪至目标区域，导出为正北朝上（north-up）、单波段且带有连接点（tiepoint）和像素尺度信息的 GeoTIFF。Float32 可保留带符号的高程值，包括当源数据包含水深测绘时的海平面以下深度。请使用源数据真实的 NoData 元数据，并保留其数据集署名。

-   **简单地形（Simple terrain）** 接受 WGS84 地理坐标系（EPSG:4326）或 WGS84 UTM，且支持 PixelIsArea 或 PixelIsPoint。每个轴向上至少保留 2 个采样点，总采样点数不超过 1,048,576。裁剪范围内的每个采样点都必须具有有效、有限的高程值。
-   **区域地形（Regional terrain）** 使用 EPSG:4326 PixelIsArea，且每个轴向至少保留 2 个采样点。为主 `dem` 留出足够边距，使其采样中心能够完整包住重点区域。可选的 `backgroundDem` 通常分辨率更粗，覆盖 Solid 与 Wireframe 模式下需要地形起伏的更大范围；省略时由主 DEM 同时承担两种角色。区域采样器可以跨过孤立的 NoData 值进行插值；若整个采样邻域均缺失，则以零高程渲染。

对于单波段源数据，将 `WEST SOUTH EAST NORTH` 替换为 WGS84 经纬度表示的裁剪边界，并按目标范围和细节需求选择输出分辨率。以下示例使用 768 列 × 512 行。[GDAL `gdalwarp`](https://gdal.org/en/stable/programs/gdalwarp.html)

```sh
gdalwarp -of GTiff -t_srs EPSG:4326 -te WEST SOUTH EAST NORTH \
  -ts 768 512 -r bilinear -ot Float32 dem-source.tif dem.tif
gdalinfo -mm -stats dem.tif
```

检查坐标系（CRS）、栅格类型（区域场景需为 `AREA_OR_POINT=Area`）、尺寸、单波段、正北朝上变换、范围及 NoData。对于 PixelIsArea，首尾采样中心位于外包范围向内半个像素处。请检查这些采样中心处的覆盖情况以及有效数据掩膜，尤其要留意海岸线或源图块接缝处。[GDAL `gdalinfo`](https://gdal.org/en/stable/programs/gdalinfo.html) · [GeoTIFF 栅格类型](https://gdal.org/en/stable/drivers/raster/gtiff.html)

针对下文的区域示例，对更大范围以 `-ts 512 384` 重复上述准备流程，并保存为 `dem-shared.tif`。这份显式的共享裁剪同时为区域地形起伏和法线贴图烘焙提供采样网格。

## 准备地表覆盖 GeoTIFF

<a id="prepare-a-land-cover-geotiff"></a>

下载目标区域的单波段 **Map** 产品，并保留其整数分类编码。裁剪为正北朝上的 EPSG:4326，并使用最近邻重采样。以下示例将未覆盖区域设为 0。根据使用场景选择合适范围与分辨率，且地表覆盖总采样点数不超过 1,048,576。[ESA WorldCover 2021 数据获取](https://esa-worldcover.org/en/data-access) · [GDAL `gdalwarp`](https://gdal.org/en/stable/programs/gdalwarp.html)

```sh
gdalwarp -of GTiff -t_srs EPSG:4326 -te WEST SOUTH EAST NORTH \
  -ts 768 512 -r near -ovr NONE -ot Byte -dstnodata 0 \
  worldcover-map.tif land-cover.tif
gdalinfo -mm -stats land-cover.tif
```

地表覆盖裁剪的范围与分辨率可以与 DEM 不同。简单地形会在每个 DEM 顶点处查找最近的分类。支持的 WorldCover 分类编码为 10、20、30、40、50、60、70、80、90 和 100。NoData、其他分类（包括表示苔藓和地衣的 95）以及超出裁剪范围的区域将保留常规地形材质。地表覆盖仅提供表面颜色，而高程由 DEM 提供。区域场景则使用其 GeoJSON 边界与地形材质。

托管这两份准备好的文件，并为地图设置可见高度。

```json
{
    "type": "map3d",
    "dem": "/assets/terrain/dem.tif",
    "landCover": "/assets/terrain/land-cover.tif",
    "style": { "height": "24rem" }
}
```

## 烘焙可选法线贴图细节

<a id="bake-optional-normal-map-detail"></a>

以渲染器实际使用的粗分辨率栅格与采样网格构建出的网格为基准，从更高分辨率的 DEM 烘焙精细表面细节，并匹配其高程倍率与投影比例。在区域地图中，烘焙目标是来自 `backgroundDem` 的共享地形起伏（或在共享起伏复用主裁剪时来自 `dem`）。保持粗网格与精细源数据对齐，将结果保存为切线空间（tangent-space）RGB PNG 法线数据，并留存源数据与烘焙参数以便复现。

若你有 Jam-UI 法线贴图烘焙脚本，请在已安装依赖的检出目录中使用 Node.js 22.2 及以上版本运行。将 `BAKER` 设为本地脚本路径，并在已存在的目录中使用全新的输出基础文件名。确保粗分辨率栅格在每个网格采样点上都具有有效高程。以下示例匹配 `terrainScale: 43` 的常规区域网格，包括其坡度法线倍率与海平面钳位。将 `FRAME_LATITUDE` 替换为区域框架中心的纬度（计入所有扩展了框架范围的路线坐标）。可选的 30° 倾斜上限用于限制烘焙法线偏离网格法线的最大角度。

```sh
BAKER=/path/to/bake-dem-normal-map.mjs
node "$BAKER" --help
node "$BAKER" --fine dem-fine.tif --coarse dem-shared.tif \
  --out detail-normal.png --mesh --exaggeration 43 --normal-exaggeration 2 \
  --projection-latitude FRAME_LATITUDE --clamp-sea-level --max-normal-tilt 30
```

烘焙脚本会输出 PNG 图像以及同级 JSON 伴随元数据文件（sidecar）。针对区域路径，请使用 WGS84 地理坐标系的粗裁剪，以使伴随元数据具有 `crs: 'EPSG:4326'`。加载器同时要求 `normalSpace: 'tangent'`、`flipY: true` 以及包含共享 DEM 采样中心的有限 `bounds: [west, south, east, north]`。纹理的覆盖范围与朝向必须与这些字段一致。

若使用其他烘焙工具，请以同一共享网格作为切线空间目标，将其 UV 映射到纹理的地理范围，并导出正北朝上的切线空间 PNG 以及包含上述字段的伴随元数据文件。例如，Blender 可以将高分辨率网格的法线细节投影烘焙到已展开 UV 的低分辨率网格上。[Blender 渲染烘焙](https://docs.blender.org/manual/en/5.0/render/cycles/baking.html)

## 组装区域地图

<a id="assemble-a-regional-map"></a>

将 `mapJSON` 作为包含具名 `Polygon` 或 `MultiPolygon` 要素的 WGS84 GeoJSON `FeatureCollection` 提供，并将 `customAreas` 设为重点区域的 `properties.name` 列表。以下示例假定所提供的 GeoJSON 包含名为 `North Basin` 的要素，`dem.tif` 覆盖该区域，且 `dem-shared.tif` 提供用于烘焙的共享表面。

```javascript
export default {
    type: 'map3d',
    dem: '/assets/terrain/dem.tif',
    backgroundDem: '/assets/terrain/dem-shared.tif',
    mapJSON: '/assets/terrain/regions.geojson',
    customAreas: ['North Basin'],
    backgroundMode: 'solid',
    terrainScale: 43,
    style: { height: '24rem' },
    plugins: [
        Plugins.terrainMaterial({
            normalMap: '/assets/terrain/detail-normal.png',
            normalMapMetadata: '/assets/terrain/detail-normal.json'
        })
    ]
};
```

区域法线细节会显示在 Solid 模式的共享起伏表面，以及 Wireframe 模式的重点区域上。简单场景仅使用 `normalMap`，并将其映射到 DEM 的完整采样中心范围。纹理缺失或不兼容时会继续使用常规地形材质。高程着色独立控制颜色倾向。[地形材质插件](../Plugins/terrainMaterial.zh.md#entry-terrainmaterial)

如需更宏观的地理背景，`worldBorders` 接受表示国界轮廓的 GeoJSON `MultiLineString` URL，设置 `showWorldBorders` 可将其显示。`worldDetails` 可提供 `admin1` 轮廓线，以及格式为 `[name, longitude, latitude, rank]` 的 `labels.admin0` 与 `labels.admin1` 记录。请将路线、位置与读数保留在应用自有资源中；JAML URL 后缀可将其分开加载。[参数 URL 后缀](../JAML/jaml-format.zh.md#param-suffixes--keysuffix)

## 连线与标签

<a id="connections-and-labels"></a>

区域地图接受[共享连线记录](map.zh.md#connections-and-coordinate-editing)。为每条记录赋予唯一的 `id`，并在 `from` 和 `to` 中填入地点名称。单条连线上的配置优先于 `lineOption`。路线几何遵循有序的端点和中间点，并在提供时应用 `path`、`tension`、`lengthFactor` 和 `angleFactor`。路线需要两个均可解析的端点；当存在选定重点区域时，至少需有一个端点属于重点区域。在区域聚焦下，可见路线及其标签随当前聚焦区域更新。

使用同时包含 `labels` 和 `connections` 的[已保存坐标结构](map.zh.md#saved-coordinates-and-label-data)。`labels` 将名称映射到 `[longitude, latitude]`。已保存路线条目必须包含 `midpoints` 数组，并可覆盖任一端点。Mulberry 在存在重点区域时会查找带 `comboArea` 的作用域键，否则使用 `singleMap`。例如，在指定场景（scenery）下会依次查找 `North Basin@comboArea@survey`、`North Basin@comboArea`，最后回退到无限定名称。若没有已保存的地点坐标，已加载的区域名称会使用其中心点。`connectionsURL` 和 `customCoordsURL` 会将这些 JSON 内容加载至对应属性；栅格 URL 则直接传给 `dem`、`backgroundDem` 和 `landCover`。

如需展示读数，可添加直属 `indicator` 子项，将其 `coord` 设为地点键并将数值绑定到应用数据。将 `coord` 设为连线 ID 的 `label` 会作为路线标签。请将地点名称与路线 ID 分开命名以避免歧义。数值型 `[longitude, latitude]` 同样可用于锚定直属地理子项，也是简单地形所使用的坐标形式。`attrs: { 'jam-map-3d-background-label': '' }` 可为作者编写的背景标注赋予背景标签处理样式。

在支持自动生成端点标签的构建中，激活路线可提供背景标签和外部标签。匹配的作者编写地理标签将使用其自身内容。当存在已保存坐标或区域中心时，锚点位置由其控制，否则回退到实际渲染的端点位置。若需从独立资源加载世界地名标签，请使用 `worldDetails`。

处于激活状态的区域标签和路线标签允许重叠。安静的背景区域名称在 Globe 模式下当相机缩放达到 `1.5` 及以上时具备显示资格。区域聚焦仍然决定哪些路线与端点名称处于激活状态。

来自 `worldDetails` 的国家与省级名称在两种渲染器模式下都保留在 DOM 中，并在靠近 Globe 地平线时淡出。置灰地形可以遮挡整枚标签或路线标签：5 个采样点中有 4 个被遮挡时隐藏，4 个清晰时重新显示。隐藏的引出标注（callout）会连同其引导线一并隐藏。

启用 HTML-in-canvas 渲染时，重点区域地形还可按像素遮挡读数、路线标签、背景或外部标签以及引导线。40% 不透明度的重点表面会在其覆盖区域保留 60% 的标签可见度，而露出的部分保持原有强度。被不透明区域遮挡的像素会将指针输入透传给下方露出的控件或地图；转发的事件具有 `isTrusted === false`。选择 `indicatorRenderer: 'dom'` 则采用基于置灰地形与不透明重点表面的整枚标签可见性规则；国家与省级名称在两种模式下都遵循该整枚规则。

在支持架空路线的构建中，`overhead: true` 会在每个端点放置电杆（utility pole），在每个中间点放置铁塔（pylon）。因此已保存路线同时也定义了支撑杆塔的位置。渲染出的档距（span）遵循带弧垂与对地净空的折线。`animation: true` 跟随连线的 `state`，而 `'default'` 与 `'reverse'` 显式指定流向，`false` 禁用流动效果。

## 地理标签定位

<a id="geographic-label-placement"></a>

在支持可调地理标签的构建中，可在带地理 `coord` 的直属子项的 `attrs` 中设置 `jam-map-3d-label-placement`。这些模式适用于简单地形以及区域 Map 和 Globe 视图。

| 定位模式   | 行为                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `anchored` | 将标签居中对齐于其投影地形锚点。                                                               |
| `lifted`   | 将标签底部置于其投影地形锚点上方。                                                             |
| `callout`  | 引导线端点保持在地形锚点上，标签则发生偏移。渲染器会在视口内及周边内容附近寻找卡片的放置空间。 |

将 `jam-map-3d-label-lift` 设为非负 `rem` 长度。`lifted` 默认为 `2.5rem`，显式 `callout` 默认为 `1.25rem`。两者均在适配相机下从投影地形锚点量至卡片底部。该距离会随手动缩放而缩放，并在相机重新适配新视图时重新校准。无单位数值仍表示场景距离。值为 0 时，若空间允许，卡片底部将紧贴锚点。

在区域引出标注上，可在标签上设置 `jam-map-3d-callout-gap` 来控制水平跨度，默认为 `2.5rem`，可使用 `rem` 长度或以 `rem` 为单位的无单位数字。该距离同样相对适配视图缩放；可用视口空间与其他控件可能会缩短该跨度。引导线会连接到朝向锚点那一侧卡片边缘的垂直中点，并在跨度中点处折弯。在地图上设置 `--jam-map-callout-radius` 可圆化折弯角；Island 主题使用 `0.375rem`，设为 `0rem` 则呈现尖角折弯。

显式定位设置优先于简写属性 `attrs: { 'jam-map-3d-callout': '' }`；后者只要存在即选择 `callout`，并在省略 lift 时保留旧版简单地形布局。当既无显式定位也无该简写时，即便提供了 lift，地理标签仍使用 `anchored`。lift 仅对 `lifted` 和 `callout` 生效。背景名称、路线标签与[模型锚定标签](#model-anchors)保留各自的定位规则。

若希望重点读数悬浮在地形上方，请显式使用 `lifted`。卡片底部中心与投影抬升点对齐（受视口适配约束），而读数的球体标记仍保持在地形表面位置。

这两个属性都支持绑定变量。将变量设为空字符串可清除其绑定值。在以下示例中，编辑标签的 `placement` 与 `lift` 即可改变引出标注效果。请在所示 URL 下提供[盆地 DEM](examples/basin-dem.tif)。

```javascript
export default {
    type: 'map3d',
    dem: '/assets/terrain/basin-dem.tif',
    playing: false,
    indicatorRenderer: 'dom',
    style: { height: '24rem' },
    components: [
        {
            type: 'label',
            cap: 'North Basin',
            coord: [-113.2, 39.45],
            style: {
                backgroundColor: 'var(--jam-color-surface-default)',
                color: 'var(--jam-color-fg-default)',
                padding: '0.25rem 0.5rem',
                borderRadius: 'var(--jam-border-radius-s)'
            },
            vars: { placement: 'callout', lift: '1.25rem' },
            attrs: {
                'jam-map-3d-label-placement': '{{placement}}',
                'jam-map-3d-label-lift': '{{lift}}'
            }
        }
    ]
};
```

### 模型锚点

<a id="model-anchors"></a>

作者编写的地理标签或指标可以在其 `coord` 处放置可见标记。省略 `anchor` 或设置 `anchor: { model: 'sphere' }` 将使用默认球体，坐落于采样地形表面，球心位于表面上方一个半径处；地理引出标注的引导线会连接到该球心，区域地图上位于同一坐标的普通 Lychee 端点同样连接到该中心。若仅需显示文案，请使用 `anchor: 'none'`。模型名称与 `objects` 相同。设置 `zoomWithMap: true` 可令标记随地形缩放，`animation: false` 可冻结模型姿态。设置 `hover: 'callout'` 后，悬停、键盘聚焦或轻触会显露标签与引导线。

将此标签添加到[区域示例](#assemble-a-regional-map)的 `components` 中。区域名称提供其坐标；在简单地形中则使用经纬度二元组。

```javascript
{
    type: 'label',
    cap: 'Wind survey',
    coord: 'North Basin',
    anchor: { model: 'wind-turbine', zoomWithMap: true, animation: false, hover: 'callout' }
}
```

## 区域外观

<a id="regional-appearance"></a>

使用[地形材质插件](../Plugins/terrainMaterial.zh.md#entry-terrainmaterial)配置 `normalMap` 与 `normalMapMetadata`。在支持区域外观插件的构建中，`variant: 'standard'` 允许受支持的主题提供表面质感与描边方案；主题选择器请使用 `jam-map3d[jam-variant="standard"]`。当单张地图需要专属效果时，可就地编写局部质感配置。

| 插件选项                                   | 行为                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `terrainMaterial({ finish })`              | 可选 `'matte'`、`'alabaster'`、`'gloss'`、`'gemstone'`、`'jello'`、`'clay'`、`'wireframe'` 或 `'contours'`。                                                                                                                                                                                                                                                                          |
| `surface`、`side`                          | 覆盖指定表面上的 `roughness`、`metalness`、`transmission`、`opacity`、光学 `thickness`、`ior`、`clearcoat`、`reflectionStrength`、`faceted` 或 `wireframeOpacity`。`surface.normalStrength` 控制重点区域的法线贴图强度，设为 0 会分离重点区域纹理。在区域地图上，`surface.smoothing` 将原始地形起伏（`0`，默认）与完全平滑起伏（`1`）混合；它仅改变显示的地形，高程读数仍基于源 DEM。 |
| `bottom`、`bevel`                          | 设置 `bottom.opacity`，或为 `bevel.colored` 和 `bevel.grayed` 指定 `scope`（`'off'`、`'perimeter'` 或 `'slab'`）、`topRadius`、`bottomRadius` 或 `flatOnly`。半径为板块厚度的比例。底部倒角仅在 Flat 模式下生效；当场景不含非重点背景板块时，`bottomRadius: 'auto'` 会复用顶部半径。                                                                                                  |
| `colors`、`tuner`                          | 为着色区域提供有序的可解析纯色或颜色令牌调色板，以及可选的具名调节器或回调。调色板 alpha 会与板块不透明度相乘。                                                                                                                                                                                                                                                                       |
| `grayed`                                   | 为置灰区域提供有序 `colors` 调色板或单个 `color`、可选 `tuner` 以及独立 `opacity`。可分别为 Solid 与 Wireframe 调整填充色与不透明度。                                                                                                                                                                                                                                                 |
| `elevationHighlight`                       | 调整高海拔区域的提亮着色。                                                                                                                                                                                                                                                                                                                                                            |
| `terrainStrokes({ outline, route, grid })` | 每类描边均接受 `color` 和 `opacity`。`outline.width` 为数值型 rem 宽度，默认 `0.0625`。`outline.color: 'colored'` 跟随区域自身着色。`route.width` 为适配视图下管线的完整直径，以 rem 数值或 rem 字符串给出，默认 `0.1875rem`；设为 0 会隐藏管线与普通端点圆点但保留连线。                                                                                                             |
| `terrainLabels({ roles })`                 | 使用 `colored`、`grayed`、`external`、`line`（路线标签）、`ghost` 或 `label` 为地图标签包裹容器设置样式。引出标注样式可叠加于标签角色之上。`background`、`color`、`border`、`border-radius`、`padding`、`box-shadow`、`backdrop-filter` 和 `font-family` 均接受 CSS 字符串。                                                                                                          |

当前激活的着色方法会同时为 [Medlar](map.zh.md) 与 Mulberry 分配调色板槽位。在 Mulberry 上，置灰调色板用于提供 Flat 填充、Solid 起伏以及 Wireframe 下方的底色。如需区域间呈现可见区分，请提供多个有差异的置灰明度。

每个外观插件仅更新已挂载地图中各自负责的部分。局部材质设置会叠加在当前激活主题之上；移除局部设置后即显露激活主题的值。法线纹理的归属独立于表面质感（finish）。原生坐标标签使用 `stylize: 'item'`。Mulberry 会在聚焦切换时自动更新 `colored`、`grayed` 或 `external` 变体。主题配方可与 Medlar 共享 `item-colored`、`item-grayed`、`item-external` 与 `item-line` 钩子。`color.syncWithMap` 会跟随当前激活区域的着色，而定位方式保持独立可选。若需要让 `backdrop-filter` 采样标签后方的地图画面，请使用 `indicatorRenderer: 'dom'`。

### 迁移外观选项

<a id="migrate-appearance-options"></a>

请将按区域名键控的调色板替换为 `colors` 或 `grayed.colors` 中的有序数组。Mulberry 会按 `coloring` 策略分配数组槽位。在 `terrainLabels({ roles })` 中，请将 `reading` 迁移至 `colored`、`route` 迁移至 `line`、`background` 迁移至 `grayed`。旧版 `endpoint` 标签在属于背景区域时改用 `grayed`，位于所显示地理范围之外时改用 `external`。使用 `callout` 可在标签原有角色之上叠加特定于引出定位的样式处理。

### 等高线层级与不透明度

<a id="contour-layers-and-opacity"></a>

等高线会沿地形绘制开放的水平切面。在 `terrainMaterial` 中选择 `finish: 'contours'` 可用于主地形；使用 `backgroundMode: 'contours'` 或 `grayed: { finish: 'contours' }` 可用于背景；设置 `contours: true` 可同时启用两者。

`contourOptions.colored` 与 `contourOptions.grayed` 可独立配置。每个角色默认仅绘制描边、无填充。设置 `stroke: false` 可隐藏线条。`fill` 可设为 `'none'`、`'solid'` 或包含 `shape: 'circle' | 'hexagon' | 'square'` 的图案字典。`layerCount: 'auto'` 按高程自动决定间距，也可传入 1 至 128 的整数指定等距切面数量；单一切面会显示底面。`smoothness` 取值范围为 0 至 100，默认 10。

在区域地图上，`slabOpacity.colored` 与 `slabOpacity.grayed` 各自接受 `overall` 以及 `fill: { top, sidewall, bottom }`，数值范围为 0 至 1，值为 `0` 表示对应部分完全透明。省略某个填充项或设为 `'auto'` 将使用材质默认值。调色板 alpha 依然生效。在等高线模式下，`sidewall` 控制描边不透明度；填充不透明度会从最底层切面的 `bottom` 渐变至最高层的 `top`，单层切面使用 `bottom`。

将以下属性应用到[区域地图示例](#assemble-a-regional-map)。若你仍在其他质感中使用法线贴图，请在同一材质配方中保留法线贴图相关选项。

```javascript
{
    backgroundMode: 'contours',
    plugins: [Plugins.terrainMaterial({ finish: 'contours' })],
    contourOptions: {
        layerCount: 12,
        colored: { stroke: true, fill: 'solid' },
        grayed: { stroke: true, fill: 'none' }
    },
    slabOpacity: {
        colored: { overall: 0.8, fill: { top: 0.6, sidewall: 'auto', bottom: 0 } },
        grayed: { fill: { sidewall: 0.4 } }
    }
}
```

## 区域读数与路线标签

<a id="regional-readings-and-route-tags"></a>

在下方 URL 处提供[合成盆地 GeoJSON](examples/basin-regions.json) 与[盆地 DEM](examples/basin-dem.tif)。这两份文件与 [Medlar 示例](map.zh.md#regional-readings-and-route-tags)共用。读数使用已保存的地点坐标，路线标签跟随具有相同 ID 的连线。

```javascript
const plate = {
    backgroundColor: 'var(--jam-color-surface-default)',
    color: 'var(--jam-color-fg-default)',
    padding: '0.25rem 0.5rem',
    borderRadius: 'var(--jam-border-radius-s)'
};

export default {
    type: 'map3d',
    id: 'basin-map-3d',
    mapJSON: '/assets/terrain/basin-regions.json',
    dem: '/assets/terrain/basin-dem.tif',
    customAreas: ['North Basin', 'East Shelf'],
    backgroundMode: 'solid',
    viewMode: 'map',
    playing: false,
    indicatorRenderer: 'dom',
    style: { height: '24rem' },
    vars: { basinReading: 12 },
    connections: [{ id: 'basin-link', from: 'North Basin', to: 'East Shelf' }],
    customCoords: {
        labels: { 'North Basin': [-113.2, 39.45] },
        connections: {
            'basin-link': {
                startPoint: [-113.4, 38.5],
                midpoints: [[-111.95, 38.8]],
                endPoint: [-110.6, 38.5]
            }
        }
    },
    components: [
        {
            type: 'indicator',
            id: 'basin-reading',
            stylize: 'item',
            coord: 'North Basin',
            cap: 'North Basin',
            value: '{{basinReading}}',
            unit: 'MW',
            style: plate,
            attrs: { 'jam-map-3d-label-placement': 'lifted' }
        },
        {
            type: 'label',
            id: 'basin-route-tag',
            stylize: 'item-line',
            coord: 'basin-link',
            cap: 'Basin link',
            style: plate
        }
    ]
};
```
