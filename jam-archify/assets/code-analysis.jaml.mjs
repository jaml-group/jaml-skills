import { label, box, row, button } from './viewer-ui.mjs';

function escapeXml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function buildAtlasSvg(report, selectedPath = null) {
    const _modules = (report.modules || []).slice(0, 48);
    const _edges = report.edges || [];
    const _cycleNodes = new Set((report.cycles || []).flat());
    const _width = 920;
    const _cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(_modules.length))));
    const _cellW = 205;
    const _cellH = 74;
    const _gapX = 24;
    const _gapY = 26;
    const _rows = Math.max(1, Math.ceil(_modules.length / _cols));
    const _height = Math.max(420, 68 + _rows * (_cellH + _gapY) + 40);
    const _pos = new Map();

    const _nodesXml = _modules.map((mod, idx) => {
        const _c = idx % _cols;
        const _r = Math.floor(idx / _cols);
        const _x = 24 + _c * (_cellW + _gapX);
        const _y = 44 + _r * (_cellH + _gapY);
        _pos.set(mod.path, { x: _x, y: _y, cx: _x + _cellW / 2, cy: _y + _cellH / 2 });
        const _inCycle = _cycleNodes.has(mod.path);
        const _isHot = mod.hotspotScore >= 40;
        const _isSel = selectedPath === mod.path;
        const _stroke = _isSel ? 'var(--jam-color-primary-default)' : _inCycle ? 'var(--jam-color-quaternary-default)' : _isHot ? 'var(--jam-color-tertiary-default)' : 'var(--jam-color-outline-subtle)';
        const _strokeOp = _isSel || _inCycle || _isHot ? '0.95' : '0.85';
        const _name = mod.path.split('/').slice(-2).join('/');
        return `<g data-analysis-node="${escapeXml(mod.path)}" style="cursor:pointer"><rect x="${_x}" y="${_y}" width="${_cellW}" height="${_cellH}" rx="8" fill="var(--jam-color-surface-higher)" stroke="${_stroke}" stroke-opacity="${_strokeOp}" stroke-width="${_isSel ? 2.6 : 1.5}"/><text x="${_x + 10}" y="${_y + 22}" font-size="10" font-weight="700" fill="${_inCycle ? 'var(--jam-color-fg-quaternary)' : _isHot ? 'var(--jam-color-fg-tertiary)' : 'var(--jam-color-fg-muted)'}">${escapeXml(mod.language.toUpperCase())} · ${mod.loc}L · C${mod.complexity}</text><text x="${_x + 10}" y="${_y + 42}" font-size="12" font-weight="700" fill="var(--jam-color-fg-default)">${escapeXml(_name.slice(0, 26))}</text><text x="${_x + 10}" y="${_y + 60}" font-size="10.5" fill="var(--jam-color-fg-muted)">in:${mod.fanIn} · out:${mod.fanOut} · I:${mod.instability.toFixed(2)}</text></g>`;
    });

    const _edgesXml = _edges.map((edge) => {
        const _a = _pos.get(edge.from);
        const _b = _pos.get(edge.to);
        if (!_a || !_b) {
            return '';
        }
        const _isCycleEdge = _cycleNodes.has(edge.from) && _cycleNodes.has(edge.to);
        return `<line x1="${_a.cx}" y1="${_a.cy}" x2="${_b.cx}" y2="${_b.cy}" stroke="${_isCycleEdge ? 'var(--jam-color-quaternary-default)' : 'var(--jam-color-outline-subtle)'}" stroke-opacity="${_isCycleEdge ? '0.78' : '0.45'}" stroke-width="${_isCycleEdge ? '2' : '1.2'}"/>`;
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${_width} ${_height}" style="width:100%;height:auto;display:block;"><g>${_edgesXml.join('')}</g><g>${_nodesXml.join('')}</g></svg>`;
}

function buildRadialSvg(report, selectedPath = null) {
    const _modules = [...(report.modules || [])].sort((a, b) => b.fanIn + b.fanOut - (a.fanIn + a.fanOut)).slice(0, 32);
    const _edges = report.edges || [];
    const _cycleNodes = new Set((report.cycles || []).flat());
    const _size = 640;
    const _cx = _size / 2;
    const _cy = _size / 2;
    const _r = 225;
    const _pos = new Map();

    const _nodesXml = _modules.map((mod, idx) => {
        const _angle = (idx / Math.max(1, _modules.length)) * Math.PI * 2 - Math.PI / 2;
        const _x = _cx + _r * Math.cos(_angle);
        const _y = _cy + _r * Math.sin(_angle);
        _pos.set(mod.path, { x: _x, y: _y });
        const _inCycle = _cycleNodes.has(mod.path);
        const _radius = Math.min(18, 6 + Math.sqrt(mod.fanIn + mod.fanOut) * 2.5);
        const _color = selectedPath === mod.path ? 'var(--jam-color-primary-default)' : _inCycle ? 'var(--jam-color-quaternary-default)' : mod.hotspotScore >= 40 ? 'var(--jam-color-tertiary-default)' : 'var(--jam-color-secondary-default)';
        const _lblX = _cx + (_r + 22) * Math.cos(_angle);
        const _lblY = _cy + (_r + 22) * Math.sin(_angle);
        const _anchor = Math.cos(_angle) >= 0 ? 'start' : 'end';
        const _short = mod.path.split('/').pop();
        return `<g data-analysis-node="${escapeXml(mod.path)}" style="cursor:pointer"><circle cx="${_x.toFixed(1)}" cy="${_y.toFixed(1)}" r="${_radius.toFixed(1)}" fill="${_color}" fill-opacity="0.88"/><text x="${_lblX.toFixed(1)}" y="${(_lblY + 3).toFixed(1)}" text-anchor="${_anchor}" font-size="10.5" fill="var(--jam-color-fg-default)" opacity="0.85">${escapeXml(_short.slice(0, 20))}</text></g>`;
    });

    const _chordsXml = _edges.map((edge) => {
        const _a = _pos.get(edge.from);
        const _b = _pos.get(edge.to);
        if (!_a || !_b) {
            return '';
        }
        const _isCycle = _cycleNodes.has(edge.from) && _cycleNodes.has(edge.to);
        return `<path d="M${_a.x.toFixed(1)},${_a.y.toFixed(1)} Q${_cx},${_cy} ${_b.x.toFixed(1)},${_b.y.toFixed(1)}" fill="none" stroke="${_isCycle ? 'var(--jam-color-quaternary-default)' : 'var(--jam-color-outline-subtle)'}" stroke-opacity="${_isCycle ? '0.72' : '0.4'}" stroke-width="${_isCycle ? '1.8' : '1'}"/>`;
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${_size} ${_size}" style="width:100%;max-width:660px;margin:0 auto;height:auto;display:block;"><circle cx="${_cx}" cy="${_cy}" r="${_r}" fill="none" stroke="var(--jam-color-outline-faint)" stroke-dasharray="4 4"/>${_chordsXml.join('')}${_nodesXml.join('')}</svg>`;
}

function buildMarkdownReview(report) {
    const _lines = [`# Code Analysis Report · ${report.repoName || 'Repository'}`, '', `- Analyzed files: **${report.summary.files}** (${(report.summary.languages || []).join(', ')})`, `- Internal dependencies: **${report.summary.edges}**`, `- Dependency cycles (SCC): **${report.summary.cycles}**`, `- Coupling/complexity hotspots: **${report.summary.hotspots}**`, `- Layer violations: **${report.summary.layerViolations}**`, `- Preparation time: **${report.summary.durationMs} ms**`, '', '> Note: Static dependency and complexity findings guide investigation; they do not prove runtime failures on their own.', '', '## Prioritized Findings', ''];
    for (const f of report.findings || []) {
        _lines.push(`### [${f.severity.toUpperCase()}] ${f.title}`, '', f.detail, '', `**Suggested scoped task:** ${f.aiTask}`, '');
    }
    return _lines.join('\n');
}

/**
 * Native Jam-UI Code Analysis & Architecture Diagnosis Workbench.
 */
export function createCodeAnalysisWorkbench(report) {
    const _locale = report.locale === 'zh-CN' ? 'zh-CN' : 'en';
    const _isZh = _locale === 'zh-CN';
    const _findings = report.findings || [];
    const _modules = report.modules || [];
    const _moduleMap = new Map(_modules.map((m) => [m.path, m]));

    const _statPill = (k, v, accent = null) =>
        box([label(k, { fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--jam-color-fg-muted)' }), label(String(v), { fontSize: '20px', fontWeight: 800, ...(accent ? { color: accent } : {}) })], {
            padding: '10px 14px',
            borderRadius: 'var(--jam-border-radius-m)',
            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
            background: 'var(--jam-color-surface-higher)',
            minWidth: '112px',
            gap: '2px'
        });

    return {
        type: 'container',
        id: 'archify-code-analysis-workbench',
        styles: ['color.default', 'background.default'],
        attrs: { 'data-archify-code-analysis': report.repoName || 'repo', lang: _locale },
        style: {
            width: '100%',
            minHeight: '100vh',
            boxSizing: 'border-box',
            padding: '18px 22px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxWidth: '1480px',
            margin: '0 auto'
        },
        components: [
            row(
                [
                    box([label(`${_isZh ? '代码架构诊断工作台' : 'Code Analysis Workbench'} · ${report.repoName || 'Repository'}`, { fontSize: '22px', fontWeight: 800 }), label(report.diff ? `${_isZh ? '差异模式' : 'Diff mode'}: ${report.diff.baseRef}..${report.diff.headRef} (+${report.diff.added.length} / ~${report.diff.modified.length} / -${report.diff.removed.length})` : `${_isZh ? '静态依赖与耦合分析' : 'Static dependency, cycle, and coupling diagnosis'} · ${report.summary.durationMs}ms`, { fontSize: '12.5px', color: 'var(--jam-color-fg-muted)' })], { gap: '2px' }),
                    row(
                        [
                            button(
                                _isZh ? '依赖图谱 (Atlas)' : 'Atlas',
                                function () {
                                    this.closest('[data-archify-code-analysis]')?.setView?.('atlas');
                                },
                                { 'data-ca-view-btn': 'atlas', 'aria-pressed': 'true' }
                            ),
                            button(
                                _isZh ? '星环耦合图' : 'Radial Map',
                                function () {
                                    this.closest('[data-archify-code-analysis]')?.setView?.('radial');
                                },
                                { 'data-ca-view-btn': 'radial', 'aria-pressed': 'false' }
                            ),
                            button(
                                _isZh ? '文件浏览器' : 'Files',
                                function () {
                                    this.closest('[data-archify-code-analysis]')?.setView?.('files');
                                },
                                { 'data-ca-view-btn': 'files', 'aria-pressed': 'false' }
                            ),
                            button(_isZh ? '主题' : 'Theme', function () {
                                jam.setDarkMode(!jam.isDarkMode());
                            }),
                            button(_isZh ? '导出 .md 报告' : 'Export .md', function () {
                                this.closest('[data-archify-code-analysis]')?.downloadMarkdown?.();
                            })
                        ],
                        { gap: '6px' }
                    )
                ],
                { justifyContent: 'space-between', alignItems: 'center' }
            ),

            row([_statPill(_isZh ? '模块文件' : 'Modules', report.summary.files), _statPill(_isZh ? '依赖边' : 'Dependencies', report.summary.edges), _statPill(_isZh ? '循环依赖' : 'Cycles (SCC)', report.summary.cycles, report.summary.cycles > 0 ? 'var(--jam-color-fg-quaternary)' : 'var(--jam-color-fg-secondary)'), _statPill(_isZh ? '高耦合热点' : 'Hotspots', report.summary.hotspots, report.summary.hotspots > 0 ? 'var(--jam-color-fg-tertiary)' : 'var(--jam-color-fg-secondary)'), _statPill(_isZh ? '层级越界' : 'Layer Breaks', report.summary.layerViolations, report.summary.layerViolations > 0 ? 'var(--jam-color-fg-quaternary)' : 'var(--jam-color-fg-secondary)')], { gap: '10px' }),

            {
                type: 'container',
                style: {
                    display: 'grid',
                    gridTemplateColumns: 'minmax(310px, 0.78fr) minmax(0, 1.55fr)',
                    gap: '14px',
                    alignItems: 'start',
                    flex: '1'
                },
                components: [
                    box(
                        [
                            label(_isZh ? `诊断发现 (${_findings.length})` : `Prioritized Findings (${_findings.length})`, { fontSize: '14px', fontWeight: 700 }),
                            ...(_findings.length
                                ? _findings.slice(0, 12).map((finding, idx) =>
                                      box(
                                          [
                                              row(
                                                  [
                                                      label(finding.severity.toUpperCase(), {
                                                          fontSize: '10px',
                                                          fontWeight: 800,
                                                          padding: '2px 7px',
                                                          borderRadius: '999px',
                                                          color: finding.severity === 'high' ? 'var(--jam-color-fg-quaternary)' : 'var(--jam-color-fg-tertiary)',
                                                          background: finding.severity === 'high' ? 'color-mix(in srgb, var(--jam-color-quaternary-default) 14%, transparent)' : 'color-mix(in srgb, var(--jam-color-tertiary-default) 14%, transparent)'
                                                      }),
                                                      label(finding.title, { fontSize: '13px', fontWeight: 700, flex: '1' })
                                                  ],
                                                  { gap: '6px' }
                                              ),
                                              label(finding.detail.length > 220 ? `${finding.detail.slice(0, 217)}…` : finding.detail, { fontSize: '12px', color: 'var(--jam-color-fg-subtle)', lineHeight: 1.45 }),
                                              row(
                                                  [
                                                      ...(finding.modules?.[0]
                                                          ? [
                                                                button(_isZh ? '定位模块' : 'Inspect', function () {
                                                                    this.closest('[data-archify-code-analysis]')?.selectModule?.(finding.modules[0]);
                                                                })
                                                            ]
                                                          : []),
                                                      button(_isZh ? '复制 AI 任务' : 'Copy AI Task', function () {
                                                          navigator.clipboard?.writeText(finding.aiTask).catch(() => {});
                                                          const _st = this.closest('[data-archify-code-analysis]')?.querySelector('[data-ca-part="status"]');
                                                          if (_st) {
                                                              _st.textContent = _isZh ? '已复制重构任务提示' : `Copied task #${idx + 1}`;
                                                          }
                                                      })
                                                  ],
                                                  { gap: '6px' }
                                              )
                                          ],
                                          {
                                              padding: '10px 12px',
                                              borderRadius: 'var(--jam-border-radius-m)',
                                              border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                                              background: 'var(--jam-color-surface-default)',
                                              gap: '6px'
                                          }
                                      )
                                  )
                                : [label(_isZh ? '未检测到循环依赖或高危热点。' : 'No cycles or high-severity hotspots detected in analyzed scope.', { fontSize: '13px', color: 'var(--jam-color-fg-muted)' })]),
                            box([], { padding: '10px 12px', borderRadius: 'var(--jam-border-radius-m)', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', gap: '6px' }, { 'data-ca-part': 'module-inspector' })
                        ],
                        {
                            padding: '14px 16px',
                            borderRadius: 'var(--jam-border-radius-l)',
                            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                            background: 'var(--jam-color-surface-higher)',
                            gap: '10px'
                        }
                    ),

                    box(
                        [
                            {
                                type: 'container',
                                attrs: { 'data-ca-part': 'stage' },
                                style: { width: '100%', minHeight: '420px', overflow: 'auto' }
                            }
                        ],
                        {
                            padding: '14px 16px',
                            borderRadius: 'var(--jam-border-radius-l)',
                            border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)',
                            background: 'var(--jam-color-surface-higher)'
                        }
                    )
                ]
            },

            label('', { fontSize: '12px', opacity: 0.7 }, { 'data-ca-part': 'status', role: 'status', 'aria-live': 'polite' })
        ],
        methods: {
            setView(view) {
                this._caView = view;
                for (const btn of this.querySelectorAll('[data-ca-view-btn]')) {
                    btn.setAttribute('aria-pressed', String(btn.dataset.caViewBtn === view));
                }
                this.renderStage();
            },
            selectModule(path) {
                this._caSelected = path;
                this.renderStage();
                this.renderInspector();
            },
            renderStage() {
                const _stage = this.querySelector('[data-ca-part="stage"]');
                if (!_stage) {
                    return;
                }
                const _view = this._caView || 'atlas';
                if (_view === 'atlas') {
                    _stage.innerHTML = buildAtlasSvg(report, this._caSelected);
                    return;
                }
                if (_view === 'radial') {
                    _stage.innerHTML = buildRadialSvg(report, this._caSelected);
                    return;
                }
                // File browser table
                const _rows = _modules.map((mod) => row([button(mod.path, () => this.selectModule(mod.path), { style: 'text-align:left;' }), label(`${mod.language} · ${mod.loc}L · C${mod.complexity} · in:${mod.fanIn} out:${mod.fanOut}`, { fontSize: '12px', opacity: 0.75, fontFamily: 'ui-monospace, monospace' })], { justifyContent: 'space-between', padding: '6px 8px', borderBottom: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' }));
                _stage.replaceChildren(jame(box(_rows, { gap: '2px' })));
            },
            renderInspector() {
                const _host = this.querySelector('[data-ca-part="module-inspector"]');
                if (!_host) {
                    return;
                }
                const _mod = _moduleMap.get(this._caSelected);
                if (!_mod) {
                    _host.replaceChildren(jame(label(_isZh ? '点击图谱中的模块以查看指标与依赖列表。' : 'Click any module in the Atlas or File list to inspect metrics and dependencies.', { fontSize: '12.5px', opacity: 0.7 })));
                    return;
                }
                const _deps = (report.edges || []).filter((e) => e.from === _mod.path).map((e) => e.to);
                const _importers = (report.edges || []).filter((e) => e.to === _mod.path).map((e) => e.from);
                _host.replaceChildren(jame(box([label(_mod.path, { fontSize: '13px', fontWeight: 700, fontFamily: 'ui-monospace, monospace' }), label(`LOC: ${_mod.loc} · Complexity: ${_mod.complexity} · Fan-in: ${_mod.fanIn} · Fan-out: ${_mod.fanOut} · Instability: ${_mod.instability.toFixed(2)}`, { fontSize: '12px', opacity: 0.8 }), ...(_mod.architectureNode ? [label(`Architecture node: ${_mod.architectureNode}`, { fontSize: '12px', fontWeight: 600 })] : []), label(`Imports (${_deps.length}): ${_deps.slice(0, 6).join(', ') || 'none'}`, { fontSize: '11.5px', opacity: 0.75 }), label(`Imported by (${_importers.length}): ${_importers.slice(0, 6).join(', ') || 'none'}`, { fontSize: '11.5px', opacity: 0.75 })], { gap: '4px' })));
            },
            downloadMarkdown() {
                const _md = buildMarkdownReview(report);
                const _blob = new Blob([_md], { type: 'text/markdown;charset=utf-8' });
                const _url = URL.createObjectURL(_blob);
                const _a = document.createElement('a');
                _a.href = _url;
                _a.download = `${report.repoName || 'repo'}-code-analysis.md`;
                _a.click();
                setTimeout(() => URL.revokeObjectURL(_url), 1000);
            },
            getWorkbenchState() {
                return {
                    view: this._caView || 'atlas',
                    selected: this._caSelected || null,
                    modules: _modules.length,
                    findings: _findings.length,
                    cycles: report.summary.cycles
                };
            }
        },
        onmount() {
            this._caView = 'atlas';
            this._caSelected = _modules[0]?.path || null;
            this.renderStage();
            this.renderInspector();
            this.addEventListener('click', (event) => {
                const _node = event.target?.closest?.('[data-analysis-node]');
                if (_node) {
                    this.selectModule(_node.getAttribute('data-analysis-node'));
                }
            });
        }
    };
}
