// WBS のノードに、アプリが項目を足す拡張 (extensions.schemas_dir の wbs/*.extension.json)。(0.14.0 から。yanqirenshi/iHub#281)
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.mjs';
import { COLLECTIONS, createValidation, EXTENSIBLE_COLLECTIONS } from '../src/validation/index.mjs';

const EXAMPLE = fileURLToPath(new URL('../../ihub.core/examples/data/', import.meta.url));
const BIN = fileURLToPath(new URL('../bin/ihub-srv.mjs', import.meta.url));
const JSON_HEADERS = { host: 'localhost:3000', 'Content-Type': 'application/json' };

// ワークパッケージに足す項目。
const WORKPACKAGES_EXTENSION = {
    properties: {
        status: { enum: ['todo', 'doing', 'done'] },
        due:    { type: 'string', format: 'date' },
        labels: { type: 'array', items: { $ref: '#/$defs/label' } },
    },
    $defs: {
        label: { type: 'string', minLength: 1 },
    },
};

let dir;
let data_dir;
let schemas;

const file = (name)=> join(data_dir, `${name}.json`);
const readData = (name)=> JSON.parse(readFileSync(file(name), 'utf8'));
const writeData = (name, data)=> writeFileSync(file(name), JSON.stringify(data, null, 4) + '\n');

function writeExtension (name, extension) {
    const [domain, collection] = name.split('/');

    mkdirSync(join(schemas, domain), { recursive: true });
    writeFileSync(join(schemas, domain, `${collection}.extension.json`), typeof extension==='string' ? extension : JSON.stringify(extension));
}

// 雛形のデータに、ワークパッケージ 2 つ (足した項目のあるもの・無いもの) を足す。拡張は、ワークパッケージにだけ置く。
// 作った一時フォルダは、テストの終わりに消す。(失敗したテストでも、afterEach は呼ばれる)
afterEach(()=> {
    rmSync(dir, { recursive: true, force: true });
});

beforeEach(()=> {
    dir = mkdtempSync(join(tmpdir(), 'ihub-wbs-ext-'));
    data_dir = join(dir, 'data');
    schemas = join(dir, 'schemas');

    cpSync(EXAMPLE, data_dir, { recursive: true });
    writeData('wbs/workpackages', [
        { id: 1000000, parent: 1000, name: 'WP 1', status: 'doing', due: '2026-12-24', labels: ['a'] },
        { id: 1000001, parent: 1000, name: 'WP 2' },
    ]);

    mkdirSync(schemas);
    writeExtension('wbs/workpackages', WORKPACKAGES_EXTENSION);
});

test('拡張を置くと、足した項目のあるデータが、検査を通る', ()=> {
    const validation = createValidation({ schemas_dir: schemas });

    assert.deepEqual(validation.validateDataDir(data_dir), []);
    assert.equal(validation.findCollection('wbs/workpackages').extension, 'wbs/workpackages.extension.json');
});

test('足した項目の型・enum・format (date) に合わない値は、誤りになる', ()=> {
    const validation = createValidation({ schemas_dir: schemas });

    writeData('wbs/workpackages', [
        { id: 1000000, parent: 1000, name: 'WP 1', status: 'later' },
        { id: 1000001, parent: 1000, name: 'WP 2', due: '2026-02-30' },
        { id: 1000002, parent: 1000, name: 'WP 3', due: 20261224 },
        { id: 1000003, parent: 1000, name: 'WP 4', labels: [''] },
    ]);

    const errors = validation.validateDataDir(data_dir);

    assert.equal(errors.length, 4, errors.join('\n'));
    assert.match(errors[0], /^wbs\/workpackages\/0\/status: .* \(todo, doing, done\)$/);
    assert.match(errors[1], /^wbs\/workpackages\/1\/due: .*"date"/);
    assert.match(errors[2], /^wbs\/workpackages\/2\/due: /);
    assert.match(errors[3], /^wbs\/workpackages\/3\/labels\/0: /);
});

test('拡張に無い項目は、いままでどおり誤りになる。拡張を置いていないコレクションも同じ', ()=> {
    const validation = createValidation({ schemas_dir: schemas });

    writeData('wbs/workpackages', [{ id: 1000000, parent: 1000, name: 'WP 1', owner: 'x' }]);
    writeData('wbs/wbs', [...readData('wbs/wbs'), { id: 1100, parent: 1, name: 'W', status: 'todo' }]);

    assert.deepEqual(validation.validateDataDir(data_dir), [
        'wbs/wbs/13: 追加してはいけない (status)',
        'wbs/workpackages/0: 追加してはいけない (owner)',
    ]);
});

