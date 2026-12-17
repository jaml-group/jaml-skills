import { box, button, isStandaloneHost, label, nativeDefinition, replace, row } from './viewer-ui.mjs';

const copy = {
    en: {
        before: 'Before',
        delta: 'Delta',
        after: 'After',
        theme: 'Theme',
        locale: '中文',
        proof: 'Proof level',
        nodes: 'Component changes',
        edges: 'Relationship changes',
        all: 'All',
        added: 'Added',
        removed: 'Removed',
        changed: 'Changed',
        moved: 'Moved',
        rerouted: 'Rerouted',
        'evidence-changed': 'Evidence',
        'presentation-changed': 'Style',
        empty: 'No matching factual changes in this category.',
        limitations: 'Coverage & limitations',
        field: 'Field',
        id: 'ID',
        status: 'Status',
        detail: 'Before → After'
    },
    'zh-CN': {
        before: '变更前',
        delta: '差异对比',
        after: '变更后',
        theme: '主题',
        locale: 'English',
        proof: '证据级别',
        nodes: '组件变更',
        edges: '关系变更',
        all: '全部',
        added: '新增',
        removed: '移除',
        changed: '修改',
        moved: '位置变更',
        rerouted: '路由变更',
        'evidence-changed': '源码证据',
        'presentation-changed': '样式变更',
        empty: '该分类下没有事实变更。',
        limitations: '覆盖范围与限制',
        field: '字段',
        id: '标识',
        status: '状态',
        detail: '变更前 → 变更后'
    }
};

