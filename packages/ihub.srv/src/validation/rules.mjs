// ドメインごとの、コレクションをまたぐ検査 (id の重複・参照の整合性)。
// 関数の引数はドメインのコレクション ({ entities: [...], ... })、戻り値はエラーのメッセージの配列。
// スキーマに合っているデータだけを渡す。
// 2 つ目の引数 (all) は、データ全体 ({ 'wbs/projects': [...], ... })。ドメインをまたぐ検査に使う。
// データ全体の検証 (validateData・ihub-srv check) のときだけ渡る。(API サーバーがドメインごとに検証するときは、渡らないので、またぐ検査は飛ばす)
// 図の検査は、図ごとの model.* パッケージが持つ。ただし、ER の「結線の端のエンティティにカラムがあること」だけは、iHub が持つ。
// (model の決まりではなく、ER 図を描く d3.er の都合なので。Foolsgolds/Assholes#289。下の checkErEndpointColumns)

import { check as checkClasses } from '@yanqirenshi/model.classes';
import { check as checkEr } from '@yanqirenshi/model.er';
import { check as checkTm } from '@yanqirenshi/model.tm';
import { check as checkSitemap } from '@yanqirenshi/model.sitemap';
import { check as checkDeployment } from '@yanqirenshi/model.deployment';
import { check as checkUnchi } from '@yanqirenshi/model.unchi';

// list の中で key の値が重複していれば、エラーにする。値の集合を返す。
function checkUnique (errors, label, list, key = 'id') {
    const values = new Set();

    for (const d of list) {
        if (values.has(d[key]))
            errors.push(`${label}: ${key} が重複しています。(${key}=${d[key]})`);

        values.add(d[key]);
    }

    return values;
}

// 入れ子のノード (children) を平らにする。
export function flatten (nodes) {
    return nodes.flatMap(node=> [node, ...flatten(node.children || [])]);
}

// 'YYYY-MM-DD' が、実在する日付か。(2026-02-30 のような日付は、null)
function parseDate (text) {
    const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(text);

    if (!m)
        return null;

    const time = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));

    return new Date(time).toISOString().slice(0, 10)===text ? time : null;
}

function checkWbs ({ projects, wbs, workpackages }) {
    const errors = [];

    // id は、プロジェクト・WBS・ワークパッケージをまたいで一意にする。(URL とページのファイル名に使うため)
    checkUnique(errors, 'wbs', [...projects, ...wbs, ...workpackages]);

    const parents = new Set([...projects, ...wbs].map(d=> d.id));

    for (const d of wbs)
        if (!parents.has(d.parent))
            errors.push(`wbs/wbs: parent のプロジェクトか WBS が見つかりません。(id=${d.id}, parent=${d.parent})`);

    const wbs_ids = new Set(wbs.map(d=> d.id));

    for (const d of workpackages)
        if (!wbs_ids.has(d.parent))
            errors.push(`wbs/workpackages: parent の WBS が見つかりません。(id=${d.id}, parent=${d.parent})`);

    return errors;
}