test('拡張を置いても、基本形の検査 (必須・型) と、checkWbs (id の重なり・parent の先) は、そのまま動く', ()=> {
    const validation = createValidation({ schemas_dir: schemas });

    writeData('wbs/workpackages', [{ id: 1000000, parent: 1000, status: 'todo' }, { id: '1000001', parent: 1000, name: 'WP 2' }]);

    assert.deepEqual(validation.validateDataDir(data_dir), [
        'wbs/workpackages/0: 必要なプロパティnameがなければいけない',
        'wbs/workpackages/1/id: integerでなければいけない',
    ]);

    writeData('wbs/workpackages', [
        { id: 1000, parent: 1000, name: 'WP 1', status: 'todo' },
        { id: 1000001, parent: 99999, name: 'WP 2', due: '2026-12-24' },
    ]);

    assert.deepEqual(validation.validateDataDir(data_dir), [
        'wbs: id が重複しています。(id=1000)',
        'wbs/workpackages: parent の WBS が見つかりません。(id=1000001, parent=99999)',
    ]);
});

test('3 つのコレクション (projects・wbs・workpackages) に、それぞれ足せる', ()=> {
    writeExtension('wbs/projects', { properties: { code: { type: 'string' } } });
    writeExtension('wbs/wbs', { properties: { flag: { type: 'boolean' } } });

    writeData('wbs/projects', [{ id: 1, name: 'iHub', code: 'IH' }]);
    writeData('wbs/wbs', readData('wbs/wbs').map((d, i)=> i===0 ? { ...d, flag: true } : d));

    assert.deepEqual(EXTENSIBLE_COLLECTIONS, ['wbs/projects', 'wbs/wbs', 'wbs/workpackages']);
    assert.deepEqual(createValidation({ schemas_dir: schemas }).validateDataDir(data_dir), []);
});

test('決まり 1: WBS の 3 つ以外の *.extension.json は、エラー', ()=> {
    writeExtension('er/entities', { properties: { memo: { type: 'string' } } });
    writeExtension('master_schedule/workpackages', { properties: { memo: { type: 'string' } } });
    writeExtension('wbs/milestones', { properties: { memo: { type: 'string' } } });

    assert.throws(()=> createValidation({ schemas_dir: schemas }), (e)=> {
        const lines = e.message.split('\n');

        assert.match(lines[0], /^extensions\.schemas_dir の拡張のファイルが、決まりに合いません。/);
        assert.deepEqual(lines.slice(1), [
            'er/entities.extension.json: er/entities には、項目を足せません。(足せるのは wbs/projects・wbs/wbs・wbs/workpackages だけです)',
            'master_schedule/workpackages.extension.json: master_schedule/workpackages には、項目を足せません。(足せるのは wbs/projects・wbs/wbs・wbs/workpackages だけです)',
            'wbs/milestones.extension.json: wbs/milestones には、項目を足せません。(足せるのは wbs/projects・wbs/wbs・wbs/workpackages だけです)',
        ]);

        return true;
    });
});

test('決まり 1: アプリが足したコレクションにも、*.extension.json は置けない', ()=> {
    mkdirSync(join(schemas, 'memo'));
    writeFileSync(join(schemas, 'memo', 'notes.schema.json'), JSON.stringify({ type: 'array', items: { type: 'object' } }));
    writeExtension('memo/notes', { properties: { memo: { type: 'string' } } });

    assert.throws(()=> createValidation({ schemas_dir: schemas }), /memo\/notes\.extension\.json: memo\/notes には、項目を足せません。/);
});

test('決まり 2: properties と $defs のほかのキー (required・additionalProperties・type など) は、エラー', ()=> {
    writeExtension('wbs/workpackages', { ...WORKPACKAGES_EXTENSION, required: ['status'], additionalProperties: true, type: 'object' });

    assert.throws(()=> createValidation({ schemas_dir: schemas }), (e)=> {
        assert.deepEqual(e.message.split('\n').slice(1), [
            'wbs/workpackages.extension.json: required は書けません。(書けるのは properties・$defs だけです)',
            'wbs/workpackages.extension.json: additionalProperties は書けません。(書けるのは properties・$defs だけです)',
            'wbs/workpackages.extension.json: type は書けません。(書けるのは properties・$defs だけです)',
        ]);

        return true;
    });
});

