import { resolveBrandMark } from './brands.mjs';
import { validateSameDirHref } from './semantics.mjs';

// Native JAML composition helpers; controllers supply all behavior.
export const words = {
    en: {
        theme: 'Theme',
        preset: 'Preset',
        motion: 'Motion',
        present: 'Present',
        export: 'Export',
        path: 'Path',
        map: 'Map',
        lens: 'Lens',
        find: 'Find',
        guide: 'Guide',
        close: 'Close',
        clear: 'Clear selection',
        play: 'Play',
        pause: 'Pause',
        resume: 'Resume',
        replay: 'Replay',
        all: 'Play all',
        previous: 'Previous',
        next: 'Next',
        fit: 'Fit',
        search: 'Find a node…',
        empty: 'No matching nodes',
        source: 'From',
        target: 'To',
        route: 'Shortest directed route',
        noRoute: 'No directed route connects these nodes.',
        upstream: 'Upstream',
        downstream: 'Downstream',
        relationships: 'Direct relationships',
        copy: 'Copy link',
        ready: 'Select a node to explore its connections.',
        still: 'Still',
        live: 'Live',
        light: 'Light',
        dark: 'Dark',
        grouped: 'Grouped stops · no direct relationship',
        forward: 'Forward relationship',
        reverse: 'Reverse traversal · arrow retains its authored direction',
        multiple: 'Multiple direct relationships',
        finished: 'Finished',
        reading: 'Reading depth',
        follow: 'Follow',
        legend: 'Legend',
        views: 'Diagrams',
        chapters: 'Chapters',
        selection: 'Selection',
        saved: 'Downloaded',
        unsupported: 'Unavailable in this browser',
        intent: 'Preview',
        locale: '中文',
        routePick: 'Choose two endpoints. Only directly authored arrows determine connectivity.',
        card: 'Share Card',
        pngCopy: 'Copy PNG',
        evidence: 'Evidence',
        context: 'Context',
        tag: 'Tag',
        brand: 'Brand',
        reach: 'Authored reachability',
        selected: 'selected',
        kinds: 'Types',
        viewport: 'Visible area',
        original: 'Original diagram',
        details: 'Details',
        explain: 'Explanation',
        drilldown: 'Drill down',
        back: 'Back',
        openSource: 'Open source',
        localOnly: 'Local reference only',
        payload: 'Payload',
        before: 'Before',
        after: 'After',
        sample: 'Sample',
        change: 'Change',
        attributes: 'Columns / Attributes',
        methods: 'Methods',
        share: 'Share',
        image: 'Image',
        vectorMotion: 'Vector & Motion',
        quickActions: 'Quick actions',
        shortcuts: 'Shortcuts',
        outline: 'Outline',
        overview: 'Overview',
        step: 'Step',
        fromPick: 'Click a node on the canvas or below to pick From.',
        toPick: 'Click any highlighted node on the canvas or below for To.',
        svgLight: 'SVG · Light',
        svgDark: 'SVG · Dark',
        collapseBranch: 'Collapse branch',
        expandBranch: 'Expand branch',
        expandAll: 'Expand all',
        openInHost: 'Open file',
        timing: 'Timing',
        service: 'Service',
        status: 'Status',
        ofWall: 'of wall',
        incomplete: 'incomplete',
        measured: 'Measured',
        illustrative: 'Illustrative',
        wallClock: 'Wall clock',
        citations: 'Citations'
    },
    'zh-CN': {
        theme: '主题',
        preset: '风格',
        motion: '动态',
        present: '演示',
        export: '导出',
        path: '路径',
        map: '地图',
        lens: '类型筛选',
        find: '查找',
        guide: '指南',
        close: '关闭',
        clear: '清除选择',
        play: '播放',
        pause: '暂停',
        resume: '继续',
        replay: '重播',
        all: '播放全部',
        previous: '上一章',
        next: '下一章',
        fit: '适应窗口',
        search: '查找节点…',
        empty: '没有匹配节点',
        source: '起点',
        target: '终点',
        route: '最短有向路径',
        noRoute: '这两个节点之间没有有向路径。',
        upstream: '上游',
        downstream: '下游',
        relationships: '直接关系',
        copy: '复制链接',
        ready: '选择节点，查看它的连接关系。',
        still: '静态',
        live: '动态',
        light: '浅色',
        dark: '深色',
        grouped: '同组步骤 · 没有直接连接',
        forward: '正向关系',
        reverse: '反向遍历 · 箭头保留原始方向',
        multiple: '多条直接关系',
        finished: '播放完成',
        reading: '阅读层级',
        follow: '跟随',
        legend: '图例',
        views: '图谱',
        chapters: '章节',
        selection: '选择',
        saved: '已下载',
        unsupported: '当前浏览器不支持',
        intent: '预览',
        locale: 'English',
        routePick: '选择两个端点。连通性仅由已绘制的有向关系决定。',
        card: '分享卡片',
        pngCopy: '复制 PNG',
        evidence: '证据',
        context: '上下文',
        tag: '标签',
        brand: '品牌',
        reach: '图中可达关系',
        selected: '已选择',
        kinds: '类型',
        viewport: '可见区域',
        original: '原始图谱',
        details: '详情',
        explain: '详细说明',
        drilldown: '下钻视图',
        back: '返回上级',
        openSource: '打开源码',
        localOnly: '仅本地路径参考',
        payload: '载荷结构',
        before: '变更前',
        after: '变更后',
        sample: '示例',
        change: '变更状态',
        attributes: '字段 / 属性',
        methods: '方法',
        share: '分享',
        image: '图片',
        vectorMotion: '矢量与动态',
        quickActions: '快捷操作',
        shortcuts: '快捷键',
        outline: '大纲',
        overview: '总览',
        step: '步骤',
        fromPick: '在画布或下方点击节点选择起点。',
        toPick: '在画布或下方点击高亮的可达节点作为终点。',
        svgLight: 'SVG · 浅色',
        svgDark: 'SVG · 深色',
        collapseBranch: '折叠分支',
        expandBranch: '展开分支',
        expandAll: '展开全部',
        openInHost: '打开文件',
        timing: '耗时明细',
        service: '所属服务',
        status: '状态',
        ofWall: '占总耗时',
        incomplete: '进行中 / 未知',
        measured: '实测耗时',
        illustrative: '示意时长',
        wallClock: '总耗时',
        citations: '来源引用'
    }
};

