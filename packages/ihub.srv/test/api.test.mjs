import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as modelEr from '@yanqirenshi/model.er';
import * as modelTm from '@yanqirenshi/model.tm';

import { createApp } from '../src/app.mjs';

const EXAMPLE = fileURLToPath(new URL('../../ihub.core/examples/data/', import.meta.url));

let dir;
let app;

// テストごとに、雛形のデータを一時フォルダへ複製して使う。
beforeEach(()=> {
    dir = mkdtempSync(join(tmpdir(), 'ihub-api-'));
    cpSync(EXAMPLE, dir, { recursive: true });
    app = createApp({ data_dir: dir });
});

afterEach(()=> {
    app.stopWatching?.();
    // 一時フォルダを消す。(失敗したテストでも、afterEach は呼ばれる)
    rmSync(dir, { recursive: true, force: true });
});

// SSE (GET /api/events) の応答から、通知を 1 つずつ取り出す。
function eventReader (res) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let pending = null;

    // 待ち切れなかった読み込みは、次に使う。(届いた内容をなくさないため)
    const read = ()=> pending ??= reader.read().then(result=> {
        pending = null;
        return result;
    });

    return {
        async next (ms = 3000) {
            const deadline = Date.now() + ms;

            for (;;) {
                const index = buffer.indexOf('\n\n');

                if (index >= 0) {
                    const chunk = buffer.slice(0, index);

                    buffer = buffer.slice(index + 2);

                    // ping などのコメントは飛ばす。
                    if (!/^event: /m.test(chunk))
                        continue;

                    return JSON.parse(chunk.split('\n')
                                      .filter(line=> line.startsWith('data: '))
                                      .map(line=> line.slice('data: '.length))
                                      .join('\n'));
                }

                const rest = deadline - Date.now();

                if (rest <= 0)
                    throw new Error('通知が届きませんでした。');

                let timer;
                const result = await Promise.race([read(), new Promise(resolve=> { timer = setTimeout(()=> resolve(null), rest); })]);

                clearTimeout(timer);

                if (result && result.done)
                    throw new Error('通知の接続が切れました。');

                if (result)
                    buffer += decoder.decode(result.value, { stream: true });
            }
        },
        close: ()=> reader.cancel(),
    };
}

function request (path, { method = 'GET', body, headers = {} } = {}) {
    return app.request(path, {
        method,
        headers: {
            host: 'localhost:3000',
            ...(body!==undefined ? { 'content-type': 'application/json' } : {}),
            ...headers,
        },
        body: body!==undefined ? JSON.stringify(body) : undefined,
    });
}

function readData (name) {
    return JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'));
}

test('GET /api/data で、全データと ETag を返す', async ()=> {
    const res = await request('/api/data');
    const json = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(json.collections['er/entities']));
    assert.deepEqual(json.collections['local/account_menus'], {});
    assert.match(json.etags['er/entities'], /^"[0-9a-f]{40}"$/);
});

test('GET でコレクションを返し、無いコレクションは 404 にする', async ()=> {
    const res = await request('/api/er/entities');
    const json = await res.json();

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('etag'), json.etag);
    assert.deepEqual(json.data, readData('er/entities'));

    const missing = await request('/api/er/unknown');

    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).message, 'コレクションがありません。(er/unknown)');
});

test('PUT は If-Match を確かめ、検証してから書き込む', async ()=> {
    const { data, etag } = await (await request('/api/er/entities')).json();

    assert.equal((await request('/api/er/entities', { method: 'PUT', body: data })).status, 428);
    assert.equal((await request('/api/er/entities', { method: 'PUT', body: data, headers: { 'if-match': '"x"' } })).status, 412);

    const broken = structuredClone(data);
    broken[0].position.x = 'abc';

    const invalid = await request('/api/er/entities', { method: 'PUT', body: broken, headers: { 'if-match': etag } });

    assert.equal(invalid.status, 400);
    assert.deepEqual((await invalid.json()).errors, ['er/entities/0/position/x: numberでなければいけない']);

    const changed = structuredClone(data);
    changed[0].name = 'テーブル B';

    const res = await request('/api/er/entities', { method: 'PUT', body: changed, headers: { 'if-match': etag } });
    const json = await res.json();

    assert.equal(res.status, 200);
    assert.notEqual(json.etag, etag);
    assert.equal(readData('er/entities')[0].name, 'テーブル B');
});

