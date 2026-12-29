// components/panels/markdownDescription.js のテスト。(0.22.0 から。node --test で動かす)
// markdownDescription.js は、ほかのファイルを読み込まない、ただの関数なので、src をそのまま読む。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    DESCRIPTION_PATH, EDIT, PREVIEW,
    descriptionChanged, descriptionState, draftDescription, hasDescriptionTab, linkToNewTab, savedDescription,
} from '../src/components/panels/markdownDescription.js';

// model.sitemap の fieldsOf が返す形。(説明は textarea)
const FIELDS = [
    { path: 'label.text', label: '名称', type: 'text' },
    { path: 'description', label: '説明', type: 'textarea' },
    { path: 'id', label: 'ID', type: 'readonly' },
];

test('DESCRIPTION_PATH は description', ()=> {
    assert.equal(DESCRIPTION_PATH, 'description');
});

test('hasDescriptionTab: 編集できる description があり、値が文字列か未設定なら出す', ()=> {
    assert.equal(hasDescriptionTab({ id: 1, description: '# 見出し' }, FIELDS), true);
    assert.equal(hasDescriptionTab({ id: 1, description: '' }, FIELDS), true);
    assert.equal(hasDescriptionTab({ id: 1 }, FIELDS), true);
    assert.equal(hasDescriptionTab({ id: 1, description: null }, FIELDS), true);
});

test('hasDescriptionTab: 値が配列やオブジェクト・数値なら出さない', ()=> {
    assert.equal(hasDescriptionTab({ id: 1, description: ['a', 'b'] }, FIELDS), false);
    assert.equal(hasDescriptionTab({ id: 1, description: { text: 'a' } }, FIELDS), false);
    assert.equal(hasDescriptionTab({ id: 1, description: 3 }, FIELDS), false);
});

test('hasDescriptionTab: description の項目が無い・読み取り専用・種類が無いときは出さない', ()=> {
    const target = { id: 1, description: 'a' };

    assert.equal(hasDescriptionTab(target, FIELDS.filter(f=> f.path!=='description')), false);
    assert.equal(hasDescriptionTab(target, [{ path: 'description', label: '説明', type: 'readonly' }]), false);
    assert.equal(hasDescriptionTab(target, [{ path: 'description', label: '説明' }]), false);
    assert.equal(hasDescriptionTab(target, [{ path: 'description', label: '説明', type: 'text' }]), true);
});

test('hasDescriptionTab: 対象や項目の一覧が無いときは出さない', ()=> {
    assert.equal(hasDescriptionTab(null, FIELDS), false);
    assert.equal(hasDescriptionTab(undefined, FIELDS), false);
    assert.equal(hasDescriptionTab({ id: 1 }, null), false);
    assert.equal(hasDescriptionTab({ id: 1 }, []), false);
});

test('savedDescription: 文字列でなければ空の文字列', ()=> {
    assert.equal(savedDescription({ description: 'a' }), 'a');
    assert.equal(savedDescription({}), '');
    assert.equal(savedDescription({ description: null }), '');
    assert.equal(savedDescription({ description: ['a'] }), '');
    assert.equal(savedDescription(null), '');
});

test('descriptionState: 同じ対象なら、そのまま', ()=> {
    const target = { id: 1 };
    const state = { target, mode: EDIT, text: '書きかけ' };

    assert.equal(descriptionState(state, target), state);
});

test('descriptionState: 対象が替わったら、書きかけを捨てて、プレビューに戻す', ()=> {
    const a = { id: 1 };
    const b = { id: 2 };

    assert.deepEqual(descriptionState({ target: a, mode: EDIT, text: '書きかけ' }, b), { target: b, mode: PREVIEW, text: null });
    assert.deepEqual(descriptionState(null, a), { target: a, mode: PREVIEW, text: null });
    // 閉じた (対象が null)
    assert.deepEqual(descriptionState({ target: a, mode: EDIT, text: '書きかけ' }, null), { target: null, mode: PREVIEW, text: null });
});

test('descriptionState: 同じ id でも、読み直したレコード (別のオブジェクト) なら、捨てる', ()=> {
    const before = { id: 1, description: 'a' };
    const after = { id: 1, description: 'b' };

    assert.deepEqual(descriptionState({ target: before, mode: EDIT, text: 'b' }, after), { target: after, mode: PREVIEW, text: null });
});

test('draftDescription: 書きかけがあれば、それ。無ければ、保存されている説明', ()=> {
    const target = { id: 1, description: '保存' };

    assert.equal(draftDescription({ target, mode: EDIT, text: '書きかけ' }, target), '書きかけ');
    assert.equal(draftDescription({ target, mode: EDIT, text: '' }, target), '');
    assert.equal(draftDescription({ target, mode: PREVIEW, text: null }, target), '保存');
    assert.equal(draftDescription(null, target), '保存');
    // 別の対象の書きかけは使わない
    assert.equal(draftDescription({ target: { id: 2 }, mode: EDIT, text: '書きかけ' }, target), '保存');
});

test('descriptionChanged: 書きかけが、保存されている説明と違うときだけ真', ()=> {
    const target = { id: 1, description: '保存' };

    assert.equal(descriptionChanged(null, target), false);
    assert.equal(descriptionChanged({ target, mode: EDIT, text: null }, target), false);
    assert.equal(descriptionChanged({ target, mode: EDIT, text: '保存' }, target), false);
    assert.equal(descriptionChanged({ target, mode: EDIT, text: '保存 ' }, target), true);
    assert.equal(descriptionChanged({ target, mode: EDIT, text: '' }, target), true);

    const empty = { id: 2 };

    assert.equal(descriptionChanged({ target: empty, mode: EDIT, text: '' }, empty), false);
    assert.equal(descriptionChanged({ target: empty, mode: EDIT, text: 'a' }, empty), true);
});

// DOM の要素の代わり。
function element (tagName, attrs = {}) {
    const map = new Map(Object.entries(attrs));

    return {
        tagName,
        attrs: map,
        hasAttribute (name) { return map.has(name); },
        setAttribute (name, value) { map.set(name, value); },
    };
}

test('linkToNewTab: href のある a に、target="_blank" と rel="noopener noreferrer" を付ける', ()=> {
    const a = element('A', { href: 'https://example.com/' });

    linkToNewTab(a);

    assert.equal(a.attrs.get('target'), '_blank');
    assert.equal(a.attrs.get('rel'), 'noopener noreferrer');
});

test('linkToNewTab: a の target・rel が書いてあっても、上書きする', ()=> {
    const a = element('A', { href: '/x', target: '_self', rel: 'opener' });

    linkToNewTab(a);

    assert.equal(a.attrs.get('target'), '_blank');
    assert.equal(a.attrs.get('rel'), 'noopener noreferrer');
});

test('linkToNewTab: a でない要素・href の無い a は、変えない', ()=> {
    const img = element('IMG', { src: 'x' });
    const anchor = element('A', { name: 'top' });

    linkToNewTab(img);
    linkToNewTab(anchor);

    assert.equal(img.attrs.has('target'), false);
    assert.equal(anchor.attrs.has('target'), false);

    // テキストのノードなど (hasAttribute が無い) でも、落ちない
    assert.doesNotThrow(()=> linkToNewTab({ nodeName: '#text' }));
    assert.doesNotThrow(()=> linkToNewTab(null));
});