// マスタースケジュール (艦橋の Schedule タブ。d3.yabane の入力と同じ形): プロジェクト (projects)・WBS (wbs)・ワークパッケージ (workpackages)・マイルストーン (milestones)。
//   - プロジェクトの id は、プロジェクトの中で一意。(d3.yabane は、プロジェクトを 'project-<id>' で引くので、WBS と同じ id でもよい)
//   - WBS とワークパッケージの id は、またいで一意。(d3.yabane が、同じ id で引くため)
//   - WBS の project のプロジェクトがあること・parent の WBS があること・入れ子が輪になっていないこと
//   - ワークパッケージは、parent (WBS の id) か project (プロジェクトの id) の、少なくとも 1 つがあり、その先があること
//     (両方があるときは、parent が優先。d3.yabane と同じ。誤りにはしない)
//   - plan の日付が実在して、to が from より前でないこと・行き先が wbs と url の両方でないこと
//   - 行き先の wbs (data/wbs/ のノードの id) が、WBS のドメインにあること。(データ全体の検証のときだけ)
//   - マイルストーン (milestones。0.10.0 から) の id は、マイルストーンの中で一意。(d3.yabane は 'milestone-<id>' で引くので、ほかと同じ id でもよい)
//     parent か project の、少なくとも 1 つがあり、その先があること・date が実在する日付であること。(ワークパッケージと同じ)
function checkMasterSchedule ({ projects, wbs, workpackages, milestones = [] }, all = null) {
    const errors = [];

    const project_ids = checkUnique(errors, 'master_schedule/projects', projects);

    checkUnique(errors, 'master_schedule', [...wbs, ...workpackages]);

    const wbs_ids = new Set(wbs.map(d=> d.id));

    for (const d of wbs) {
        if (d.project!==undefined && !project_ids.has(d.project))
            errors.push(`master_schedule/wbs: project のプロジェクトが見つかりません。(id=${d.id}, project=${d.project})`);

        if (d.parent!==undefined && !wbs_ids.has(d.parent))
            errors.push(`master_schedule/wbs: parent の WBS が見つかりません。(id=${d.id}, parent=${d.parent})`);
    }

    // 入れ子の輪。(自分を親にしたときも、輪) 親をたどって、自分に戻る WBS を、輪の中の WBS として知らせる。
    const parent_of = new Map(wbs.filter(d=> d.parent!==undefined).map(d=> [d.id, d.parent]));

    for (const d of wbs) {
        const seen = new Set();
        let id = d.parent;

        while (id!==undefined && wbs_ids.has(id) && !seen.has(id)) {
            if (id===d.id) {
                errors.push(`master_schedule/wbs: 入れ子が輪になっています。(id=${d.id})`);
                break;
            }

            seen.add(id);
            id = parent_of.get(id);
        }
    }

    // 行き先の wbs の検査は、WBS のドメイン (data/wbs/) のデータが渡されたときだけ。(API サーバーのドメインごとの検証では、渡らない)
    const nodes = ['wbs/projects', 'wbs/wbs', 'wbs/workpackages'].map(name=> all?.[name]);
    const node_ids = nodes.every(Array.isArray)
          ? new Set(nodes.flatMap(list=> list.map(d=> d.id)))
          : null;

    for (const d of workpackages) {
        if (d.parent===undefined && d.project===undefined)
            errors.push(`master_schedule/workpackages: parent (WBS の id) か project (プロジェクトの id) を書いてください。(id=${d.id})`);

        if (d.parent!==undefined && !wbs_ids.has(d.parent))
            errors.push(`master_schedule/workpackages: parent の WBS が見つかりません。(id=${d.id}, parent=${d.parent})`);

        if (d.project!==undefined && !project_ids.has(d.project))
            errors.push(`master_schedule/workpackages: project のプロジェクトが見つかりません。(id=${d.id}, project=${d.project})`);

        const from = parseDate(d.plan.from);
        const to = parseDate(d.plan.to);

        if (from===null)
            errors.push(`master_schedule/workpackages: plan.from が日付として正しくありません。(id=${d.id}, from=${d.plan.from})`);

        if (to===null)
            errors.push(`master_schedule/workpackages: plan.to が日付として正しくありません。(id=${d.id}, to=${d.plan.to})`);

        if (from!==null && to!==null && to < from)
            errors.push(`master_schedule/workpackages: plan.to が plan.from より前です。(id=${d.id}, from=${d.plan.from}, to=${d.plan.to})`);

        if (d.wbs!==undefined && d.url!==undefined)
            errors.push(`master_schedule/workpackages: wbs と url は、両方は書けません。(id=${d.id})`);

        if (d.wbs!==undefined && node_ids && !node_ids.has(d.wbs))
            errors.push(`master_schedule/workpackages: wbs (行き先) の WBS のノードが見つかりません。(id=${d.id}, wbs=${d.wbs})`);
    }

    checkUnique(errors, 'master_schedule/milestones', milestones);

    for (const d of milestones) {
        if (d.parent===undefined && d.project===undefined)
            errors.push(`master_schedule/milestones: parent (WBS の id) か project (プロジェクトの id) を書いてください。(id=${d.id})`);

        if (d.parent!==undefined && !wbs_ids.has(d.parent))
            errors.push(`master_schedule/milestones: parent の WBS が見つかりません。(id=${d.id}, parent=${d.parent})`);

        if (d.project!==undefined && !project_ids.has(d.project))
            errors.push(`master_schedule/milestones: project のプロジェクトが見つかりません。(id=${d.id}, project=${d.project})`);

        if (parseDate(d.date)===null)
            errors.push(`master_schedule/milestones: date が日付として正しくありません。(id=${d.id}, date=${d.date})`);
    }

    return errors;
}

