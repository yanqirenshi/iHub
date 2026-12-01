// manegers/wbsDescription.js のテスト。(0.13.0 から。yanqirenshi/iHub#258。node --test で動かす)
// wbsDescription.js は、ほかのファイルを読み込まない、ただの関数なので、src をそのまま読む。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { descriptionParagraphs, firstParagraph } from '../src/manegers/wbsDescription.js';

// descriptionParagraphs (yanqirenshi/iHub#260)

test('descriptionParagraphs: 配列は、要素を順に、全部返す', ()=> {
    assert.deepEqual(descriptionParagraphs(['1 段落目。', '2 段落目。', '3 段落目。']), ['1 段落目。', '2 段落目。', '3 段落目。']);
    assert.deepEqual(descriptionParagraphs(['1 段落だけ。']), ['1 段落だけ。']);
});

test('descriptionParagraphs: 空の文字列・空白だけの要素は、段落にしない', ()=> {
    assert.deepEqual(descriptionParagraphs(['', '2 段落目。', '  ', '4 段落目。']), ['2 段落目。', '4 段落目。']);
});

test('descriptionParagraphs: 空の配列・全部が空の配列は、[] を返す', ()=> {
    assert.deepEqual(descriptionParagraphs([]), []);
    assert.deepEqual(descriptionParagraphs(['', ' ']), []);
});

test('descriptionParagraphs: 文字列でない要素は、段落にしない', ()=> {
    assert.deepEqual(descriptionParagraphs([null, '2 段落目。', 3, undefined]), ['2 段落目。']);
});

test('descriptionParagraphs: 配列でないとき (文字列・無い) は、null を返す', ()=> {
    assert.equal(descriptionParagraphs('文字列の説明。'), null);
    assert.equal(descriptionParagraphs(''), null);
    assert.equal(descriptionParagraphs(undefined), null);
    assert.equal(descriptionParagraphs(null), null);
});

// firstParagraph (yanqirenshi/iHub#258)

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
