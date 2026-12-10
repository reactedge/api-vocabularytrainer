import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import type {AddressInfo} from 'node:net';
import test from 'node:test';
import express from 'express';

test('word routes use their bundled datasets', async t => {
    t.mock.method(Math, 'random', () => 0);
    const {initialiseApp} = await import('../src/lib/initilisers');
    const app = express();
    await initialiseApp(app);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const {port} = server.address() as AddressInfo;
    const origin = `http://127.0.0.1:${port}`;

    const requests = [
        ['/word-route-per-level?version=v1', 'words.v1.json'],
        ['/word-route-per-level?version=v3', 'words.v3.json'],
        ['/word-route-per-level?version=v4', 'words.v4.json'],
        ['/word-route-multi-levels?level=beginner', 'word.multi.json'],
    ];
    for (const [endpoint, filename] of requests) {
        const dataFile = new URL(`../cdn/vocabularytrainer/${filename}`, import.meta.url);
        const [{english, french}] = JSON.parse(await readFile(dataFile, 'utf8'));
        const response = await fetch(`${origin}${endpoint}`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), {english: english.trim(), french: french.trim()});
    }
});
