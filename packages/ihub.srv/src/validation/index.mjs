// data フォルダ (data/ など) を、JSON Schema とドメインごとのルールで検証する。
// コレクションは schemas/{domain}/{collection}.schema.json と
// data フォルダの {domain}/{collection}.json の組で、スキーマのファイルから一覧を作る。
// スキーマとルールは、パッケージのものに、アプリが足したもの (extensions.schemas_dir・extensions.rules) を加えて使う。
// domain が local のコレクションは個人の設定なので、ファイルが無くてもよい。(無いときはスキーマの default を使う)
// ほかのドメインでも、スキーマに default があるコレクションは、ファイルが無くてもよい。(あとから足したドメイン (classes など) を、
// ファイルを作っていないアプリでも、default (空の配列など) として扱うため)
// WBS の 3 つのコレクションには、アプリが項目を足せる。(extensions.schemas_dir の {domain}/{collection}.extension.json。0.14.0 から)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import localize from 'ajv-i18n';

import { RULES } from './rules.mjs';

const SCHEMAS_DIR = fileURLToPath(new URL('../schemas/', import.meta.url));

// 名前が変わったコレクション。(古い名前 → 新しい名前) 古い名前のファイルがあるときは、名前を変えるように知らせる。
const RENAMED = {
    'master_schedule/rows':  'master_schedule/wbs',            // 0.8.0
    'master_schedule/items': 'master_schedule/workpackages',   // 0.8.0
};

// アプリが項目を足せるコレクション。(extensions.schemas_dir の {domain}/{collection}.extension.json。0.14.0 から。yanqirenshi/iHub#281)
// ER などは、図のライブラリが形を決めているので、足せない。アプリが足したコレクションは、自分のスキーマを直せばよい。
export const EXTENSIBLE_COLLECTIONS = ['wbs/projects', 'wbs/wbs', 'wbs/workpackages'];

// 拡張のファイルに書けるキー。
// required は書けない。(追加のフォーム (AddWbsNode) が、足した項目を送らないので、必須にすると、画面からノードを足せなくなる)
const EXTENSION_KEYS = ['properties', '$defs'];

// 拡張で足せない項目の名前。(基本形にある名前と、_ で始まる名前 (_id・_class・_core など。画面が付ける) のほか)
// order は、ihub.core の manegers/wbs.js が、兄弟の並びに読む。型を決めずに足されると、表の並びが壊れる。
const RESERVED_PROPERTIES = ['order'];

const EXTENSION_SUFFIX = '.extension.json';

// dir の下で suffix で終わるファイルを、dir からの相対パス (区切りは /) で返す。
function listFiles (dir, suffix) {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter(d=> d.isFile() && d.name.endsWith(suffix))
        .map(d=> relative(dir, join(d.parentPath, d.name)).split(sep).join('/'))
        .sort();
}

// 配列のコレクションの、レコードのスキーマ。
function itemSchema (schema) {
    let items = schema.items;

    if (items && items.$ref && items.$ref.startsWith('#/$defs/'))
        items = schema.$defs[items.$ref.slice('#/$defs/'.length)];

    return items || null;
}

// 配列のコレクションの、レコードのプロパティ。
function itemProperties (schema) {
    const items = itemSchema(schema);

    return (items && items.properties) || {};
}

const isObject = v=> v!==null && typeof v==='object' && !Array.isArray(v);

