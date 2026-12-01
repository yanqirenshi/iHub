import { entityWithDefaults } from '@yanqirenshi/model.tm';

// TM (d3.ter) に使うコレクション。
export const TM_COLLECTIONS = [
    'tm/identifiers',
    'tm/attributes',
    'tm/entities',
    'tm/relationships',
];

// d3.ter に渡すデータ一式を作る。
// 複製して渡す。(d3.ter 0.5.1 までは、入力に _obj を書き足していた。保存してあるデータは変えない)
// エンティティには、位置と大きさの既定値を補う。(model.tm の entityWithDefaults。無ければ 0, 0)
// 位置の無いエンティティを d3.ter にそのまま渡すと、ドラッグの移動量が NaN になり、保存できないため。(yanqirenshi/iHub#265)
export function buildTmData (collections) {
    const data = structuredClone({
        identifiers:   collections['tm/identifiers'],
        attributes:    collections['tm/attributes'],
        entities:      collections['tm/entities'],
        relationships: collections['tm/relationships'],
    });

    if (Array.isArray(data.entities))
        data.entities = data.entities.map(entityWithDefaults);

    return data;
}
