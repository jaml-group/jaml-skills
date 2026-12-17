import { nativeDefinition, label, box, row, button, isStandaloneHost } from './viewer-ui.mjs';

function hydrateCanvasStyles(canvas) {
    const _styles = (Array.isArray(canvas?.styles) ? canvas.styles : []).map((entry) => {
        if (entry && typeof entry === 'object' && Array.isArray(entry.path) && entry.path.length === 2) {
            const _fn = globalThis.Styles?.[entry.path[0]]?.[entry.path[1]];
            if (typeof _fn === 'function') {
                return _fn(entry.args);
            }
        }
        return entry;
    });
    return { ...canvas, styles: _styles };
}

function playStepChime(enabled) {
    if (!enabled || typeof AudioContext === 'undefined') {
        return;
    }
    try {
        const _ctx = new AudioContext();
        const _osc = _ctx.createOscillator();
        const _gain = _ctx.createGain();
        _osc.type = 'sine';
        _osc.frequency.setValueAtTime(523.25, _ctx.currentTime);
        _gain.gain.setValueAtTime(0.03, _ctx.currentTime);
        _gain.gain.exponentialRampToValueAtTime(0.0001, _ctx.currentTime + 0.14);
        _osc.connect(_gain);
        _gain.connect(_ctx.destination);
        _osc.start();
        _osc.stop(_ctx.currentTime + 0.15);
        setTimeout(() => _ctx.close().catch(() => {}), 250);
    } catch {
        /* audio optional */
    }
}

/**
 * Create a self-contained native Jam-UI Story Stage Player supporting multi-view
 * choreography, step focus/trace, pinned code excerpts (<=20 lines), metric deltas,
 * reduced-motion pause, Web Audio cues, and WebM/MP4 recording via jam.recordArtifact.
 */