test('決まり 2: properties・$defs がオブジェクトでないとき・ファイルがオブジェクトでないときは、エラー', ()=> {
    writeExtension('wbs/workpackages', { properties: ['status'] });
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: properties は、オブジェクトで書いてください。/);

    writeExtension('wbs/workpackages', '[]');
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: オブジェクト/);
});

test('決まり 3: 基本形にある名前・_ で始まる名前・order は、足せない', ()=> {
    writeExtension('wbs/workpackages', {
        properties: {
            id: { type: 'string' },
            parent: { type: 'string' },
            name: { type: 'number' },
            description: { type: 'string' },
            type: { type: 'string' },
            _class: { type: 'string' },
            _core: { type: 'object' },
            order: { type: 'number' },
            status: { type: 'string' },
        },
    });
    writeExtension('wbs/projects', { properties: { parent: { type: 'integer' } } });

    assert.throws(()=> createValidation({ schemas_dir: schemas }), (e)=> {
        assert.deepEqual(e.message.split('\n').slice(1), [
            'wbs/workpackages.extension.json: properties の id は、基本形にあるので、足せません。',
            'wbs/workpackages.extension.json: properties の parent は、基本形にあるので、足せません。',
            'wbs/workpackages.extension.json: properties の name は、基本形にあるので、足せません。',
            'wbs/workpackages.extension.json: properties の description は、基本形にあるので、足せません。',
            'wbs/workpackages.extension.json: properties の type は、基本形にあるので、足せません。',
            'wbs/workpackages.extension.json: properties の _class は、_ で始まる名前 (画面が付ける名前) なので、足せません。',
            'wbs/workpackages.extension.json: properties の _core は、_ で始まる名前 (画面が付ける名前) なので、足せません。',
            'wbs/workpackages.extension.json: properties の order は、iHub の画面が使う名前なので、足せません。',
        ]);

        return true;
    });

    // projects の基本形には parent が無いので、足せる。
    writeExtension('wbs/workpackages', WORKPACKAGES_EXTENSION);
    assert.doesNotThrow(()=> createValidation({ schemas_dir: schemas }));
});

test('決まり 4: $defs に、基本形と同じ名前 (description) は、足せない', ()=> {
    writeExtension('wbs/workpackages', { ...WORKPACKAGES_EXTENSION, $defs: { ...WORKPACKAGES_EXTENSION.$defs, description: { type: 'string' } } });

    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: \$defs の description は、基本形にあるので、足せません。/);
});

test('決まり 5: JSON として読めないとき・Ajv がスキーマとして受け付けないときも、ファイルの名前がわかる', ()=> {
    writeExtension('wbs/workpackages', '{ "properties": ');
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: JSON として読めません。/);

    writeExtension('wbs/workpackages', { properties: { status: { type: 'strin' } } });
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /^Error: wbs\/workpackages\.extension\.json: スキーマとして使えません。/);

    // $defs に無いものを $ref で指したとき。
    writeExtension('wbs/workpackages', { properties: { status: { $ref: '#/$defs/status' } } });
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: スキーマとして使えません。/);

    // 知らない format。(ajv-formats に無いもの)
    writeExtension('wbs/workpackages', { properties: { due: { type: 'string', format: 'yyyy/mm/dd' } } });
    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/workpackages\.extension\.json: スキーマとして使えません。.*yyyy\/mm\/dd/);
});

test('パッケージと同じ名前のスキーマ (wbs/wbs.schema.json) を置くと、*.extension.json を使うように知らせる', ()=> {
    writeFileSync(join(schemas, 'wbs', 'wbs.schema.json'), '{"type":"array"}');

    assert.throws(()=> createValidation({ schemas_dir: schemas }), /wbs\/wbs は、パッケージのスキーマにあります。.*wbs\/wbs\.extension\.json に、足す項目だけを書いてください/);
});

