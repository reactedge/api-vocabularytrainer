import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import type {AddressInfo} from 'node:net';
import test from 'node:test';
import express from 'express';

test('an explicit v1 request uses the bundled v1 data when the default is v2', async t => {
    t.mock.method(Math, 'random', () => 0);
    process.env.VOCABULARYTRAINER_WORDS_FILE = 'cdn/vocabularytrainer/words.v2.json';
    const {initialiseApp} = await import('../src/lib/initilisers');
    const app = express();
    await initialiseApp(app);
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const {port} = server.address() as AddressInfo;
    const endpoint = `http://127.0.0.1:${port}/words/random`;

    for (const [query, version] of [['?version=v1', 'v1'], ['', 'v2']]) {
        const dataFile = new URL(`../cdn/vocabularytrainer/words.${version}.json`, import.meta.url);
        const [{english, french}] = JSON.parse(await readFile(dataFile, 'utf8'));
        const response = await fetch(`${endpoint}${query}`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), {english: english.trim(), french: french.trim()});
    }
});