export function createStoryStage(stageModel) {
    const _locale = stageModel.locale === 'zh-CN' ? 'zh-CN' : 'en';
    const _isZh = _locale === 'zh-CN';
    const _views = Array.isArray(stageModel.views) ? stageModel.views : [];
    const _steps = Array.isArray(stageModel.steps) ? stageModel.steps : [];

    const _viewHosts = _views.map((view, idx) => ({
        type: 'container',
        attrs: { 'data-story-view': view.id },
        style: {
            display: idx === 0 ? 'block' : 'none',
            width: '100%',
            overflow: 'auto',
            padding: '12px',
            boxSizing: 'border-box'
        },
        components: [nativeDefinition(hydrateCanvasStyles(view.diagram.canvas))]
    }));

    return {
        type: 'container',
        id: `story-stage-${stageModel.id || 'walkthrough'}`,
        styles: ['color.default', 'background.default'],
        attrs: { 'data-archify-story-stage': stageModel.id || 'walkthrough', lang: _locale },
        style: {
            width: '100%',
            minHeight: '100vh',
            boxSizing: 'border-box',
            padding: '18px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            maxWidth: '1440px',
            margin: '0 auto'
        },
        components: [
            row(
                [
                    box([label(stageModel.title || (_isZh ? '架构演进故事' : 'Architecture Story'), { fontSize: '20px', fontWeight: 800 }), label('', { fontSize: '13px', opacity: 0.72 }, { 'data-story-part': 'scene-title' })], { gap: '2px' }),
                    row(
                        [
                            button(_isZh ? '上一步' : 'Prev', function () {
                                this.closest('[data-archify-story-stage]')?.stepBy?.(-1);
                            }),
                            button(
                                _isZh ? '播放' : 'Play',
                                function () {
                                    this.closest('[data-archify-story-stage]')?.togglePlay?.();
                                },
                                { 'data-story-part': 'play-btn' }
                            ),
                            button(_isZh ? '下一步' : 'Next', function () {
                                this.closest('[data-archify-story-stage]')?.stepBy?.(1);
                            }),
                            button(
                                _isZh ? '音效 · 关' : 'Sound · Off',
                                function () {
                                    this.closest('[data-archify-story-stage]')?.toggleSound?.();
                                },
                                { 'data-story-part': 'sound-btn' }
                            ),
                            ...(isStandaloneHost()
                                ? [
                                      button(_isZh ? '主题' : 'Theme', function () {
                                          jam.setDarkMode(!jam.isDarkMode());
                                      })
                                  ]
                                : []),
                            button(
                                'WebM',
                                function () {
                                    this.closest('[data-archify-story-stage]')?.exportVideo?.('webm');
                                },
                                { 'data-story-part': 'export-webm', 'jam-artifact-exclude': '' }
                            ),
                            button(
                                'MP4',
                                function () {
                                    this.closest('[data-archify-story-stage]')?.exportVideo?.('mp4');
                                },
                                { 'data-story-part': 'export-mp4', 'jam-artifact-exclude': '' }
                            )
                        ],
                        { gap: '6px' }
                    )
                ],
                { justifyContent: 'space-between', alignItems: 'center' },
                { 'jam-artifact-exclude': '' }
            ),

            {
                type: 'container',
                attrs: { 'data-story-part': 'grid' },
                style: {
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1.55fr) minmax(300px, 0.75fr)',
                    gap: '14px',
                    alignItems: 'start',
                    flex: '1'
                },
                components: [
                    box(
                        [
                            ..._viewHosts,
                            box(
                                [
                                    label('', { fontSize: '14px', fontWeight: 600, lineHeight: 1.5 }, { 'data-story-part': 'caption' }),
                                    {
                                        type: 'container',
                                        style: { width: '100%', height: '4px', borderRadius: '999px', background: 'var(--jam-color-outline-faint)', overflow: 'hidden' },
                                        components: [{ type: 'container', attrs: { 'data-story-part': 'progress' }, style: { width: '0%', height: '100%', background: 'var(--jam-color-primary-default)', transition: 'width 200ms ease' } }]
                                    }
                                ],
                                { padding: '12px 14px', borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', gap: '8px' }
                            )
                        ],
                        { border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-l)', overflow: 'hidden', gap: '0', background: 'var(--jam-color-surface-higher)' },
                        { 'data-story-part': 'canvas-frame' }
                    ),

                    box(
                        [
                            label('', { fontSize: '15px', fontWeight: 700 }, { 'data-story-part': 'side-title' }),
                            label('', { fontSize: '13.5px', lineHeight: 1.6, opacity: 0.86 }, { 'data-story-part': 'side-body' }),
                            box([], { gap: '6px' }, { 'data-story-part': 'metrics' }),
                            box([], { gap: '4px' }, { 'data-story-part': 'code-panel' }),
                            box(
                                _steps.map((step, idx) =>
                                    button(
                                        `${idx + 1}. ${step.title}`,
                                        function () {
                                            this.closest('[data-archify-story-stage]')?.goToStep?.(idx);
                                        },
                                        { 'data-story-step-btn': String(idx), style: 'text-align:left;width:100%;justify-content:flex-start;' }
                                    )
                                ),
                                { gap: '4px', paddingTop: '8px', borderTop: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)' },
                                { 'jam-artifact-exclude': '' }
                            )
                        ],
                        { padding: '14px 16px', border: 'var(--jam-border-width-xs) solid var(--jam-color-outline-subtle)', borderRadius: 'var(--jam-border-radius-l)', gap: '10px', background: 'var(--jam-color-surface-higher)' }
                    )
                ]
            },

            label('', { fontSize: '12px', opacity: 0.7 }, { 'data-story-part': 'status', role: 'status', 'aria-live': 'polite' })
        ],
        methods: {
            goToStep(index) {
                if (!_steps.length) {
                    return;
                }
                const _idx = Math.max(0, Math.min(_steps.length - 1, index));
                this._storyIndex = _idx;
                const _step = _steps[_idx];

                for (const host of this.querySelectorAll('[data-story-view]')) {
                    host.style.display = host.dataset.storyView === _step.view ? 'block' : 'none';
                }
                const _activeHost = this.querySelector(`[data-story-view="${CSS.escape(_step.view)}"]`);
                if (_activeHost) {
                    const _focusSet = new Set(_step.focus || []);
                    for (const node of _activeHost.querySelectorAll('[data-archify-node]')) {
                        const _isFocused = !_focusSet.size || _focusSet.has(node.dataset.archifyNode);
                        node.style.opacity = _isFocused ? '1' : '0.32';
                        node.style.outline = _focusSet.size && _isFocused ? '3px solid var(--jam-color-fg-default)' : '';
                        node.style.outlineOffset = _focusSet.size && _isFocused ? '3px' : '';
                    }
                }

                const _setText = (part, text) => {
                    const _el = this.querySelector(`[data-story-part="${part}"]`);
                    if (_el) {
                        _el.cap = text;
                        _el.textContent = text;
                    }
                };
                _setText('scene-title', `${_idx + 1} / ${_steps.length} · ${_step.sceneTitle || _step.title}`);
                _setText('caption', _step.caption || _step.body || _step.title);
                _setText('side-title', _step.title);
                _setText('side-body', _step.body || '');

                const _prog = this.querySelector('[data-story-part="progress"]');
                if (_prog) {
                    _prog.style.width = `${Math.round(((_idx + 1) / _steps.length) * 100)}%`;
                }

                const _metricsHost = this.querySelector('[data-story-part="metrics"]');
                if (_metricsHost) {
                    _metricsHost.replaceChildren(...(_step.metrics || []).map((m) => jame(row([label(m.label, { fontSize: '12px', fontWeight: 700, opacity: 0.7 }), label(m.after !== undefined ? `${m.before} → ${m.after}` : String(m.value ?? ''), { fontSize: '13px', fontWeight: 800 })], { justifyContent: 'space-between', padding: '6px 8px', borderRadius: 'var(--jam-border-radius-s)', background: 'color-mix(in srgb, var(--jam-color-fg-default) 6%, transparent)' }))));
                }

                const _codeHost = this.querySelector('[data-story-part="code-panel"]');
                if (_codeHost) {
                    if (_step.detail?.code) {
                        _codeHost.replaceChildren(jame(box([label(`${_step.detail.path || 'Excerpt'}${_step.detail.lines ? `:${_step.detail.lines}` : ''}`, { fontSize: '11px', fontWeight: 700, opacity: 0.7 }), label(_step.detail.code, { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '11.5px', whiteSpace: 'pre', overflowX: 'auto', lineHeight: 1.45, padding: '8px', borderRadius: 'var(--jam-border-radius-s)', background: 'color-mix(in srgb, var(--jam-color-fg-default) 5%, transparent)' })], { gap: '4px' })));
                    } else {
                        _codeHost.replaceChildren();
                    }
                }

                for (const btn of this.querySelectorAll('[data-story-step-btn]')) {
                    btn.setAttribute('aria-pressed', String(Number(btn.dataset.storyStepBtn) === _idx));
                }
                playStepChime(this._storySound);
            },
            stepBy(delta) {
                this.goToStep((this._storyIndex ?? 0) + delta);
            },
            togglePlay() {
                if (this._storyTimer) {
                    clearInterval(this._storyTimer);
                    this._storyTimer = null;
                    const _btn = this.querySelector('[data-story-part="play-btn"]');
                    if (_btn) {
                        _btn.cap = _isZh ? '播放' : 'Play';
                    }
                    return;
                }
                const _btn = this.querySelector('[data-story-part="play-btn"]');
                if (_btn) {
                    _btn.cap = _isZh ? '暂停' : 'Pause';
                }
                this._storyTimer = setInterval(() => {
                    if ((this._storyIndex ?? 0) >= _steps.length - 1) {
                        this.togglePlay();
                    } else {
                        this.stepBy(1);
                    }
                }, 2200);
            },
            toggleSound() {
                this._storySound = !this._storySound;
                const _btn = this.querySelector('[data-story-part="sound-btn"]');
                if (_btn) {
                    _btn.cap = _isZh ? `音效 · ${this._storySound ? '开' : '关'}` : `Sound · ${this._storySound ? 'On' : 'Off'}`;
                }
            },
            async exportVideo(format = 'webm') {
                const _status = this.querySelector('[data-story-part="status"]');
                if (typeof jam?.recordArtifact !== 'function') {
                    if (_status) {
                        _status.textContent = _isZh ? '当前浏览器不支持录制。' : 'Recording is unavailable in this browser.';
                    }
                    return null;
                }
                const _mime = format === 'mp4' ? 'video/mp4' : 'video/webm;codecs=vp9';
                if (typeof MediaRecorder !== 'undefined' && format === 'mp4' && !MediaRecorder.isTypeSupported('video/mp4')) {
                    if (_status) {
                        _status.textContent = _isZh ? '当前浏览器不支持 H.264 MP4 录制，请改用 WebM。' : 'H.264 MP4 recording is unsupported in this browser; use WebM instead.';
                    }
                    return null;
                }
                const _savedIndex = this._storyIndex ?? 0;
                const _frame = this.querySelector('[data-story-part="canvas-frame"]') || this;
                if (_status) {
                    _status.textContent = _isZh ? `正在录制 ${format.toUpperCase()}…` : `Recording ${format.toUpperCase()}…`;
                }
                try {
                    const _blob = await jam.recordArtifact(_frame, {
                        duration: Math.max(2500, _steps.length * 1400),
                        fps: 30,
                        mimeType: _mime,
                        onstart: async () => {
                            for (let s = 0; s < _steps.length; s++) {
                                this.goToStep(s);
                                await new Promise((r) => setTimeout(r, 900));
                            }
                        }
                    });
                    const _url = URL.createObjectURL(_blob);
                    const _a = document.createElement('a');
                    _a.href = _url;
                    _a.download = `${stageModel.id || 'story'}.${format}`;
                    _a.click();
                    setTimeout(() => URL.revokeObjectURL(_url), 1000);
                    if (_status) {
                        _status.textContent = `${_a.download} (${_blob.size} bytes)`;
                    }
                    return _blob;
                } finally {
                    this.goToStep(_savedIndex);
                }
            },
            getStoryState() {
                return {
                    id: stageModel.id || 'walkthrough',
                    views: _views.length,
                    steps: _steps.length,
                    activeStep: this._storyIndex ?? 0,
                    playing: Boolean(this._storyTimer)
                };
            }
        },
        onmount() {
            this._storySound = false;
            this._storyIndex = 0;
            this.goToStep(0);
        },
        ondestroy() {
            if (this._storyTimer) {
                clearInterval(this._storyTimer);
                this._storyTimer = null;
            }
        }
    };
}
