// manegers/wbsDescription.js のテスト。(0.13.0 から。yanqirenshi/iHub#258。node --test で動かす)
// wbsDescription.js は、ほかのファイルを読み込まない、ただの関数なので、src をそのまま読む。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { firstParagraph } from '../src/manegers/wbsDescription.js';

test('firstParagraph: 文字列は、そのまま返す', ()=> {
    assert.equal(firstParagraph('1 文目。2 文目。'), '1 文目。2 文目。');
    assert.equal(firstParagraph(''), '');
});

test('firstParagraph: 配列は、第 1 要素だけを返す', ()=> {
    assert.equal(firstParagraph(['1 文目。', '2 文目。']), '1 文目。');
    assert.equal(firstParagraph(['1 文目だけ。']), '1 文目だけ。');
});

test('firstParagraph: 空の配列・無いときは、空になる値 (undefined・null) を返す', ()=> {
    assert.equal(firstParagraph([]), undefined);
    assert.equal(firstParagraph(undefined), undefined);
    assert.equal(firstParagraph(null), null);
});

test('firstParagraph: 第 1 要素が空の文字列なら、空の文字列を返す (2 つ目以降は見ない)', ()=> {
    assert.equal(firstParagraph(['', '2 文目。']), '');
});
