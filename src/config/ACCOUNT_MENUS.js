import ICONS from './ICONS.js';

const MAIN = [
    // 艦橋のページ。code は、ドックの Z から切り替えた on/off (data/local/account_menus.json) の鍵なので、cockpit のまま。(変えると、保存した設定が効かなくなる)
    { code: 'cockpit', page: 'PAGE_BRIDGE', label: '艦橋',         icon: ICONS.bridge },
    { code: 'markets', page: 'PAGE_MARKETS', label: '市場',         icon: ICONS.markets },
    { code: 'business', page: 'PAGE_BUSINESS', label: 'ビジネス',     icon: ICONS.business },
    { code: 'design', page: 'PAGE_DESIGN', label: 'デザイン',     icon: ICONS.design },
    { code: 'screens', page: 'PAGE_SCREENS', label: '画面',        icon: ICONS.screens },
    { code: 'api', page: 'PAGE_API', label: 'API',          icon: ICONS.api },
    { code: 'batchs', page: 'PAGE_BATCHS', label: 'バッチ',       icon: ICONS.batchs },
    { code: 'data', page: 'PAGE_DATA', label: 'データ',       icon: ICONS.data },
    { code: 'classes', page: 'PAGE_CLASSES', label: 'クラス',       icon: ICONS.classes },
    { code: 'external-resources', page: 'PAGE_EXTERNAL_RESOURCES', label: '外部リソース', icon: ICONS.externalResources },
    { code: 'system-environment', page: 'PAGE_SYSTEMS', label: 'システム構成', icon: ICONS.systemEnvironment },
    { code: 'message', page: 'PAGE_MESSAGES', label: 'メッセージ',   icon: ICONS.message },
    { code: 'devops', page: 'PAGE_DEVOPS', label: '*Ops',         icon: ICONS.devops },
    { code: 'scrum', page: 'PAGE_SCRUM', label: 'Scrum',        icon: ICONS.scrum },
    { code: 'help', page: 'PAGE_HELP', label: 'Help',         icon: ICONS.help },
    { code: 'organizations', page: 'PAGE_ORGANIZATIONS', label: '組織',         icon: ICONS.organizations },
];

const UX = [
    { code: 'docs.user-scenario', page: 'PAGE_DOCS_USER_SCENARIO', label: 'ユーザーシナリオ',         icon: ICONS.userScenario },
    { code: 'docs.customer-journey-map', page: 'PAGE_DOCS_CUSTOMER_JOURNEY_MAP', label: 'カスタマージャーニーマップ', icon: ICONS.customerJourneyMap },
    { code: 'docs.use-case', page: 'PAGE_DOCS_USE_CASE', label: 'ユースケース',             icon: ICONS.useCase },
    { code: 'docs.systemic-design', page: 'PAGE_SYSTEMIC_DESIGN', label: 'Systemic Design',          icon: ICONS.systemicDesign },
    { code: 'docs.bpmn', page: 'PAGE_BPMN', label: 'BPMN',                     icon: ICONS.bpmn },
];

const UI = [
    { code: 'docs.screen-transition-diagram', page: 'PAGE_DOCS_SCREEN_TRANSITION_DIAGRAM', label: '画面遷移図', icon: ICONS.screenTransitionDiagram },
];

const APP = [
    { code: 'docs.classes', page: 'PAGE_DOCS_CLASSES', label: 'Class図',   icon: ICONS.classes },
    { code: 'docs.procedures', page: 'PAGE_DOCS_PROCEDURES', label: '機能一覧', icon: ICONS.procedures },
];

const MODEL = [
    { code: 'docs.tm', page: 'PAGE_DOCS_TM', label: 'TM',   icon: ICONS.tm },
    { code: 'docs.er', page: 'PAGE_DOCS_ER', label: 'ER図', icon: ICONS.er },
    { code: 'docs.uml', page: 'PAGE_DOCS_UML', label: 'UML',  icon: ICONS.uml },
    { code: 'docs.pad', page: 'PAGE_DOCS_PAD', label: 'PAD',  icon: ICONS.pad },
];