export const presetMeta = {
    classic: {
        en: ['Classic', 'Subtle dot matrix canvas'],
        'zh-CN': ['经典', '细腻点阵背景画布']
    },
    'signal-flow': {
        en: ['Signal Flow', 'Accent-tinted telemetry dots'],
        'zh-CN': ['信号流', '主题强调色点阵画布']
    },
    blueprint: {
        en: ['Blueprint', 'Engineering orthogonal grid'],
        'zh-CN': ['蓝图', '工程正交网格画布']
    },
    editorial: {
        en: ['Editorial', 'Clean solid surface canvas'],
        'zh-CN': ['刊物', '纯净无网格画布']
    }
};

export const presets = ['classic', 'signal-flow', 'blueprint', 'editorial'];

export const roles = {
    frontend: ['◻', 'Frontend', '前端'],
    backend: ['▣', 'Backend', '后端'],
    database: ['▤', 'Database', '数据库'],
    cloud: ['☁', 'Cloud', '云服务'],
    security: ['◇', 'Security', '安全'],
    messagebus: ['⇄', 'Message bus', '消息总线'],
    external: ['↗', 'External system', '外部系统'],
    start: ['◉', 'Start', '开始'],
    active: ['▶', 'Active', '活动'],
    waiting: ['◷', 'Waiting', '等待'],
    decision: ['◇', 'Decision', '判断'],
    success: ['✓', 'Success', '成功'],
    failure: ['×', 'Failure', '失败'],
    neutral: ['○', 'Neutral', '常规'],
    entity: ['⊞', 'Entity', '实体'],
    table: ['⊞', 'Table', '数据表'],
    view: ['⊟', 'View', '视图'],
    junction: ['⋈', 'Junction', '关联表'],
    class: ['◫', 'Class', '类'],
    interface: ['◎', 'Interface', '接口'],
    abstract: ['◇', 'Abstract', '抽象类'],
    enum: ['☰', 'Enum', '枚举'],
    record: ['◫', 'Record', '记录类'],
    struct: ['▣', 'Struct', '结构体'],
    module: ['◰', 'Module', '模块'],
    root: ['◈', 'Root', '根节点'],
    branch: ['⊢', 'Branch', '分支'],
    leaf: ['•', 'Leaf', '叶节点'],
    group: ['▢', 'Group', '分组'],
    capability: ['✦', 'Capability', '能力'],
    milestone: ['◆', 'Milestone', '里程碑'],
    incident: ['▲', 'Incident', '故障事件'],
    release: ['★', 'Release', '版本发布'],
    action: ['▸', 'Action', '操作'],
    note: ['✎', 'Note', '说明'],
    default: ['○', 'Default', '默认'],
    change: ['◇', 'Change', '变更'],
    alert: ['▲', 'Alert', '告警'],
    recovery: ['✓', 'Recovery', '恢复'],
    span: ['▬', 'Span', '耗时跨度'],
    request: ['→', 'Request', '请求'],
    service: ['▣', 'Service', '服务'],
    cache: ['⚡', 'Cache', '缓存'],
    queue: ['⇄', 'Queue', '队列'],
    critical: ['!', 'Critical path', '关键路径'],
    added: ['+', 'Added', '新增'],
    modified: ['◇', 'Modified', '修改'],
    removed: ['−', 'Removed', '移除'],
    unchanged: ['○', 'Unchanged', '未变更']
};