test('POST で id を振ってレコードを追加する', async ()=> {
    // WBS は、コレクションの最大の id + 1。空のコレクションは x-id-start から。
    const wbs = await request('/api/wbs/wbs', { method: 'POST', body: { parent: 1, name: '新しい WBS' } });

    assert.equal(wbs.status, 201);
    assert.deepEqual((await wbs.json()).record, { id: 1030, parent: 1, name: '新しい WBS' });

    const wp = await request('/api/wbs/workpackages', { method: 'POST', body: { parent: 1030, name: 'WP' } });

    assert.equal((await wp.json()).record.id, 1000000);
    assert.equal(readData('wbs/workpackages').length, 1);

    // ER のテーブル・カラムなどは、ドメインの中で使われていない id にする。
    const table = await request('/api/er/entities', {
        method: 'POST',
        body: { code: 'TABLE-C', name: 'Table C', position: { x: 0, y: 0 }, size: { w: 100, h: 100 } },
    });

    assert.equal((await table.json()).record.id, 10);
});

test('POST /api/overview/nodes で、最上位のノードを足す。id は、子のノードも含めた最大 + 1', async ()=> {
    // 艦橋の Overview の「ノードの追加」(ihub.core 0.12.0。#242) が送るレコード
    const body = {
        type: 'NODE',
        label: { text: '新しいノード', align: 'center', valign: 'middle' },
        size: { w: 160, h: 80 },
        position: { x: 780, y: 0 },
    };

    const res = await request('/api/overview/nodes', { method: 'POST', body });

    assert.equal(res.status, 201);
    // いまの id は 1・11・12 (子)・2、線は 100。コレクションの最大の id (子を含む) + 1
    assert.deepEqual((await res.json()).record, { id: 13, ...body });

    const nodes = readData('overview/nodes');

    assert.equal(nodes.length, 3);
    assert.deepEqual(nodes[2], { id: 13, ...body });
    assert.deepEqual(nodes[0].children.map(d=> d.id), [11, 12]);
});

test('Overview の線: 線の種類 (stroke.type) を、POST・PATCH で書ける。ほかの項目と、ほかの線は変わらない (ihub.core 0.12.1。#252)', async ()=> {
    const before = readData('overview/edges');

    // 破線の線を足す
    const body = { from: { id: 1, position: 270 }, to: { id: 2, position: 90 }, stroke: { color: '#888888', type: 'dashed' } };
    const res = await request('/api/overview/edges', { method: 'POST', body });

    assert.equal(res.status, 201);

    const id = (await res.json()).record.id;
    const url = `/api/overview/edges/${id}`;
    const get = ()=> readData('overview/edges').find(d=> d.id===id);

    assert.deepEqual(get().stroke, { color: '#888888', type: 'dashed' });

    // インスペクタ (model.unchi の applyPatch) が送る形 ({ stroke: { type } }) で、点線にする
    assert.equal((await request(url, { method: 'PATCH', body: { stroke: { type: 'dotted' } } })).status, 200);
    assert.deepEqual(get().stroke, { color: '#888888', type: 'dotted' });

    // もとからある線は、変わらない
    assert.deepEqual(readData('overview/edges').filter(d=> d.id!==id), before);
});

test('POST でルールに合わないレコードは 400 にする', async ()=> {
    const res = await request('/api/wbs/wbs', { method: 'POST', body: { parent: 99999, name: 'X' } });

    assert.equal(res.status, 400);
    assert.deepEqual((await res.json()).errors, ['wbs/wbs: parent のプロジェクトか WBS が見つかりません。(id=1030, parent=99999)']);
});