const Etc = [
    { code: 'system-dynamics', page: 'PAGE_SYSTEM_DYNAMICS', label: 'System Dynamics', icon: ICONS.systemDynamics },
    { code: 'ddd', page: 'PAGE_DDD', label: 'DDD',             icon: ICONS.ddd },
    { code: 'wbs', page: 'PAGE_WBS', label: 'WBS',             icon: ICONS.wbs },
    { code: 'account', page: 'PAGE_ACCOUNT', label: 'アカウント',       icon: ICONS.account },
    { code: 'auth', page: 'PAGE_AUTH', label: '認証',             icon: ICONS.auth },
];

const ACCOUNT_MENU_ITEMS = [
    ...MAIN,
    ...UX,
    ...UI,
    ...APP,
    ...MODEL,
    ...Etc,
].reduce((ht, item)=> {
    if (ht[item.code])
        throw new Error('Dupulicate code. code='+item.code);

    ht[item.code] = item;

    return ht;
}, {});

// サイドメニューのページと、表示する項目。
// 先頭のページを、初めに開く。ページの名前 (label) は、アプリに合わせて変えてよい。
// active は表示するかどうかの既定値。
// ドックの Z から切り替えた on/off は、個人の設定として data/local/account_menus.json に保存し、既定値より優先する。
export const ACCOUNT_MENU_PAGES = [
    {
        label: 'iHub',
        items: [
            { code: 'cockpit',                        active: true },
            { code: 'markets',                        active: true },
            { code: 'business',                       active: true },
            { code: 'design',                         active: true },
            { code: 'screens',                        active: true },
            { code: 'api',                            active: true },
            { code: 'batchs',                         active: true },
            { code: 'data',                           active: true },
            { code: 'classes',                        active: true },
            { code: 'external-resources',             active: true },
            { code: 'system-environment',             active: true },
            { code: 'message',                        active: true },
            { code: 'devops',                         active: true },
            { code: 'scrum',                          active: true },
            { code: 'organizations',                  active: true },
            { code: 'wbs',                            active: true },
            { code: 'help',                           active: true },
        ],
    },
    {
        label: 'Docs',
        items: [
            // ux
            { code: 'docs.user-scenario',             active: true },
            { code: 'docs.customer-journey-map',      active: true },
            { code: 'docs.use-case',                  active: true },
            { code: 'docs.systemic-design',           active: true },
            { code: 'docs.bpmn',                      active: true },
            // ui
            { code: 'docs.screen-transition-diagram', active: true },
            // Application
            { code: 'docs.classes',                   active: true },
            { code: 'docs.procedures',                active: true },
            // Model
            { code: 'docs.tm',                        active: true },
            { code: 'docs.er',                        active: true },
            { code: 'docs.uml',                       active: true },
            { code: 'docs.pad',                       active: true },
        ],
    },
    {
        label: 'Etc',
        items: [
            { code: 'system-dynamics',                active: true },
            { code: 'ddd',                            active: true },
            { code: 'wbs',                            active: true },
            { code: 'account',                        active: true },
            { code: 'auth',                           active: true },
        ],
    },
];

// 項目を表示するかどうか。
// actives は個人の設定 ({ ページの label: { 項目の code: true/false } }) で、無い項目は既定値 (active) を使う。
export function isActive (page, item, actives) {
    const value = actives?.[page.label]?.[item.code];

    return typeof value === 'boolean' ? value : item.active === true;
}

// 表示する項目だけを並べた、サイドメニューのページを作る。
export function makePages (actives = {}) {
    return ACCOUNT_MENU_PAGES.map(page=> ({
        label: page.label,
        items: page.items
            .filter(item=> isActive(page, item, actives))
            .map(item=> ACCOUNT_MENU_ITEMS[item.code]),
    }));
}

// 既定値だけで作ったページ。(個人の設定を読み込む前に使う)
export const PAGES = makePages();

export default ACCOUNT_MENU_ITEMS;