// ER: 結線の端 (from.entity・to.entity) のエンティティに、カラム (identifiers[]・attributes[] の行) が 1 つ以上あること。(0.13.2 から。yanqirenshi/iHub#276)
// これは、model の決まりではなく、ER 図を描く d3.er の都合。(d3.er は結線をカラムに付けるので、カラムの無いエンティティを端にすると、図の全体が描けない)
// 同じ model.er を使う pixi.er は、このデータでも描けるので、model.er の check には置かない。(Foolsgolds/Assholes#289 で、そう決めた)
// iHub は ER 図を d3.er で描くので、iHub の側に置く。(図の検査のうち、これだけは model.* ではなく iHub が持つ)
//   - identifiers・attributes が無いエンティティは、空と同じに数える。
//   - 端のエンティティが見つからないときは、何も出さない。(model.er の check が、もう誤りにしている)
//   - details があっても無くても出す。(details があるときは、model.er の「details の … 見つかりません」と、両方が出る)
//   - 結線の端でない、カラムの無いエンティティは、誤りにしない。(d3.er 0.6.8 から、名前だけの箱で描ける)
//   - 同じ結線の両方の端が当たるときは、端ごとに 1 つずつ出す。
export function checkErEndpointColumns ({ entities = [], relationships = [] }, prefix = 'er/') {
    const errors = [];

    const column_count = new Map(entities.map(e=> [e.id, (e.identifiers || []).length + (e.attributes || []).length]));

    for (const r of relationships)
        for (const end of ['from', 'to']) {
            const entity = r[end]?.entity;

            if (column_count.get(entity)===0)
                errors.push(`${prefix}relationships: ${end}.entity のエンティティにカラム (identifiers・attributes) がありません。ER 図は、結線をカラムに付けるので、描けません。(id=${String(r.id)}, ${end}.entity=${String(entity)})`);
        }

    return errors;
}

// ui/pages・local/pages 共通: 1 つのページの中で、タブの code が重ならないこと。
function checkTabCodes (pages, prefix) {
    const errors = [];

    for (const [page_id, page] of Object.entries(pages)) {
        const seen = new Set();
        const duplicated = new Set();

        for (const tab of page?.tabs?.list || []) {
            if (seen.has(tab.code))
                duplicated.add(tab.code);

            seen.add(tab.code);
        }

        for (const code of duplicated)
            errors.push(`${prefix}pages: ${page_id} のタブの code が重なっています。(code=${code})`);
    }

    return errors;
}

// local/pages: 自分だけのタブの表示と並び。(0.20.0 から。yanqirenshi/iHub#328)
// 形はスキーマが見る。ここでは、タブの code の重なりだけを見る。
// (既定のタブの一覧は、ihub.srv は知らないので、code が既定にあるかは、画面が見る)
export function checkLocalPages ({ pages = {} } = {}, prefix = 'local/') {
    return checkTabCodes(pages, prefix);
}

// ui/pages: 1 つのページの中で、タブの code が重ならないこと。(0.16.0 から。yanqirenshi/iHub#310)
// タブの code は URL の ?tab= なので、重なると、どちらのタブか決まらない。
// ihub.srv は、既定のページの定義 (ihub.core の PAGE_DEFS) を知らないので、ここでは、data/ に書いた list の中だけを見る。
// (既定のタブと同じ code を書くのは、既定に重ねる印なので、誤りにしない)
export function checkUiPages ({ pages = {} }, prefix = 'ui/') {
    const errors = checkTabCodes(pages, prefix);
    const paths = new Map();

    for (const [page_id, page] of Object.entries(pages)) {
        if (page?.frame === 'component') {
            if (!page.component)
                errors.push(`${prefix}pages: ${page_id} は frame が component なので、component が要ります。`);

            if (page.tabs)
                errors.push(`${prefix}pages: ${page_id} は frame が component なので、tabs は書けません。`);
        } else if (page?.component !== undefined) {
            errors.push(`${prefix}pages: ${page_id} の component は、frame が component のときだけ書けます。`);
        }

        for (const path of [page?.path ?? []].flat()) {
            if (paths.has(path))
                errors.push(`${prefix}pages: path が重なっています。(path=${path}, ${paths.get(path)} と ${page_id})`);
            else
                paths.set(path, page_id);
        }
    }

    return errors;
}

export const RULES = {
    wbs:        checkWbs,
    master_schedule: checkMasterSchedule,
    // 図の検査は、図ごとの model.* パッケージが持つ。(文言は、もとここにあった検査と同じ)
    // ER だけは、そのあとに、d3.er で描くための検査 (checkErEndpointColumns) を足す。
    classes:    (data)=> checkClasses(data, 'classes/'),
    er:         (data)=> [...checkEr(data, 'er/'), ...checkErEndpointColumns(data, 'er/')],
    tm:         (data)=> checkTm(data, 'tm/'),
    sitemap:    (data)=> checkSitemap(data, 'sitemap/'),
    deployment: (data)=> checkDeployment(data, 'deployment/'),
    overview:   (data)=> checkUnchi(data, 'overview/'),
    ui:         (data)=> checkUiPages(data, 'ui/'),
    local:      (data)=> checkLocalPages(data, 'local/'),
};