// 拡張のファイル ({domain}/{collection}.extension.json) を読んで、決まりに合っているかを確かめる。
// 戻り値は { file, name, extension } の配列。
// 決まりに合わないときは、ファイルの名前と、当たったキー・項目の名前を書いたエラーを投げる。(すべてのファイルの分を、まとめて)
function readExtensions (dir, collections) {
    const extensions = [];
    const errors = [];

    for (const file of listFiles(dir, EXTENSION_SUFFIX)) {
        const name = file.slice(0, -EXTENSION_SUFFIX.length);
        let extension;

        try {
            extension = JSON.parse(readFileSync(join(dir, file), 'utf8'));
        } catch (e) {
            errors.push(`${file}: JSON として読めません。${e.message}`);
            continue;
        }

        if (!EXTENSIBLE_COLLECTIONS.includes(name)) {
            errors.push(`${file}: ${name} には、項目を足せません。(足せるのは ${EXTENSIBLE_COLLECTIONS.join('・')} だけです)`);
            continue;
        }

        if (!isObject(extension)) {
            errors.push(`${file}: オブジェクト ({ "properties": { … } }) で書いてください。`);
            continue;
        }

        const base = collections.find(c=> c.name===name).schema;
        const base_properties = itemProperties(base);
        const base_defs = base.$defs || {};
        const problems = [];

        for (const key of Object.keys(extension))
            if (!EXTENSION_KEYS.includes(key))
                problems.push(`${key} は書けません。(書けるのは ${EXTENSION_KEYS.join('・')} だけです)`);

        for (const key of EXTENSION_KEYS)
            if (key in extension && !isObject(extension[key]))
                problems.push(`${key} は、オブジェクトで書いてください。`);

        for (const property of Object.keys(isObject(extension.properties) ? extension.properties : {})) {
            if (property in base_properties)
                problems.push(`properties の ${property} は、基本形にあるので、足せません。`);
            else if (property.startsWith('_'))
                problems.push(`properties の ${property} は、_ で始まる名前 (画面が付ける名前) なので、足せません。`);
            else if (RESERVED_PROPERTIES.includes(property))
                problems.push(`properties の ${property} は、iHub の画面が使う名前なので、足せません。`);
        }

        for (const def of Object.keys(isObject(extension.$defs) ? extension.$defs : {}))
            if (def in base_defs)
                problems.push(`$defs の ${def} は、基本形にあるので、足せません。`);

        if (problems.length > 0) {
            errors.push(...problems.map(p=> `${file}: ${p}`));
            continue;
        }

        extensions.push({ file, name, extension });
    }

    if (errors.length > 0)
        throw new Error(`extensions.schemas_dir の拡張のファイルが、決まりに合いません。(${dir})\n${errors.join('\n')}`);

    return extensions;
}

// コレクションのスキーマに、拡張を重ねたコレクションを返す。(スキーマは複製して重ね、もとのスキーマは書き換えない)
// 重ねる先は、レコードのスキーマの properties と、スキーマの $defs。
function extendCollection (collection, { file, extension }) {
    const schema = structuredClone(collection.schema);
    const items = itemSchema(schema);

    items.properties = { ...items.properties, ...extension.properties };

    if (extension.$defs)
        schema.$defs = { ...schema.$defs, ...extension.$defs };

    return { ...collection, schema, extension: file };
}

// dir にあるスキーマのファイルから、コレクションの一覧を作る。
function readCollections (dir) {
    return listFiles(dir, '.schema.json').map(file=> {
        const name = file.slice(0, -'.schema.json'.length);
        const [domain, collection] = name.split('/');
        const schema = JSON.parse(readFileSync(join(dir, file), 'utf8'));
        const properties = schema.type==='array' ? itemProperties(schema) : {};

        return {
            name,
            domain,
            collection,
            schema,
            optional: domain==='local' || schema.default!==undefined,
            // レコードの id のプロパティ。(id の無いコレクションは null)
            idKey: '_id' in properties ? '_id' : ('id' in properties ? 'id' : null),
            // コレクションが空のときに、最初に振る id。
            idStart: schema['x-id-start'] || 1,
        };
    });
}

// ファイルが無いときに使うデータ。
export function defaultData (collection) {
    return structuredClone(collection.schema.default);
}

// data フォルダの JSON を読み込む。戻り値は { 'er/entities': [...], ... }。
export function loadDataDir (dir) {
    return Object.fromEntries(listFiles(dir, '.json').map(file=> {
        const name = file.slice(0, -'.json'.length);

        try {
            return [name, JSON.parse(readFileSync(join(dir, file), 'utf8'))];
        } catch (e) {
            throw new Error(`${name}: JSON として読めません。${e.message}`);
        }
    }));
}

function formatError (name, error) {
    const params = error.params || {};

    let detail = '';
    if (params.additionalProperty) detail = ` (${params.additionalProperty})`;
    if (params.allowedValues)      detail = ` (${params.allowedValues.join(', ')})`;

    return `${name}${error.instancePath}: ${error.message}${detail}`;
}

