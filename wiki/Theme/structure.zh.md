# 主题结构

[English](structure.md)

不要在主题架构中硬编码父级包或工作区目录。用户可以根据项目需要将主题文件夹放置在任意位置。

以主题名称作为文件夹根目录：

```text
src/[theme]/
├── index.mjs          default-exported theme option
├── styles/
│   └── index.scss     the complete theme stylesheet
├── assets/            optional theme-owned resources
│   ├── fonts/
│   ├── images/
│   ├── scripts/       explicitly imported ES module helpers
│   └── i18n/           theme and swatch labels
└── tokens/
    ├── sys.mjs        complete sys, plus an optional sparse mode branch
    ├── cmpt.mjs       overrides of supported component seams
    └── chart.mjs      optional ECharts overrides
```

仅在主题确实需要时才添加以下文件：用于大型配色板声明的 `swatches/[swatch].mjs`、用于设计工具配方元数据的 `recipes.mjs`，以及由多个主题共享的项目级基础原语文件 `src/ref.mjs`。

## 最小主题模块

<a id="minimal-theme-module"></a>

这个完整模块是一个可直接运行的起点。后续的每项设计决策都是在细化其中的某一个文件。

`tokens/sys.mjs` 合并导出的基线以确保注册的 `sys` 完整无缺，并将模式例外项保存在稀疏分支中：

```js
import { hslToken as hsl, lumiOPart as lumiO, merge, px2RemToken as rem, sysLit, tokenize } from '@jam/jam-ui';

export const sys = tokenize(
    merge(sysLit, {
        typography: { fontFamily: { ui: '"Inter", system-ui, sans-serif' } },
        border: { radius: { s: rem(4), m: rem(6), l: rem(8) } },
        color: {
            surface: {
                lowest: hsl(215, 0.12, lumiO(48)),
                lower: hsl(215, 0.1, lumiO(47)),
                default: hsl(215, 0.08, lumiO(46)),
                higher: hsl(215, 0.08, lumiO(45)),
                highest: hsl(215, 0.08, lumiO(44))
            }
        }
    })
);

export const darkSys = tokenize({
    color: {
        surface: { lowest: hsl(215, 0.16, lumiO(48)) }
    }
});
```

`tokens/cmpt.mjs` 仅覆盖受支持的接缝，并引用 `sys` 中的令牌：

```js
import { tokenize } from '@jam/jam-ui';
import { sys } from './sys.mjs';

export const cmpt = tokenize({
    button: { borderRadius: sys.border.radius.s },
    input: { focus: { outlineColor: sys.color.primary.default } }
});
```

`styles/index.scss` 存放直接挂载在框架选择器上的无包裹配方：

```scss
body {
    font-family: var(--jam-typography-font-family-ui);
}

.jam-app-style {
    background-color: var(--jam-color-surface-lowest);
}

.jam-card-style,
.jam-tile-style {
    background-color: var(--jam-color-surface-default);
    border-radius: var(--jam-border-radius-l);
}
```

`index.mjs` 通过显式的配方导入来组装主题声明、样式表、样式、配色板和令牌。请勿在此模块中进行导入时的翻译注册。当主题默认偏好分离式留白外壳时，设置 `shellGutter: true`（省略或设为 `false` 表示默认贴边分割线外壳；用户与应用仍可实时在贴边与留白模式间切换）。第一个配色板承载令牌桶，后续配色板会继承它们。

```js
import indexStyle from './styles/index.scss';
import { cmpt } from './tokens/cmpt.mjs';
import { darkSys, sys } from './tokens/sys.mjs';

export default {
    name: 'Harbor',
    author: 'Example',
    shellGutter: false,
    styles: {
        'document.header': [Styles.stylesheet(indexStyle)]
    },
    swatches: [
        {
            name: 'Harbor Blue',
            accentColor: 'hsl(211 65% 43%)',
            colorSet: ['hsl(211 65% 43%)', 'hsl(163 43% 40%)', 'hsl(31 70% 48%)', 'hsl(285 35% 54%)'],
            tokens: { sys, cmpt, dark: { sys: darkSys } }
        },
        {
            name: 'Harbor Moss',
            accentColor: 'hsl(150 40% 36%)',
            colorSet: ['hsl(150 40% 36%)', 'hsl(211 55% 48%)', 'hsl(36 66% 47%)', 'hsl(305 33% 51%)']
        }
    ]
};
```

在 Jam-UI 2.0.0 及更高版本中，页面字体会自动跟随 `sys.typography.fontFamily.ui`；上面显式的 `body` 规则可在更早的运行时版本上保持一致效果。

## `index.mjs`

`index.mjs` 是配方入口文件。它负责组装主题选项、配色板、令牌、样式以及显式导入的配方。

它必须将主题选项作为模块的默认导出。主题加载器期望默认导出是一个与 `new Theme(option)` 兼容的普通对象。