export const changePalette = Object.freeze({
    added: { color: 'success', border: 'var(--jam-color-fg-primary)', tint: 'color-mix(in srgb, var(--jam-color-fg-primary) 12%, var(--jam-color-surface-higher))', badge: '+ ADDED' },
    modified: { color: 'warn', border: 'var(--jam-color-fg-primary)', tint: 'color-mix(in srgb, var(--jam-color-fg-primary) 12%, var(--jam-color-surface-higher))', badge: '◇ MODIFIED' },
    removed: { color: 'error', border: 'var(--jam-color-fg-primary)', tint: 'color-mix(in srgb, var(--jam-color-fg-primary) 10%, var(--jam-color-surface-higher))', badge: '− REMOVED' },
    unchanged: { border: 'var(--jam-color-outline-subtle)', tint: '', badge: '' }
});

export function localizeError(error, locale = 'en') {
    const _raw = typeof error === 'string' ? error : String(error?.message || error || 'Unknown error');
    if (locale !== 'zh-CN') {
        return _raw;
    }
    const _table = [
        [/Choose a current route or reach before exporting a semantic card/i, '请先选中一条有效路径或可达关系，再导出语义卡片。'],
        [/The semantic card selection changed during export/i, '导出过程中当前选择已发生变化，已取消导出。'],
        [/The diagram changed or closed/i, '图谱已切换或关闭，导出已取消。'],
        [/Export requires static native JAML|cannot privately reconstruct/i, '当前图谱包含不支持离线重建的动态内容，无法导出。'],
        [/Native diagram geometry did not become ready/i, '原生图谱几何布局未能在规定时间内就绪。'],
        [/Invalid reading link template/i, '宿主提供的阅读链接模板无效，未访问剪贴板。'],
        [/Clipboard|NotAllowedError|permission/i, '浏览器拒绝了剪贴板写入权限，请尝试直接下载文件。'],
        [/MediaRecorder|webm|recording/i, '当前浏览器不支持视频录制或录制已中断。'],
        [/timed out|deadline/i, '导出或录制超时，请缩小范围后重试。']
    ];
    for (const [pattern, zh] of _table) {
        if (pattern.test(_raw)) {
            return zh;
        }
    }
    return `操作失败：${_raw}`;
}

export function formatProviderSourceUrl(repository, source) {
    if (!repository || repository.linkMode !== 'web' || !source?.path) {
        return null;
    }
    const _url = String(repository.url || '')
        .replace(/\.git$/i, '')
        .replace(/\/$/, '');
    const _rev = String(repository.revision || '');
    if (!/^[a-f0-9]{40}$/i.test(_rev)) {
        return null;
    }
    const _encodedPath = source.path.split('/').map(encodeURIComponent).join('/');
    if (/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/i.test(_url)) {
        const _frag = source.line ? `#L${source.line}${source.endLine && source.endLine !== source.line ? `-L${source.endLine}` : ''}` : '';
        return `${_url}/blob/${_rev}/${_encodedPath}${_frag}`;
    }
    if (/^https:\/\/gitee\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/i.test(_url)) {
        const _frag = source.line ? `#L${source.line}${source.endLine && source.endLine !== source.line ? `-${source.endLine}` : ''}` : '';
        return `${_url}/blob/${_rev}/${_encodedPath}${_frag}`;
    }
    return null;
}

/**
 * Validate and expand an optional host-provided data-reading-link-template attribute on <html>.
 * Throws on invalid, credential-bearing, unsupported-scheme, or multi-placeholder templates.
 */