const statusToken = {
    added: { color: 'success', bg: 'var(--jam-color-primary-default)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    removed: { color: 'error', bg: 'var(--jam-color-primary-default)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    changed: { color: 'warn', bg: 'var(--jam-color-primary-default)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    moved: { bg: 'var(--jam-color-primary-default)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    rerouted: { bg: 'var(--jam-color-primary-default)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    'evidence-changed': { bg: 'var(--jam-color-primary-strong)', on: 'var(--jam-color-on-primary)', fg: 'var(--jam-color-fg-primary)' },
    'presentation-changed': { bg: 'var(--jam-color-surface-highest)', on: 'var(--jam-color-fg-default)', fg: 'var(--jam-color-fg-muted)' }
};

function formatFieldDiff(item) {
    if (item.status === 'added') {
        const _v = item.after;
        return _v?.label ? `${_v.label}${_v.kind ? ` (${_v.kind})` : ''}` : item.id;
    }
    if (item.status === 'removed') {
        const _v = item.before;
        return _v?.label ? `${_v.label}${_v.kind ? ` (${_v.kind})` : ''}` : item.id;
    }
    return (item.fields || []).map((field) => `${field.field}: ${JSON.stringify(field.before)} → ${JSON.stringify(field.after)}`).join('\n');
}

/**
 * Create a native Jam-UI Before / Delta / After architecture comparison viewer.
 * Consumes factual output from compareNativeArchitectures() without inferring runtime risk.
 */
export function createComparisonViewer({ id = 'archify-compare', title = 'Architecture Comparison', before, after, report, locale = 'en' }) {
    if (!before?.canvas || !after?.canvas || !report?.changes) {
        throw new TypeError('Comparison viewer requires before/after native diagrams and a compareNativeArchitectures report.');
    }

    const _state = {
        tab: 'delta',
        filter: 'all',
        locale: locale === 'zh-CN' ? 'zh-CN' : 'en'
    };

    const _renderSummary = (w) => {
        const _n = report.summary?.nodes || {};
        const _e = report.summary?.edges || {};
        const _pill = (labelText, count, key) => {
            const _tok = statusToken[key];
            return {
                ...box([label(String(count ?? 0), { fontSize: '20px', fontWeight: 700, color: _tok?.fg || 'var(--jam-color-fg-default)' }), label(labelText, { fontSize: '11px', color: 'var(--jam-color-fg-muted)' })], {
                    padding: '10px 14px',
                    borderRadius: 'var(--jam-border-radius-m)',
                    border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                    background: 'var(--jam-color-surface-higher)',
                    minWidth: '108px',
                    gap: '2px'
                }),
                ...(_tok?.color ? { color: _tok.color } : {})
            };
        };
        return row([_pill(`${w.added} (N/E)`, `${_n.added ?? 0}/${_e.added ?? 0}`, 'added'), _pill(`${w.removed} (N/E)`, `${_n.removed ?? 0}/${_e.removed ?? 0}`, 'removed'), _pill(`${w.changed} (N/E)`, `${_n.changed ?? 0}/${_e.changed ?? 0}`, 'changed'), _pill(`${w.moved} / ${w.rerouted}`, `${_n.moved ?? 0}/${_e.rerouted ?? 0}`, 'moved'), _pill(`${w['evidence-changed']}`, `${_n['evidence-changed'] ?? 0}`, 'evidence-changed')], { gap: '10px' });
    };

    const _renderChangeList = (items, sectionTitle, w) => {
        const _filtered = _state.filter === 'all' ? items : items.filter((item) => item.status === _state.filter);
        return box(
            [
                label(`${sectionTitle} (${_filtered.length})`, { fontSize: '14px', fontWeight: 650 }),
                ...(_filtered.length
                    ? _filtered.map((item) => {
                          const _tok = statusToken[item.status] || statusToken['presentation-changed'];
                          return row(
                              [
                                  label(item.id, { fontFamily: 'var(--jam-typography-font-family-mono)', fontSize: '12px', fontWeight: 600, minWidth: '150px' }),
                                  {
                                      ...label(w[item.status] || item.status, {
                                          fontSize: '11px',
                                          fontWeight: 650,
                                          padding: '2px 8px',
                                          borderRadius: '999px',
                                          color: _tok.on,
                                          background: _tok.bg
                                      }),
                                      ...(_tok.color ? { color: _tok.color } : {})
                                  },
                                  label(formatFieldDiff(item), { fontSize: '12px', flex: '1', opacity: 0.85, overflowWrap: 'anywhere' })
                              ],
                              {
                                  padding: '10px 12px',
                                  borderRadius: 'var(--jam-border-radius-m)',
                                  border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                                  background: 'var(--jam-color-surface-higher)',
                                  gap: '12px',
                                  alignItems: 'flex-start'
                              }
                          );
                      })
                    : [label(w.empty, { fontSize: '13px', opacity: 0.68 })])
            ],
            { gap: '8px' }
        );
    };

    const _render = (root) => {
        const _w = copy[_state.locale];
        root.lang = _state.locale;

        replace(root.querySelector('[data-compare-part="toolbar"]'), [
            button(
                _w.before,
                () => {
                    _state.tab = 'before';
                    _render(root);
                },
                { 'aria-pressed': String(_state.tab === 'before'), 'data-compare-tab': 'before' }
            ),
            button(
                _w.delta,
                () => {
                    _state.tab = 'delta';
                    _render(root);
                },
                { 'aria-pressed': String(_state.tab === 'delta'), 'data-compare-tab': 'delta' }
            ),
            button(
                _w.after,
                () => {
                    _state.tab = 'after';
                    _render(root);
                },
                { 'aria-pressed': String(_state.tab === 'after'), 'data-compare-tab': 'after' }
            ),
            ...(isStandaloneHost()
                ? [
                      button(_w.theme, () => {
                          jam.setDarkMode(!jam.isDarkMode());
                      })
                  ]
                : []),
            button(_w.locale, () => {
                _state.locale = _state.locale === 'en' ? 'zh-CN' : 'en';
                _render(root);
            })
        ]);

        const _beforeView = root.querySelector('[data-compare-view="before"]');
        const _afterView = root.querySelector('[data-compare-view="after"]');
        const _deltaView = root.querySelector('[data-compare-view="delta"]');
        _beforeView.style.display = _state.tab === 'before' ? 'block' : 'none';
        _afterView.style.display = _state.tab === 'after' ? 'block' : 'none';
        _deltaView.style.display = _state.tab === 'delta' ? 'flex' : 'none';

        if (_state.tab === 'before' && typeof pear !== 'undefined') {
            const _c = _beforeView.firstElementChild;
            if (_c) {
                pear.fit(_c, undefined, { padding: 20, duration: 0 });
            }
        } else if (_state.tab === 'after' && typeof pear !== 'undefined') {
            const _c = _afterView.firstElementChild;
            if (_c) {
                pear.fit(_c, undefined, { padding: 20, duration: 0 });
            }
        }

        const _filters = ['all', 'added', 'removed', 'changed', 'moved', 'rerouted', 'evidence-changed', 'presentation-changed'];
        replace(_deltaView, [
            row([label(`${_w.proof}: ${report.proofLevel || 'authored'}`, { fontSize: '12px', fontWeight: 600, padding: '4px 10px', borderRadius: '999px', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }), label(`before: ${(report.before?.snapshotSha256 || '').slice(0, 12)} · after: ${(report.after?.snapshotSha256 || '').slice(0, 12)}`, { fontSize: '12px', fontFamily: 'ui-monospace,monospace', opacity: 0.7 })]),
            _renderSummary(_w),
            row(
                _filters.map((key) =>
                    button(
                        _w[key] || key,
                        () => {
                            _state.filter = key;
                            _render(root);
                        },
                        { 'aria-pressed': String(_state.filter === key), 'data-compare-filter': key }
                    )
                )
            ),
            _renderChangeList(report.changes.nodes || [], _w.nodes, _w),
            _renderChangeList(report.changes.edges || [], _w.edges, _w),
            box([label(_w.limitations, { fontSize: '13px', fontWeight: 650 }), ...(report.limitations || []).map((note) => label(`• ${note}`, { fontSize: '12px', opacity: 0.78 }))], { padding: '12px 14px', borderRadius: 'var(--jam-border-radius-m)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', gap: '4px' })
        ]);
    };

    return {
        ...box([row([label(title, { fontSize: '20px', fontWeight: 650, flex: '1' }), row([], {}, { 'data-compare-part': 'toolbar' })], { justifyContent: 'space-between' }), box([], { gap: '14px', padding: '12px 0' }, { 'data-compare-view': 'delta' }), box([nativeDefinition(before.canvas)], { display: 'none', position: 'relative', height: 'max(600px, calc(100vh - 180px))', overflow: 'auto', borderRadius: 'var(--jam-border-radius-l)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }, { 'data-compare-view': 'before' }), box([nativeDefinition(after.canvas)], { display: 'none', position: 'relative', height: 'max(600px, calc(100vh - 180px))', overflow: 'auto', borderRadius: 'var(--jam-border-radius-l)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }, { 'data-compare-view': 'after' })], { width: '100%', minHeight: '100vh', boxSizing: 'border-box', padding: '18px 22px', gap: '10px' }),
        id,
        styles: ['color.default', 'background.default', 'interact.keyScope(ring:false)'],
        attrs: { 'data-archify-compare': '', lang: _state.locale },
        methods: {
            getCompareState() {
                return { ..._state, summary: report.summary, proofLevel: report.proofLevel };
            },
            setTab(tab) {
                if (['before', 'delta', 'after'].includes(tab)) {
                    _state.tab = tab;
                    _render(this);
                }
            }
        },
        onmount() {
            _render(this);
        }
    };
}
