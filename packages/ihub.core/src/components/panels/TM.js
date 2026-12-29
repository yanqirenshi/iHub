import React from 'react';

import Box from '@mui/material/Box';

import D3Ter, { Rectum } from '@yanqirenshi/d3.ter';
import { ModelError, applyPatch, fieldsOf, findById, titleOf, withDefaults } from '@yanqirenshi/model.tm';

import { useConfig } from '../../config.js';
import { useDiagramData, useDiagramView } from '../../manegers/diagram.js';
import { inspectClick } from '../../manegers/inspectClick.js';
import { TM_COLLECTIONS, buildTmData, entityMovePatch } from '../../manegers/tm.js';
import { errorMessage, useCollections, usePatchRecordMutation } from '../../redux/api/dataApi.js';
import DiagramBoundary from './DiagramBoundary.js';
import DiagramErrorAlert from './DiagramErrorAlert.js';
import DiagramInspector from './DiagramInspector.js';
import { INSPECTOR_WIDTH, useInspectorWidth } from './inspector.js';

// 初めのズーム / パン
const INITIAL_VIEW = { k: 0.7, x: 400.0, y: 400.0 };

// model.tm のコレクション ('entities' など) を、data/ のコレクション名にする。
const collectionName = (collection)=> `tm/${collection}`;

// ビジネス (/business) の TM タブ: d3.ter をコンテンツエリア一杯に表示する。
// 図のデータは data/tm/ にあり、エンティティをドラッグすると、動かした位置を tm/entities に保存する。
// エンティティの見出しを Ctrl + クリック (Mac は ⌘ + クリック) するとエンティティ、識別子・属性の行を同じく押すとその行が参照するマスタ、
// 結線 (線とラベル) を同じく押すとリレーションシップを、右端のインスペクタに出し、項目を書き換えられる。
//
// 図ごとの知識 (編集できる項目・検証・patch への変換・既定値) は @yanqirenshi/model.tm が持つ。
// ここは view (d3.ter) と model (model.tm) とインスペクタ (DiagramInspector。中は colonoscope) をつなぎ、
// model が返す { collection, id, patch } を PATCH /tm/{collection}/{id} で保存するだけ。
export default function TM () {
    const { data, version, rebuild } = useDiagramData(TM_COLLECTIONS, buildTmData);
    const collections = useCollections();
    const [patchRecord] = usePatchRecordMutation();

    // Ctrl + クリック (Mac は ⌘ + クリック) した要素。{ collection: 'entities' | 'identifiers' | 'attributes' | 'relationships', id }
    const [target, setTarget] = React.useState(null);
    const [error, setError] = React.useState(null);
    // インスペクタのいまの幅。(ドラッグで 220〜640px に変わる。知らせなどを、その左へずらす。#350)
    const [inspectorWidth, setInspectorWidth] = useInspectorWidth();

    // レコードは、読み込んだデータ (保存のたびに差し替わる) から id で引く。
    // d3.ter に渡した複製 (コールバックの _core) は、保存しても変わらないため。
    const latest = React.useRef(collections);
    latest.current = collections;

    const recordOf = ({ collection, id })=> findById(latest.current[collectionName(collection)], id);

    // インスペクタに渡すのは、既定値 (結線の角度など) を重ねたレコード。
    const record = target ? recordOf(target) : null;
    const current = React.useMemo(()=> record ? withDefaults(record) : null, [record]);

    // model が返した変更 ({ collection, id, patch }) を保存する。
    const save = (change)=> patchRecord({ name: collectionName(change.collection), id: change.id, patch: change.patch }).unwrap();

    // ドラッグの終わり: 動かした位置を保存する。(図は動かし終えているので、作り直さない)
    // 描くときと同じ既定値を補ってから、動かした量を足す。(entityMovePatch。x だけ・y だけの位置でも、数で保存する。#269)
    const onMove = async (core, move)=> {
        const entity = recordOf({ collection: 'entities', id: core.id });

        if (!entity)
            return;

        try {
            await save(entityMovePatch(entity, move));
        } catch (e) {
            setError(errorMessage(e, '動かした位置を保存できません。'));
        }
    };

    // 適用: 変えた項目だけが patch に入る。不正な値は ModelError (利用者向けの日本語)。
    // 名前・種別・角度・記号は、描き直さないと図に出ないので、保存したあとに図を作り直す。
    // 保存できたら (変えた項目が無いときも) true、できなかったら false を返す。(「説明」タブは、false のとき書きかけを残す)
    const onApply = async (values)=> {
        setError(null);

        try {
            const change = applyPatch(record, values, target.collection);

            if (Object.keys(change.patch).length===0)
                return true;

            rebuild();

            try {
                await save(change);
            } catch (e) {
                // 保存できなかったときは、作り直すのをやめる。(次のドラッグの保存で作り直さないように)
                rebuild(false);
                throw e;
            }

            return true;
        } catch (e) {
            setError(e instanceof ModelError ? e.message : errorMessage(e, '変更を保存できません。'));

            return false;
        }
    };

    return (
        <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
          {/* ほかからデータが変わったときと、名前などを変えたときは、図を作り直す */}
          <DiagramBoundary name="TM の図" resetKey={data}>
            <Diagram key={version} data={data} onMove={onMove} onInspect={setTarget}/>
          </DiagramBoundary>

          {/* 項目は model (fieldsOf) が決める。マスタは collection を添える。コンテンツエリアの右端に、上から下まで */}
          {/* エンティティの「NOT NULL: 属性の名前」の欄の名前に、マスタの名前を出すため、属性のマスタの一覧も渡す。(yanqirenshi/iHub#246) */}
          <DiagramInspector target={current}
                            fields={(t)=> fieldsOf(t, target?.collection, { attributes: collections['tm/attributes'] ?? [] })}
                            title={titleOf}
                            width={INSPECTOR_WIDTH}
                            onWidthChange={setInspectorWidth}
                            onApply={onApply}
                            onClose={()=> setTarget(null)}
                            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 5 }}/>

          {/* 左はサイドメニュー、右は開いているインスペクタにかからない所に出す (#344) */}
          <DiagramErrorAlert error={error} inspectorWidth={current ? inspectorWidth : 0} onClose={()=> setError(null)}/>
        </Box>
    );
}