```js
import indexStyle from './styles/index.scss';
import { chart } from './tokens/chart.mjs';
import { cmpt } from './tokens/cmpt.mjs';
import { darkSys, sys } from './tokens/sys.mjs';

export default {
    name: 'Example',
    styles: {
        'document.header': [Styles.stylesheet(indexStyle)],
        button: ['hover.withbg']
    },
    swatches: [
        {
            name: 'Blue',
            accentColor: 'hsl(210, 90%, 52%)',
            colorSet: ['hsl(210, 90%, 52%)', 'hsl(174, 72%, 42%)', 'hsl(262, 70%, 62%)'],
            tokens: { sys, cmpt, chart, dark: { sys: darkSys } }
        }
    ]
};
```

上方的运行时主题选项特意不导入 `recipes.mjs`。设计工具、校验器以及导入/导出脚本在需要设计期配方路径元数据时可直接导入它。配方路径会在运行前编译为完整的 CSS 样式表。

`styles` 映射表与元素的 `descStyles` 共用选择器语法。主题中的数组值形式请参阅[主题样式条目形式](./stylesheets.zh.md#style-entry-forms)。应用主题时，样式会按配方顺序全局挂载。集成的 SCSS 请使用 `Styles.stylesheet(importedStyle)`，引用了打包媒体资源的样式表请使用[样式表解析器](#theme-assets)，运行时行为请使用原生样式配方。

只有 JavaScript `styles` 对象和元素 `descStyles` 中的选择器键会经过简写选择器精炼（refinement）。导入的 SCSS 不会经过精炼：请直接编写字面运行时选择器，例如 `.jam-list-style[jam-variant='legend'] > .jam-item-style`，切勿编写 `list-legend > item` 这样的字典简写。

当主题包构建以 `src/*/index.mjs` 为入口时，每个主题文件夹会直接构建为 `[theme].mjs`。不要额外添加冗余的顶层 `src/[theme].mjs` 包装文件。

## `styles/`

`styles/index.scss` 是注册在 `document.header` 下的完整样式表。当体积增大时，可按其覆盖的主要运行时角色拆分为扁平的局部文件，并在 `index.scss` 中使用 `@use` 引入，从而让构建产物依然保持为一份集成样式表：

```text
styles/index.scss
styles/sidebar.scss
styles/popup.scss
```

保持 `index.scss` 无包裹，并遵循[样式表](stylesheets.zh.md)中描述的角色驱动选择器结构。保持配方由角色驱动；角色可通过稳定的 `jam-variant` 值进行细化。`body`、JAML 元素以及内置插件角色均可作为框架拥有的根选择器或细化条件，其后可接嵌套连接符与框架状态。允许使用主题局部的自定义属性，但不允许使用依赖具体项目的自定义类名。

## `tokens/`

`tokens/` 存放主题局部的运行时令牌决策：

```text
tokens/sys.mjs
tokens/cmpt.mjs
tokens/chart.mjs
```

`ref` 是纯数据形式的项目级编写基础，不是主题局部的运行时令牌模块。请在需要解析其值的 `sys.mjs`、`cmpt.mjs`、`chart.mjs` 或构建工具中导入它，不要将其导入 `index.mjs` 用于配色板注册。

`sys` 属于主题/配色板语义层。除非项目有意在多个主题间共享同一套语义系统，否则请将其保留在主题目录内。

`cmpt.mjs` 是精简的、由框架支持的组件令牌白名单。当主题需要覆盖受支持的、可复用或参与计算的基础角色/元素值时才保留它。不要把一次性导入的设计稿数值保存为组件令牌，也不要新增主题私有的顶层接缝；请遵循[令牌](./tokens.zh.md#cmpt)中的支持列表。

请将 `darkSys` 这类模式专属导出放在其根令牌模块旁边。遵循[令牌模块契约](./tokens.zh.md#token-module-contract)构建完整的根 `sys`，并遵循[模式专属覆盖](./tokens.zh.md#mode-specific-overrides)编写稀疏的配对覆盖。不要创建模式专属的 `chart` 模块。

`chart.mjs` 导出一个声明式的 ECharts 覆盖字典。运行时图表构建器会先提供自适应基础主题以及当前激活的 JAML 色彩集调色板，再为每个图表元素解析并合并这些覆盖项。不要在此导出预构建的浅色/深色主题，也不要重复声明配色板颜色。

配方元数据属于设计期元数据。当主题需要样式路径校验、导入/导出或设计工具集成时，请将其保存在运行时令牌集合之外。不要把配方路径转换为运行时样式表变量，也不要将其作为配色板覆盖桶纳入其中。

多主题包可以采用如下目录结构组织其共享基础：

```text
src/ref.mjs
src/[theme]/recipes.mjs
src/[theme]/tokens/sys.mjs
src/[theme]/tokens/cmpt.mjs
src/[theme]/tokens/chart.mjs
```

在 `src/[theme]/tokens/*.mjs` 中，从上两级目录导入共享基础：

```js
import { ref } from '../../ref.mjs';
```

不要调用 `tokenize(ref, 'ref')`，也不要创建 `[theme]/tokens/ref.mjs`。请将 `ref` 作为纯数据导出在运行时令牌目录之外，使其值在注册前编译进 `sys`、`cmpt`、`chart` 或生成的样式表输出中。

不要创建一个要求所有后续主题都必须导入的特殊 `default` 主题。共享基础应放在项目级编写模块中，而不是放在被继承的主题文件夹里。

## `swatches/`

当配色板声明过于庞大、不适合直接留在 `index.mjs` 中时，将其放在 `swatches/` 目录下。

配色板声明较短时保留在 `index.mjs` 中即可；当它们体积较大、数量较多或更适合独立维护时，再拆分到 `swatches/[swatch].mjs`。

```js
export default {
    name: 'Blue',
    accentColor: 'hsl(210, 90%, 52%)',
    colorSet: ['hsl(210, 90%, 52%)', 'hsl(174, 72%, 42%)', 'hsl(262, 70%, 62%)'],
    tokens: { sys, cmpt, chart, dark: { sys: darkSys } }
};
```

配色板用于表达有意义的强调色/色彩集变体。不要仅仅为了表示浅色/深色模式而创建默认的 `Light` 和 `Dark` 配色板。

常规的深浅色自适应请使用 `lumiO`。仅当某个令牌在特定模式下需要不同色值时，才使用 `tokens.light` 或 `tokens.dark`。仅当某个具体的强调色/色彩集变体需要偏好某种页面主体模式时，才添加配色板的 `darkMode` 键；它只选择模式，不定义令牌值。

## 配色板覆盖

<a id="swatch-overrides"></a>

在主题中，`swatch.accentColor`、`swatch.colorSet` 和 `swatch.colorScheme` 是描述配色板色彩配置的标准方式。`swatch.darkMode` 为可选项，仅应用于有意控制模式的配色板。

第一个配色板提供由后续配色板继承的令牌桶。请在其中注册完整的 `sys`；模块构建请参阅[令牌模块契约](./tokens.zh.md#token-module-contract)，令牌桶替换与模式继承请参阅[配色板继承](./tokens.zh.md#swatch-inheritance)。

在运行时，`swatch.darkMode` 仅代表该配色板偏好的页面主体模式。Jam-UI 会在应用模式切换之前先解析该目标模式对应的激活令牌分支。页面主体模式的切换会重建全局激活的令牌投影，而嵌套元素的局部模式切换不会。

运行时用户设置可能会覆盖配色板的色彩行为。如果应用或用户已经设置了强调色、色彩集、配色方案或深色模式偏好，切换主题时可能会保留该运行时偏好，而不会盲目套用配色板中的值。

在编写 JAML 示例时，仅当所需示例明确要求深色模式、特定强调色或色彩集时，才设置 `jam.darkMode`、`jam.accolor` 或色彩集配置。不要在无关示例中强制设置这些全局项。

## 主题资源

<a id="theme-assets"></a>

将主题自有的字体放在 `assets/fonts/`，图片放在 `assets/images/`，ES 模块辅助脚本放在 `assets/scripts/`，标签字典放在 `assets/i18n/`。构建过程会将 `assets/scripts/` 视为源码，并通过配方中的显式导入打包辅助脚本。主题发现机制会加载构建产出的主题模块。

打包主题可以声明 `styles: ({ asset, stylesheet }) => ({ ... })`。`asset('images/texture.webp')` 会返回该文件在交付主题的资源目录中的 URL，可将其传给接收图片 URL 的原生配方，例如[标准地图图片层](authoring.zh.md#standard-map-recipe)。`stylesheet(css)` 会将导入 CSS 中的 `url('../assets/...')` 引用相对于交付的主题模块重新定向基址。浏览器仅在样式表或配方实际用到字体和图片时才会请求它们。

### 使用打包字体与图片

<a id="use-a-packaged-font-and-image"></a>

在[最小主题模块](#minimal-theme-module)中，将 `sys.typography.fontFamily.ui` 设为 `'"Harbor Sans", system-ui, sans-serif'`。添加 `assets/fonts/harbor-sans.woff2`，并在 `styles/index.scss` 中加入如下规则：

```scss
@font-face {
    font-family: 'Harbor Sans';
    src: url('../assets/fonts/harbor-sans.woff2') format('woff2');
    font-display: swap;
}
```

添加 `assets/images/texture.webp`，并将默认导出的主题选项中的 `styles` 字段设为下方的 `styles` 函数，同时复用最小模块中的样式表导入。

```js
import indexStyle from './styles/index.scss';

const styles = ({ asset, stylesheet }) => ({
    'document.header': [Styles.stylesheet(stylesheet(indexStyle))],
    'main > tile': [Styles.css({ backgroundImage: `url("${asset('images/texture.webp')}")` })]
});
```

### 主题与配色板标签

<a id="theme-and-swatch-labels"></a>

编写 `assets/i18n/en.json`、`zh.json` 以及按规范区域标签命名的其他字典文件。每个字典均可提供展示用 `name` 以及以主题稳定配色板 ID 为键的 `swatches`。对于上述最小主题，`assets/i18n/en.json` 可写成：

```json
{
    "name": "Harbor Workshop",
    "swatches": {
        "Harbor Blue": "Deep Water",
        "Harbor Moss": "Tidal Moss"
    }
}
```

请保持主题和配色板 ID 稳定，以确保已保存的选择有效。例如，内置主题中 ID 为 `Strand` 的主题在英文下显示为 `Slate Relay`。标签作用域限定在所属主题内，因此两个主题可以使用相同的配色板 ID。选择器操作及其他共享控件的文案应保留在 Jam-UI 的框架翻译中。

构建过程会声明可用的区域字典并内嵌英文回退字典。每个标签的解析顺序为：当前激活区域、其父级区域标签、已配置的回退链、打包内嵌的英文，最后回退到稳定 ID。已声明的字典会为所有已注册主题（包括未激活的主题）异步加载，已打开的选择器会在标签到达时自动更新。`jam.themeReady` 覆盖主题初始化过程，不依赖于区域字典和媒体资源的请求。不含标签资源的旧版主题会沿用共享翻译查找。

使用 `jam.getThemeLabel(themeId)` 读取主题当前的展示名称；使用 `jam.getThemeLabel(swatchId, 'swatch', themeId)` 读取该主题下的配色板标签。查询配色板标签时若省略所属主题参数，则默认使用当前主题。保存或应用选择时请始终保留稳定 ID。

## 构建与发现

<a id="build-and-discovery"></a>

主题构建会为每个主题输出一个扁平的浏览器 ES 模块，并在其旁边输出对应资源：

```text
dist/
├── themes.json
├── harbor.mjs
└── harbor/
    └── assets/
        ├── fonts/harbor-sans.woff2
        ├── images/texture.webp
        └── i18n/{en,zh}.json
```

每个编译后的模块都是一个浏览器 ES 模块，其默认导出为主题选项。构建过程按以下方式生成：

-   从 `@jam/jam-ui` 导入的内容会解析为运行时的 `jam` 全局对象（例如 `jam.tokenize`、`jam.merge`、`jam.sysLit`），因此模块本身不会携带框架副本。
-   `Styles` 是运行时全局对象，直接使用即可。
-   导入的 SCSS 会编译为 CSS 字符串，再传递给 `Styles.stylesheet(...)`。

对于[打包资源示例](#use-a-packaged-font-and-image)，请使用支持资源的主题构建流程。对于使用对象形式 `styles` 映射的独立模块，你可以将外部依赖 `@jam/jam-ui` 映射到全局 `jam` 并将 SCSS 编译为内联 CSS 字符串，或者直接使用这些全局对象与 CSS 字符串手写模块。

迁移构建产物时，请将扁平模块与其 `[theme]/assets/` 目录一并保留，同时带上目录索引和任何共享 chunk。主题监听构建器能够自动发现新增和删除的主题与资源。重新构建后，请检查所提供的文件与目录索引，然后刷新整个页面以加载更新后的模块。

为了实现自动发现，构建会在编译后的主题模块旁生成 `themes.json` 索引。它是一个 JSON 数组，每个模块对应一条记录，运行时会读取每条记录的 `name` 作为模块文件名。

```json
[{ "name": "harbor.mjs" }, { "name": "studio.mjs" }]
```

开发服务器可能会将该文件生成为包含 `type`、`mtime`、`size` 等额外字段的目录清单；运行时只会读取 `name`。

在运行时，`initThemes()` 会读取 `${Theme.assetsPath}/themes.json`，从同一目录加载每个索引到的模块，并将其默认导出注册为主题。`Theme.assetsPath` 默认为 `assets/themes`；若嵌入式宿主将资源放在其他基础 URI 下，可在 `jam.themeReady` 启动前修改该属性。

`Theme.reload()` 默认刷新当前页面。自行接管导航或 webview 生命周期的宿主可以替换此静态方法，但须保留与 `switchTheme()` 所使用的相同的无参数契约。

对主题作者而言，实际工作流如下：

```text
create src/[theme]/index.mjs
build themes package
serve/copy dist assets
runtime discovers assets/themes/[theme].mjs through assets/themes/themes.json
```