test('同時に POST しても、id が重ならない', async ()=> {
    const results = await Promise.all([1, 2, 3, 4, 5].map(n=> request('/api/wbs/wbs', { method: 'POST', body: { parent: 1, name: `WBS ${n}` } })));
    const ids = await Promise.all(results.map(async res=> (await res.json()).record.id));

    assert.deepEqual([...ids].sort(), [1030, 1031, 1032, 1033, 1034]);
    assert.equal(readData('wbs/wbs').length, 13 + 5);
});

test('PATCH でレコードの一部を書き換える', async ()=> {
    const res = await request('/api/er/entities/3', { method: 'PATCH', body: { position: { x: 10, y: 20 } } });

    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).record.position, { x: 10, y: 20, z: 0 });

    assert.equal((await request('/api/er/entities/3', { method: 'PATCH', body: { id: 99 } })).status, 400);
    assert.equal((await request('/api/er/entities/999', { method: 'PATCH', body: { name: 'X' } })).status, 404);

    // 入れ子のノード (children) も id で探す。
    const child = await request('/api/deployment/nodes/3', { method: 'PATCH', body: { label: { text: 'NODE 03 改' } } });

    assert.equal(child.status, 200);
    assert.equal(readData('deployment/nodes')[0].children[0].label.text, 'NODE 03 改');
});

test('マスタースケジュールのマイルストーン: ファイルが無ければ空で読み、あれば PATCH で変えた項目だけを書き換える', async ()=> {
    // 雛形のデータには、master_schedule/ が無い。
    const empty = await (await request('/api/data')).json();

    assert.deepEqual(empty.collections['master_schedule/milestones'], []);

    mkdirSync(join(dir, 'master_schedule'));
    writeFileSync(join(dir, 'master_schedule/wbs.json'), JSON.stringify([{ id: 1, name: '開発' }]));
    writeFileSync(join(dir, 'master_schedule/milestones.json'), JSON.stringify([
        { id: 1, parent: 1, name: 'Release', date: '2026-11-15', background: { color: '#ffffff' } },
    ]));

    const res = await request('/api/master_schedule/milestones/1', {
        method: 'PATCH',
        body: { name: 'Release 1', date: '2026-11-20', stroke: { width: 6 } },
    });

    assert.equal(res.status, 200);
    assert.deepEqual(readData('master_schedule/milestones'), [
        { id: 1, parent: 1, name: 'Release 1', date: '2026-11-20', background: { color: '#ffffff' }, stroke: { width: 6 } },
    ]);

    // 実在しない日付・先の無い WBS は、ルールで 400 にして、書き込まない。
    const bad_date = await request('/api/master_schedule/milestones/1', { method: 'PATCH', body: { date: '2026-02-30' } });

    assert.equal(bad_date.status, 400);
    assert.deepEqual((await bad_date.json()).errors, ['master_schedule/milestones: date が日付として正しくありません。(id=1, date=2026-02-30)']);

    const added = await request('/api/master_schedule/milestones', { method: 'POST', body: { parent: 9, name: 'X', date: '2026-11-01' } });

    assert.equal(added.status, 400);
    assert.equal(readData('master_schedule/milestones').length, 1);
    assert.equal(readData('master_schedule/milestones')[0].date, '2026-11-20');
});

test('DELETE は、参照されているレコードを 409 にする', async ()=> {
    const referenced = await request('/api/tm/entities/30000', { method: 'DELETE' });

    assert.equal(referenced.status, 409);
    assert.deepEqual((await referenced.json()).errors, ['tm/relationships: from.entity のエンティティが見つかりません。(id=1, entity=30000)']);

    assert.equal((await request('/api/tm/relationships/1', { method: 'DELETE' })).status, 200);
    assert.equal((await request('/api/tm/entities/30000', { method: 'DELETE' })).status, 200);
    assert.equal(readData('tm/entities').length, 2);
});