function Diagram (props) {
    const data = props.data;

    // ドラッグの終わりとクリックには、いつも最新の関数を呼ぶ。
    const onMove = React.useRef(props.onMove);
    onMove.current = props.onMove;

    const onInspect = React.useRef(props.onInspect);
    onInspect.current = props.onInspect;

    const [rectum, setRectum] = React.useState(null);

    // カメラ (移動位置と拡大縮小) を、ブラウザに保管して、次に開いたときに戻す。
    const bindView = useDiagramView('tm');

    // 設定の diagrams.tm.grid (d3 の grid の設定。既定 { draw: false } = 描かない) を、そのまま d3 に渡す。
    const { diagrams } = useConfig();
    const grid = diagrams.tm.grid;

    React.useEffect(()=> {
        // 識別子・属性の行: その行が参照するマスタ (d._master._core) を出す。
        const master = (collection)=> (d)=> {
            const core = d?._master?._core;

            if (core)
                onInspect.current({ collection, id: core.id });
        };

        const r = new Rectum({
            transform: INITIAL_VIEW,
            grid,
            svg: { style: { background: '#fff' } },
            // コールバックの d は d3.ter の内部のデータで、入力のレコードは d._core にある。
            // インスペクタは Ctrl + クリック (Mac は ⌘ + クリック) で開く。(0.11.0 から。右クリックでは、ブラウザのメニューが出る。結線も、修飾キーの無いクリックでは開かない)
            // 結線のホバーの色 (クリックが届く範囲にポインタが入ると変わる) は、d3.ter の既定のまま。(relationship.click を渡したときだけ付く)
            callbacks: {
                entity: {
                    click: inspectClick((d)=> onInspect.current({ collection: 'entities', id: d._core.id })),
                    // ドラッグの終わり (動いたときだけ)。core はエンティティ
                    dragend: (core, _entity, move)=> onMove.current(core, move),
                },
                identifier:   { click: inspectClick(master('identifiers')) },
                attribute:    { click: inspectClick(master('attributes')) },
                relationship: { click: inspectClick((d)=> onInspect.current({ collection: 'relationships', id: d._core.id })) },
            },
        });

        bindView(r);

        r.data(data);

        setRectum(r);
    }, [bindView, data, grid]);

    if (!rectum) return null;

    return (
        <Box sx={{ width: '100%', height: '100%' }}>
          <D3Ter rectum={rectum}/>
        </Box>
    );
}
