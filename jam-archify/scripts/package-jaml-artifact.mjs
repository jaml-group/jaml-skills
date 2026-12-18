import { readFile, writeFile, mkdir, mkdtemp, realpath, rm, lstat, readdir } from 'node:fs/promises';
import { basename, dirname, resolve, relative, extname, isAbsolute, join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { publishGeneration, withPublicationLock } from './atomic-publication.mjs';
import { ASSETS_DIR } from './resolve-runtime.mjs';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const safeScript = (value) => value.replace(/<\/script/gi, '<\\/script');
const toPosix = (value) => value.split('\\').join('/');

const identify = (value) => ({ sha256: createHash('sha256').update(value).digest('hex'), bytes: Buffer.byteLength(value) });
const inside = (root, path) => {
    const _relative = relative(root, path);
    return _relative !== '..' && !_relative.startsWith('../') && !isAbsolute(_relative);
};
const immutable = (value) => {
    if (value && typeof value === 'object') {
        Object.values(value).forEach(immutable);
        Object.freeze(value);
    }
    return value;
};

const REGEX_PRECEDING_KEYWORDS = new Set(['return', 'throw', 'case', 'in', 'of', 'typeof', 'void', 'delete', 'new', 'yield', 'await', 'export', 'default', 'else', 'do']);
const REGEX_PRECEDING_PUNCTS = new Set(['(', '[', '{', ',', ';', ':', '?', '!', '~', '=', '+', '-', '*', '%', '&', '|', '^', '<', '>', '=>', '&&', '||', '??', '==', '!=', '===', '!==', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '<<', '>>', '>>>']);

function decodeJsString(raw) {
    const _quote = raw[0];
    if (_quote === '"') {
        try {
            return JSON.parse(raw);
        } catch {
            // Fall through to manual unescape for multiline or legacy escapes.
        }
    }
    let _out = '';
    for (let i = 1; i < raw.length - 1; i++) {
        const _ch = raw[i];
        if (_ch !== '\\') {
            _out += _ch;
            continue;
        }
        const _next = raw[++i];
        if (_next === 'n') {
            _out += '\n';
        } else if (_next === 'r') {
            _out += '\r';
        } else if (_next === 't') {
            _out += '\t';
        } else if (_next === 'b') {
            _out += '\b';
        } else if (_next === 'f') {
            _out += '\f';
        } else if (_next === 'v') {
            _out += '\v';
        } else if (_next === '0') {
            _out += '\0';
        } else if (_next === '\n') {
            /* line continuation */
        } else if (_next === '\r') {
            if (raw[i + 1] === '\n') {
                i++;
            }
        } else if (_next === 'x' && /^[0-9a-fA-F]{2}$/.test(raw.slice(i + 1, i + 3))) {
            _out += String.fromCharCode(parseInt(raw.slice(i + 1, i + 3), 16));
            i += 2;
        } else if (_next === 'u') {
            if (raw[i + 1] === '{') {
                const _end = raw.indexOf('}', i + 2);
                if (_end !== -1) {
                    _out += String.fromCodePoint(parseInt(raw.slice(i + 2, _end), 16));
                    i = _end;
                    continue;
                }
            } else if (/^[0-9a-fA-F]{4}$/.test(raw.slice(i + 1, i + 5))) {
                _out += String.fromCharCode(parseInt(raw.slice(i + 1, i + 5), 16));
                i += 4;
                continue;
            }
            _out += 'u';
        } else if (_next !== undefined) {
            _out += _next;
        }
    }
    return _out;
}

function scanJs(code) {
    const _tokens = [];
    const _len = code.length;
    const _templateStack = [];
    let _i = 0;
    let _braceDepth = 0;
    let _parenDepth = 0;
    let _bracketDepth = 0;

    const _lastSig = () => {
        for (let k = _tokens.length - 1; k >= 0; k--) {
            if (_tokens[k].type !== 'comment') {
                return _tokens[k];
            }
        }
        return null;
    };

    const _canStartRegex = () => {
        const _prev = _lastSig();
        if (!_prev) {
            return true;
        }
        if (_prev.type === 'ident') {
            return REGEX_PRECEDING_KEYWORDS.has(_prev.value);
        }
        if (_prev.type === 'punct') {
            return REGEX_PRECEDING_PUNCTS.has(_prev.value);
        }
        return false;
    };

    const _scanTemplatePart = (startIndex, isStart) => {
        let _j = startIndex + 1;
        while (_j < _len) {
            const _c = code[_j];
            if (_c === '\\') {
                _j += 2;
                continue;
            }
            if (_c === '`') {
                const _raw = code.slice(startIndex, _j + 1);
                _tokens.push({
                    type: isStart ? 'template' : 'template_tail',
                    start: startIndex,
                    end: _j + 1,
                    raw: _raw,
                    value: isStart ? decodeJsString(_raw) : null,
                    braceDepth: _braceDepth,
                    parenDepth: _parenDepth,
                    bracketDepth: _bracketDepth
                });
                return _j + 1;
            }
            if (_c === '$' && code[_j + 1] === '{') {
                _tokens.push({
                    type: isStart ? 'template_head' : 'template_middle',
                    start: startIndex,
                    end: _j + 2,
                    raw: code.slice(startIndex, _j + 2),
                    braceDepth: _braceDepth,
                    parenDepth: _parenDepth,
                    bracketDepth: _bracketDepth
                });
                _templateStack.push(_braceDepth);
                _braceDepth += 1;
                return _j + 2;
            }
            _j += 1;
        }
        throw new SyntaxError('Unterminated template literal.');
    };

    while (_i < _len) {
        const _ch = code[_i];
        if (/\s/.test(_ch)) {
            _i += 1;
            continue;
        }
        if (_ch === '/' && code[_i + 1] === '/') {
            const _start = _i;
            _i += 2;
            while (_i < _len && code[_i] !== '\n' && code[_i] !== '\r') {
                _i += 1;
            }
            _tokens.push({ type: 'comment', start: _start, end: _i, raw: code.slice(_start, _i), braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        if (_ch === '/' && code[_i + 1] === '*') {
            const _start = _i;
            const _end = code.indexOf('*/', _i + 2);
            _i = _end === -1 ? _len : _end + 2;
            _tokens.push({ type: 'comment', start: _start, end: _i, raw: code.slice(_start, _i), braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        if (_ch === '/' && _canStartRegex()) {
            const _start = _i;
            _i += 1;
            let _inClass = false;
            while (_i < _len) {
                const _c = code[_i];
                if (_c === '\\') {
                    _i += 2;
                    continue;
                }
                if (_c === '[') {
                    _inClass = true;
                    _i += 1;
                    continue;
                }
                if (_c === ']') {
                    _inClass = false;
                    _i += 1;
                    continue;
                }
                if (_c === '/' && !_inClass) {
                    _i += 1;
                    break;
                }
                _i += 1;
            }
            while (_i < _len && /[a-z]/i.test(code[_i])) {
                _i += 1;
            }
            _tokens.push({ type: 'regex', start: _start, end: _i, raw: code.slice(_start, _i), braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        if (_ch === "'" || _ch === '"') {
            const _start = _i;
            const _quote = _ch;
            _i += 1;
            while (_i < _len) {
                const _c = code[_i];
                if (_c === '\\') {
                    _i += 2;
                    continue;
                }
                if (_c === _quote) {
                    _i += 1;
                    break;
                }
                _i += 1;
            }
            const _raw = code.slice(_start, _i);
            _tokens.push({ type: 'string', start: _start, end: _i, raw: _raw, value: decodeJsString(_raw), braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        if (_ch === '`') {
            _i = _scanTemplatePart(_i, true);
            continue;
        }
        if (_ch === '}' && _templateStack.length && _braceDepth - 1 === _templateStack[_templateStack.length - 1]) {
            _braceDepth -= 1;
            _templateStack.pop();
            _i = _scanTemplatePart(_i, false);
            continue;
        }
        if (/[A-Za-z_$]/.test(_ch)) {
            const _start = _i;
            _i += 1;
            while (_i < _len && /[A-Za-z0-9_$]/.test(code[_i])) {
                _i += 1;
            }
            const _raw = code.slice(_start, _i);
            _tokens.push({ type: 'ident', start: _start, end: _i, raw: _raw, value: _raw, braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        if (/[0-9]/.test(_ch)) {
            const _start = _i;
            _i += 1;
            while (_i < _len && /[0-9a-fA-FxXoObBn._]/.test(code[_i])) {
                _i += 1;
            }
            _tokens.push({ type: 'number', start: _start, end: _i, raw: code.slice(_start, _i), braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth });
            continue;
        }
        const _start = _i;
        const _three = code.slice(_i, _i + 3);
        const _two = code.slice(_i, _i + 2);
        let _p = _ch;
        if (['...', '===', '!==', '>>>'].includes(_three)) {
            _p = _three;
        } else if (['=>', '&&', '||', '??', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '<<', '>>', '++', '--', '?.'].includes(_two)) {
            _p = _two;
        }
        _i += _p.length;
        const _tok = { type: 'punct', start: _start, end: _i, raw: _p, value: _p, braceDepth: _braceDepth, parenDepth: _parenDepth, bracketDepth: _bracketDepth };
        if (_p === '{') {
            _braceDepth += 1;
        } else if (_p === '}') {
            _braceDepth = Math.max(0, _braceDepth - 1);
        } else if (_p === '(') {
            _parenDepth += 1;
        } else if (_p === ')') {
            _parenDepth = Math.max(0, _parenDepth - 1);
        } else if (_p === '[') {
            _bracketDepth += 1;
        } else if (_p === ']') {
            _bracketDepth = Math.max(0, _bracketDepth - 1);
        }
        _tokens.push(_tok);
    }
    return _tokens;
}

function collectPatternBindings(tokens, startIdx, endIdx) {
    const _names = [];
    let _i = startIdx;
    const _readPattern = () => {
        if (_i >= endIdx) {
            return;
        }
        const _t = tokens[_i];
        if (_t.type === 'punct' && _t.value === '...') {
            _i += 1;
            _readPattern();
            return;
        }
        if (_t.type === 'ident') {
            _names.push(_t.value);
            _i += 1;
            return;
        }
        if (_t.type === 'punct' && _t.value === '{') {
            const _targetDepth = _t.braceDepth;
            _i += 1;
            while (_i < endIdx) {
                const _cur = tokens[_i];
                if (_cur.type === 'punct' && _cur.value === '}' && _cur.braceDepth === _targetDepth + 1) {
                    _i += 1;
                    break;
                }
                if (_cur.type === 'punct' && _cur.value === ',') {
                    _i += 1;
                    continue;
                }
                if (_cur.type === 'punct' && _cur.value === '...') {
                    _i += 1;
                    _readPattern();
                    continue;
                }
                // Property key: either `ident`, `ident = default`, `key: pattern`, or `[computed]: pattern`
                if (_cur.type === 'punct' && _cur.value === '[') {
                    const _bd = _cur.bracketDepth;
                    _i += 1;
                    while (_i < endIdx && !(tokens[_i].type === 'punct' && tokens[_i].value === ']' && tokens[_i].bracketDepth === _bd + 1)) {
                        _i += 1;
                    }
                    _i += 1;
                    if (_i < endIdx && tokens[_i].type === 'punct' && tokens[_i].value === ':') {
                        _i += 1;
                        _readPattern();
                    }
                } else {
                    const _keyTok = _cur;
                    _i += 1;
                    if (_i < endIdx && tokens[_i].type === 'punct' && tokens[_i].value === ':') {
                        _i += 1;
                        _readPattern();
                    } else if (_keyTok.type === 'ident') {
                        _names.push(_keyTok.value);
                    }
                }
                if (_i < endIdx && tokens[_i].type === 'punct' && tokens[_i].value === '=') {
                    _i += 1;
                    while (_i < endIdx) {
                        const _skip = tokens[_i];
                        if (_skip.braceDepth === _targetDepth + 1 && _skip.parenDepth === _t.parenDepth && _skip.bracketDepth === _t.bracketDepth && _skip.type === 'punct' && (_skip.value === ',' || _skip.value === '}')) {
                            break;
                        }
                        _i += 1;
                    }
                }
            }
            return;
        }
        if (_t.type === 'punct' && _t.value === '[') {
            const _targetDepth = _t.bracketDepth;
            _i += 1;
            while (_i < endIdx) {
                const _cur = tokens[_i];
                if (_cur.type === 'punct' && _cur.value === ']' && _cur.bracketDepth === _targetDepth + 1) {
                    _i += 1;
                    break;
                }
                if (_cur.type === 'punct' && _cur.value === ',') {
                    _i += 1;
                    continue;
                }
                _readPattern();
                if (_i < endIdx && tokens[_i].type === 'punct' && tokens[_i].value === '=') {
                    _i += 1;
                    while (_i < endIdx) {
                        const _skip = tokens[_i];
                        if (_skip.bracketDepth === _targetDepth + 1 && _skip.braceDepth === _t.braceDepth && _skip.parenDepth === _t.parenDepth && _skip.type === 'punct' && (_skip.value === ',' || _skip.value === ']')) {
                            break;
                        }
                        _i += 1;
                    }
                }
            }
        }
    };

    while (_i < endIdx) {
        _readPattern();
        while (_i < endIdx) {
            const _cur = tokens[_i];
            if (_cur.braceDepth === 0 && _cur.parenDepth === 0 && _cur.bracketDepth === 0 && _cur.type === 'punct') {
                if (_cur.value === ';') {
                    return _names;
                }
                if (_cur.value === ',') {
                    _i += 1;
                    break;
                }
            }
            _i += 1;
        }
    }
    return _names;
}

function findStatementEnd(tokens, startIdx, code) {
    for (let i = startIdx; i < tokens.length; i++) {
        const _t = tokens[i];
        if (_t.braceDepth === 0 && _t.parenDepth === 0 && _t.bracketDepth === 0) {
            if (_t.type === 'punct' && _t.value === ';') {
                return { endIdx: i, endPos: _t.end };
            }
            if (i > startIdx) {
                const _prev = tokens[i - 1];
                if (code.slice(_prev.end, _t.start).includes('\n')) {
                    const _prevContinues = _prev.type === 'punct' && ['=', ',', '(', '[', '{', '+', '-', '*', '/', '?', ':', '&&', '||', '??', '=>', '.'].includes(_prev.value);
                    const _curContinues = _t.type === 'punct' && ['.', '?.', '(', '[', '?', ':', '&&', '||', '??', '+', '-', '*', '/'].includes(_t.value);
                    if (!_prevContinues && !_curContinues) {
                        return { endIdx: i - 1, endPos: _prev.end };
                    }
                }
            }
        }
    }
    const _last = tokens[tokens.length - 1];
    return { endIdx: tokens.length - 1, endPos: _last ? _last.end : code.length };
}

function parseNamedList(tokens, openBraceIdx) {
    const _entries = [];
    let _i = openBraceIdx + 1;
    while (_i < tokens.length && !(tokens[_i].type === 'punct' && tokens[_i].value === '}')) {
        if (tokens[_i].type === 'punct' && tokens[_i].value === ',') {
            _i += 1;
            continue;
        }
        const _local = tokens[_i];
        _i += 1;
        let _alias = _local;
        if (_i < tokens.length && tokens[_i].type === 'ident' && tokens[_i].value === 'as') {
            _i += 1;
            _alias = tokens[_i];
            _i += 1;
        }
        _entries.push({
            imported: _local.type === 'string' ? _local.value : _local.value,
            local: _alias.type === 'string' ? _alias.value : _alias.value
        });
    }
    return { entries: _entries, closeIdx: _i };
}

async function bundleLocalEsm({ entryPath, roots, embedAsset }) {
    const _realRoots = [];
    for (const r of roots) {
        if (!r?.dir) {
            continue;
        }
        try {
            _realRoots.push({ dir: await realpath(resolve(r.dir)), prefix: r.prefix || '' });
        } catch {
            // Optional root directory may not exist.
        }
    }
    const _primaryRoot = _realRoots[0].dir;
    const _moduleIds = new Map();
    const _files = new Map();
    const _loadedRealPaths = [];
    const _factories = [];

    const _resolveModulePath = async (specifier, importerRealPath) => {
        if (specifier === '@jam/jam-ui') {
            return { external: '@jam/jam-ui' };
        }
        if (/^(https?:|data:|node:)/.test(specifier)) {
            throw new Error(`Standalone source imports must be local: ${specifier}`);
        }
        if (importerRealPath && !specifier.startsWith('.') && !specifier.startsWith('/')) {
            throw new Error(`Bundle this dependency explicitly before packaging: ${specifier}`);
        }
        let _candidate;
        if (!importerRealPath) {
            _candidate = resolve(specifier);
        } else if (specifier.startsWith('/')) {
            const _fromRoot = resolve(_primaryRoot, specifier.slice(1));
            _candidate = await realpath(_fromRoot).catch(() => resolve(specifier));
        } else {
            _candidate = resolve(dirname(importerRealPath), specifier);
        }
        const _real = await realpath(_candidate);
        const _owner = _realRoots.find((entry) => inside(entry.dir, _real));
        if (!_owner) {
            throw new Error(`Standalone source leaves its declared root: ${specifier}`);
        }
        const _relKey = _owner.prefix ? `${_owner.prefix}/${toPosix(relative(_owner.dir, _real))}` : toPosix(relative(_owner.dir, _real));
        return { realPath: _real, relKey: _relKey };
    };

    const _compileModule = async (specifier, importerRealPath) => {
        const _resolved = await _resolveModulePath(specifier, importerRealPath);
        if (_resolved.external) {
            return _resolved.external;
        }
        if (_moduleIds.has(_resolved.realPath)) {
            return _moduleIds.get(_resolved.realPath);
        }
        const _id = _moduleIds.size;
        _moduleIds.set(_resolved.realPath, _id);
        _loadedRealPaths.push(_resolved.realPath);

        const _bytes = await readFile(_resolved.realPath);
        const _rawText = _bytes.toString('utf8');
        if (!Buffer.from(_rawText).equals(_bytes)) {
            throw new Error(`Source must be valid UTF-8: ${_resolved.relKey}`);
        }
        _files.set(_resolved.relKey, _rawText);

        if (extname(_resolved.realPath).toLowerCase() === '.json') {
            const _parsed = JSON.parse(_rawText);
            _factories[_id] = `__exports.default = ${JSON.stringify(_parsed)};`;
            return _id;
        }

        const _tokens = scanJs(_rawText).filter((t) => t.type !== 'comment');
        const _edits = [];
        const _skipEmbedTokenStarts = new Set();
        const _hoistedExports = [];
        const _trailingExports = [];
        let _tmpSeq = 0;

        for (let i = 0; i < _tokens.length; i++) {
            const _t = _tokens[i];

            // Dynamic import(...) check & rewrite at any nesting depth
            if (_t.type === 'ident' && _t.value === 'import' && _tokens[i + 1]?.type === 'punct' && _tokens[i + 1].value === '(') {
                const _prev = _tokens[i - 1];
                if (!(_prev?.type === 'punct' && (_prev.value === '.' || _prev.value === '?.'))) {
                    const _arg = _tokens[i + 2];
                    const _close = _tokens[i + 3];
                    if (!_arg || _arg.type !== 'string' || !_close || _close.type !== 'punct' || _close.value !== ')') {
                        throw new Error('Standalone dynamic imports must have a static local string.');
                    }
                    _skipEmbedTokenStarts.add(_arg.start);
                    const _depId = await _compileModule(_arg.value, _resolved.realPath);
                    _edits.push({ start: _t.start, end: _close.end, text: `Promise.resolve(__require(${JSON.stringify(_depId)}))` });
                    i += 3;
                    continue;
                }
            }

            if (_t.braceDepth !== 0 || _t.parenDepth !== 0 || _t.bracketDepth !== 0) {
                continue;
            }

            // Top-level import declarations
            if (_t.type === 'ident' && _t.value === 'import') {
                const _next = _tokens[i + 1];
                if (!_next || (_next.type === 'punct' && (_next.value === '.' || _next.value === '('))) {
                    continue;
                }
                if (_next.type === 'string') {
                    _skipEmbedTokenStarts.add(_next.start);
                    const _depId = await _compileModule(_next.value, _resolved.realPath);
                    const _semi = _tokens[i + 2]?.type === 'punct' && _tokens[i + 2].value === ';';
                    const _endPos = _semi ? _tokens[i + 2].end : _next.end;
                    _edits.push({ start: _t.start, end: _endPos, text: `__require(${JSON.stringify(_depId)});` });
                    i = _semi ? i + 2 : i + 1;
                    continue;
                }
                let _j = i + 1;
                let _defaultName = null;
                let _nsName = null;
                let _named = null;
                if (_tokens[_j]?.type === 'ident') {
                    _defaultName = _tokens[_j].value;
                    _j += 1;
                    if (_tokens[_j]?.type === 'punct' && _tokens[_j].value === ',') {
                        _j += 1;
                    }
                }
                if (_tokens[_j]?.type === 'punct' && _tokens[_j].value === '*') {
                    _j += 1; // *
                    if (_tokens[_j]?.type === 'ident' && _tokens[_j].value === 'as') {
                        _j += 1;
                    }
                    _nsName = _tokens[_j].value;
                    _j += 1;
                } else if (_tokens[_j]?.type === 'punct' && _tokens[_j].value === '{') {
                    const _parsed = parseNamedList(_tokens, _j);
                    _named = _parsed.entries;
                    _j = _parsed.closeIdx + 1;
                }
                if (_tokens[_j]?.type === 'ident' && _tokens[_j].value === 'from' && _tokens[_j + 1]?.type === 'string') {
                    const _specTok = _tokens[_j + 1];
                    _skipEmbedTokenStarts.add(_specTok.start);
                    const _depId = await _compileModule(_specTok.value, _resolved.realPath);
                    const _semi = _tokens[_j + 2]?.type === 'punct' && _tokens[_j + 2].value === ';';
                    const _endPos = _semi ? _tokens[_j + 2].end : _specTok.end;
                    const _reqExpr = `__require(${JSON.stringify(_depId)})`;
                    const _parts = [];
                    if (_defaultName && !_nsName && !_named) {
                        _parts.push(`const ${_defaultName} = ${_reqExpr}.default;`);
                    } else if (!_defaultName && _nsName) {
                        _parts.push(`const ${_nsName} = ${_reqExpr};`);
                    } else if (!_defaultName && _named) {
                        const _bindings = _named.map((e) => (e.imported === e.local ? e.local : `${e.imported}: ${e.local}`)).join(', ');
                        _parts.push(`const { ${_bindings} } = ${_reqExpr};`);
                    } else {
                        const _tmp = `__m${_tmpSeq++}`;
                        _parts.push(`const ${_tmp} = ${_reqExpr};`);
                        if (_defaultName) {
                            _parts.push(`const ${_defaultName} = ${_tmp}.default;`);
                        }
                        if (_nsName) {
                            _parts.push(`const ${_nsName} = ${_tmp};`);
                        }
                        if (_named) {
                            const _bindings = _named.map((e) => (e.imported === e.local ? e.local : `${e.imported}: ${e.local}`)).join(', ');
                            _parts.push(`const { ${_bindings} } = ${_tmp};`);
                        }
                    }
                    _edits.push({ start: _t.start, end: _endPos, text: _parts.join(' ') });
                    i = _semi ? _j + 2 : _j + 1;
                    continue;
                }
            }

            // Top-level export declarations
            if (_t.type === 'ident' && _t.value === 'export') {
                const _next = _tokens[i + 1];
                if (!_next) {
                    continue;
                }

                // export default ...
                if (_next.type === 'ident' && _next.value === 'default') {
                    const _after = _tokens[i + 2];
                    const _isAsyncFn = _after?.type === 'ident' && _after.value === 'async' && _tokens[i + 3]?.type === 'ident' && _tokens[i + 3].value === 'function' && _tokens[i + 4]?.type === 'ident';
                    const _isNamedFn = _after?.type === 'ident' && _after.value === 'function' && _tokens[i + 3]?.type === 'ident';
                    const _isNamedClass = _after?.type === 'ident' && _after.value === 'class' && _tokens[i + 3]?.type === 'ident';
                    if (_isAsyncFn || _isNamedFn) {
                        const _fnName = _isAsyncFn ? _tokens[i + 4].value : _tokens[i + 3].value;
                        _edits.push({ start: _t.start, end: _after.start, text: '' });
                        _hoistedExports.push(`Object.defineProperty(__exports, "default", { enumerable: true, get: () => ${_fnName} });`);
                        i += 1;
                    } else if (_isNamedClass) {
                        const _clsName = _tokens[i + 3].value;
                        _edits.push({ start: _t.start, end: _after.start, text: '' });
                        _trailingExports.push(`Object.defineProperty(__exports, "default", { enumerable: true, get: () => ${_clsName} });`);
                        i += 1;
                    } else {
                        _edits.push({ start: _t.start, end: _next.end, text: '__exports.default =' });
                        i += 1;
                    }
                    continue;
                }

                // export * from 'spec' OR export * as ns from 'spec'
                if (_next.type === 'punct' && _next.value === '*') {
                    let _j = i + 2;
                    let _nsName = null;
                    if (_tokens[_j]?.type === 'ident' && _tokens[_j].value === 'as') {
                        _nsName = _tokens[_j + 1].value;
                        _j += 2;
                    }
                    if (_tokens[_j]?.type === 'ident' && _tokens[_j].value === 'from' && _tokens[_j + 1]?.type === 'string') {
                        const _specTok = _tokens[_j + 1];
                        _skipEmbedTokenStarts.add(_specTok.start);
                        const _depId = await _compileModule(_specTok.value, _resolved.realPath);
                        const _semi = _tokens[_j + 2]?.type === 'punct' && _tokens[_j + 2].value === ';';
                        const _endPos = _semi ? _tokens[_j + 2].end : _specTok.end;
                        const _reqExpr = `__require(${JSON.stringify(_depId)})`;
                        const _replacement = _nsName ? `__exports[${JSON.stringify(_nsName)}] = ${_reqExpr};` : `for (const [__k, __v] of Object.entries(${_reqExpr})) { if (__k !== 'default' && !Object.hasOwn(__exports, __k)) { __exports[__k] = __v; } }`;
                        _edits.push({ start: _t.start, end: _endPos, text: _replacement });
                        i = _semi ? _j + 2 : _j + 1;
                        continue;
                    }
                }

                // export { a, b as c } [from 'spec']
                if (_next.type === 'punct' && _next.value === '{') {
                    const _parsed = parseNamedList(_tokens, i + 1);
                    const _after = _parsed.closeIdx + 1;
                    if (_tokens[_after]?.type === 'ident' && _tokens[_after].value === 'from' && _tokens[_after + 1]?.type === 'string') {
                        const _specTok = _tokens[_after + 1];
                        _skipEmbedTokenStarts.add(_specTok.start);
                        const _depId = await _compileModule(_specTok.value, _resolved.realPath);
                        const _semi = _tokens[_after + 2]?.type === 'punct' && _tokens[_after + 2].value === ';';
                        const _endPos = _semi ? _tokens[_after + 2].end : _specTok.end;
                        const _tmp = `__r${_tmpSeq++}`;
                        const _lines = [`const ${_tmp} = __require(${JSON.stringify(_depId)});`];
                        for (const entry of _parsed.entries) {
                            _lines.push(`Object.defineProperty(__exports, ${JSON.stringify(entry.local)}, { enumerable: true, get: () => ${_tmp}[${JSON.stringify(entry.imported)}] });`);
                        }
                        _edits.push({ start: _t.start, end: _endPos, text: _lines.join(' ') });
                        i = _semi ? _after + 2 : _after + 1;
                        continue;
                    }
                    const _semi = _tokens[_after]?.type === 'punct' && _tokens[_after].value === ';';
                    const _endPos = _semi ? _tokens[_after].end : _tokens[_parsed.closeIdx].end;
                    const _lines = _parsed.entries.map((entry) => `Object.defineProperty(__exports, ${JSON.stringify(entry.local)}, { enumerable: true, get: () => ${entry.imported} });`);
                    _edits.push({ start: _t.start, end: _endPos, text: _lines.join(' ') });
                    i = _semi ? _after : _parsed.closeIdx;
                    continue;
                }

                // export [async] function name(...)
                if (_next.type === 'ident' && (_next.value === 'function' || (_next.value === 'async' && _tokens[i + 2]?.type === 'ident' && _tokens[i + 2].value === 'function'))) {
                    const _fnTokIdx = _next.value === 'async' ? i + 2 : i + 1;
                    const _nameIdx = _tokens[_fnTokIdx + 1]?.type === 'punct' && _tokens[_fnTokIdx + 1].value === '*' ? _fnTokIdx + 2 : _fnTokIdx + 1;
                    const _fnName = _tokens[_nameIdx]?.value;
                    _edits.push({ start: _t.start, end: _next.start, text: '' });
                    if (_fnName) {
                        _hoistedExports.push(`Object.defineProperty(__exports, ${JSON.stringify(_fnName)}, { enumerable: true, get: () => ${_fnName} });`);
                    }
                    continue;
                }

                // export class Name
                if (_next.type === 'ident' && _next.value === 'class') {
                    const _clsName = _tokens[i + 2]?.value;
                    _edits.push({ start: _t.start, end: _next.start, text: '' });
                    if (_clsName) {
                        _trailingExports.push(`Object.defineProperty(__exports, ${JSON.stringify(_clsName)}, { enumerable: true, get: () => ${_clsName} });`);
                    }
                    continue;
                }

                // export const/let/var ...
                if (_next.type === 'ident' && ['const', 'let', 'var'].includes(_next.value)) {
                    const _stmt = findStatementEnd(_tokens, i + 2, _rawText);
                    const _names = collectPatternBindings(_tokens, i + 2, _stmt.endIdx + 1);
                    _edits.push({ start: _t.start, end: _next.start, text: '' });
                    for (const name of _names) {
                        _trailingExports.push(`Object.defineProperty(__exports, ${JSON.stringify(name)}, { enumerable: true, get: () => ${name} });`);
                    }
                    continue;
                }
            }
        }

        // Embed explicit assets in string and static template literals
        for (let i = 0; i < _tokens.length; i++) {
            const _t = _tokens[i];
            if ((_t.type !== 'string' && _t.type !== 'template') || _skipEmbedTokenStarts.has(_t.start)) {
                continue;
            }
            const _prev = _tokens[i - 1];
            const _next = _tokens[i + 1];
            const _isObjectKey = _next?.type === 'punct' && _next.value === ':' && _prev?.type === 'punct' && (_prev.value === '{' || _prev.value === ',');
            if (_isObjectKey) {
                continue;
            }
            if (typeof _t.value === 'string') {
                const _embedded = embedAsset(_t.value);
                if (_embedded !== _t.value) {
                    _edits.push({ start: _t.start, end: _t.end, text: JSON.stringify(_embedded) });
                }
            }
        }

        let _rewritten = _rawText;
        for (const edit of _edits.sort((a, b) => b.start - a.start)) {
            _rewritten = _rewritten.slice(0, edit.start) + edit.text + _rewritten.slice(edit.end);
        }
        const _body = [_hoistedExports.join('\n'), _rewritten, _trailingExports.join('\n')].filter(Boolean).join('\n');
        // Validate JavaScript syntax via V8 parser without executing any module code.
        new Script(`(function (__exports, __require) {\n${_body}\n})`, { filename: _resolved.relKey });
        _factories[_id] = _body;
        return _id;
    };

    const _entryId = await _compileModule(entryPath, null);
    const _factoryEntries = _factories.map((body, idx) => `${idx}: function (__exports, __require) {\n${body}\n}`).join(',\n');
    const _iife = `var JamlArtifactSource = (function () {
const __factories = {
${_factoryEntries}
};
const __cache = Object.create(null);
function __require(id) {
    if (id === '@jam/jam-ui') {
        const _g = typeof jam !== 'undefined' ? jam : globalThis.jam;
        return _g && typeof _g === 'object' ? Object.assign({ default: _g }, _g) : { default: _g };
    }
    if (!Object.hasOwn(__cache, id)) {
        const __exports = {};
        __cache[id] = __exports;
        __factories[id](__exports, __require);
    }
    return __cache[id];
}
return __require(${_entryId}).default;
})();`;

    const _entryKey = [..._files.keys()][0];
    return { code: _iife, files: _files, loadedRealPaths: _loadedRealPaths, sourceName: _entryKey };
}

async function candidateFiles(directory, prefix = '') {
    const _stat = await lstat(directory);
    if (!_stat.isDirectory() || _stat.isSymbolicLink()) {
        throw new Error(`Frozen candidate directory was replaced: ${directory}`);
    }
    const _files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const _path = join(directory, entry.name);
        const _name = prefix + entry.name;
        if (entry.isDirectory()) {
            _files.push(...(await candidateFiles(_path, `${_name}/`)));
        } else if (entry.isFile()) {
            _files.push(_name);
        } else {
            throw new Error(`Frozen candidate contains a symbolic link or special file: ${_name}`);
        }
    }
    return _files.sort();
}

function assetIdentity(name, value) {
    if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').some((part) => !part || part === '.' || part === '..') || typeof value !== 'string') {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    let _url;
    try {
        _url = new URL(value);
    } catch {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    const _serialized = _url.hash ? _url.href.slice(0, -_url.hash.length) : _url.href;
    const _match = /^data:([^,]*),(.*)$/s.exec(_serialized);
    if (!_match) {
        throw new Error(`Assets require relative names and embedded data URLs: ${name}`);
    }
    const _base64 = /;base64$/i.test(_match[1]);
    const _parts = [];
    for (let i = 0; i < _match[2].length; ) {
        if (_match[2][i] === '%') {
            if (!/^[0-9a-f]{2}$/i.test(_match[2].slice(i + 1, i + 3))) {
                throw new Error(`Invalid percent-encoded embedded asset: ${name}`);
            }
            _parts.push(Buffer.from([parseInt(_match[2].slice(i + 1, i + 3), 16)]));
            i += 3;
        } else {
            const _character = String.fromCodePoint(_match[2].codePointAt(i));
            _parts.push(Buffer.from(_character));
            i += _character.length;
        }
    }
    let _bytes = Buffer.concat(_parts);
    if (_base64) {
        const _encoded = _bytes.toString('ascii').replace(/[\t\n\f\r ]/g, '');
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(_encoded) || _encoded.replace(/=+$/, '').length % 4 === 1) {
            throw new Error(`Invalid base64 embedded asset: ${name}`);
        }
        _bytes = Buffer.from(_encoded, 'base64');
        if (_bytes.toString('base64').replace(/=+$/, '') !== _encoded.replace(/=+$/, '')) {
            throw new Error(`Invalid base64 embedded asset: ${name}`);
        }
    }
    return { path: name, mediaType: _match[1].replace(/;base64$/i, '') || 'text/plain;charset=US-ASCII', ...identify(_bytes), dataURL: identify(value) };
}

/** Bundle frozen local source without evaluating it. Verification is an explicit, scoped caller claim. */
export async function packageJamlArtifact(options) {
    const _output = resolve(options.output);
    if (extname(_output).toLowerCase() !== '.html') {
        throw new Error('Artifact output requires a .html path.');
    }
    if (options.verify !== undefined && typeof options.verify !== 'function') {
        throw new Error('verify must be a function.');
    }
    await mkdir(dirname(_output), { recursive: true });
    return withPublicationLock(_output, () => prepareArtifact({ ...options, output: _output }));
}

async function prepareArtifact({ source, runtime, output, title = 'JAML diagram', root = process.cwd(), extraRoots = [], assets = {}, darkMode = false, locale = 'en', accentColor = '#0284c7', verify }) {
    const _source = await realpath(resolve(source));
    const _root = await realpath(resolve(root));
    const _runtimePath = await realpath(resolve(runtime));
    const _runtimeBytes = await readFile(_runtimePath);
    const _runtime = _runtimeBytes.toString('utf8');
    if (!Buffer.from(_runtime).equals(_runtimeBytes)) {
        throw new Error('Runtime must be valid UTF-8.');
    }
    if (!['en', 'zh-CN'].includes(locale)) {
        throw new Error('Viewer locale must be en or zh-CN.');
    }
    const _assets = Object.assign(Object.create(null), { 'assets/themes/themes.json': 'data:application/json;base64,W10=' }, assets);
    const _assetIdentities = Object.entries(_assets).map(([key, value]) => assetIdentity(key, value));
    const _embed = (value) => {
        const _asset = _assets[value.replace(/^\.?\//, '')];
        return (
            _asset ??
            value.replace(/url\(\s*(["']?)(.*?)\1\s*\)/g, (match, quote, url) => {
                const _data = _assets[url.replace(/^\.?\//, '')];
                return _data ? `url("${_data}")` : match;
            })
        );
    };

    const {
        code: _code,
        files: _files,
        loadedRealPaths: _loadedRealPaths,
        sourceName: _sourceName
    } = await bundleLocalEsm({
        entryPath: _source,
        roots: [{ dir: _root, prefix: '' }, ...extraRoots.map((dir, index) => ({ dir, prefix: `.jam-archify-extra-${index}` })), { dir: ASSETS_DIR, prefix: '.jam-archify-assets' }],
        embedAsset: _embed
    });

    const _original = _files.get(_sourceName);
    const _closure = {
        source: _sourceName,
        sources: [..._files].map(([path, content]) => ({ path, ...identify(content) })),
        runtime: { path: basename(_runtimePath), ...identify(_runtimeBytes) },
        assets: _assetIdentities
    };
    const _safeAccent = typeof accentColor === 'string' && accentColor.trim() ? accentColor.trim() : undefined;
    const _manifest = { version: 2, source: _sourceName, sources: Object.fromEntries(_files), assets: Object.keys(_assets), darkMode, locale, accentColor: _safeAccent, closure: _closure };
    const _themeSeed = _safeAccent ? `window.jamDefaultAccentColor = ${JSON.stringify(_safeAccent)};` : '';
    const _bootstrap = `
const artifactAssets = ${JSON.stringify(_assets)};
const artifactFetch = window.fetch.bind(window);
const artifactBase = () => {
    try { return new URL('.', document.baseURI); }
    catch { return new URL('https://artifact.invalid/'); }
};
window.fetch = (input, init) => {
    try {
        const base = artifactBase();
        const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        const url = new URL(raw, base);
        if (url.protocol === 'data:' || url.protocol === 'blob:') { return artifactFetch(input, init); }
        if (url.protocol === base.protocol && url.origin === base.origin && url.pathname.startsWith(base.pathname)) {
            const key = decodeURIComponent(url.pathname.slice(base.pathname.length));
            if (Object.hasOwn(artifactAssets, key)) { return artifactFetch(artifactAssets[key], init); }
        }
        return Promise.reject(new Error('Asset is not bundled: ' + url.href));
    } catch (error) {
        return Promise.reject(error);
    }
};
window.addEventListener('DOMContentLoaded', async () => {
    const status = document.getElementById('artifact-status');
    try {
        await jam.themeReady;
        if (!window.__archifyThemeLocked) {
            jam.setDarkMode(${JSON.stringify(darkMode)});
        }
        document.documentElement.dataset.archifyStandalone = 'true';
        ${_code}
        jaml(document.getElementById('artifact-root'), JamlArtifactSource);
        status.remove();
        document.documentElement.dataset.artifactReady = 'true';
    } catch (error) { console.error(error); status.textContent = error.message; status.setAttribute('role', 'alert'); }
});`;
    const _html = `<!doctype html><html lang="${locale}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: data:; style-src 'unsafe-inline' blob: data:; img-src data: blob:; font-src data: blob:; connect-src data: blob:; media-src data: blob:;"><title>${escapeHTML(title)}</title><style>html,body{margin:0;min-height:100%;}html body{width:100%;max-width:100%;box-sizing:border-box;}body{background:var(--jam-color-surface-default);}#artifact-root{min-height:100vh;}#artifact-status{padding:1rem;font-family:system-ui;}</style><script>${safeScript(_themeSeed)}</script><script>${safeScript(_runtime)}</script><script>${safeScript(_bootstrap)}</script></head><body><p id="artifact-status">Loading diagram…</p><main id="artifact-root" data-archify-standalone="true"></main><script type="application/json" id="jaml-artifact-manifest">${JSON.stringify(_manifest).replace(/</g, '\\u003c')}</script></body></html>`;
    const _name = basename(output);
    const _names = [_name, `${_name}.source.mjs`, `${_name}.assets.json`, `${_name}.sources`, `${_name}.runtime.js`, `${_name}.receipt.json`];
    for (const path of _loadedRealPaths.concat(_runtimePath, resolve(runtime), resolve(source))) {
        if (_names.some((name) => inside(join(dirname(output), name), path))) {
            throw new Error(`Publication would overwrite a frozen input: ${path}`);
        }
    }
    const _candidate = await mkdtemp(join(dirname(output), `.${_name}.candidate-`));
    const _paths = {
        output: join(_candidate, _name),
        source: join(_candidate, `${_name}.source.mjs`),
        sourceRoot: join(_candidate, `${_name}.sources`),
        assets: join(_candidate, `${_name}.assets.json`),
        runtime: join(_candidate, `${_name}.runtime.js`),
        receipt: join(_candidate, `${_name}.receipt.json`)
    };
    try {
        const _contents = new Map([
            [_name, _html],
            [`${_name}.source.mjs`, _original],
            [`${_name}.assets.json`, JSON.stringify(_assets, null, 2)],
            [`${_name}.runtime.js`, _runtime]
        ]);
        for (const [path, content] of _files) {
            _contents.set(`${_name}.sources/${path}`, content);
        }
        for (const [path, content] of _contents) {
            const _destination = join(_candidate, path);
            await mkdir(dirname(_destination), { recursive: true });
            await writeFile(_destination, content);
        }
        const _receipt = {
            version: 1,
            kind: 'jaml-artifact-package',
            generation: randomUUID(),
            createdAt: new Date().toISOString(),
            artifact: { path: _name, ...identify(_html) },
            closure: _closure,
            files: [..._contents].map(([path, content]) => ({ path, ...identify(content) })),
            verification: { status: 'not-run', checks: [] }
        };
        const _draftReceipt = JSON.stringify(_receipt, null, 2);
        await writeFile(_paths.receipt, _draftReceipt);
        if (verify) {
            const _result = await verify(immutable({ ..._paths, manifest: structuredClone(_receipt) }));
            if (_result?.status !== 'passed' || !Array.isArray(_result.checks) || !_result.checks.length || _result.checks.some((check) => typeof check?.id !== 'string' || !check.id || check.status !== 'passed')) {
                throw new Error('Artifact verification did not explicitly pass named checks.');
            }
            if (new Set(_result.checks.map((check) => check.id)).size !== _result.checks.length) {
                throw new Error('Artifact verification check IDs must be unique.');
            }
            _receipt.verification = { ...JSON.parse(JSON.stringify(_result)), subject: { ..._receipt.artifact } };
        }
        // A verifier may inspect these bytes, but cannot silently replace its subject.
        const _expectedFiles = [..._contents.keys(), `${_name}.receipt.json`].sort();
        if (JSON.stringify(await candidateFiles(_candidate)) !== JSON.stringify(_expectedFiles)) {
            throw new Error('Frozen candidate file closure changed during verification.');
        }
        for (const [path, content] of [..._contents, [`${_name}.receipt.json`, _draftReceipt]]) {
            const _bytes = await readFile(join(_candidate, path));
            if (!_bytes.equals(Buffer.from(content))) {
                throw new Error(`Frozen candidate changed during verification: ${path}`);
            }
        }
        await writeFile(_paths.receipt, JSON.stringify(_receipt, null, 2));
        const _publication = await publishGeneration({ output, candidate: _candidate, names: _names });
        return {
            output,
            source: `${output}.source.mjs`,
            sourceRoot: `${output}.sources`,
            assets: `${output}.assets.json`,
            runtime: `${output}.runtime.js`,
            receipt: `${output}.receipt.json`,
            sourceFiles: _files.size,
            ...identify(_html),
            verification: _receipt.verification,
            generation: _receipt.generation,
            ..._publication
        };
    } finally {
        await rm(_candidate, { recursive: true, force: true });
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const _options = {};
    for (let i = 2; i < process.argv.length; i += 2) {
        const _key = process.argv[i].replace(/^--/, '');
        if (!['source', 'runtime', 'output', 'title', 'root', 'assets', 'dark', 'locale'].includes(_key) || process.argv[i + 1] === undefined) {
            throw new Error('Use --source file.mjs --runtime jam-ui.js --output diagram.html [--root directory] [--assets manifest.json] [--dark true|false] [--locale en|zh-CN].');
        }
        _options[_key] = process.argv[i + 1];
    }
    if (!_options.source || !_options.runtime || !_options.output) {
        throw new Error('source, runtime and output are required.');
    }
    if (_options.assets) {
        _options.assets = JSON.parse(await readFile(_options.assets, 'utf8'));
    }
    _options.darkMode = _options.dark === 'true';
    console.log(JSON.stringify(await packageJamlArtifact(_options), null, 2));
}