export function resolveReadingLinkTemplate(template, stateQuery) {
    if (template === null || template === undefined || template === '') {
        return null;
    }
    const _raw = String(template);
    const _matches = _raw.match(/\{state\}/g);
    if (!_matches || _matches.length !== 1) {
        throw new TypeError('Invalid reading link template: requires exactly one {state} placeholder.');
    }
    let _parsed;
    try {
        _parsed = new URL(_raw.replace('{state}', 'STATE_TOKEN'));
    } catch {
        throw new TypeError('Invalid reading link template: must be an absolute URL.');
    }
    if (!['http:', 'https:', 'file:'].includes(_parsed.protocol) || _parsed.username || _parsed.password) {
        throw new TypeError('Invalid reading link template: only credential-free http, https, or file URLs are supported.');
    }
    return _raw.replace('{state}', encodeURIComponent(stateQuery));
}

export function readValidatedFromParam(search = globalThis.location?.search || '') {
    try {
        const _from = new URLSearchParams(search).get('from');
        if (!_from) {
            return null;
        }
        return validateSameDirHref(_from, 'Back link');
    } catch {
        return null;
    }
}

export const label = (cap, style = {}, attrs = {}) => ({ type: 'label', cap, attrs, style: { padding: '0', whiteSpace: 'pre-line', lineHeight: 1.5, ...style } });
export const box = (components = [], style = {}, attrs = {}) => ({ type: 'container', attrs, style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0', ...style }, components });
export const row = (components = [], style = {}, attrs = {}) => box(components, { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '6px', ...style }, attrs);
export const button = (cap, action, attrs = {}, extraStyle = {}) => ({
    type: 'button-ghost',
    cap,
    attrs: { role: 'button', tabindex: '0', 'aria-label': cap, ...attrs },
    style: { fontSize: '0.75rem', minHeight: '1.875rem', padding: '0.3125rem 0.6875rem', flex: 'none', borderRadius: 'var(--jam-border-radius-m)', ...extraStyle },
    onclick: action,
    onkeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            action.call(this, event);
        }
    }
});

export function isStandaloneHost() {
    try {
        return document.documentElement?.dataset?.archifyStandalone === 'true' || Boolean(document.querySelector?.('[data-archify-standalone="true"]'));
    } catch {
        return false;
    }
}

export const kbdBadge = (text) =>
    label(text, {
        fontSize: '0.65rem',
        fontFamily: 'var(--jam-typography-font-family-mono)',
        fontWeight: 600,
        padding: '0.0625rem 0.375rem',
        borderRadius: 'var(--jam-border-radius-xs)',
        border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
        background: 'var(--jam-color-surface-lower)',
        color: 'var(--jam-color-fg-muted)',
        lineHeight: 1.4,
        flex: 'none'
    });

export const menuSection = (heading, items = []) =>
    box(
        [
            label(heading, {
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--jam-color-fg-muted)',
                padding: '0.125rem 0.5rem 0'
            }),
            box(items, { gap: '0.125rem' })
        ],
        { gap: '0.25rem' }
    );

export const menuItem = ({ title, hint = '', badge = '', active = false, disabled = false, action, attrs = {} }) => ({
    type: 'container',
    attrs: {
        role: 'menuitem',
        tabindex: disabled ? '-1' : '0',
        'aria-disabled': String(!!disabled),
        'aria-checked': String(!!active),
        'data-viewer-menu-item': '',
        ...(active ? { 'data-viewer-menu-active': 'true' } : {}),
        ...attrs
    },
    style: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.625rem',
        padding: '0.4375rem 0.5625rem',
        borderRadius: 'var(--jam-border-radius-s)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        userSelect: 'none',
        boxSizing: 'border-box',
        width: '100%'
    },
    onclick(event) {
        if (disabled) {
            return;
        }
        action?.call(this, event);
    },
    onkeydown(event) {
        if (disabled) {
            return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            action?.call(this, event);
        }
    },
    components: [
        box(
            [
                label(title, {
                    fontSize: '0.78rem',
                    fontWeight: active ? 650 : 550,
                    color: active ? 'var(--jam-color-fg-primary)' : 'var(--jam-color-fg-default)',
                    lineHeight: 1.3
                }),
                ...(hint
                    ? [
                          label(hint, {
                              fontSize: '0.68rem',
                              color: 'var(--jam-color-fg-muted)',
                              lineHeight: 1.3
                          })
                      ]
                    : [])
            ],
            { gap: '0.0625rem', flex: '1', minWidth: '0' }
        ),
        ...(active ? [label('✓', { fontSize: '0.75rem', fontWeight: 700, color: 'var(--jam-color-fg-primary)', flex: 'none' })] : []),
        ...(badge ? [kbdBadge(badge)] : [])
    ]
});

export function replace(host, components) {
    for (const child of [...host.children]) {
        const _descendants = [...child.querySelectorAll('*')].reverse().concat(child);
        child.remove();
        for (const element of _descendants) {
            if (!element.isDestroyed && typeof element.destroy === 'function') {
                element.destroy();
            }
        }
    }
    host.append(...components.map((component) => jame(component)));
}

