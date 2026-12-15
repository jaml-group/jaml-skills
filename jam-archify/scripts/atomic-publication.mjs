import { cp, lstat, mkdir, readFile, readlink, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

async function statIfPresent(path) {
    try {
        return await lstat(path);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return undefined;
        }
        throw error;
    }
}

/** One pointer is the commit point. Retained generations permit exact receipt-bound reads. */
export async function publishGeneration({ output, candidate, names }) {
    const _parent = dirname(output);
    const _name = basename(output);
    const _store = join(_parent, `.${_name}.generations`);
    const _current = join(_parent, `.${_name}.current`);
    const _marker = join(_store, 'owner.json');
    const _aliases = names.map((name) => ({ path: join(_parent, name), target: `${basename(_current)}/${name}` }));
    const _storeStat = await statIfPresent(_store);
    if (_storeStat) {
        if (!_storeStat.isDirectory() || _storeStat.isSymbolicLink() || JSON.parse(await readFile(_marker, 'utf8')).output !== output) {
            throw new Error(`Publication store is not owned by this output: ${_store}`);
        }
    } else {
        await mkdir(_store);
        await writeFile(_marker, JSON.stringify({ output }));
    }
    const _currentStat = await statIfPresent(_current);
    if (_currentStat) {
        if (!_currentStat.isSymbolicLink()) {
            throw new Error(`Publication pointer is not a symbolic link: ${_current}`);
        }
        const _target = resolve(_parent, await readlink(_current));
        if (dirname(_target) !== _store || !(await statIfPresent(_target))?.isDirectory()) {
            throw new Error(`Publication pointer leaves its generation store: ${_current}`);
        }
    }
    const _legacy = [];
    for (const alias of _aliases) {
        const _stat = await statIfPresent(alias.path);
        if (_stat?.isSymbolicLink()) {
            if ((await readlink(alias.path)) !== alias.target || !_currentStat) {
                throw new Error(`Refusing to replace an unrelated symbolic link: ${alias.path}`);
            }
        } else if (_stat) {
            if (_currentStat || (!_stat.isFile() && !_stat.isDirectory())) {
                throw new Error(`Publication alias was replaced outside the packager: ${alias.path}`);
            }
            _legacy.push(alias);
        }
    }
    const _generation = join(_store, basename(candidate));
    const _rollback = join(_store, `previous-${randomUUID()}`);
    const _temporaryPointer = `${_current}.${randomUUID()}`;
    const _changed = [];
    let _newPointer = false;
    let _committed = false;
    try {
        if (!_currentStat) {
            await mkdir(_rollback);
            for (const alias of _legacy) {
                await cp(alias.path, join(_rollback, basename(alias.path)), { recursive: true, errorOnExist: true, force: false, dereference: false });
            }
            await symlink(relative(_parent, _rollback), _current);
            _newPointer = true;
        }
        for (const alias of _aliases) {
            const _stat = await statIfPresent(alias.path);
            if (_stat?.isSymbolicLink()) {
                continue;
            }
            const _temporaryAlias = `${alias.path}.${randomUUID()}`;
            await symlink(alias.target, _temporaryAlias);
            try {
                // Directory aliases cannot replace an existing directory with rename.
                // Its snapshot remains served by the current pointer during migration.
                if (_stat?.isDirectory()) {
                    await rename(alias.path, `${alias.path}.${basename(_rollback)}`);
                    _changed.push({ ...alias, backup: `${alias.path}.${basename(_rollback)}` });
                } else {
                    _changed.push({ ...alias, existed: Boolean(_stat) });
                }
                await rename(_temporaryAlias, alias.path);
            } finally {
                await rm(_temporaryAlias, { force: true });
            }
        }
        await rename(candidate, _generation);
        await symlink(relative(_parent, _generation), _temporaryPointer);
        await rename(_temporaryPointer, _current);
        _committed = true;
    } catch (error) {
        const _errors = [];
        for (const alias of _changed.reverse()) {
            try {
                await rm(alias.path, { force: true });
                if (alias.backup) {
                    await rename(alias.backup, alias.path);
                } else if (alias.existed) {
                    await cp(join(_rollback, basename(alias.path)), alias.path, { errorOnExist: true, force: false });
                }
            } catch (rollbackError) {
                _errors.push(rollbackError);
            }
        }
        if (_errors.length) {
            throw new AggregateError([error, ..._errors], `Publication rollback failed; preserve recovery directory ${_rollback} and inspect output ${output}.`);
        }
        if (_newPointer) {
            await rm(_current, { force: true });
        }
        await rm(_generation, { recursive: true, force: true });
        await rm(_rollback, { recursive: true, force: true });
        throw error;
    } finally {
        if (_committed) {
            await rm(_temporaryPointer, { force: true }).catch(() => {});
        } else {
            await rm(_temporaryPointer, { force: true });
        }
    }
    if (_committed) {
        // Cleanup must not turn a successful atomic commit into a reported failure.
        for (const alias of _changed) {
            if (alias.backup) {
                await rm(alias.backup, { recursive: true, force: true }).catch(() => {});
            }
        }
    }
    return { generationRoot: _generation, publication: 'atomic-generation-pointer' };
}

export async function withPublicationLock(output, run) {
    const _lock = join(dirname(output), `.${basename(output)}.lock`);
    try {
        await mkdir(_lock);
    } catch (error) {
        if (error.code === 'EEXIST') {
            throw new Error(`Publication is locked: ${_lock}. Inspect its owner before removing a lock left by an interrupted process.`);
        }
        throw error;
    }
    let _result;
    let _completed = false;
    try {
        await writeFile(join(_lock, 'owner.json'), JSON.stringify({ pid: process.pid, output, startedAt: new Date().toISOString() }));
        _result = await run();
        _completed = true;
        return _result;
    } finally {
        try {
            await rm(_lock, { recursive: true, force: true });
        } catch (error) {
            if (!_completed) {
                throw error;
            }
            _result.publicationWarnings = [`Published successfully but could not remove lock ${_lock}: ${error.message}`];
        }
    }
}
