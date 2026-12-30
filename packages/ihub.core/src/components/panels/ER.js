import React from 'react';

import Box from '@mui/material/Box';

import D3Er, { Rectum } from '@yanqirenshi/d3.er';
import { ModelError, applyPatch, fieldsOf, findById, movePatch, titleOf, withDefaults } from '@yanqirenshi/model.er';

import { useConfig } from '../../config.js';
import { useDiagramData, useDiagramView } from '../../manegers/diagram.js';
import { inspectClick } from '../../manegers/inspectClick.js';
import { ER_COLLECTIONS, buildErData } from '../../manegers/er.js';
import { errorMessage, useCollections, usePatchRecordMutation } from '../../redux/api/dataApi.js';
import DiagramBoundary from './DiagramBoundary.js';
import DiagramErrorAlert from './DiagramErrorAlert.js';
import DiagramInspector from './DiagramInspector.js';
import { INSPECTOR_WIDTH, useInspectorWidth } from './inspector.js';

// 初めのズーム / パン
const INITIAL_VIEW = { k: 0.7, x: 1000.0, y: 100.0 };

// model.er のコレクション ('entities' など) を、data/ のコレクション名にする。
const collectionName = (collection)=> `er/${collection}`;

// データ (/data) の ER 図タブ: d3.er をコンテンツエリア一杯に表示する。
// 図のデータは data/er/ にあり (階層形式。TM と同じ)、テーブルをドラッグすると、動かした位置を er/entities に保存する。
// テーブルの見出しを Ctrl + クリック (Mac は ⌘ + クリック) するとエンティティ、カラムを同じく押すとそのカラムが参照する識別子 / 属性のマスタ、
// 関係の線を同じく押すとその関係 (er/relationships。0.22.1 から) を、右端のインスペクタに出し、項目を書き換えられる。
//
// 図ごとの知識 (編集できる項目・検証・patch への変換・既定値) は @yanqirenshi/model.er が持つ。
// ここは view (d3.er) と model (model.er) とインスペクタ (DiagramInspector。中は colonoscope) をつなぎ、
// model が返す { collection, id, patch } を PATCH /er/{collection}/{id} で保存するだけ。
export default function ER () {
    const { data, version, rebuild } = useDiagramData(ER_COLLECTIONS, buildErData);
    const collections = useCollections();
    const [patchRecord] = usePatchRecordMutation();

    // Ctrl + クリック (Mac は ⌘ + クリック) した要素。{ collection: 'entities' | 'identifiers' | 'attributes' | 'relationships', id }
    const [target, setTarget] = React.useState(null);
    const [error, setError] = React.useState(null);
    // インスペクタのいまの幅。(ドラッグで 220〜640px に変わる。知らせなどを、その左へずらす。#350)
    const [inspectorWidth, setInspectorWidth] = useInspectorWidth();

    // レコードは、読み込んだデータ (保存のたびに差し替わる) から id で引く。
    // d3.er に渡した複製 (コールバックの _core) は、保存しても変わらないため。
    const latest = React.useRef(collections);
    latest.current = collections;

    const recordOf = ({ collection, id })=> findById(latest.current[collectionName(collection)], id);

    // インスペクタに渡すのは、既定値を重ねたレコード。
    const record = target ? recordOf(target) : null;
    const current = React.useMemo(()=> record ? withDefaults(record) : null, [record]);

    // model が返した変更 ({ collection, id, patch }) を保存する。
    const save = (change)=> patchRecord({ name: collectionName(change.collection), id: change.id, patch: change.patch }).unwrap();

    // ドラッグの終わり: 動かした位置を保存する。(図は動かし終えているので、作り直さない)
    const onMove = async (core, move)=> {
        const entity = recordOf({ collection: 'entities', id: core.id });

        if (!entity)
            return;

        try {
            await save(movePatch(entity, move));
        } catch (e) {
            setError(errorMessage(e, '動かした位置を保存できません。'));
        }
    };

    // 適用: 変えた項目だけが patch に入る。不正な値は ModelError (利用者向けの日本語)。
    // 名前や幅、関係の位置・カーディナリティ・オプショナリティは、描き直さないと図に出ないので、保存したあとに図を作り直す。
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
          <DiagramBoundary name="ER 図" resetKey={data}>
            <Diagram key={version} data={data} onMove={onMove} onInspect={setTarget}/>
          </DiagramBoundary>

          {/* 項目は model (fieldsOf) が決める。マスタは collection を添える。コンテンツエリアの右端に、上から下まで */}
          {/* エンティティの「NOT NULL: 属性の名前」の欄の名前に、マスタの名前を出すため、属性のマスタの一覧も渡す。(yanqirenshi/iHub#246) */}
          <DiagramInspector target={current}
                            fields={(t)=> fieldsOf(t, target?.collection, { attributes: collections['er/attributes'] ?? [] })}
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
    const bindView = useDiagramView('er');

    // 設定の diagrams.er.grid (d3 の grid の設定。既定 { draw: false } = 描かない) を、そのまま d3 に渡す。
    const { diagrams } = useConfig();
    const grid = diagrams.er.grid;

    React.useEffect(()=> {
        const r = new Rectum({
            transform: INITIAL_VIEW,
            grid,
            // コールバックの d は d3.er の内部の行で、入力のレコードは d._core にある。
            // インスペクタは Ctrl + クリック (Mac は ⌘ + クリック) で開く。(0.11.0 から。右クリックでは、ブラウザのメニューが出る。manegers/inspectClick.js)
            callbacks: {
                table: {
                    // 見出し: _core はエンティティ
                    header: { click: inspectClick((d)=> onInspect.current({ collection: 'entities', id: d._core.id })) },
                    // カラム: _core はエンティティの identifiers[] / attributes[] の要素。参照しているマスタを出す
                    columns: {
                        click: inspectClick((d)=> {
                            const ref = d._core;

                            onInspect.current(ref.identifier!==undefined
                                              ? { collection: 'identifiers', id: ref.identifier }
                                              : { collection: 'attributes',  id: ref.attribute });
                        }),
                    },
                    // ドラッグの終わり (動いたときだけ)。core はエンティティ
                    dragend: (core, _table, move)=> onMove.current(core, move),
                },
                // 関係の線: _core は関係のレコード。(d3.er 0.7.0 から。渡したときだけ、透明な当たりの線が増える)
                // 端の記号 (カーディナリティ・オプショナリティ) の上のクリックも、その関係のクリックとして届く。
                // テーブルから記号までの短い線 (三叉の中心を含む) にも、透明な当たり (line.er-port-hit。太さ 9) がある。(d3.er 0.7.1 から)
                // 端の記号 (縦の棒・三叉・白い丸) にも、形に沿った透明な当たり (.er-symbol-hit。太さ 9) がある。(d3.er 0.7.2 から)
                // 記号の当たりは、テーブルごとの clipPath でテーブルの外側だけに切ってあるので、テーブルの中では関係は開かない。
                // どちらの当たりもテーブルの g の中にあるので、その上から始めたドラッグは、テーブルを動かす。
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
          <D3Er rectum={rectum}/>
        </Box>
    );
}
