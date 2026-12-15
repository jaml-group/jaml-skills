import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));
export const SKILL_DIR = resolve(SCRIPTS_DIR, '..');
export const ASSETS_DIR = join(SKILL_DIR, 'assets');

export function resolveDefaultRuntime({ cwd = process.cwd(), skillDir = SKILL_DIR } = {}) {
    const _candidates = [
        process.env.JAM_UI_RUNTIME ? resolve(process.env.JAM_UI_RUNTIME) : null,
        join(cwd, 'dist/jam-ui.js'),
        join(cwd, 'node_modules/@jam/jam-ui/dist/jam-ui.js'),
        join(skillDir, 'dist/jam-ui.js')
    ].filter(Boolean);
    for (const candidate of _candidates) {
        if (existsSync(candidate)) {
            return candidate;
        }
    }
    return _candidates[0];
}
