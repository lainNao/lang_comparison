# Lang Comparison

「この表現をしたい時、この言語ではどう書けるのか? 書けないのか?」を表現ごとに見る静的サイト。

## 構成

ビルド不要のプレーンな静的サイト (HTML/CSS/JS のみ)。

| ファイル | 役割 |
|---|---|
| `index.html` | ページ骨格 |
| `styles.css` | スタイル (ダークモード対応) |
| `app.js` | テーブル描画・詳細の展開ロジック |
| `data.js` | **コンテンツ本体**。言語一覧と表現ごとのコード例 |

## ローカルで見る

```
python3 -m http.server 8000
# http://localhost:8000
```

## コンテンツの追加方法

`data.js` の `EXPRESSIONS` 配列にオブジェクトを1つ足すだけ。言語を増やす場合は `LANGUAGES` に足す (`version` はヘッダに薄く表示される)。各言語のエントリは:

- `status`: `"yes"` (○=2点) / `"partial"` (△=1点) / `"no"` (✗=0点)。行は合計点の多い順に自動で並ぶ
- `note`: その言語での立ち位置の説明
- `code`: コード例 (任意)

## Cloudflare Pages へのデプロイ

ビルド不要なので、そのままアップロードするだけ。

```
npx wrangler pages deploy . --project-name lang-comparison
```

または Cloudflare ダッシュボード → Pages → 「直接アップロード」でこのディレクトリを選択。

Git 連携にする場合はリポジトリを push して Pages で連携設定。ビルドコマンドは空、出力ディレクトリは `/` でよい。

## GitHub Pages での公開

ビルド不要なのでそのまま公開できる。

```
gh repo create lang-comparison --public --source=. --push
gh api repos/{owner}/lang-comparison/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

またはダッシュボードで: リポジトリ Settings → Pages → Branch: `main` / `/ (root)` を選択。
公開後は `https://<user>.github.io/lang-comparison/` でアクセスできる。

公開したら `data.js` の `SITE.feedbackUrl` を `https://github.com/<user>/lang-comparison/issues` に書き換えると、フッターのフィードバックリンクが有効になる。

## フィードバック受付

`data.js` の `SITE.feedbackUrl` をリポジトリの Issues URL に書き換えるとフッターのリンクが有効になる。