test('個人の設定は、無ければ既定値を返し、PATCH で書き換える', async ()=> {
    assert.deepEqual((await (await request('/api/local/account_menus')).json()).data, {});

    const off = await request('/api/local/account_menus', { method: 'PATCH', body: { iHub: { markets: false } } });

    assert.equal(off.status, 200);
    assert.deepEqual(readData('local/account_menus'), { iHub: { markets: false } });

    // null を指定すると消す。(既定値に戻す)
    await request('/api/local/account_menus', { method: 'PATCH', body: { iHub: { markets: null } } });

    assert.deepEqual(readData('local/account_menus'), { iHub: {} });

    assert.equal((await request('/api/local/account_menus', { method: 'PATCH', body: { iHub: { markets: 'off' } } })).status, 400);
    assert.equal((await request('/api/er/entities', { method: 'PATCH', body: { name: 'X' } })).status, 400);
});

test('ほかのサイトからの要求と、JSON でない本文は受け付けない', async ()=> {
    assert.equal((await request('/api/data', { headers: { host: 'evil.example' } })).status, 403);
    assert.equal((await request('/api/data', { headers: { origin: 'https://evil.example' } })).status, 403);
    assert.equal((await request('/api/data', { headers: { origin: 'http://localhost:3000' } })).status, 200);

    const text = await app.request('/api/local/account_menus', {
        method: 'PATCH',
        headers: { host: 'localhost:3000', 'content-type': 'text/plain' },
        body: JSON.stringify({ iHub: { markets: false } }),
    });

    assert.equal(text.status, 415);
    assert.equal(existsSync(join(dir, 'local', 'account_menus.json')), false);
});

test('無い API は 404 にする', async ()=> {
    assert.equal((await request('/api/a/b/c/d')).status, 404);
});

test('GET /api/events は、接続したときに ETag を、書き込んだときに変更を知らせる', async ()=> {
    const res = await request('/api/events');

    assert.equal(res.headers.get('content-type'), 'text/event-stream');
    assert.equal(res.headers.get('cache-control'), 'no-cache, no-transform');

    const events = eventReader(res);

    try {
        const ready = await events.next();

        assert.equal(ready.type, 'ready');
        assert.match(ready.etags['er/entities'], /^"[0-9a-f]{40}"$/);

        // 書き込んだ画面 (タブ) の id も知らせる。
        const patched = await request('/api/local/account_menus', {
            method: 'PATCH',
            body: { iHub: { markets: false } },
            headers: { 'x-ihub-client': 'tab-1' },
        });

        assert.deepEqual(await events.next(), {
            type: 'changed',
            name: 'local/account_menus',
            etag: (await patched.json()).etag,
            client: 'tab-1',
        });
    } finally {
        await events.close();
    }
});

test('ファイルを直接変えたときも、検証してから知らせる', async ()=> {
    app = createApp({ data_dir: dir, watch: true });

    const events = eventReader(await request('/api/events'));
    const file = join(dir, 'wbs', 'wbs.json');
    const wbs = readData('wbs/wbs');

    try {
        await events.next();

        // エディタで書き換えたのと同じように、ファイルを直接書き換える。
        wbs.push({ id: 5000, parent: 1, name: '外で追加' });
        writeFileSync(file, JSON.stringify(wbs, null, 4) + '\n');

        const changed = await events.next(5000);

        assert.equal(changed.type, 'changed');
        assert.equal(changed.name, 'wbs/wbs');
        assert.equal(changed.client, null);

        // ルールに合わない内容は、invalid として知らせる。
        wbs.push({ id: 5001, parent: 99999, name: '親が無い' });
        writeFileSync(file, JSON.stringify(wbs, null, 4) + '\n');

        assert.deepEqual(await events.next(5000), {
            type: 'invalid',
            name: 'wbs/wbs',
            errors: ['wbs/wbs: parent のプロジェクトか WBS が見つかりません。(id=5001, parent=99999)'],
        });
    } finally {
        await events.close();
    }
});