test('拡張を置かないときは、いままでと同じ。パッケージのスキーマは書き換わらず、何度作っても同じ結果になる', ()=> {
    const pristine = JSON.parse(readFileSync(fileURLToPath(new URL('../src/schemas/wbs/workpackages.schema.json', import.meta.url)), 'utf8'));
    const extended = createValidation({ schemas_dir: schemas });
    const again = createValidation({ schemas_dir: schemas });
    const plain = createValidation();

    // 足した項目は、拡張を置かないと、誤りになる。
    assert.deepEqual(plain.validateDataDir(data_dir), [
        'wbs/workpackages/0: 追加してはいけない (status)',
        'wbs/workpackages/0: 追加してはいけない (due)',
        'wbs/workpackages/0: 追加してはいけない (labels)',
    ]);

    assert.deepEqual(plain.findCollection('wbs/workpackages').schema, pristine);
    assert.deepEqual(COLLECTIONS.find(c=> c.name==='wbs/workpackages').schema, pristine);
    assert.equal(plain.findCollection('wbs/workpackages').extension, undefined);

    assert.deepEqual(again.findCollection('wbs/workpackages').schema, extended.findCollection('wbs/workpackages').schema);
    assert.deepEqual(Object.keys(extended.findCollection('wbs/workpackages').schema.items.properties), ['id', 'parent', 'name', 'description', 'type', 'status', 'due', 'labels']);
    assert.deepEqual(Object.keys(extended.findCollection('wbs/workpackages').schema.$defs), ['description', 'label']);
    assert.equal(extended.findCollection('wbs/workpackages').schema.items.additionalProperties, false);
});

test('format は、アプリが足したコレクションのスキーマ (*.schema.json) でも使える', ()=> {
    mkdirSync(join(schemas, 'memo'));
    writeFileSync(join(schemas, 'memo', 'notes.schema.json'), JSON.stringify({
        type: 'array',
        items: { type: 'object', properties: { id: { type: 'integer' }, at: { type: 'string', format: 'date-time' } }, additionalProperties: false },
    }));
    mkdirSync(join(data_dir, 'memo'));
    writeFileSync(join(data_dir, 'memo', 'notes.json'), JSON.stringify([{ id: 1, at: '2026-12-03T10:00:00+09:00' }, { id: 2, at: 'yesterday' }]));

    const errors = createValidation({ schemas_dir: schemas }).validateDataDir(data_dir);

    assert.equal(errors.length, 1);
    assert.match(errors[0], /^memo\/notes\/1\/at: .*"date-time"/);
});

test('API: 足した項目を持つレコードの追加 (POST)・変更 (PATCH)・項目を消す PATCH (null) が通る。合わない値は 400', async ()=> {
    const app = createApp({ data_dir, extensions: { schemas_dir: schemas } });
    const request = (path, method, body)=> app.request(path, { method, headers: JSON_HEADERS, body: JSON.stringify(body) });

    const added = await request('/api/wbs/workpackages', 'POST', { parent: 1001, name: 'WP 3', status: 'todo', due: '2027-01-31' });
    assert.equal(added.status, 201);
    assert.deepEqual((await added.json()).record, { id: 1000002, parent: 1001, name: 'WP 3', status: 'todo', due: '2027-01-31' });

    // 画面の追加のフォームと同じ、足した項目の無いレコード。
    assert.equal((await request('/api/wbs/workpackages', 'POST', { parent: 1001, name: 'WP 4' })).status, 201);

    const patched = await request('/api/wbs/workpackages/1000002', 'PATCH', { status: 'done', labels: ['x'] });
    assert.equal(patched.status, 200);
    assert.deepEqual((await patched.json()).record, { id: 1000002, parent: 1001, name: 'WP 3', status: 'done', due: '2027-01-31', labels: ['x'] });

    const removed = await request('/api/wbs/workpackages/1000002', 'PATCH', { due: null, labels: null });
    assert.equal(removed.status, 200);
    assert.deepEqual((await removed.json()).record, { id: 1000002, parent: 1001, name: 'WP 3', status: 'done' });

    const bad_enum = await request('/api/wbs/workpackages/1000002', 'PATCH', { status: 'later' });
    assert.equal(bad_enum.status, 400);
    assert.match((await bad_enum.json()).errors[0], /^wbs\/workpackages\/2\/status: /);

    const bad_date = await request('/api/wbs/workpackages', 'POST', { parent: 1001, name: 'WP 5', due: '2027-13-01' });
    assert.equal(bad_date.status, 400);

    const unknown = await request('/api/wbs/workpackages', 'POST', { parent: 1001, name: 'WP 5', owner: 'x' });
    assert.equal(unknown.status, 400);

    // 400 のときは、書かない。
    assert.deepEqual(readData('wbs/workpackages').map(d=> d.id), [1000000, 1000001, 1000002, 1000003]);
    assert.deepEqual(readData('wbs/workpackages')[2], { id: 1000002, parent: 1001, name: 'WP 3', status: 'done' });
});