export function roleLabel(kind, locale) {
    const _role = roles[kind];
    return _role ? `${_role[0]} ${_role[locale === 'zh-CN' ? 2 : 1]}` : kind || (locale === 'zh-CN' ? '数据对象' : 'Artifact');
}

export function nativeDefinition(source) {
    const { archify, ...definition } = source;
    if (Array.isArray(definition.components)) {
        definition.components = definition.components.map(nativeDefinition);
    }
    if (archify?.id) {
        const _attrs = { ...definition.attrs, 'data-archify-node': archify.id, tabindex: '0', role: 'button', 'aria-label': archify.label };
        if (archify.change) {
            _attrs['data-archify-change'] = archify.change;
        }
        if (archify.emphasis) {
            _attrs['data-archify-emphasis'] = 'true';
        }
        if (Array.isArray(archify.evidence) && archify.evidence.length) {
            _attrs['data-archify-has-src'] = String(archify.evidence.length);
        }
        const _drill = Array.isArray(archify.drilldowns) ? archify.drilldowns : archify.drilldown !== undefined ? [typeof archify.drilldown === 'string' ? { href: archify.drilldown } : archify.drilldown] : archify.href ? [{ href: archify.href }] : null;
        if (_drill?.length) {
            const _firstDrill = _drill[0];
            _attrs['data-archify-drilldown'] = _drill.length === 1 ? _firstDrill?.href || _firstDrill?.diagram || '1' : String(_drill.length);
        }
        definition.attrs = _attrs;

        const _extraStyle = {};
        if (definition.style?.zIndex === undefined) {
            _extraStyle.zIndex = 2;
        }
        if (archify.change && changePalette[archify.change]) {
            const _p = changePalette[archify.change];
            if (_p.color) {
                definition.color = _p.color;
            }
            _extraStyle.borderColor = _p.border;
            if (_p.tint) {
                _extraStyle.background = _p.tint;
            }
            if (archify.change === 'removed') {
                _extraStyle.borderStyle = 'dashed';
                _extraStyle.opacity = 0.7;
            }
        }
        if (archify.emphasis) {
            _extraStyle.outline = 'var(--jam-border-width-s) solid var(--jam-color-fg-default)';
            _extraStyle.outlineOffset = 'var(--jam-border-width-s)';
        }
        if (Object.keys(_extraStyle).length) {
            definition.style = { ...definition.style, ..._extraStyle };
        }

        const _badges = [];
        const _brand = resolveBrandMark(archify.brand);
        if (_brand) {
            _badges.push({
                type: 'vanilla-img',
                attrs: {
                    src: _brand.dataUri,
                    alt: _brand.label,
                    title: `${_brand.label} (${_brand.license})`,
                    'data-archify-brand': _brand.key,
                    width: '20',
                    height: '20',
                    style: 'position:absolute;right:10px;top:10px;width:20px;height:20px;border-radius:var(--jam-border-radius-xs);pointer-events:none'
                }
            });
        }
        if (_drill?.length) {
            _badges.push(label(_drill.length === 1 ? '↗' : `↗${_drill.length}`, { position: 'absolute', right: '10px', bottom: '8px', fontSize: '11px', fontWeight: 700, opacity: 0.72, pointerEvents: 'none' }, { 'jam-artifact-exclude': '', 'data-archify-drilldown-mark': '' }));
        }
        if (_badges.length) {
            definition.components = [...(definition.components ?? []), ..._badges];
        }
    }
    return definition;
}

export function presetStyle(preset) {
    const _dot = 'color-mix(in srgb, var(--jam-color-fg-default) 14%, transparent)';
    const _line = 'color-mix(in srgb, var(--jam-color-fg-default) 8%, transparent)';
    const _signal = 'color-mix(in srgb, var(--jam-color-fg-primary) 18%, transparent)';
    if (preset === 'editorial') {
        return { backgroundImage: 'none', backgroundSize: 'auto' };
    }
    if (preset === 'blueprint') {
        return {
            backgroundImage: `linear-gradient(${_line} 1px, transparent 1px), linear-gradient(90deg, ${_line} 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
        };
    }
    if (preset === 'signal-flow') {
        return {
            backgroundImage: `radial-gradient(circle, ${_signal} 1.25px, transparent 1.25px)`,
            backgroundSize: '24px 24px'
        };
    }
    return {
        backgroundImage: `radial-gradient(circle, ${_dot} 1px, transparent 1px)`,
        backgroundSize: '22px 22px'
    };
}