test('クラス図: 文字列の id のレコードを PATCH する (記号は URL で符号化する)', async ()=> {
    const moved = await request('/api/classes/classes/Plan', { method: 'PATCH', body: { position: { x: 300, y: 420 } } });

    assert.equal(moved.status, 200);
    assert.deepEqual(readData('classes/classes').find(d=> d.id==='Plan').position, { x: 300, y: 420 });

    // id の記号 (- > # など) は、encodeURIComponent で送る。
    const id = 'Plan->Workpackage';
    const angle = await request(`/api/classes/relationships/${encodeURIComponent(id)}`, { method: 'PATCH', body: { from: { point: 10 } } });

    assert.equal(angle.status, 200);
    assert.deepEqual(readData('classes/relationships').find(d=> d.id===id).from, { classId: 'Plan', point: 10 });

    // 関係の端のクラスが無いときは、書かない。
    const broken = await request(`/api/classes/relationships/${encodeURIComponent(id)}`, { method: 'PATCH', body: { to: { classId: 'Nothing' } } });

    assert.equal(broken.status, 400);
    assert.deepEqual((await broken.json()).errors, [`classes/relationships: to.classId のクラスが見つかりません。(id=${id}, classId=Nothing)`]);
});

test('クラス図: id が数字だけの文字列のレコードも、PATCH で引ける', async ()=> {
    const classes = readData('classes/classes');

    classes.push({ id: '123', name: 'N', position: { x: 0, y: 0 } });
    writeFileSync(join(dir, 'classes/classes.json'), JSON.stringify(classes));

    const res = await request('/api/classes/classes/123', { method: 'PATCH', body: { id: '123', position: { x: 5, y: 6 } } });

    assert.equal(res.status, 200);
    assert.deepEqual(readData('classes/classes').find(d=> d.id==='123').position, { x: 5, y: 6 });
});

test('クラス図のファイルが無いアプリでも、空の図として読み、最初の書き込みでファイルを作る', async ()=> {
    rmSync(join(dir, 'classes'), { recursive: true });

    const all = await (await request('/api/data')).json();

    assert.deepEqual(all.collections['classes/classes'], []);
    assert.deepEqual(all.collections['classes/relationships'], []);

    const added = await request('/api/classes/classes', { method: 'POST', body: { id: 'A', name: 'A', position: { x: 0, y: 0 } } });

    assert.equal(added.status, 201);
    assert.deepEqual(readData('classes/classes'), [{ id: 'A', name: 'A', position: { x: 0, y: 0 } }]);
    assert.equal(existsSync(join(dir, 'classes/relationships.json')), false);
});

test('TM・ER のデータ型: PATCH の入れ子の null は、その項目を消す。data_type: null で、データ型ごと消す (JSON Merge Patch)', async ()=> {
    const id = readData('tm/attributes')[0].id;
    const url = `/api/tm/attributes/${id}`;
    const get = ()=> readData('tm/attributes').find(d=> d.id===id);

    assert.equal((await request(url, { method: 'PATCH', body: { data_type: { type: 'decimal', length: 10, scale: 2, description: ['税込み'] } } })).status, 200);
    assert.deepEqual(get().data_type, { type: 'decimal', length: 10, scale: 2, description: ['税込み'] });

    // 長さだけを消す (インスペクタで、長さを空にしたとき)
    assert.equal((await request(url, { method: 'PATCH', body: { data_type: { length: null } } })).status, 200);
    assert.deepEqual(get().data_type, { type: 'decimal', scale: 2, description: ['税込み'] });

    // 4 つとも空にしたとき
    assert.equal((await request(url, { method: 'PATCH', body: { data_type: null } })).status, 200);
    assert.equal('data_type' in get(), false);

    // 形の誤りは 400 にして、書き込まない
    assert.equal((await request(url, { method: 'PATCH', body: { data_type: { length: 0 } } })).status, 400);
    assert.equal('data_type' in get(), false);
});

test('ER の文字列の data_type に、model.er が作る patch (型の名前を含む) を重ねると、オブジェクトになる', async ()=> {
    const id = readData('er/attributes')[0].id;
    const url = `/api/er/attributes/${id}`;

    assert.equal((await request(url, { method: 'PATCH', body: { data_type: 'varchar' } })).status, 200);

    // model.er の applyPatch は、文字列の data_type に長さを足すとき、型の名前も patch に入れる
    assert.equal((await request(url, { method: 'PATCH', body: { data_type: { length: 20, type: 'varchar' } } })).status, 200);
    assert.deepEqual(readData('er/attributes').find(d=> d.id===id).data_type, { length: 20, type: 'varchar' });
});

