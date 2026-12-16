import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));
export const SKILL_DIR = resolve(SCRIPTS_DIR, '..');
export const ASSETS_DIR = join(SKILL_DIR, 'assets');

function findPackageRuntimeFrom(startDir) {
    let _dir = resolve(startDir);
    while (true) {
        const _candidate = join(_dir, 'node_modules/@jam/jam-ui/dist/jam-ui.js');
        if (existsSync(_candidate)) {
            return _candidate;
        }
        const _parent = dirname(_dir);
        if (_parent === _dir) {
            break;
        }
        _dir = _parent;
    }
    try {
        const _req = createRequire(join(resolve(startDir), 'package.json'));
        const _pkgPath = _req.resolve('@jam/jam-ui/package.json');
        const _dist = join(dirname(_pkgPath), 'dist/jam-ui.js');
        if (existsSync(_dist)) {
            return _dist;
        }
    } catch {
        // Optional package resolution fallback.
    }
    return null;
}

export function resolveDefaultRuntime({ cwd = process.cwd(), skillDir = SKILL_DIR } = {}) {
    const _candidates = [
        process.env.JAM_UI_RUNTIME ? resolve(process.env.JAM_UI_RUNTIME) : null,
        join(cwd, 'dist/jam-ui.js'),
        findPackageRuntimeFrom(cwd),
        join(skillDir, 'dist/jam-ui.js'),
        findPackageRuntimeFrom(skillDir)
    ].filter(Boolean);
    for (const candidate of _candidates) {
        if (existsSync(candidate)) {
            return candidate;
        }
    }
    return _candidates[0] || join(cwd, 'dist/jam-ui.js');
}

export function findChromeExecutable() {
    const _candidates = [
        process.env.ARCHIFY_CHROME,
        process.env.CHROME_PATH,
        process.env.GOOGLE_CHROME_BIN,
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser'
    ].filter(Boolean);
    return _candidates.find((candidate) => existsSync(candidate)) ?? null;
}

export function hasDiagramRuntimeCapabilities(runtimePath) {
    if (!runtimePath || !existsSync(runtimePath)) {
        return false;
    }
    try {
        const _text = readFileSync(runtimePath, 'utf8');
        return _text.includes('captureArtifact') && (_text.includes('jam-lychee-connection') || _text.includes('data-lychee-connection'));
    } catch {
        return false;
    }
}