test('API: 拡張を置かないと、足した項目のあるレコードは 400', async ()=> {

    cpSync(EXAMPLE, join(dir, 'plain'), { recursive: true });

    const app = createApp({ data_dir: join(dir, 'plain'), extensions: {} });

    const res = await app.request('/api/wbs/workpackages', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ parent: 1001, name: 'WP', status: 'todo' }) });

    assert.equal(res.status, 400);
});

const run = (...args)=> spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' });

test('CLI: ihub-srv check <data> --schemas <dir>', ()=> {
    assert.equal(run('check', data_dir, '--schemas', schemas).status, 0);

    const without = run('check', data_dir);
    assert.equal(without.status, 1);
    assert.match(without.stderr, /wbs\/workpackages\/0: 追加してはいけない \(status\)/);

    writeExtension('wbs/workpackages', { properties: { order: { type: 'number' } } });

    const bad = run('check', data_dir, '--schemas', schemas);
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /wbs\/workpackages\.extension\.json: properties の order は/);
    assert.doesNotMatch(bad.stderr, /    at /);   // スタックトレースを出さない

    const missing = run('check', data_dir, '--schemas', join(dir, 'nothing'));
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /extensions\.schemas_dir のフォルダがありません。/);
    assert.doesNotMatch(missing.stderr, /    at /);
});

// 空いているポート。
function freePort () {
    return new Promise((resolve, reject)=> {
        const server = createServer();

        server.unref();
        server.on('error', reject);
        server.listen(0, '127.0.0.1', ()=> {
            const { port } = server.address();

            server.close(()=> resolve(port));
        });
    });
}

// ihub-srv を起動して、API に届いたら fn を呼ぶ。終わったら止める。
async function withServer (args, fn) {
    const port = await freePort();
    const child = spawn(process.execPath, [BIN, ...args, '--port', String(port)], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';

    child.stderr.on('data', d=> { stderr += d; });

    const exited = new Promise(resolve=> child.on('exit', code=> resolve(code)));

    try {
        for (let i = 0; i < 100; i++) {
            try {
                const res = await fetch(`http://localhost:${port}/api/wbs/workpackages`);

                if (res.ok)
                    return await fn(port);
            } catch (e) {
                // まだ起動していない。
            }

            if (child.exitCode!==null)
                throw new Error(`ihub-srv が止まりました。(${child.exitCode})\n${stderr}`);

            await new Promise(resolve=> setTimeout(resolve, 100));
        }

        throw new Error(`ihub-srv が起動しませんでした。\n${stderr}`);
    } finally {
        child.kill();
        await exited;
    }
}

test('CLI: 起動の --schemas で、足した項目を書き込める', async ()=> {
    await withServer(['--data', data_dir, '--schemas', schemas], async (port)=> {
        const res = await fetch(`http://localhost:${port}/api/wbs/workpackages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ parent: 1001, name: 'WP 3', status: 'todo' }),
        });

        assert.equal(res.status, 201);
        assert.deepEqual((await res.json()).record, { id: 1000002, parent: 1001, name: 'WP 3', status: 'todo' });
    });

    // --schemas を付けないと、足した項目は書けない。
    await withServer(['--data', data_dir], async (port)=> {
        const res = await fetch(`http://localhost:${port}/api/wbs/workpackages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ parent: 1001, name: 'WP 4', status: 'todo' }),
        });

        assert.equal(res.status, 400);
    });
});

test('CLI: 起動の --schemas のフォルダが無い・拡張が決まりに合わないときは、読める文を出して 1 で終わる', ()=> {
    const missing = run('--data', data_dir, '--schemas', join(dir, 'nothing'), '--port', '0');

    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /^extensions\.schemas_dir のフォルダがありません。/);

    writeExtension('wbs/workpackages', { required: ['status'] });

    const bad = run('--data', data_dir, '--schemas', schemas, '--port', '0');

    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /wbs\/workpackages\.extension\.json: required は書けません。/);
    assert.doesNotMatch(bad.stderr, /    at /);
});
