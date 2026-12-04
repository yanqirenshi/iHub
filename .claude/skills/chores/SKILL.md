---
name: chores
description: iHub の細かい雑務（main の pull、npm install、npm audit fix、git status の確認など）を安いモデルで実行する。調査・実装・テストには使わない。
argument-hint: "[pull | install | audit-fix | status ...]"
model: haiku
context: fork
allowed-tools: PowerShell, Bash
---

# iHub 雑務

作業場所は `C:\Users\yanqi\prj\iHub` です。
引数に書かれた雑務を、書かれた順に実行してください。
今回の引数: `$ARGUMENTS`
（上の行が空のときは、この指示の後ろに「ARGUMENTS:」などの形で引数が付いていないかも探してください。）

**引数に書かれた雑務だけ**を実行します。
引数が無いときは、何も実行せずに「引数を指定してください」と報告して終わります。

例：引数が `pull status` なら、実行してよいのは `pull` と `status` の 2 つだけです。
`npm install` は、引数に `install` が書かれているときにしか実行してはいけません。
`package-lock.json` が変わっていても、`install` が引数に無ければ実行せず、「install が必要です」と報告するだけにします。

## できる雑務

| 引数 | 実行するコマンド |
|---|---|
| `pull` | `git switch main` のあと `git pull --ff-only origin main` |
| `install` | `npm install` |
| `audit-fix` | `npm audit fix`（`--force` は付けない） |
| `status` | `git status --short` と `git log --oneline -5` |

## 守ること

- 上の表にないコマンドは実行しない。
  頼まれたら、できないと報告して終わる。
- `npm audit fix --force`、`git reset`、`git push`、`git commit`、ブランチの削除はしない。
- `pull` で作業ツリーに未コミットの変更があり失敗したら、何もせずにその内容を報告する。
- テストやビルドは実行しない（テストは「iHub テスト」セッションの担当）。
- `npm install` / `npm audit fix` は時間がかかるので、タイムアウトを 600000 ms にする。
  出力は最後の 20〜30 行だけ見れば十分。

## 報告の書き方

日本語で、「。」ごとに改行して書く。
次のことを短く伝える。

- 何を実行して、成功したか失敗したか
- `pull` なら、どこからどこまで進んだか（コミット id）と変わったファイル数
- `package.json` や `package-lock.json` が変わったら、`install` が必要かどうか
- `audit-fix` なら、脆弱性が何件から何件になったか
- 実行後の `git status --short` の結果
- 警告があれば、一行ずつ要点だけ