// 検証の道具一式を作る。
// schemas_dir: アプリが足すスキーマのフォルダ。
//   {domain}/{collection}.schema.json    … アプリが足すコレクションのスキーマ
//   {domain}/{collection}.extension.json … WBS のコレクション (EXTENSIBLE_COLLECTIONS) に足す項目。({ properties, $defs }。0.14.0 から)
// rules: アプリが足すルール ({ ドメイン: (コレクション)=> エラーの配列 })。パッケージのルールと同じドメインのときは、両方を検査する。
export function createValidation ({ schemas_dir = null, rules = {} } = {}) {
    const COLLECTIONS = readCollections(SCHEMAS_DIR);

    if (schemas_dir) {
        const dir = resolve(schemas_dir);

        if (!existsSync(dir))
            throw new Error(`extensions.schemas_dir のフォルダがありません。(${dir})`);

        for (const extension of readExtensions(dir, COLLECTIONS)) {
            const i = COLLECTIONS.findIndex(c=> c.name===extension.name);

            COLLECTIONS[i] = extendCollection(COLLECTIONS[i], extension);
        }

        for (const c of readCollections(dir)) {
            if (COLLECTIONS.some(d=> d.name===c.name))
                throw new Error(`${c.name} は、パッケージのスキーマにあります。extensions.schemas_dir では、別の名前のコレクションを足してください。`
                                + (EXTENSIBLE_COLLECTIONS.includes(c.name) ? `(項目を足すときは、${c.name}${EXTENSION_SUFFIX} に、足す項目だけを書いてください)` : ''));

            COLLECTIONS.push(c);
        }
    }

    const CHECKS = {};

    for (const [domain, check] of [...Object.entries(RULES), ...Object.entries(rules)])
        (CHECKS[domain] ??= []).push(check);

    const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });

    // format (date・date-time など) を使えるようにする。(0.14.0 から)
    addFormats(ajv);

    // 採番に使う注釈。(検証には使わない)
    ajv.addKeyword({ keyword: 'x-id-start', schemaType: 'number' });

    // 拡張を重ねたスキーマを Ajv が受け付けないときは、拡張のファイルの名前がわかる文にする。
    const compile = (c)=> {
        try {
            return ajv.compile(c.schema);
        } catch (e) {
            if (c.extension)
                throw new Error(`${c.extension}: スキーマとして使えません。${e.message} (extensions.schemas_dir: ${resolve(schemas_dir)})`);

            throw e;
        }
    };

    const VALIDATORS = Object.fromEntries(COLLECTIONS.map(c=> [c.name, compile(c)]));

    function findCollection (name) {
        return COLLECTIONS.find(c=> c.name===name) || null;
    }

    // collections をスキーマで検証し、そろっていてスキーマに合っているドメインはルールでも検査する。
    // all は、データ全体。ドメインをまたぐ検査のために、ルールの 2 つ目の引数に渡す。(ドメインごとの検証では、null)
    function validateCollections (collections, data, all = null) {
        const errors = [];
        const invalid = new Set();

        for (const c of collections) {
            if (!(c.name in data)) {
                if (!c.optional) {
                    errors.push(`${c.name}: ファイルがありません。`);
                    invalid.add(c.name);
                }
                continue;
            }

            const validate = VALIDATORS[c.name];

            if (!validate(data[c.name])) {
                localize.ja(validate.errors);
                errors.push(...validate.errors.map(e=> formatError(c.name, e)));
                invalid.add(c.name);
            }
        }

        const domains = new Set(collections.map(c=> c.domain));

        for (const [domain, checks] of Object.entries(CHECKS)) {
            if (!domains.has(domain))
                continue;

            const members = COLLECTIONS.filter(c=> c.domain===domain);

            if (members.some(c=> invalid.has(c.name)))
                continue;

            // ファイルが無くてもよいコレクションは、無いときに default で検査する。
            const domain_data = Object.fromEntries(members.map(c=> [c.collection, c.name in data ? data[c.name] : defaultData(c)]));

            for (const check of checks)
                errors.push(...check(domain_data, all));
        }

        return errors;
    }

    // 読み込んだデータ全体を検証する。戻り値はエラーのメッセージの配列。(空ならエラーなし)
    function validateData (data) {
        const errors = validateCollections(COLLECTIONS, data, data);

        for (const name of Object.keys(data)) {
            if (findCollection(name))
                continue;

            if (RENAMED[name] && findCollection(RENAMED[name]))
                errors.push(`${name}: ファイルの名前が変わりました。${RENAMED[name].split('/').pop()}.json に名前を変えてください。(${name}.json → ${RENAMED[name]}.json)`);
            else
                errors.push(`${name}: スキーマがありません。(${name}.schema.json を、extensions.schemas_dir のフォルダに作ってください)`);
        }

        return errors;
    }

    // 1 つのドメインのデータだけを検証する。(API サーバーが、書き込む前に使う)
    function validateDomain (domain, data) {
        return validateCollections(COLLECTIONS.filter(c=> c.domain===domain), data);
    }

    function validateDataDir (dir) {
        return validateData(loadDataDir(dir));
    }

    return { COLLECTIONS, findCollection, defaultData, validateData, validateDomain, validateDataDir };
}

// パッケージだけのスキーマとルールによる検証。(アプリの拡張を足さないとき)
export const { COLLECTIONS, findCollection, validateData, validateDomain, validateDataDir } = createValidation();