// エンティティのインスペクタの NOT NULL の欄 (model.tm 0.1.4・model.er 0.2.3。yanqirenshi/iHub#246) は、
// patch に attributes の配列を丸ごと入れる。API サーバーは、配列を、要素ごとに重ねずに、丸ごと入れ替える。(JSON Merge Patch)
for (const [name, model] of [['tm', modelTm], ['er', modelEr]]) {
    test(`${name.toUpperCase()} の NOT NULL: model の patch (attributes の配列) で、その属性の行の not_null だけが変わる`, async ()=> {
        const before = readData(`${name}/entities`);
        const entity = before.find(e=> (e.attributes ?? []).length >= 2);
        const url = `/api/${name}/entities/${entity.id}`;
        const values = (changed)=> ({ ...model.withDefaults(entity), ...changed });

        // 何も変えずに適用したときは、attributes は patch に入らない
        assert.deepEqual(model.applyPatch(entity, values({}), 'entities').patch, {});

        // 2 つ目の属性の行を NOT NULL にする
        const { patch } = model.applyPatch(entity, values({ 'attributes.1.not_null': 'true' }), 'entities');

        assert.ok(Array.isArray(patch.attributes));
        assert.equal((await request(url, { method: 'PATCH', body: patch })).status, 200);

        const after = readData(`${name}/entities`);
        const expected = structuredClone(before);
        const target = expected.find(e=> e.id===entity.id);

        target.attributes[1] = { ...target.attributes[1], not_null: true };

        // ほかの行・ほかの項目 (識別子の行・位置など)・ほかのエンティティは、変わらない
        assert.deepEqual(after, expected);

        // 空にすると、not_null のキーを消す (「制約なし」に戻る)
        const cleared = model.applyPatch(after.find(e=> e.id===entity.id), { ...model.withDefaults(after.find(e=> e.id===entity.id)), 'attributes.1.not_null': '' }, 'entities');

        assert.equal((await request(url, { method: 'PATCH', body: cleared.patch })).status, 200);
        assert.deepEqual(readData(`${name}/entities`), before);
    });
}

test('PATCH の配列は、要素ごとに重ねずに、丸ごと入れ替える (要素が減っても、残らない)', async ()=> {
    const entity = readData('tm/entities').find(e=> (e.attributes ?? []).length >= 2);
    const url = `/api/tm/entities/${entity.id}`;
    const first = entity.attributes[0];

    // 要素の項目を落とした配列を送ると、落とした項目は残らない
    assert.equal((await request(url, { method: 'PATCH', body: { attributes: [{ id: first.id, attribute: first.attribute }] } })).status, 200);
    assert.deepEqual(readData('tm/entities').find(e=> e.id===entity.id).attributes, [{ id: first.id, attribute: first.attribute }]);
});

test('Overview のノード: 説明とリンクを空にしたときの patch ({ description: null }・{ link: { url: null } }) で、項目が消える', async ()=> {
    const id = readData('overview/nodes')[0].id;
    const url = `/api/overview/nodes/${id}`;
    const get = ()=> readData('overview/nodes').find(d=> d.id===id);

    assert.equal((await request(url, { method: 'PATCH', body: { description: '説明', link: { url: 'https://example.com' } } })).status, 200);
    assert.equal(get().description, '説明');
    assert.deepEqual(get().link, { url: 'https://example.com' });

    assert.equal((await request(url, { method: 'PATCH', body: { description: null, link: { url: null } } })).status, 200);
    assert.equal('description' in get(), false);
    // url を消したあとの link は、空のオブジェクトで残る (JSON Merge Patch のとおり)
    assert.deepEqual(get().link, {});
});

