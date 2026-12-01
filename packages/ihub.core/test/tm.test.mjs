// manegers/tm.js のテスト。(0.13.1 から。node --test で動かす)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TM_COLLECTIONS, buildTmData, entityMovePatch } from '../src/manegers/tm.js';

const collectionsOf = (entities)=> ({
    'tm/identifiers':   [{ id: 10000, name: '番号' }],
    'tm/attributes':    [{ id: 20000, name: '名前' }],
    'tm/entities':      entities,
    'tm/relationships': [{ id: 1, from: { entity: 30000 }, to: { entity: 30001 } }],
});

test('TM_COLLECTIONS: d3.ter に使う 4 つのコレクション', ()=> {
    assert.deepEqual(TM_COLLECTIONS, ['tm/identifiers', 'tm/attributes', 'tm/entities', 'tm/relationships']);
});

test('buildTmData: 位置・大きさの無いエンティティに、既定値 (0, 0) を補う (#265)', ()=> {
    const data = buildTmData(collectionsOf([{ id: 30000, type: 'RESOURCE', name: 'id・type・name だけ' }]));

    assert.deepEqual(data.entities, [{
        id: 30000, type: 'RESOURCE', name: 'id・type・name だけ',
        position: { x: 0, y: 0 },
        size: { w: 0, h: 0 },
    }]);
});

test('buildTmData: 書いてある位置・大きさは、そのまま。片方だけのときは、残りを補う', ()=> {
    const data = buildTmData(collectionsOf([
        { id: 30000, type: 'RESOURCE', name: 'a', position: { x: -300, y: 100, z: 0 }, size: { w: 200, h: 80 } },
        { id: 30001, type: 'EVENT',    name: 'b', position: { x: 50 }, size: { h: 40 } },
    ]));

    assert.deepEqual(data.entities.map(e=> [e.position, e.size]), [
        [{ x: -300, y: 100, z: 0 }, { w: 200, h: 80 }],
        [{ x: 50, y: 0 }, { w: 0, h: 40 }],
    ]);
});

test('buildTmData: identifiers・attributes は補わない。(無いままで d3.ter 0.5.2 が描く)', ()=> {
    const data = buildTmData(collectionsOf([{ id: 30000, type: 'RESOURCE', name: 'a' }]));

    assert.equal('identifiers' in data.entities[0], false);
    assert.equal('attributes' in data.entities[0], false);
});

test('buildTmData: もとのコレクションは、書き換えない。返すのは複製', ()=> {
    const entity = { id: 30000, type: 'RESOURCE', name: 'a', identifiers: [{ id: 1, identifier: 10000 }] };
    const collections = collectionsOf([entity]);
    const before = structuredClone(collections);

    const data = buildTmData(collections);

    assert.deepEqual(collections, before);
    assert.equal('position' in entity, false);
    assert.notEqual(data.entities[0], entity);
    assert.notEqual(data.entities[0].identifiers, entity.identifiers);
    assert.notEqual(data.identifiers, collections['tm/identifiers']);
    assert.notEqual(data.relationships, collections['tm/relationships']);
});

test('buildTmData: エンティティのコレクションが無いときは、そのまま (例外にしない)', ()=> {
    const data = buildTmData({ 'tm/identifiers': [], 'tm/attributes': [], 'tm/relationships': [] });

    assert.equal(data.entities, undefined);
});

// ---- entityMovePatch (0.13.1 から。#269) ----------------------------------------------------------------

const MOVE = { dx: 30, dy: -20 };

test('entityMovePatch: 位置が無いエンティティは、(0, 0) に動かした量を足す', ()=> {
    const change = entityMovePatch({ id: 30000, type: 'RESOURCE', name: 'a' }, MOVE);

    assert.deepEqual(change, { collection: 'entities', id: 30000, patch: { position: { x: 30, y: -20 } } });
});

test('entityMovePatch: { x: null, y: null } の位置も、x・y とも数で返す', ()=> {
    const change = entityMovePatch({ id: 30000, type: 'RESOURCE', name: 'a', position: { x: null, y: null } }, MOVE);

    assert.deepEqual(change.patch, { position: { x: 30, y: -20 } });
});

test('entityMovePatch: x だけの位置は、y を 0 として足す (y が NaN にならない)', ()=> {
    const change = entityMovePatch({ id: 30000, type: 'RESOURCE', name: 'a', position: { x: 400 } }, MOVE);

    assert.deepEqual(change.patch, { position: { x: 430, y: -20 } });
    assert.ok(Number.isFinite(change.patch.position.x) && Number.isFinite(change.patch.position.y));
});

test('entityMovePatch: ふつうの位置は、これまでの movePatch と同じ (四捨五入も)', ()=> {
    const change = entityMovePatch({ id: 30000, type: 'RESOURCE', name: 'a', position: { x: -300, y: 100, z: 0 } }, { dx: 10.4, dy: 0.6 });

    assert.deepEqual(change.patch, { position: { x: -290, y: 101 } });
});

test('entityMovePatch: 渡したレコードは、書き換えない', ()=> {
    const entity = { id: 30000, type: 'RESOURCE', name: 'a', position: { x: 400 } };
    const before = structuredClone(entity);

    entityMovePatch(entity, MOVE);

    assert.deepEqual(entity, before);
});
