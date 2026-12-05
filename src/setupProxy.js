// 開発サーバー (npm start) にだけ組み込まれる処理。
// Create React App が起動時に読み込む。本番用のビルドには含まれない。
// 画面からの /api/ 以下への要求を、API サーバー (server/) へ中継する。
// '/api' だけの URL は、画面 (API のページ) の URL なので、中継しない。(中継すると、URL から直接開いたときに 404 になる。#296)
const { createProxyMiddleware } = require('http-proxy-middleware');

const API_PORT = process.env.IHUB_API_PORT || 4000;

module.exports = function (app) {
    app.use(createProxyMiddleware('/api/', {
        target: `http://127.0.0.1:${API_PORT}`,
    }));
};