// ER: 結線の端のエンティティにカラムが無いデータ (d3.er で描けない) は、書き込みで新しく作れない。(0.13.2 から。yanqirenshi/iHub#276)
// もとからこの誤りがあるデータでは、ほかの書き込み (エンティティのドラッグなど) は止めない。(DataService は、増えた誤りだけを見る)
const NO_COLUMNS = (end, id, entity)=> `er/relationships: ${end}.entity のエンティティにカラム (identifiers・attributes) がありません。ER 図は、結線をカラムに付けるので、描けません。(id=${id}, ${end}.entity=${entity})`;

test('ER: 結線の端のエンティティのカラムを、すべて消す書き込みは、400 で断る', async ()=> {
    // 雛形の結線 10000000 は、エンティティ 2 → 3。details を消してから、3 のカラムを消す
    assert.equal((await request('/api/er/relationships/10000000', { method: 'PATCH', body: { details: null } })).status, 200);

    const before = readData('er/entities');
    const res = await request('/api/er/entities/3', { method: 'PATCH', body: { identifiers: [], attributes: [] } });

    assert.equal(res.status, 400);
    assert.deepEqual((await res.json()).errors, [NO_COLUMNS('to', 10000000, 3)]);
    assert.deepEqual(readData('er/entities'), before);
});

test('ER: カラムの無いエンティティを端にした結線を足す書き込みは、400 で断る。端でなければ、カラムの無いエンティティは足せる', async ()=> {
    const table = await request('/api/er/entities', {
        method: 'POST',
        body: { code: 'TABLE-C', name: 'Table C', position: { x: 0, y: 0 }, size: { w: 100, h: 100 } },
    });

    assert.equal(table.status, 201);
    const id = (await table.json()).record.id;

    const res = await request('/api/er/relationships', {
        method: 'POST',
        body: { type: 'FK', from: { entity: 2, cardinality: 1, optionality: 0, position: 0 }, to: { entity: id, cardinality: 1, optionality: 0, position: 180 } },
    });

    // 結線の id は、いまの最大 + 1 (10000000 + 1) を振られた上で、検査で断られる
    assert.equal(res.status, 400);
    assert.deepEqual((await res.json()).errors, [NO_COLUMNS('to', 10000001, id)]);
    assert.equal(readData('er/relationships').length, 1);
});

test('ER: もとから結線の端のエンティティにカラムが無いデータでも、エンティティのドラッグ (位置の書き込み) は止めない', async ()=> {
    const entities = readData('er/entities').map(e=> e.id===3 ? { ...e, identifiers: [], attributes: [] } : e);
    const relationships = readData('er/relationships').map(({ details, ...r })=> r);

    writeFileSync(join(dir, 'er/entities.json'), JSON.stringify(entities, null, 4) + '\n');
    writeFileSync(join(dir, 'er/relationships.json'), JSON.stringify(relationships, null, 4) + '\n');

    for (const id of [2, 3]) {
        const res = await request(`/api/er/entities/${id}`, { method: 'PATCH', body: { position: { x: 10 * id, y: 20 } } });

        assert.equal(res.status, 200, `entity ${id}`);
        assert.deepEqual(readData('er/entities').find(e=> e.id===id).position, { x: 10 * id, y: 20, z: 0 });
    }
});

// 画面を配信しているとき、画面のページ /api は、index.html を返す。(API の /api/* は、これまでどおり)
test('static_dir: /api は画面の index.html を返し、/api/ 以下は API のまま', async ()=> {
    const static_dir = mkdtempSync(join(tmpdir(), 'ihub-static-'));

    writeFileSync(join(static_dir, 'index.html'), '<html>INDEX</html>');

    const served = createApp({ data_dir: dir, static_dir });
    const headers = { host: 'localhost:4000' };

    try {
        const page = await served.request('/api', { headers });

        assert.equal(page.status, 200);
        assert.equal(await page.text(), '<html>INDEX</html>');

        const missing = await served.request('/api/unknown', { headers });

        assert.equal(missing.status, 404);
        assert.deepEqual(await missing.json(), { message: 'API がありません。' });

        assert.equal((await served.request('/api/data', { headers })).status, 200);
    } finally {
        served.stopWatching?.();
        rmSync(static_dir, { recursive: true, force: true });
    }
});
