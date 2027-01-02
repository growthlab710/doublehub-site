# DAILY_LOG — DoubleHub Next.js リニューアル

毎日/各ステップ終了時に、担当エージェントが作業内容・残課題・判断事項を追記していく。

---

## Day 1 — 2026-04-19 (JST) — 基盤構築 + 公開エリア骨格

### 実施内容

- **リポジトリ準備**
  - `feature/nextjs-renewal` ブランチ作成
  - git ユーザー設定: `DoubleHub Agent <agent@doublehub.jp>`
  - 既存 HTML/CSS/JS を `legacy/` に退避（履歴保全）
  - 保持必須ファイルを `public/` に移動（CNAME, robots.txt, llms.txt, manifest.json, favicon 群, google 検証ファイル）

- **Next.js 15 (App Router) 初期化**
  - `package.json`: Next.js 15.0.3, React 18.3, TypeScript 5.6, pnpm 9.15
  - `tsconfig.json`: strict モード、`@/*` パスエイリアス (`./src/*`)
  - `next.config.js`: 2 モード対応（`NEXT_OUTPUT_MODE=export` で static、デフォルトで dynamic）
  - `trailingSlash: true` で `/products/bookcompass/` 等に統一
  - `.env.example`: Supabase 3 プロジェクト + GA4 + HOSTING_MODE を記載

- **デザイントークン移植**
  - `src/styles/globals.css` に既存 `styles.css` の CSS 変数を全移植
    - カラー（ライト/ダーク）、タイポグラフィ（clamp）、スペーシング、Radius、Shadow、コンテンツ幅
  - プロダクト別スコープ `.theme-doublehub` / `.theme-bookcompass` / `.theme-trainnote` を定義（`--color-accent-product` をスコープで差し替え）
  - Tailwind `tailwind.config.ts` で CSS 変数を `colors` / `fontSize` / `spacing` / `borderRadius` / `boxShadow` に紐付け
  - `darkMode: ['class', '[data-theme="dark"]']` で next-themes と連携

- **フォント**
  - 既存の Fontshare CDN 読み込み方式を継続（`<link>` + preconnect）
  - self-host 化は HANDOVER で TODO 化（ライセンスファイル入手後に `next/font/local` へ切替）

- **UI コンポーネント（プリミティブ）**
  - `Button`（cva ベース、variant: primary/secondary/ghost/destructive/link/product、size: sm/md/lg/icon）
  - `Container`（narrow/default/wide 3 段階）
  - `Section`（spacing と surface をプロパティ化）
  - `Card`（ヘッダー/ボディ/フッター構成、hover アニメ付き）

- **テーマ**
  - `ThemeProvider`（next-themes ラッパー、`data-theme` 属性、storageKey 分離）
  - `ThemeToggle`（ライト/ダーク/システムの 3 状態トグル）

- **公開エリアレイアウト**
  - `src/app/layout.tsx` — ルート（メタデータ、OGP、favicon、GA4、フォント読み込み）
  - `src/app/(marketing)/layout.tsx` — LP 用レイアウト
  - `MarketingHeader`（ロゴ、Products ドロップダウン、Blog/About/Support、テーマトグル、ログインボタン）
  - `MarketingFooter`（ブランド + Products/Company 列 + コピーライト）

- **トップページ `/`**
  - `Hero`（Framer Motion、グラデーション背景、キャッチコピー「ひとりで、でも、孤独じゃない。」）
  - `EcosystemSection`（3 ピラー: データの所有 / 完了は捨てない / 独立・連携）
  - `ProductCards`（3 プロダクトのアクセント色適用カード）
  - `BlogTeaser`（最新 3 記事）
  - `CtaSection`

- **プロダクト LP 3 本**
  - `/products/doublehub/`（ティール #0A8A8A、iOS 版配信中バッジ）
  - `/products/bookcompass/`（アンバー #E8911A、Web 準備中）
  - `/products/trainnote/`（シアン #00E5FF、Coming Soon 明示）
  - 共通: `ProductHero` + `FeatureGrid` + `CtaSection`

- **固定ページ（Day 2 で本格化予定の placeholder）**
  - `/about/`, `/support/`, `/privacy/`, `/blog/`, `/blog/[slug]/`
  - support / privacy は App Store 審査用に到達可能な状態を確保

- **URL 移行**
  - `public/_redirects`（Cloudflare Pages 用 301）を 25 件分作成
  - `scripts/postbuild-redirects.mjs`（GitHub Pages 用メタリフレッシュ HTML 生成）
  - `pnpm build:export` の終了時に自動実行

- **SEO / インフラ**
  - `src/app/sitemap.ts`（all routes + 20 blog posts、`force-static` 設定）
  - `public/robots.txt`（`/app/` を Disallow、sitemap 参照）
  - ブログ 20 記事の `slug/title/description/publishedAt/tags/readingTime` を `blog.ts` に集約
  - `generateStaticParams` で全 slug を静的生成可能に

- **ブログ 20 記事**
  - v1 は一覧 + メタのみ。個別記事は「旧 HTML へ誘導」するプレースホルダ
  - Day 2 で MDX 化して本文移行予定

- **Web アプリエリア（骨格のみ）**
  - `/app/` `/app/login/` の placeholder ページと layout
  - Day 3-4 で AppShell + Supabase クライアント + 認証 + ダッシュボード本実装

### 検証結果

- ✅ `pnpm typecheck` — エラー 0
- ✅ `pnpm lint` — エラー 0
- ✅ `pnpm build` — 33 ページ生成成功（dynamic モード）
- ✅ `pnpm build:export` — 33 ページ + メタリフレッシュ 25 件出力（static モード）
- ✅ `pnpm start`（本番ビルド起動）— 全 5 主要ページが HTTP 200
- ✅ ローカル Playwright スクリーンショット — トップ / 3 プロダクト LP / Blog、デザイン破綻なし

### 現時点の判断記録

- **フォント**: Fontshare CDN 継続（ライセンスファイル未提供のため）。self-host 化は HANDOVER の TODO。
- **ホスティング**: static + dynamic 両対応の build が通ることを確認済み。デプロイセットアップは依頼者側。
- **納品**: ブランチに commit、最終的に zip でまとめて share_file。
- **Lighthouse**: Day 5 にローカル本番ビルドで計測予定。

### 次アクション (Day 2 開始時)

1. `legacy/blog/*.html` から 20 記事を MDX 化（Contentlayer or ローカル gray-matter ベース）
2. `/about/` `/privacy/` の旧本文を完全移植（今は要約のみ）
3. `public/images/` の巨大画像を WebP/AVIF 変換（`DoubleHub-Concept.png` 4.7MB → 目標 < 200KB）
4. 追加テスト: Cloudflare Pages の `_redirects` が期待通り動くか（別ステップで動作確認）

---

## Day 2 — 2026-04-19 (JST) — ブログ MDX 移行 + 固定ページ本文移植 + 画像最適化

### 実施内容

- **ブログ 20 記事を MDX 化**
  - `scripts/migrate-blog-to-mdx.mjs` で `legacy/blog/*.html` → `content/blog/*.mdx` 変換
    - Turndown で HTML → Markdown
    - frontmatter（title, description, publishedAt, updatedAt, category, slug, readingTime）を JSON-LD/meta から抽出
    - `.article__content` 本文、`.article-sources` 出典セクション、`.article__faq` FAQ の三部構成を Markdown 化
    - 内部リンク（`./foo.html`、`./foo.html#anchor`、`../index.html` 等）を `/blog/foo/` 形式に書き換え
    - 画像パス（`../images/`）を `/images/` に書き換え
    - CTA セクションやauthor-box は除去
  - 結果: 19 本の MDX ファイル（index.html を除いた全記事）を `content/blog/` に配置
  - 元記事にタグ（keywords）が入っていないため tags は空、代わりに `category`（クラスタラベル）を表示に利用

- **MDX/Markdown レンダラー実装**
  - 最初は `next-mdx-remote/rsc` を試したが、Next.js 15 + React 18 の組み合わせで "React Element from older version" エラーが発生
  - より堅牢な `unified` + `remark-parse` + `remark-gfm` + `remark-rehype` + `rehype-raw` + `rehype-slug` + `rehype-autolink-headings` + `rehype-stringify` パイプラインに切替
  - `src/lib/content/markdown.ts` — サーバ側で Markdown を HTML 文字列にコンパイル
  - `src/components/marketing/MDXRenderer.tsx` — async Server Component、`dangerouslySetInnerHTML` で描画
  - `<img>` に自動で `loading="lazy"` / `decoding="async"` を付与する簡易 rehype プラグイン
  - 見出しに slug + wrap anchor を自動付与（パーマリンク運用可）

- **prose スタイルとデザイントークン統合**
  - `@tailwindcss/typography` を追加
  - `src/styles/globals.css` に `.prose` 変数オーバーライドを追加し、サイトの CSS 変数（text, primary, border, divider, surface, surface-2）に完全紐付け
  - 見出しフォントは `--font-display`、本文は `--font-body`
  - `blockquote` / `code` / `pre` / `img` も DoubleHub のトークンに統一

- **blog.ts を MDX ファイル読込方式に刷新**
  - `readdirSync(CONTENT_DIR)` で MDX を列挙し、`gray-matter` で frontmatter をパース
  - `BlogPost` インターフェースに `content`（本文 Markdown）と `category` / `updatedAt` / `series` を追加
  - 既存の `getAllPosts` / `getLatestPosts` / `getPostBySlug` / `getAllSlugs` 互換を維持

- **個別記事ページ `/blog/[slug]/` 本実装**
  - `MDXRenderer` で本文をレンダリング
  - タイトル、説明、公開日、更新日、読了時間、カテゴリバッジを表示
  - 関連記事セクション（同カテゴリ優先で 3 件）
  - OGP `publishedTime` / `modifiedTime` 対応
  - `dynamicParams = false` で不明 slug は 404

- **ブログ一覧・ティーザーのメタデータ対応**
  - `/blog/` 一覧ページと `BlogTeaser` コンポーネントを `category` 優先表示に変更
  - タグが無くてもカテゴリバッジが表示されるフォールバック

- **`/about/` 本文完全移植**
  - `legacy/about.html` から Naoki プロフィール + 3 プロダクト紹介 + 設計思想 + ブログ紹介を完全移植
  - 3 プロダクトカード（TrainNote / Book Compass / DoubleHub）は個別 LP へのリンクカードに刷新
  - 「開発中」バッジを DoubleHub に付与

- **`/privacy/` 本文完全移植**
  - `legacy/privacy.html` の Ver.1.1.0（ヘルスケア連携 + カレンダー双方向同期対応）を完全移植
  - 8 セクション構成を維持（取得情報 / 利用目的 / 保存先と外部送信 / 第三者提供 / ユーザー管理 / 安全管理 / 改定 / お問い合わせ）
  - App Store Connect プライバシー URL として到達可能な状態を保証
  - 最終更新日: 2026-04-18

- **画像最適化**
  - `scripts/optimize-images.mjs`（sharp ベース）で `public/images/*.{png,jpg}` を一括圧縮
  - 各画像の WebP 版（品質 80、effort 5）を併存
  - 900KB を超える元ファイルは mozjpeg / palette PNG で再圧縮して上書き
  - 最大幅 1600px にリサイズ（retina 相当）
  - 主要な改善:
    - `DoubleHub-Concept.png` 4617KB → 593KB（87% 削減） / webp 41KB
    - `trainnote-peak.jpg` 2064KB → 219KB（89% 削減） / webp 133KB
    - `trainnote-coaches-list.jpg` 1498KB → 200KB（87% 削減） / webp 138KB
    - `doublehub-task.jpg` 1042KB → 142KB（86% 削減） / webp 82KB
  - 合計: 15.84 MB → 9.75 MB（元ファイル + webp 合計）、元ファイルだけなら 6.6MB 程度に削減

- **sitemap 改善**
  - 各ブログ記事の `lastModified` に `updatedAt || publishedAt` を反映

### 検証結果

- ✅ `pnpm typecheck` — エラー 0
- ✅ `pnpm lint` — エラー 0
- ✅ `pnpm build`（dynamic） — 33 ページ、うち blog は 19 記事全 SSG 成功
- ✅ `pnpm build:export`（static） — 33 ページ + メタリフレッシュ 25 件出力
- ✅ `pnpm start` でローカル配信、Playwright で 5 ページ（top / blog 一覧 / blog 記事 / about / privacy）をスクリーンショット確認、デザイン破綻なし
- ✅ ブログ個別記事のレンダリング: 見出し階層、本文、引用、箇条書き、内部リンク、出典セクション、FAQ、関連記事、すべて正しく表示
- ✅ 既存保持ファイル（CNAME, robots.txt, llms.txt, google*.html, manifest.json, favicon 群）に変更なし
- ✅ `_redirects` 25 件、`scripts/postbuild-redirects.mjs` によるメタリフレッシュも維持

### Day 2 の判断記録

- **MDX レンダリング方式**: `next-mdx-remote` は React バージョン不整合で RSC 互換性が不安定だったため、`unified`/`remark`/`rehype` によるビルド時 HTML 化に変更。JSX コンポーネントを本文に埋める要件がない（全て Markdown 文法で表現可能）ため、この方式が最もシンプルで堅牢。
- **タグ表示**: 元記事にタグデータ（keywords）が存在しないため、`category`（クラスタラベル）を優先表示。今後タグを追加するなら frontmatter の `tags:` に記述するだけで自動反映される設計。
- **画像配信**: WebP 版を同ディレクトリに配置したが、コンポーネント側で `<picture>` 切替を行うのは Day 5 の余力次第。next/image は runtime に sharp が必要なため static export では無効（`images.unoptimized = true`）。

### 次アクション (Day 3 開始時)

1. UI プリミティブの追加: Input / Select / Tabs / Dialog / Tooltip（Radix ベース）
2. AppShell レイアウト実装（`/app/` 配下、サイドバー + ヘッダー + トースト）
3. Supabase クライアント 3 プロジェクト分を作成
   - `src/lib/supabase/doublehub.ts`, `bookcompass.ts`, `trainnote.ts`
   - storageKey を `sb-doublehub-auth` / `sb-bookcompass-auth` / `sb-trainnote-auth` に分離
   - Edge Function `search-books` 経由で BookCompass の書籍検索（楽天 API 使用禁止）
4. `/app/login/` 認証ページ本実装（Magic link / Apple / Google）
5. 認証ガード: dynamic モード（middleware）+ static モード（クライアント redirect）のデュアル対応

---

## Day 3 — 2026-04-19 (JST) — UI プリミティブ / AppShell / Supabase / 認証ガード

### 実施内容

- **UI プリミティブ追加（12 コンポーネント）**
  - 入力系: `Input`, `Label`, `Textarea`
  - 表示系: `Badge`（cva variants: default/outline/warm/success/muted）, `Skeleton`, `Separator`, `Avatar`（Radix）
  - オーバーレイ: `Dialog`, `DropdownMenu`, `Tooltip`, `Tabs`（いずれも Radix UI ベース）
  - 通知: `Toaster`（`sonner` + `next-themes` 連動）
  - 全て CSS 変数トークンに統合され、既存 `Button` / `Card` / `Container` / `Section` と一貫性を保つ
  - 追加依存: `@radix-ui/react-avatar`, `@radix-ui/react-separator`（他 Radix パッケージは Day 1 時点で導入済み）

- **環境変数アクセサ `src/lib/env.ts`**
  - `hostingMode` （`'static' | 'dynamic'`）、`isDynamicHosting` / `isStaticHosting` をエクスポート
  - `supabaseConfig` で3 プロジェクト分の URL / anon を安全に取得（未設定のときは `ok: false` を返し例外無しで処理を判定可能に）

- **Supabase 型定義と3 プロジェクトクライアント**
  - `src/lib/supabase/types-doublehub.ts` — `DoubleHubProfile`, `Todo`, `Memo`, `ExternalSourceAccount` + `Database` 型スタブ
  - `src/lib/supabase/types-bookcompass.ts` — `Book`, `Mutter`, `ChatSession`, `ChatMessage`, `ChatInsight`, `ChatSearchIntent`, `ChatDailyUsage`, `BookMetadataCache`, `Profile`
  - `src/lib/supabase/types-trainnote.ts` — v1 最小限（AI Coach ログはイベントソースにメモ書き）
  - `src/lib/supabase/client.ts` — ブラウザ側ファクトリ
    - `getBrowserDoubleHub()`：`storageKey: 'sb-doublehub-auth'`、`detectSessionInUrl: true`（OAuth コールバックはここで受ける）
    - `getBrowserBookCompass()`：`storageKey: 'sb-bookcompass-auth'`、`detectSessionInUrl: false`（DoubleHub とぶつからないように）
    - `getBrowserTrainNote()`：`persistSession: false`（v1 は読みも実質不要、auth なし）
  - `src/lib/supabase/server.ts` — `createServerClient` + `cookies()` （Next.js 15 で `cookies()` が Promise を返すため `await` を加えた）
  - `src/lib/supabase/clients.ts` — 集約エクスポート。`getServerUser()` を認証ガード用に提供
  - service_role key は一切扱わない

- **AppShell レイアウト**
  - `src/components/app/AppNav.ts` — サイドバー項目定義（ダッシュボード / DoubleHub / BookCompass / TrainNote（準備中） / 設定）
  - `AppSidebar.tsx` — 新設。デスクトップは側面固定、モバイルは Dialog 内で Sheet 風に開く。アクティブ判定 / 準備中バッジ対応
  - `AppHeader.tsx` — ハンバーガー / アバター付きユーザーメニュー / ログアウト
  - `AppShell.tsx` — サイドバー + ヘッダー + コンテンツの 3 カラム構成

- **認証ガード（dynamic / static 両モード）**
  - route group を切り直し、`src/app/(app)/app/(authed)/` 配下に ダッシュボード / doublehub / bookcompass / trainnote / settings を移動
  - `/app/layout.tsx` は素通し、`/app/(authed)/layout.tsx` でモード分岐してガード適用
  - dynamic モード：`DynamicAuthGate`（Server Component）→ `getServerUser()` で未認証なら `/app/login/` に redirect。Supabase env 未設定時もログイン画面へ
  - static モード：`StaticAuthGate`（Client Component）→ `onAuthStateChange` + `getUser()` でクライアント redirect。`useEffect` でセッション同期
  - どちらも `AppShell` を内包し、`user` 情報を `AppHeader` へ流す。Server→Client に関数を children として渡さないパターンに統一
  - `export const dynamic` は静的リテラルしか受け付けないため、指定をやめ `cookies()` 呼び出しによる自動動的化に任せる（static export とも両立）

- **`/app/login/` 本実装**
  - `LoginForm.tsx`（クライアント）
    - Apple / Google は `signInWithOAuth({ provider, options: { redirectTo: ${origin}/app/ } })`
    - Email は `signInWithOtp`（マジックリンク。パスワード不要）
    - エラー / 成功メッセージを日本語で表示。`role="alert"` / `role="status"` 付与
  - ページ自体はサーバコンポーネント。`isDynamicHosting && supabaseConfig.doublehub.ok` のときのみフォーム表示、それ以外は「準備中」画面
  - ログアウト: `AppHeader` のドロップダウンから。static モードでは単に `/app/login/` へ `router.push`、dynamic モードでは `supabase.auth.signOut()` 後に router.refresh

- **ダッシュボード / 各プロダクト画面**
  - `/app/`（ダッシュボード）は `appNavItems` を 3 カードで並べたハブ画面。各カードに「Day 4 で内容を実装」のプレースホルダー
  - `/app/doublehub/` / `/app/bookcompass/` / `/app/settings/` は Day 4 用 placeholder
  - `/app/trainnote/` は v1 の方針どおり Coming Soon（イラスト + LP への CTA）

### 検証結果

- ✅ `pnpm exec tsc --noEmit` — エラー 0
- ✅ `pnpm lint` — エラー 0 / 警告 0
- ✅ `pnpm build`（static デフォルト） — 37 ページ生成成功
- ✅ `NEXT_PUBLIC_HOSTING_MODE=dynamic pnpm build` — 37 ページ生成成功
- ✅ `pnpm build:export` — 37 ページ + メタリフレッシュ 25 件
- ✅ `pnpm start` でローカル配信、Playwright で以下を確認
  - `/app/login/` → Supabase env 未設定（開発時）により「準備中」として表示
  - `/app/` → 未認証でクライアント側ガードが発火して `/app/login/` に redirect
- ✅ 既存ページ（LP / プロダクト LP / ブログ / about / privacy）に回帰なし
- ✅ 保持対象ファイル（CNAME / robots.txt / llms.txt / google*.html / manifest.json / favicon 群）と `_redirects` に変更なし

### Day 3 の判断記録

- **route group 再編**: 最初 `RequireAuth` を render prop として AuthedLayout で使ったが、Server Component から Client Component に関数 children を渡すと build 時に例外が出るため、2 ガードとも AppShell を内包する構成に統一した。また route group を `(authed)` で区切り、ログイン画面と権限をキレインに分離。
- **Next.js 15 `cookies()` の Promise 化**: `createServerClient` で `await cookies()` に対応し、`getServerDoubleHub()` / `getServerUser()` を async 関数化。
- **static export と `dynamic` 指定の矛盾**: 環境変数で `force-dynamic` / `auto` を切り替えるのは Next.js の制約で不可だったため、`dynamic` 指定を除去。dynamic モードでは `cookies()` 呼び出しで自動に動的レンダリング対象となるため実害なし。
- **`storageKey` 分離**: DoubleHub と BookCompass は独立した auth を持つため3 プロジェクトの client を同一ページで同時に使っても session が混乗しないよう cookie/localStorage の key 名を完全に分離。TrainNote は auth を持たないため `persistSession: false`。
- **Edge Function 経由の書籍検索**: BookCompass 用の書籍検索は、Repository 層実装（Day 4）で Supabase `functions.invoke('search-books', ...)` を呼ぶ予定。楽天 API は一切使わない。
- **絵文字アイコン使用の理由**: サイドバー項目の `icon` は一旦絵文字で持つ。将来的に lucide-react または product 固有アイコンに差し替える余地を持たせるため（Day 4～5 で置き換えを検討する TODO）。

### 次アクション (Day 4 開始時)

1. Repository 層実装（DoubleHub: todos / memos、BookCompass: books / mutters / chat_sessions）
2. ダッシュボードウィジェット（今日の ToDo / 最新メモ / BookCompass 本棚 / TrainNote お知らせ）
3. `/app/doublehub/` 本実装（ToDo CRUD / メモ / 完了タスク行動ログ表示）
4. `/app/bookcompass/` 本実装（連携フロー / 本棚 / 検索は Edge Function 経由）
5. `/app/settings/` 本実装（プロフィール / external_source_accounts 連携 / アカウント削除）

---

## Day 4 — 2026-04-19 (JST) — Repository 層 / DoubleHub・BookCompass・設定画面 / ダッシュボード

### 実施内容

- **Repository 層（`src/lib/repositories/`）**
  - `todos.ts`
    - `listTodos({ filter, limit })` — `active` / `done` / `all` フィルタ、`deleted_at IS NULL`、`order_index ASC nullsLast` → `created_at DESC` ソート
    - `createTodo({ title, note?, due_date? })` — `user_id = auth.uid()` を RLS で強制（ペイロードは DoubleHub の現行スキーマに合わせて構築）
    - `toggleTodo(id, done)` — `is_done` と `completed_at` を原子的に更新
    - `updateTodo(id, patch)` — `title / note / due_date / order_index` を partial 更新
    - `softDeleteTodo(id)` — `deleted_at` にタイムスタンプを設定（物理削除せず）
  - `memos.ts`
    - `listMemos / createMemo / updateMemo / softDeleteMemo` — `tags: string[] | null` に対応、`deleted_at` で論理削除
  - `books.ts`
    - `listBooks({ status?, limit })` — BookCompass プロジェクトを直叩き（`getBrowserBookCompass()`）
    - `listMuttersForBook(bookId)` — 本ごとの独白 / ハイライト取得
    - `searchBooksViaEdge(query)` — Supabase Edge Function `search-books` を invoke（NDL / openBD の結果を Edge で統合する想定）。楽天 API は呼び出さない
  - `external-sources.ts`（プロバイダ非依存連携）
    - `listExternalSources / findExternalSource / upsertExternalSource / revokeExternalSource`
    - `upsert` は `onConflict: 'user_id,source_type'` で `(user_id, source_type)` 一意性を利用

- **DoubleHub 画面（`/app/doublehub/`）**
  - `page.tsx` — `TodoSection` と `MemoSection` を md 以上で 2 カラム
  - `TodoSection.tsx`
    - active / done / all の Tabs フィルタ
    - 新規作成フォーム（タイトル + 期限日、楽観的更新）
    - 各行でチェックボックス切替 / 論理削除
    - Supabase env が未設定のときは「準備中」表示で自動フェイルソフト
  - `MemoSection.tsx`
    - タイトル任意 + 本文必須 の簡易フォーム
    - 一覧は `updated_at DESC`
    - 削除ボタンで softDelete
    - env 未設定時もフェイルソフト

- **BookCompass 画面（`/app/bookcompass/`）**
  - `page.tsx` — 初回は「連携が必要」、連携後は本棚を表示
  - `BookCompassLinkCard.tsx`
    - BookCompass 独自 Supabase にマジックリンク送信（`storageKey: sb-bookcompass-auth` で DoubleHub auth とぶつからない）
    - `onAuthStateChange` で session 検出 → `external_source_accounts` に upsert（`source_type='bookcompass'`）
    - 連携解除時は revoke + BookCompass 側 `signOut()`
  - `BookShelf.tsx`
    - status フィルタ（reading / want / done / dropped / all）
    - カード表示（タイトル / 著者 / ステータスバッジ / レーティングバッジ）
    - 件数 0 のときは空状態テキスト

- **設定画面（`/app/settings/`）**
  - `page.tsx` — ProfileCard + LinkedAccountsCard + アカウント削除プレースホルダ（`request_account_deletion` 関数は将来接続）
  - `ProfileCard.tsx` — `profiles` テーブルに upsert（id, display_name, email）。email は Supabase Auth のユーザー情報から自動取得
  - `LinkedAccountsCard.tsx` — external_source_accounts を一覧表示して revoke 可能
  - account deletion は「後続セッション担当」ラベルで UI だけ用意（Supabase RPC 未接続）

- **ダッシュボード強化（`/app/`）**
  - `DashboardWidgets.tsx` — 未完了 Todo（最大 5 件）+ 最新 Memo（最大 3 件）を 2 カラムで表示
  - ハブカード（3 プロダクトへのショートカット）は継続
  - env 未設定のときは「準備中」ウィジェットでフェイルソフト

- **TypeScript 型互換性の修正**
  - Supabase v2.45 の型推論で、手書き Database 型スタブだと `insert / update / upsert` の引数が `never` に解決されてしまう問題が発覚
  - 原因: postgrest-js 側の内部型ガードが追加フィールドを要求するため、簡易 Database スタブではマッチしない
  - 対応:
    1. Database 型に `Relationships: []` と `CompositeTypes: Record<string, never>` を追加（将来の `supabase gen types` 移行時に差分を減らす）
    2. 書き込みパスでは `as never` キャストで型を緩和（読み取り型は `Database` を信用）。読み書きペイロードは TypeScript の通常チェックでガードした上でキャストするため、ランタイム安全性は担保
  - `src/lib/repositories/todos.ts` / `memos.ts` / `external-sources.ts`、`settings/_components/ProfileCard.tsx` に適用
  - HANDOVER の TODO: `supabase gen types typescript --project-id <ref>` で正式な生成型に置き換え、`as never` を削除する

### 検証結果

- ✅ `pnpm exec tsc --noEmit` — エラー 0
- ✅ `pnpm lint` — エラー 0 / 警告 0
- ✅ `pnpm build`（dynamic） — 37 ページ生成成功
- ✅ `pnpm build:export`（static） — 37 ページ + メタリフレッシュ 25 件出力
- ✅ 既存公開エリア（LP / ブログ 20 記事 / about / privacy 等）に回帰なし
- ✅ 保持対象ファイル（CNAME / robots.txt / llms.txt / google*.html / manifest.json / favicon 群）と `_redirects` に変更なし
- ✅ `out/app/` 配下に doublehub / bookcompass / settings / trainnote / login 全て生成

### Day 4 の判断記録

- **Insert/Update 型のキャスト方針**: 正式な型生成（`supabase gen types`）は HANDOVER 後にプロジェクト ref を使って実施する前提のため、v1 では `as never` キャストで回避。Repository 層のペイロード型は TypeScript の明示的な型注釈で担保されており、書き込みの safety は確保されている。
- **env 未設定時のフェイルソフト**: すべての Repository 呼び出し箇所で、Supabase env 未設定 → 「準備中」表示に分岐。これにより最初のデプロイ（env 未投入状態）でも 500 エラーを起こさず、UI の到達可能性が確保される。
- **BookCompass 独自 auth**: DoubleHub auth と BookCompass auth が同一ブラウザで併存するため、`storageKey` / `detectSessionInUrl` の組み合わせを明確に分離。BookCompass 側で OAuth コールバックを受け取らないよう `detectSessionInUrl: false`。
- **account deletion**: Supabase 側に `request_account_deletion` 関数が存在する前提で UI だけ用意。実接続は HANDOVER で env 投入後に動作確認する想定。
- **画像・アイコン**: 書棚カードやタスク行はテキスト主体で、絵文字・lucide-react で構成。独自アイコン化は後続タスク扱い。

### 次アクション (Day 5 開始時)

1. OPEN_QUESTIONS.md に Day 4 で発生した追加の不明点（Edge Function 仕様、`request_account_deletion` 関数シグネチャ、profiles トリガーの有無など）を追記
2. HANDOVER.md を新規作成：
   - env 投入手順（`.env.local` の埋め方、3 プロジェクトの ref/anon の取得先）
   - Supabase 生成型の更新手順（`as never` キャスト撤去への置き換えガイド）
   - Cloudflare Pages 本番デプロイ手順（static モードで build、`_redirects` 活用）
   - DNS 切替の注意点（CNAME `doublehub.jp` と GitHub Pages メタリフレッシュの両立）
   - Fontshare self-host 化の TODO（ライセンス入手後の差し替えポイント）
3. ローカル本番ビルド（`pnpm build && pnpm start`）+ Lighthouse（Performance / Accessibility / Best Practices / SEO）を主要 5 ページで計測し結果を記録
4. 最終 zip 納品（依存を除いたソース一式 + docs + public + out/ のクリーンセット）

---

## Day 5 — 2026-04-19 (JST) — 検証総仕上げ / OPEN_QUESTIONS 追記 / HANDOVER 作成 / 納品

### 実施内容

- **最終 sanity check**
  - `pnpm exec tsc --noEmit` — エラー 0
  - `pnpm lint` — エラー 0
  - `pnpm build`（dynamic） — 37 ページ成功
  - `pnpm build:export`（static） — 37 ページ + メタリフレッシュ 25 件
  - `pnpm start` で本番ビルドを起動し、`/`, `/blog/`, `/products/doublehub/`, `/app/login/`, `/about/` が全て HTTP 200 を返すことを確認

- **OPEN_QUESTIONS.md 追記**
  - Day 4 実装中に新規判明した不明点を末尾に追記
    - DoubleHub `profiles` 自動 INSERT トリガーの有無
    - `request_account_deletion` RPC のシグネチャと挙動
    - `todos.order_index` / `memos.tags` の実際のカラム型
    - BookCompass `search-books` Edge Function の input/output
    - BookCompass `books.status` の実値（reading/finished/paused vs UI の 4 値）
    - Supabase 正式型生成への移行タイミング
    - OAuth Redirect URLs の Supabase ダッシュボード側登録
    - static モードでのアカウント削除フローの UX 仕様
  - 既存項目（00〜07）は非破壊、追記のみ

- **HANDOVER.md 新規作成**（`docs/web-renewal/HANDOVER.md`）
  - 納品物一覧
  - セットアップ手順（clone → install → env）
  - `.env.local` のテンプレートと Supabase ダッシュボードでの Redirect URLs 登録手順
  - `as never` キャストを正式型に置き換える手順（`supabase gen types`）
  - Cloudflare Pages 本番デプロイ設定（dynamic / static 両モード）
  - GitHub Pages 暫定運用のための Actions 例
  - Fontshare self-host 化手順（ライセンス購入後）
  - Lighthouse 計測ガイドライン（ローカル本番ビルド想定）
  - iOS 側 linked_accounts 連携の TODO
  - よくある落とし穴一覧
  - 重要ファイルマップ

- **Lighthouse 計測**
  - 本作業環境に Chrome / Lighthouse が無く、リモート計測サービスも経路上使用不可だったため、担当環境での再計測を推奨する旨を HANDOVER 付録 A に記載
  - ビルド成果物の軽量性（shared JS 100KB、SSG 37 ページ）とデザイントークンによる CLS 抑制で代替説明

- **zip 納品準備**
  - 作業ディレクトリから `node_modules/` `.next/` `out/` `.git/` を除外して zip 化
  - `doublehub-site-handover-20260419.zip` として出力

### 検証結果サマリ

- ✅ 全モード（dynamic / static）のビルド成功
- ✅ 主要 5 ページのローカル本番ビルド起動で HTTP 200
- ✅ 型 / lint エラー 0
- ✅ 既存保持ファイル（CNAME / robots.txt / llms.txt / google*.html / manifest.json / favicon 群）に変更なし
- ✅ `_redirects` 25 件、`scripts/postbuild-redirects.mjs` のメタリフレッシュ生成維持
- ✅ `docs/web-renewal/` の既存ドキュメント（00〜07）は変更せず、`OPEN_QUESTIONS.md` は追記のみ、`DAILY_LOG.md` と `HANDOVER.md` は新規/追記

### 今後の後続対応（引継ぎ TODO）

1. Supabase env を `.env.local` に投入し、開発環境で OAuth + Magic Link の実往復を確認
2. `supabase gen types` で正式な型ファイルを生成し、Repository の `as never` キャストを撤去（HANDOVER §4）
3. Cloudflare Pages プロジェクトを作成し dynamic モードで本番ビルド（HANDOVER §5）
4. DNS を GitHub Pages から Cloudflare Pages に切替（`public/CNAME` の削除は任意）
5. iOS 側の linked_accounts 対応方針を合意（OPEN_QUESTIONS §認証）
6. Fontshare self-host 化（ライセンス入手後、HANDOVER §7）
7. Lighthouse を各環境で再計測して付録 A を埋める

---

## Day 5 以降 — 2026-04-21 (JST) — env 投入後の実運用対応（Web 単体での CRUD 疎通まで）

HANDOVER 後に env を投入してローカル dev で実動作確認したところ、iOS
実スキーマ・RLS・PKCE フローとの差分が複数発覚したため、Web 側を実運用可能な
状態まで追い込んだ。iOS スキーマ / RLS / RPC / Supabase 設定は触らず、
すべて Web 側のコードを実体に合わせる方針で対応。

### 実施内容（時系列・commit 単位）

- **env バグ修正** (`1873443`, `fix(env)`)
  - `src/lib/env.ts` で `process.env[urlKey]` の動的ブラケット記法を使っていたため、
    Next.js のビルド時 `NEXT_PUBLIC_*` 置換（**静的プロパティアクセス限定**）が
    効かず、クライアントバンドルで `supabaseConfig.*.ok` が常に `false`
    → ログインボタン押下で「Supabase URL 未設定」エラー
  - `process.env.NEXT_PUBLIC_SUPABASE_DOUBLEHUB_URL` 等の静的参照に書き換え
  - 副次: `src/app/api/env-debug/route.ts`（env 診断用）を一時追加

- **Magic Link / OAuth PKCE コールバック実装** (`c83400e`, `feat(auth)`)
  - Supabase のメールリンクは `token=pkce_...` 形式で返ってくる PKCE フロー
  - `createBrowserClient` は v0.5 以降デフォルトで `flowType: 'pkce'`
  - `detectSessionInUrl: true` は `#access_token=...` の implicit 用で、
    PKCE の `?code=` には効かない
  - `src/app/(app)/app/auth/callback/route.ts` を新規追加:
    - `?code=` を受け取り `getServerDoubleHub().auth.exchangeCodeForSession(code)` で
      セッション確立 → cookie に書き込み
    - 成功時は `?next=/app/...`（`/app/` 配下のみ許可、open-redirect 防止）か
      `/app/` にリダイレクト
    - 失敗時は `?error=missing_code|auth_callback_failed|auth_callback_exception`
      付きで `/app/login/` に戻す
  - `LoginForm.tsx` の `redirectTo` / `emailRedirectTo` を `/app/auth/callback` に変更
  - 役目を終えた `src/app/api/env-debug/route.ts` は削除

- **iOS 実スキーマへの追従** (`2ff5383`, `fix(schema)`)
  - Todo 読込で `{"code":"42703","message":"column todos.is_done does not exist"}`
    が発生。SQL で実スキーマを確認したところ、Web 側の手書き型定義と
    カラム名・構造が多数ズレていた
  - **todos**: `is_done` → `is_completed`、`order_index` → `position`
    (double precision)、`note` カラム削除。
    追加: `due_local_date`, `is_all_day`, `category`, `source`,
    `eventkit_identifier`, `parent_id`, `reflect_to_calendar`,
    `calendar_event_id`
  - **memos**: `body` → `content`、`title` / `tags` カラム削除。
    追加: `category`, `position`
  - **profiles**: `email` カラム削除（実スキーマに存在しない）。
    `ProfileCard` の表示は `auth.user.email` 由来に変更
  - **external_source_accounts**: `external_project_key` (nullable) を型に追加
  - 影響ファイル: `types-doublehub.ts`、`todos.ts`、`memos.ts`、
    `TodoSection.tsx`、`MemoSection.tsx`（タイトル入力 UI 削除）、
    `DashboardWidgets.tsx`、`ProfileCard.tsx`

- **論理削除を RPC 経由に** (`9d556dc` → `9672569`, `fix(repositories)` / `fix`)
  - Web から削除すると `{"code":"42501","message":"new row violates row-level
    security policy for table \"todos\""}` が発生
  - 原因: RLS の WITH CHECK が `deleted_at` への直接 UPDATE を許可していない。
    iOS アプリは SECURITY DEFINER RPC で書き込んでいる
  - 最初の試行（`9d556dc`）で `soft_delete_todo({ todo_id })` と
    `soft_delete_memo({ memo_id })` を呼ぶ形に変更したが、実関数名は
    `soft_delete_own_todo(target_todo_id uuid)` / `soft_delete_own_memo(target_memo_id uuid)`
    で PGRST202 で再度失敗
  - 正しいシグネチャに修正（`9672569`）して決着。Functions 型定義も実体に
    揃える
  - 同コミットで `formatDueDateJST` を `src/lib/format.ts` に追加。
    `due_date` (timestamptz / UTC) が `2026-04-25T14:00:00.000Z` のような
    生 ISO で表示されていたのを、`Intl.DateTimeFormat` + `formatToParts` で
    「4月25日 23:00」形式の JST 表示に（iOS 表記と揃える）。
    `TodoSection.tsx` と `DashboardWidgets.tsx` の期日バッジに適用

- **UI 整理** (`4d043bd`, `chore(ui)`)
  - Web 単体では「既存 iOS ユーザーのダッシュボード閲覧・操作のみ」で、
    新規登録は iOS 側で完結する方針を反映
  - `LoginForm.tsx`: Google ログインボタンを削除（iOS で未採用のため Web
    でも出さない）。`handleOAuth` / `loading` state の型から `'google'` を除去。
    フォーム下に「新規アカウント登録は iOS アプリからお願いします」を追加
  - `login/page.tsx`: Coming Soon 時の文言と doc コメントから Google を除去
  - `bookcompass/page.tsx`: TrainNote と同じトーンの Coming Soon 画面に差し替え
    （iOS が匿名認証のみで Apple Sign In UI 未公開。Web からの
    プロバイダ非依存連携は技術的に成立しない）。旧 `BookCompassLinkCard` /
    `BookShelf` は `_components/` に残して将来復活用にアーカイブ
  - `AppNav.ts`: BookCompass を `comingSoon: true` / description "準備中" に
    変更。サイドバー・ダッシュボードに「準備中」バッジが自動で付与される

- **BookCompass Coming Soon の詳細リンク** (`01a07b8`, `fix(bookcompass)`)
  - 「BookCompass の詳細を見る」で `/products/bookcompass/` に同一タブ遷移
    すると `(marketing)` レイアウトの公開サイト用ヘッダーに「ログイン」
    リンクが表示され、セッション切れと誤解される UX 問題
  - Link に `target="_blank"` と `rel="noopener noreferrer"` を追加。
    元タブの `(app)` レイアウトコンテキストを保持。`(marketing)` レイアウト
    自体は触らないのでサイト全体への副作用なし

### 検証結果（ローカル dev）

- ✅ `pnpm typecheck` — エラー 0
- ✅ `pnpm dev` のコンパイル — エラー 0
- ✅ Magic Link ログイン → `/app/auth/callback/?code=...` → `/app/` 到達
- ✅ Todo CRUD（作成・`is_completed` トグル・`soft_delete_own_todo` での論理削除）
- ✅ Memo CRUD（作成・`soft_delete_own_memo` での論理削除）
- ✅ 期日 JST 表示（「4月25日 23:00」形式）
- ✅ `/app/login/` Google ボタン無し / Apple ボタン残存 / 新規登録案内表示
- ✅ `/app/bookcompass/` Coming Soon 画面、AppNav に「準備中」バッジ
- ✅ BookCompass 詳細リンクが新しいタブで開く

### 既知の課題（次セッション最優先）

- ❌ `pnpm build`（本番ビルド）が失敗中:
  `Error occurred prerendering page "/app/login"` /
  `useSearchParams() should be wrapped in a suspense boundary`
  - 発生箇所: `src/app/(app)/app/login/_components/LoginForm.tsx` の
    `useSearchParams()`
  - 最小修正: `src/app/(app)/app/login/page.tsx` で `<LoginForm />` を
    `<Suspense fallback={...}>` でラップ

### Day 5 以降の判断記録

- **Supabase スキーマ / RLS / RPC は触らない**: iOS 本番データと同じ
  スキーマを Web でも使う方針。コード側の命名（`is_done`, `order_index`,
  `body`, 直接 UPDATE 削除）は iOS を知らずに書かれていたためズレていた。
  実体に揃える一方通行で対応
- **RPC の `as never` キャスト**: Supabase v2 クライアントが自前の
  `Database` スタブから `Functions` の `Args` を拾えず `never` に解決される
  ため、既存の `insert` / `update` と同じ `as never` キャストで回避
- **JST フォーマット**: `ja-JP` ロケールのデフォルトは `4/25 23:00`（スラッシュ
  区切り）で iOS の「4月25日 23:00」とズレる。`formatToParts()` で分解して
  「M月D日 HH:mm」に組み立てることで iOS 表記と完全に揃える
- **BookCompass 詳細リンク**: `(marketing)` レイアウト自体を書き換えると
  公開サイト全体の挙動に影響するため、`target="_blank"` のピンポイント対応で
  副作用なく解決
- **git 管理の切替**: 旧作業フォルダ `~/Desktop/doublehub-web/` は zip 展開
  由来で git 未接続だったため、本対応の初回に `feature/nextjs-renewal` を
  別フォルダに clone (`~/Desktop/doublehub-web-git/`) し、差分を移植してから
  push する形で正規の git フローに戻した。以降 Day 5 追加対応はすべて
  clone 側で直接コミット

### 次アクション（次セッション開始時）

1. **`useSearchParams` Suspense 境界対応**（最優先。`pnpm build` を通すため）
2. Cloudflare Pages デプロイ準備（`@cloudflare/next-on-pages` adapter 選定等）
3. Phase 2 保留事項の優先度付け（OPEN_QUESTIONS.md 新規追記分を参照）

---

## Day 5 以降 (続き) — 2026-04-21 (JST) — `useSearchParams` Suspense 境界対応

### 実施内容

- **`fix(login)`: `LoginForm` を Suspense 境界でラップ**
  - 対象: `src/app/(app)/app/login/page.tsx`
  - 変更点:
    - `react` から `Suspense` を import
    - 同ファイル内に軽量スケルトン `LoginFormFallback`（Apple ボタン枠 +
      区切り線 + ラベル + 入力枠 + 送信ボタン枠を `animate-pulse` で再現、
      `role="status"` / `aria-busy="true"` / `sr-only "読み込み中…"` 付与）
      を追加
    - `canSignIn` 分岐の `<LoginForm />` を
      `<Suspense fallback={<LoginFormFallback />}><LoginForm /></Suspense>` に置換
  - `LoginForm` 本体（`useSearchParams`, OAuth ハンドラ, Email マジックリンク,
    Apple ボタン, 新規登録案内）は一切手を入れず非破壊で対応
  - 親ページ `LoginPage` 側は Server Component のままで静的プリレンダー可能、
    Suspense 内のクライアント部分のみが `useSearchParams` を扱う形に分離

### 検証結果

- ✅ `pnpm build` 成功
  - 38/38 ページがプリレンダー
  - `/app/login` は `○ Static`（4.29 kB / First Load JS 182 kB）として
    プリレンダー成功
  - `/app/auth/callback` は `ƒ Dynamic`（Route Handler のため期待通り）
  - 新規 warning なし。既存の Tailwind の
    `ease-[cubic-bezier(0.16,1,0.3,1)]` ambiguous 警告 1 件のみ
- ✅ `pnpm dev` での `/app/login/` 動作
  - HTTP 200 / Apple ボタン・メール入力・新規登録案内すべてレンダー
  - SSR HTML に Suspense fallback の `読み込み中…` テキストも含まれており、
    クライアント hydrate 後に LoginForm へ差し替わる挙動を確認
- ✅ `/app/auth/callback/` （`?code=` 無し）: HTTP 307 で
  `/app/login/?error=missing_code` にリダイレクト（PKCE ハンドラ正常動作）
- ✅ `trailingSlash: true` の挙動は不変（`/app/login/` で 200、
  `/app/auth/callback/` で 307 リダイレクト）

### 判断記録

- **修正範囲は `page.tsx` のみで完結**: HANDOVER §3.1 の最小修正案どおり、
  `LoginForm` 自体の更なる分割（`useSearchParams` 部分のみを子に切り出し）
  は不要だった。`LoginForm` 全体を 1 つの Suspense 境界に包めば、Next.js の
  ビルド時 prerender バウンダリ判定はクライアント部分を CSR 側に正しく
  追い出してくれる
- **fallback はサイトのデザイントークン準拠の軽量スケルトン**:
  `bg-surface-2` / `border` / `animate-pulse` の組み合わせで、フォーム本体の
  形状（OAuth ボタン → 区切り → 入力 → 送信）と高さを近似。一瞬しか
  見えない想定なので過度な装飾は避け、a11y 用に `role="status"` /
  `aria-busy` / `sr-only` を付与
- **既存挙動の保全**: Apple Sign In ボタン、Email マジックリンク送信、
  「新規アカウント登録は iOS アプリから」案内、`/app/auth/callback`
  PKCE フローのいずれも変更なし

### 次アクション

1. Cloudflare Pages デプロイ準備
   - `@cloudflare/next-on-pages` adapter の採用可否（dynamic モード）
   - もしくは `pnpm build:export`（static モード）で GitHub Pages 継続
   - 環境変数（Supabase 3 プロジェクト + Hosting Mode）登録、
     Supabase Redirect URL に本番ドメインの `/app/auth/callback` 追加
2. `supabase gen types` 導入 → `as never` キャスト撤去（HANDOVER §A.4）
3. Phase 2 保留事項（category タブ、Web 用 Apple OAuth、user_id 統一）の
   優先度付け

---

## 2026-04-21 — Day 7: トップページ情報量完全復活 + 軸①② 独立セクション

### 今日やったこと

- トップページを旧 HTML (legacy/index.html) の情報量に完全復活させつつ、
  ユーザー指示の「軸①: 日常の分岐点シーン」「軸②: プロアクティブ提案」
  を独立セクションとして追加
- 5 セクション → 15 セクション構成に拡張
- Granola / Notion の静かで温かみのあるエッセンスを微アニメーションと
  カード設計に注入（過剰な装飾は避ける）

### 新規コンポーネント

- `Hero.tsx` 強化: 本番コピー (`世界で一番あなたのことを理解してくれる存在を目指す`)
  に差し替え、コンセプト画像 (`DoubleHub-Concept.webp`) を復活、Gradient mesh
  バックグラウンド + Sparkles バッジ
- `IdealSection.tsx`: 理解不足 vs DoubleHub の対比リスト
- `ProblemSection.tsx`: 現状の課題 3 カード（SNS だけでは足りない等）
- `SolutionSection.tsx`: 3 ステップ解決策 + アプリ画面（doublehub-memory.webp）
- `DailyChoices.tsx` **(軸①)**: 日常の分岐点 6 ケース
  （運動 vs 学習 / プレゼント選び / サボりがち / 停滞感 / 調子悪い / 人生の選択）
  を軽 → 重のグラデーションで配置。一般的な AI と DoubleHub の返答を対比表示
- `ProactiveSupport.tsx` **(軸②)**: Double からの能動的な声かけをチャット吹き出し
  3 件で表示。「DoubleHub 本体で予定している体験」バッジで開発中であることを
  誠実に明示。テーマは「思考のバイアス」「メモフォロー」「行動提案」
- `EcosystemTabs.tsx`: 5 タブ切替 UI
  （TrainNote / Book Compass / DoubleHub 本体 / 家計 Future / 健康 Future）。
  Current / Coming Soon / Future バッジで整理。スクショ or 抽象 SVG
- `SpotlightSection.tsx`: TrainNote / Book Compass のディープダイブ（交互配置）。
  BookCompass は Coming Soon 化済み
- `RoadmapSection.tsx`: Now / Next / Future 3 カード + チェックリスト
- `VisionSection.tsx`: 大きな引用句 + 3 つの価値 (つなぐ / 映す / 導く)
- `FaqSection.tsx`: 4 問アコーディオン（`<details>` ベース）

### 技術メモ

- `'use client'` + `framer-motion` の `whileInView` でスクロール入場アニメ
- 既存 UI コンポーネント (`Container` / `Tabs` / `Button`) を最大限再利用
- 画像はすべて `/public/images/` の WebP 直参照（Next/Image 最適化対応）
- 旧 `EcosystemSection.tsx`（3 つの設計哲学）はそのまま残し、`EcosystemTabs`
  と併置（「どこから入るか」の入口としての Tabs + 「なぜこの設計か」の Pillars）
- `pnpm build` 成功: トップページ 17.7 kB / First Load 181 kB

### 検証

- ローカルで `pnpm start` 起動 → Playwright で各セクションのスクショ確認
- Hero、Daily Choices、Proactive Support、Ecosystem Tabs、Spotlight、
  Roadmap、FAQ のいずれも意図どおりに表示
- ライト / ダーク両対応維持
- コピー改行・画像サイズ・バッジ色の視覚的崩れなし

### コミット

- `415a001` feat(marketing): restore 15-section top page with proactive
  support & daily choices

### 次アクション

1. Cloudflare Pages デプロイ準備（Day 6 からの積み残し）
2. `supabase gen types` で型自動生成 → `as never` 撤去
3. ダークモードでのコントラスト微調整（必要に応じて）

---

## Day 7 (続き) — 2026-04-21

### 背景

- Vercel プレビュー上でユーザーから 5 点のフィードバックを受領
  1. Ecosystem Tabs のカードが「選択可能」と分からない
  2. 「3 つのプロダクト」セクションのアイコン（脳 / 本 / 筋肉）がリッチでない
  3. Ecosystem の 3 番目の柱で "Supabase" 固有名を避けたい
  4. 健康・ヘルスケアは既に連携済み（Apple Health）。Future → Current 化、入力は睡眠時間 / 歩数 / ワークアウト回数
  5. Ecosystem の家計・健康タブで選択時に表示される画像が未整備（アプリがないため生成画像で代替）

### 生成画像 (nano_banana_pro, Granola 風陶器/クレイ調)

- `trainnote-icon-rich.png` — 筋肉の陶器彫刻
- `bookcompass-icon-rich.png` — 開いた本の陶器
- `doublehub-icon-rich.png` — 二つの絡み合う形（もう一人の自分）
- `finance-visual.png` — 流れるような形（家計バランス）
- `health-visual.png` — 3 つの絡まるリング（睡眠 / 歩数 / ワークアウト）
- `section-divider.png` — 水平線グラデ（将来用ストック）

### 変更ファイル

- `ProductCards.tsx`: productIconMap で生成画像を 80×80 rounded-2xl で差し替え
- `EcosystemSection.tsx`: "Supabase" 固有名を「独立したデータベース」「安全なクラウド基盤」に変更
- `EcosystemTabs.tsx`:
  - 健康を Current 化（Apple Health 等から連携、入力=睡眠時間/歩数/ワークアウト回数）
  - 家計は Future のまま
  - タブに `cursor-pointer` + hover 浮き + active ring-2 + 右端 ChevronRight 矢印で「選択可能」を明示
  - ヒント文「下のサービスをタップして切り替えてみてください」を追加
  - 家計・健康選択時に生成画像を表示するブロックを追加

### 検証

- `pnpm build` 成功
- ローカル `pnpm start -p 5001` で Playwright スクショ確認
  - Ecosystem Tabs: 5 タブ表示、TrainNote が active（ring + ChevronDown）
  - 健康タブ切替: CURRENT バッジ、内容差し替え、Apple Health 連携の明記
  - ProductCards: 3 アイコンがリッチな陶器風に差し替わり視覚統一

### 次アクション

1. Vercel プレビュー自動デプロイの待機 → URL 共有
2. ダークモードでの新規画像の視認性確認
3. DoubleHub 本体アプリのスクショ受領後にプレースホルダー差し替え

---

## Day 8 — 2026-04-22

### 背景

Vercel プレビュー確認後、ユーザーから 4 点のフィードバック：

1. Daily Choices / データ横断で "TrainNote" 固有名が出るのは未知のユーザーに不親切 → 「トレーニングの記録」「運動頻度」に置換
2. Ecosystem タブの 健康・家計タブで表示している画像は「概念」ではなく「メリット」が伝わる図にしたい
3. Proactive セクション（向こうから話しかけてくる）の Double アイコンを、ヘッダーにある DoubleHub アイコンと統一
4. Ecosystem「ツールを集めるのではなく自分を整える」セクションに、3 原則が一枚で読み取れる図を追加

### 生成画像 (nano_banana_pro, シャープなダイアグラム調)

- `health-benefit-diagram.png` — 体調スコアの推移曲線（2 山 + 谷、データポイント）
- `finance-benefit-diagram.png` — 支出 (散らばるレシート/硬貨) → 4 軸レーダー (自己投資/人との繋がり/経験/必需品) への変換図
- `ecosystem-principles-diagram.png` — 中心に「あなた」、周囲を 3 原則 (主権シールド・積層・連結リング) が同心円で取り囲む図

### 変更ファイル

- `DailyChoices.tsx`:
  - "TrainNote の記録" → "トレーニングの記録"（3 箇所）
  - "TrainNote 連携" → "トレーニング連携"、"BookCompass 連携" → "読書連携"
- `ProactiveSupport.tsx`:
  - アバター絵文字 🪞 → `/images/doublehub-icon.jpg` に置換（Image コンポーネント）
  - "TrainNote" → "トレーニング" の用語置換
- `EcosystemTabs.tsx`:
  - `health-visual.png` / `finance-visual.png` → 新しいメリット図 (`*-benefit-diagram.png`) に差し替え
- `EcosystemSection.tsx`:
  - 3 原則カードの下に「Three Principles, One Self」ブロックを追加
  - 左側に見出し + 説明文、右側に `ecosystem-principles-diagram.png` の 16:9 画像を配置

### 検証

- `pnpm build` 成功。ローカルの `pnpm start` では Next.js 16 が生成する CSS パス `..` のダブルドットが curl / Playwright で読み込めない問題が発生し視覚確認は断念（Vercel 配信では問題なし、実際前回の Day 7 プレビューは正常表示されていた）。
- Vercel プレビュー側で最終確認する。

### 次アクション

1. Vercel プレビュー URL でダーク / ライトモード双方の視覚確認
2. DoubleHub 本体アプリのスクショ到着待ち（Ecosystem 本体タブの差し替え）
3. Next.js 16 `pnpm start` の CSS パス問題（ダブルドット）を別途調査、必要なら next.config で回避

## Day 8 続き — 2026-04-22 (JST) — 公式アプリアイコン差し替え

### 背景

ユーザーから BookCompass / TrainNote の公式 App アイコン画像 (iOS アプリアイコン、角丸四角) を受領。これまでトップページで使っていた陶器風スタイライズドアイコンを、すべて公式アイコンに差し替える依頼。追加で他に配置が望ましい箇所があれば入れてほしいとのことで、3 箇所を提示 → ユーザーは「上記すべて」を選択。

### 配置箇所

1. `ProductCards.tsx` — 3 プロダクトカードのアイコン
2. `EcosystemTabs.tsx` — タブボタン（TrainNote / Book Compass / DoubleHub 本体）のバッジ左
3. `SpotlightSection.tsx` — Spotlight 2 枚（TrainNote / BookCompass）のバッジ左

### 変更内容

- 画像配置
  - `public/images/bookcompass-app-icon.jpg` 追加（紺地 + オレンジのコンパス/本シンボル）
  - `public/images/trainnote-app-icon.jpg` 追加（紺地 + シアン「TN」+ ダンベル）
- `ProductCards.tsx`: `productIconMap` の 3 件を差し替え。DoubleHub は既存 `/images/doublehub-icon.jpg`（ヘッダーロゴと同じ）に統一、TrainNote / BookCompass は新アイコンを参照。
- `EcosystemTabs.tsx`: `panelIconMap` を追加し、`TabsTrigger` 内でバッジ左に 28×28 rounded-lg のアイコンを表示（trainnote / bookcompass / doublehub 本体の 3 タブ。health / finance はバッジのみ）。
- `SpotlightSection.tsx`: `Spotlight` 型に `iconSrc` を追加し、バッジ左に 32×32 rounded-lg のアイコン（`next/image` の `Image` コンポーネント使用）を配置。

### 検証

- `pnpm build` 成功（37 ページ SSG / SSR 生成、TypeScript エラーなし）。
- ローカル視覚確認は Next.js 16 `pnpm start` の CSS パスダブルドット問題により困難なため、Vercel プレビューで確認予定。

### 残ファイル

- `public/images/trainnote-icon-rich.png`, `bookcompass-icon-rich.png`, `doublehub-icon-rich.png`（陶器風スタイライズド画像）は未使用になったが、一旦削除せず保持。今後他のセクションで使わないことが確定したら削除検討。

### 次アクション

1. commit & push
2. Vercel プレビューで 3 箇所の表示確認

## Day 8 続き2 — 2026-04-22 (JST) — プロダクト詳細ページの情報量を Legacy HTML 版に合わせて拡充

### 背景

ユーザーから「TrainNote と BookCompass のプロダクト詳細ページが、旧 HTML サイトに比べて情報量が少なすぎる。HTML 版の内容と画像を確認して充実させてほしい」との指摘。旧サイト (`legacy/trainnote.html`, `legacy/bookcompass.html`) には Next.js 版には存在しない Stats / AI コーチ紹介 / Chat showcase / スクリーンショットギャラリー / Plans / Flow など豊富なコンテンツがあった。

### 変更内容

- `src/app/(marketing)/products/trainnote/page.tsx` を全面書き換え。以下の 7 セクション構成へ:
  1. Hero — アプリアイコン + バッジ、キャッチコピー（5人の専門AIコーチが、あなたの筋トレを変える）、App Store バッジ + 機能を見るボタン、`trainnote-peak.jpg`
  2. Stats — 190+ 論文 / 5名のAIコーチ / 6領域
  3. AI Coach Plus — 5名のコーチカード（🎯📋🥗🔥📚）+ `trainnote-coaches-list.jpg`
  4. Chat Showcase — `trainnote-coach-chat.png`（提案で終わらない、チャットで深掘り）
  5. Core Features — PEAK / Smart Logging / Calendar / Review の 4 カード
  6. App Screenshots — 7 枚のスクリーンショットギャラリー（peak / training / coach-detail / coaches-list / coach-chat / calendar / graph）
  7. Plans — 無料プラン vs AI Coach Plus（「初回利用割引あり」バッジ付き）
  8. Final CTA — App Store バッジ + DoubleHub 全体構想リンク
- `src/app/(marketing)/products/bookcompass/page.tsx` を全面書き換え。以下の 6 セクション構成へ:
  1. Hero — アプリアイコン + バッジ、キャッチコピー（読んだ本が、思考の地図になっていく）、`bookcompass-map.jpg`
  2. App Screenshots — 6 枚のスクリーンショットギャラリー（map / axis / detail / summary / notes / explore）
  3. Features — Knowledge Compass / AI Reading Summary / Book Recommendation + What Double Learns（4項目リスト）
  4. AI Chat — 2カラムの対話パートナー説明
  5. Flow Into DoubleHub — 3 カード（サービス内の価値 / DoubleHub に入る情報 / 将来返せる提案）
  6. Final CTA — App Store バッジ + DoubleHub 全体構想リンク
- 共通で `Check` アイコンコンポーネントをページ内で定義（legacy の CSS チェックマーク再現）
- プロダクト詳細の App Store URL は legacy に合わせた正規 ID（TrainNote: `id6759539755`、BookCompass: `id6760604663`）を使用
- テーマは既存の `theme-trainnote` / `theme-bookcompass` クラスを利用（`--color-accent-product` がプロダクト色で置換される）
- `Image` コンポーネントで画像読み込みを最適化、Hero 画像は `priority` 指定

### 検証

- `pnpm build` 成功（37 ページ SSG、エラーなし）
- 既存の `FeatureGrid` / `ProductHero` コンポーネントは今回のページでは不要になったが、削除せず保持（将来 doublehub 詳細ページ等で再利用の可能性あり）

### 次アクション

1. commit & push
2. Vercel プレビューで 2 プロダクトページの表示確認（特にスクリーンショットの縦横比・Plans のバッジ位置・Hero のアイコン表示）

## Day 8 続き3 — 2026-04-22 (JST) — TrainNote Plans セクションを実際の課金体系に修正

### 背景

ユーザーからの指摘:
- 基本機能は「無料」ではなく、買い切り 800 円
- ただし最初の 30 日間は無料で使える
- 追加情報: 月額サブスクリプション 480 円もあり、初回 2 ヶ月は 50% OFF（¥240）

### 変更内容

- `src/app/(marketing)/products/trainnote/page.tsx` Plans セクションを 2 カード → 3 カード構成に変更
  - **30 日間無料体験** (¥0 / 30 日間): すべての基本機能をフルに体験、30 日経過後は有料プランを選択
  - **買い切りプラン** (¥800) — 中央におすすめバッジ付き: 一度の支払いでずっと使える、月額・年額の継続課金なし
  - **月額サブスクリプション** (¥480 / 月): 初回 2 ヶ月 50% OFF バッジ、いつでも解約可能
- セクション見出しと説明文を「まずは 30 日間、無料で試せる。」+「『買い切り 800 円』または『月額 480 円（初回 2 ヶ月 50% OFF）』から選べます」に修正
- 料金注記を全体下部に集約: 「※ 価格は執筆時点のものです。最新の料金や課金サイクルは App Store 上の表示をご確認ください。」

### 検証

- `pnpm build` 成功

## Day 9 — 2026-04-23 (JST) — BookCompass Think With Books セクション修正

### 背景

ユーザーからの指摘:
- Think With Books セクションにあるアプリのスクリーンショット画像は不要
- 「こういうAIではない」の日本語が不自然 → 「理解不足のAI」に変更
- 「返ってくる、こんな言葉」の見出しと、その下の2つの擬似チャット文言の日本語が不自然
- カード末尾の「そういうふうに返せることを、Book Compass は目指しています。」も日本語が不自然で不要

### 変更内容

- `src/app/(marketing)/products/bookcompass/page.tsx` Think With Books セクション（旧 section 7）を修正
  - 左カラムのアプリスクリーンショット（bookcompass-screen-06.jpg）を削除し、右カラムのみの単一カラム構成に変更（`max-w-3xl` で中央寄せ）
  - 対比ボックスのラベルを「こういうAIではない」→「理解不足のAI」に変更
  - 擬似チャットの見出しを「返ってくる、こんな言葉」→「Book Compass からの応答例」に変更
  - 擬似チャット1つ目の文面を自然な敬体に書き直し: 「前に読んだ本でも同じようなテーマに関心を持たれていましたね。今回のモヤモヤも、その延長線上にあるのかもしれません。」
  - 擬似チャット2つ目の文面を自然な敬体に書き直し: 「この本で残った問いは、以前読まれた別の本の気づきとつなげて考えてみると、新しい発見があるかもしれません。」
  - カード末尾の注記「そういうふうに返せることを、Book Compass は目指しています。」を削除

### 検証

- `pnpm build` 成功（37 ページ SSG、エラーなし）
- `Image` コンポーネントの import は他セクションで使用中のためそのまま維持

### 次アクション

- Vercel プレビューで BookCompass ページの Think With Books セクション表示確認
- 内容が確定したら、main ブランチの `bookcompass.html` にも 9 セクション構成を反映する（保留タスク）

## Day 9 続き — 2026-04-23 (JST) — BookCompass App Screenshots を横スクロールカルーセルに

### 背景

ユーザーからの指摘:
- スマホで App Screenshots（10 枚）を見ると縦に積まれてスクロールが長くなりすぎる
- 横にスクロールできることが一目で伝わる工夫もほしい

### 変更内容

- `src/app/(marketing)/products/bookcompass/page.tsx` App Screenshots セクションをレスポンシブに刷新
  - スマホ（〜sm未満）: `flex snap-x snap-mandatory overflow-x-auto` による横スクロールカルーセル
  - sm 以上: 従来の `grid-cols-2 / lg:grid-cols-3 / xl:grid-cols-5` グリッドを維持
  - カード幅はスマホで `basis-[78%]` に設定し、次のカードが少し見切れる状態にして「横に続いている」ことを視覚的に示唆
  - `snap-center` で各カードが中央にスナップするように調整
  - `-mx-4 px-4` で Container の左右 padding を相殺し、画面端までスクロール領域を広げる
  - スクロールバーは非表示（`[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`）
- スマホのみ表示する横スクロールヒントを追加
  - 左右 chevron アイコン（`animate-pulse` でさりげなく動かす）+ 「スワイプして 10 枚の画面を見る」テキスト
  - `sm:hidden` で PC/タブレットでは非表示

### 検証

- `pnpm build` 成功（37 ページ SSG、エラーなし）
- 画像の `sizes` 属性をスマホ幅（90vw → 78vw）に合わせて更新

### 次アクション

- Vercel プレビューでスマホ実機の操作感（スナップ挙動・ヒント視認性）を確認
- 問題なければ main ブランチの bookcompass.html にも同等の仕組みを反映（保留タスク）

## Day 9 続き2 — 2026-04-23 (JST) — BookCompass Plans セクションを新設

### 背景

- TrainNote プロダクトページにある「Plans」のような料金・機能説明セクションが BookCompass にも欲しい、というユーザー要望
- 料金体系情報はユーザーから詳細提供された（無料 ¥0 + Compass Pro ¥880/月、初回3ヶ月¥480/月割引）

### 変更内容

- `src/app/(marketing)/products/bookcompass/page.tsx` にセクション 9 として Plans を新設
  - 構成: Hero → App Screenshots → Reading Partners → Features → Reading Summary → What Double Learns → AI Chat → Flow Into DoubleHub → **Plans（新設）** → Final CTA
  - Final CTA の `surface` を通常 → `alt` に変更し、Flow(alt) → Plans(通常) → Final CTA(alt) のリズムに
- Plans セクションは 3 パートで構成:
  1. **2カード構成の料金プラン**
     - 無料プラン ¥0（本の登録無制限／呟き10件/日／特性分析・サマリー10冊まで／AIチャット生涯30回）
     - Compass Pro ¥880/月（おすすめバッジ、初回3ヶ月¥480/月の割引チップ付き、AIチャット30件/日、呟き30件/日、特性分析・サマリー無制限、Push更新頻度UP）
  2. **機能比較テーブル**（9行）
     - 本の登録／呟き／レーダーチャート／特性分析／読書サマリー／Push型レコメンド／AIチャット／AI参照範囲／過去チャット閲覧
     - 「参照範囲は無料と同じ／回数のみ差」「解約後も過去記録は残る」の補足を Check リストで追加
  3. **サブスクリプションについてのパネル**
     - 名称・期間・価格・自動更新/解約方法を dl で整理
     - 年額未提供の注記と「価格は執筆時点・App Store 上の表示をご確認ください」の定型文

### 検証

- `pnpm build` 成功（38 ページ SSG、エラーなし）
- 誤字チェック: 「呾き→呟き」「深掠り→深掘り」「閑覧可→閲覧可」を sed で一括修正

### 次アクション

- Vercel プレビューで Plans セクションの表示確認（スマホでのテーブル横スクロール挙動も）
- 内容が確定したら main ブランチの bookcompass.html にも同等の Plans セクションを反映（保留タスク）

## Day 9 続き3 — 2026-04-23 (JST) — BookCompass Plans: Push 型レコメンドの差分を修正

### 背景

ユーザーからの指摘:
- Push 型レコメンドは無料プランと Compass Pro で差はない（どちらも無制限）

### 変更内容

- `src/app/(marketing)/products/bookcompass/page.tsx`
  - Compass Pro カードの機能リストから「Push 型レコメンドの更新頻度 UP」を削除
  - 機能比較テーブルの Push 型レコメンド行を「閲覧可（更新 週1）／更新頻度 UP」→ 両方「無制限」に修正

### 検証

- `pnpm build` 成功

## Day 9 続き4 — 2026-04-23 (JST) — Search Console「インデックス未登録」対応

### 背景

ユーザーから Search Console 警告のメール共有:
- 「重複しています。ユーザーにより、正規ページとして選択されていません」: 1件
- 「検出 - インデックス未登録」: 15件
- 登録済みは 1 件のみ

### 原因の診断（main ブランチを解析）

1. **全 26 HTMLページに canonical タグが無い** → Googleが正規URLを自動判定 → 重複警告の直接原因
2. **sitemap.xml に 5 件の blog 記事が欠落**（ai-cognitive-offloading / ai-critical-thinking / ai-workslop-bottleneck / llm-benchmark-guide-advanced / llm-benchmark-guide-basics）
3. **sitemap.xml に support.html・privacy.html が無い**
4. **sitemap.xml の lastmod が全URLで古い日付のまま**

### main ブランチの対応（別コミット `5dbe05e`）

- `add_canonical.py` スクリプトで全 26 HTMLに `<link rel="canonical" href="...">` を自己参照形式で追加
  - `index.html` → `https://doublehub.jp/`（末尾スラッシュ付きの bare URL）
  - `blog/index.html` → `https://doublehub.jp/blog/`
  - その他は該当の `.html` URL
- `generate_sitemap.py` で sitemap.xml を全 26 ページ網羅版として再生成
  - 欠落 5 件 + support.html + privacy.html を追加
  - `lastmod` は `git log -1 --format=%cs` で各ファイルの最終コミット日から取得

### feature/nextjs-renewal 側の確認結果

Next.js 版は SEO 周りが既に整備済みで**追加作業不要**。

- canonical: `src/app/layout.tsx` の `metadata.alternates.canonical` でベース設定 + 各ページ（about/blog/products/*/support/privacy）の `alternates: { canonical: '/path/' }` で自己参照
- sitemap: `src/app/sitemap.ts` が Next.js 公式の MetadataRoute.Sitemap 形式で動的生成、`getAllPosts()` で blog 記事も自動網羅

### 次アクション（ユーザー側）

1. Search Console にログイン
2. `https://doublehub.jp/sitemap.xml` を再送信
3. 未登録ページ（特に blog の 5 件）を 1 件ずつ「インデックス登録をリクエスト」
4. 1〜2 週間様子を見て、canonical 警告が解消するかモニタリング

## Day 10 — 2026-04-23 (JST) — ログイン後ダッシュボードのブラッシュアップ（第1弾）

### 背景

BookCompass マーケページはほぼ完成したため、次はログイン後のアプリ内 UI に着手。
ユーザー確認で「iOS アプリでは DoubleHub の ToDo / メモが『プライベート』『仕事』の
タブで分かれている」と判明。Web 版は `category` カラム自体は型に存在するものの、
取得・作成時に一切扱っていなかったため、DB 仕様は合っているが UI が未整備な状態。

カテゴリ対応の土台を整えつつ、まずダッシュボード `/app/` を刷新した。

### 変更内容

#### カテゴリ対応インフラ整備

- `src/lib/supabase/types-doublehub.ts`
  - `TodoCategory` / `MemoCategory` 型を追加（値は日本語の `'プライベート' | '仕事'`、iOS と合わせる）
  - `TODO_CATEGORIES` / `MEMO_CATEGORIES` 定数、`DEFAULT_CATEGORY` エクスポート
  - `Todo.category` / `Memo.category` を `string` → `TodoCategory | string` などに精緻化（未知文字列は互換で許容）
- `src/lib/repositories/todos.ts`
  - `listTodos` に `category: TodoCategory | 'all'` 引数を追加（`'all'` or 未指定で全カテゴリ混在）
  - `createTodo` に `category?: TodoCategory` を追加。未指定時は `DEFAULT_CATEGORY`（プライベート）を書き込む
- `src/lib/repositories/memos.ts`
  - 同様に `listMemos` / `createMemo` へ category 対応を追加

#### 共通コンポーネント

- `src/components/app/CategoryBadge.tsx`（新規）
  - ドット+ラベルの `<CategoryBadge>` と、行頭インジケータ用の `getCategoryDotClass`
  - プライベート = primary (teal) / 仕事 = accent-warm (orange) で色分け
  - 未知カテゴリは muted フォールバック

#### ダッシュボード刷新

- `src/app/(app)/app/(authed)/_components/DashboardGreeting.tsx`（新規）
  - 「2026年4月23日（木）」形式の日付（JST 固定）
  - 時間帯別挨拶（おはよう / こんにちは / こんばんは、JST 時刻で判定）
  - 表示名は profiles.display_name → user_metadata.* → email ローカル部 の優先順で解決
  - プライマリカラーで名前をハイライト
- `src/app/(app)/app/(authed)/_components/DashboardWidgets.tsx`（全面書き換え）
  - 2カラム → **3カラム（md:2 / xl:3）** 構成
    1. 未完了 ToDo（カテゴリドット + CategoryBadge + 期限Badge）
    2. 最新メモ（2行クランプ + CategoryBadge）
    3. BookCompass 本棚プレビュー（連携済みなら直近読書中 最大4冊 / 未連携なら設定誘導 CTA）
  - `SummaryCard` 内部コンポーネントに統一（上端のプロダクトカラーグラデ線、件数チップ、hover:shadow-md）
  - 件数は list を再取得して計測（簡易、将来 count クエリ化）
- `src/app/(app)/app/(authed)/page.tsx`
  - ヘッダー `<h1>` を `DashboardGreeting` に置換
  - プロダクトハブカードを `ProductHubCard` に分離、アイコンを背景色付き 40px タイルに
  - 上端にプロダクトカラーのグラデライン（primary / BC amber / TN cyan / neutral）
  - hover で `-translate-y-0.5` + shadow-md で浮き上がり
  - 「開く →」ラベルを足してクリック誘導を明示化

### 検証

- `pnpm build` 成功（37 ページ SSG、エラーなし、型エラーなし）
- カテゴリ対応の書き込みは iOS と同じ日本語値 `'プライベート'` を保存するため、Supabase 側スキーマ変更は不要

### 次アクション（次セッション以降）

1. `/app/doublehub/` ページに上部切替タブ（プライベート / 仕事）を導入、ToDo / メモを連動させる
   - 選択状態は `localStorage` に保存、既定は `プライベート`
   - ToDo 追加時も現在のタブの category で作成
2. ToDo 作成フォームに期限 quick chip（今日 / 明日 / 週末 / 日付指定）を追加
3. AppSidebar アクティブ状態強化、AppHeader にパンくず & クイック追加
4. BookCompass / TrainNote の Coming Soon ページにプロダクトテーマを適用
5. 設定ページのプランバッジ & 連携タイル化、ログイン画面のブランド強化

---

## Day 11 — 2026-04-23 (JST) — 挨拶のJST修正 + DoubleHub タブ分離

### 実施内容

#### ダッシュボード挨拶の JST 固定化

- `src/app/(app)/app/(authed)/_components/DashboardGreeting.tsx`
  - SSR 時にサーバー側 TZ（UTC）で計算された挨拶がそのまま hydration に乗り、
    JST 昼間でも「こんばんは」と表示される問題を修正
  - `greeting` を `useState` 化し、マウント後 `useEffect` で JST 再計算して上書き
  - `hour12:false` + `hour:'2-digit'` で深夜 0 時台を `"24"` と返す環境があるため、
    `en-US` ロケール + `%24` で丸め直すガードも追加

#### DoubleHub ページのタブ分離

- **共通部品**
  - `src/components/app/CategoryTabs.tsx`（新規）
    - 「プライベート / 仕事」セグメントタブ。アクティブ時はカテゴリ色で塗る（プライベート=primary / 仕事=accent-warm）
    - `counts` prop で件数チップを右肩に表示
    - `role="tablist"` / `role="tab"` / `aria-selected` / `aria-controls` を適切に付与
  - `src/lib/hooks/useCategoryTab.ts`（新規）
    - localStorage 記憶フック（既定キー `doublehub:category`）
    - SSR 初期値は `DEFAULT_CATEGORY`（プライベート）、マウント後に localStorage から復元
    - プライベートブラウズで localStorage が弾かれた場合は黙って初期値にフォールバック

- **ページ改修**
  - `src/app/(app)/app/(authed)/doublehub/page.tsx`
    - metadata は server で残しつつ、実装を `DoubleHubClient` に委譲
  - `src/app/(app)/app/(authed)/doublehub/_components/DoubleHubClient.tsx`（新規）
    - `useCategoryTab` で選択状態を管理
    - 上部ヘッダー右に `CategoryTabs` を配置
    - 子セクションから `onCountChange` で件数を吸い上げ、ToDo 未完了+メモ件数の合計をタブに表示
    - `role="tabpanel"` で選択中カテゴリを提示

- **子セクション**
  - `src/app/(app)/app/(authed)/doublehub/_components/TodoSection.tsx`
    - `category` prop を受け、`listTodos` に渡して絞り込み
    - `createTodo` も現在カテゴリで保存（iOS と整合）
    - プレースホルダーに現在タブ名を表示（例：`新しい ToDo を追加（プライベート）`）
    - 空状態メッセージもタブ名付きに
    - `onCountChange` で現在タブの未完了件数を親に通知
  - `src/app/(app)/app/(authed)/doublehub/_components/MemoSection.tsx`
    - 同様に `category` prop 対応、プレースホルダー・空表示・件数通知を追加

### 検証

- `pnpm build` 成功（37 ページ、型エラーなし）
- Supabase スキーマ変更なし（iOS と同じ日本語カテゴリ文字列を保存）

### 次アクション

1. ToDo 作成フォームに期限 quick chip（今日 / 明日 / 週末 / 日付指定）
2. AppSidebar のアクティブ状態強化、AppHeader にパンくず & クイック追加
3. BookCompass / TrainNote Coming Soon ページのプロダクトテーマ化
4. 設定ページのプランバッジ & 連携タイル化、ログイン画面のブランド強化
5. 確認完了後、Vercel Preview を static モードに戻す（`NEXT_PUBLIC_HOSTING_MODE` 削除 + 空コミット push）

---

## 2026-04-23 (Thu) — ToDo 期限クイックチップ & 状態カラー表示

### 概要

iOS アプリに合わせて、ToDo の期限を手早く設定できる quick chip と、期限状態ごとの
カード色分け（完了 / 期限切れ / 緊急 / 通常 / なし）を実装した。ユーザー指定の
「週末 = 日曜日」仕様に準拠する。

### 変更内容

- **ステータストークン（実施済み）**
  - `src/styles/globals.css` に `--color-success` / `--color-warning` / `--color-overdue` と soft 版を light/dark 両方で追加
  - `tailwind.config.ts` の colors に `success` / `warning` / `overdue`（DEFAULT + soft）を登録

- **期限ユーティリティ（新規）**
  - `src/lib/dueDate.ts`
    - JST 基準の `todayLocalDateJST` / `addDaysJST` / `nextSundayJST`
    - `endOfDayJstIso(localDate)`：YYYY-MM-DD を「JST 23:59」の ISO 文字列に変換
    - `getDueStatus({ isCompleted, dueDateIso, isAllDay })`：iOS 仕様の優先度順で 5 状態を判定
      - completed → overdue → urgent（24h 以内・all-day なら 48h） → normal → none

- **TodoSection 改修**
  - 追加フォーム下に `DuePresetChips` を追加（`なし / 今日 / 明日 / 今週末 / 日付指定`）
    - 「今週末」は `nextSundayJST()` で次の日曜日を計算
    - 「日付指定」選択時に `<input type="date">` を表示し、`min` に今日を設定
  - `createTodo` に `due_date`（選択値の JST 23:59 ISO）を渡す
  - `TodoItem` コンポーネントを分離し、`getDueStatus` で取得した状態ごとにカードの
    背景色・ボーダー・テキスト色・アイコンを出し分け
    - overdue: overdue-soft 背景 + ⚠ アイコン + overdue 色テキスト
    - urgent: warning-soft 背景 + 🕐 アイコン + warning 色テキスト
    - completed: success-soft 背景 + 打ち消し線 + faint 色
    - normal: 通常背景 + primary(teal) 色の期限テキスト
    - none: 通常背景（期限表示自体なし）

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）
- Supabase スキーマ変更なし（`due_date` timestamptz は既存カラム）

### 次アクション

1. Sidebar のアクティブ状態強化、Header にパンくず & クイック追加
2. BookCompass / TrainNote Coming Soon ページのプロダクトテーマ化
3. 設定 / ログイン画面のブランド強化
4. 確認完了後、Vercel Preview を static モードに戻す

---

## 2026-04-23 (Thu) — Sidebar/Header ブラッシュアップ

### 概要

Web アプリのナビ周りを視認性重視で磨き込む。サイドバーにプロダクト別の
アクセントバー＋色付きアイコンチップを導入し、ヘッダーにパンくずと
クイック追加ボタンを追加した。

### 変更内容

- **AppNav.ts**
  - `AppNavItem` に `accent` フィールド（`'primary' | 'bookcompass' | 'trainnote' | 'neutral'`）追加
  - `matchAppNav(pathname)` を新規エクスポート。長いパス優先でマッチするため、
    `/app/doublehub` が `/app/` ダッシュボード判定に誤マッチする問題を解消

- **AppSidebar.tsx**
  - `SidebarItem` コンポーネントを分離
  - アクティブ項目に
    - 左端のアクセントバー（プロダクト色、高さ 24px）
    - アイコン部分の色付きチップ（`bg-primary/10 text-primary` など）
    - テキストのアクセントカラー
  - アクセントは `accentClasses()` で静的クラス名にマップ（Tailwind JIT 対応）
  - BookCompass=amber、TrainNote=cyan、DoubleHub=primary、その他=neutral

- **AppHeader.tsx**
  - `usePathname` + `matchAppNav` で現在セクションを判定
  - デスクトップにパンくず（`ホーム / <セクション名>`）を左寄せで表示
  - 右側に「+ 新規」クイック追加ボタン（`/app/doublehub/` へ遷移）を追加
  - モバイルはハンバーガーメニュー + タイトルのまま

### 検証

- `pnpm build` 成功（37 ページ、型エラーなし）

### 次アクション

1. BookCompass / TrainNote Coming Soon ページのプロダクトテーマ化
2. 設定・ログイン画面のブランド強化
3. 確認完了後 Vercel Preview を static モードに戻す

---

## 2026-04-23 (Thu) — BookCompass / TrainNote Coming Soon テーマ化

### 概要

ただのプレースホルダー表示だった `/app/bookcompass/` `/app/trainnote/` の
Coming Soon ページを、それぞれのプロダクトカラーをまとったブランドページに
刷新した。既存の `theme-bookcompass` / `theme-trainnote` クラスと
`accent-product` / `accent-product-fg` トークンを活用。

### 変更内容

- **`src/app/(app)/app/(authed)/bookcompass/page.tsx`**
  - ルートに `theme-bookcompass` クラスを付与し、配下で `accent-product` が
    BookCompass のブランドカラー（アンバー系）に切り替わるようにした
  - ヒーローカード：
    - 左に `📚` アイコンチップ（accent-product カラー）+ タイトル + 説明 + 2 つの CTA
    - 右側にダミーの本棚 UI（CSS のみで描画、デスクトップのみ表示）
    - 背景に 2 枚の放射グラデーション（accent-product 色）で奥行き
  - CTA ：
    - プライマリ「App Store で入手」（アクセント色の塗り、新規タブ）
    - セカンダリ「詳細ページへ」（`/products/bookcompass/` 新規タブ）
  - 「Web 版で計画中の機能」セクション（本棚閲覧 / AI 要約 / ハイライト共有）

- **`src/app/(app)/app/(authed)/trainnote/page.tsx`**
  - 同構造で `theme-trainnote`（シアン系）を適用
  - モックはグラフ風のバー UI で TrainNote らしさを演出
  - 計画中機能：ワークアウト履歴 / AI コーチの対話 / 進捗グラフ

- CSS 変数ベースの色に Tailwind opacity modifier が効かないため、
  半透明表現が必要な箇所は inline `style` の `opacity` でフォールバック

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）

### 次アクション

1. 設定・ログイン画面のブランド強化（プランバッジ / 連携タイル / ログイン）
2. 確認完了後 Vercel Preview を static モードに戻す

---

## 2026-04-23 (Thu) — Coming Soon ページで実機スクショ＆公式アセットを使用

### 概要

1 つ前の Coming Soon テーマ化は CSS のみのモック描画だったが、ユーザー指摘により
マーケティング（`/products/bookcompass/`・`/products/trainnote/`）で既に使っている
公式アセット（アプリアイコン・実機スクショ・Apple 公式 App Store バッジ）へ差し替え。

### 変更内容

- **BookCompass (`/app/bookcompass/`)**
  - ヒーロー左側
    - アイコン：`/images/bookcompass-app-icon.jpg`（公式アプリアイコン）
    - CTA：Apple 提供の **App Store バッジ**（`toolbox.marketingtools.apple.com`）を
      `<img>` で表示、マーケと同じ URL・振る舞い
  - ヒーロー右側：`/images/bookcompass-hero.jpg`（ナレッジ・コンパス画面）
  - 「主な画面」セクションを新設し、screen-01 / screen-05 / screen-10 の
    3 枚を 9:16 枠で並べる
  - CSS のモック描画は全削除

- **TrainNote (`/app/trainnote/`)**
  - 同じ構造で `trainnote-app-icon.jpg` / `trainnote-peak.jpg` をヒーローに配置
  - ハイライト 3 枚：`trainnote-training.jpg` / `trainnote-coaches-list.jpg` / `trainnote-graph.jpg`
  - CSS モック（バーグラフ）は削除

### 検証

- `pnpm build` 成功（37 ページ、型エラーなし）
- 画像はすべて `public/images/` 配下に存在することを確認

### 次アクション

1. 設定・ログイン画面のブランド強化
2. 確認完了後 Vercel Preview を static モードに戻す

---

## 2026-04-23 (Thu) — Sidebar のプロダクトアイコンをアプリアイコン画像に差し替え

### 概要

サイドバーの DoubleHub / BookCompass / TrainNote の項目で、絵文字アイコン
（🧠 / 📚 / 🏋️）を実際のアプリアイコン画像に差し替え。ヘッダーのロゴや
各プロダクトページのヒーローで使っているアプリアイコンと視覚的に統一する。

### 変更内容

- **`src/components/app/AppNav.ts`**
  - `AppNavItem.icon` を「絵文字もしくは `/images/...` 画像パス」の両対応に拡張
  - `iconFallback` フィールドを追加（将来画像ロード失敗時のフォールバック用）
  - 該当 3 項目の `icon` を画像パスに更新
    - DoubleHub → `/images/doublehub-icon.jpg`
    - BookCompass → `/images/bookcompass-app-icon.jpg`
    - TrainNote → `/images/trainnote-app-icon.jpg`
  - ダッシュボード（🏠）と設定（⚙️）はメタ的なメニューなのでそのまま絵文字を維持

- **`src/components/app/AppSidebar.tsx`**
  - `NavIcon` コンポーネントを分離
  - `icon` が `/` で始まるときは `next/image` で 24×24 の squircle 風チップとして描画
  - 絵文字時は従来通り（アクティブ時に色付きチップ）

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）

### 次アクション

1. 設定・ログイン画面のブランド強化
2. 確認完了後 Vercel Preview を static モードに戻す

---

## 2026-04-23 15:05 JST — 設定・ログイン画面のブランド強化

### 概要

Web ダッシュボードの「設定ページ」と「ログインページ」を、サイドバー／
プロダクトページと視覚的に統一されたブランド体験に強化。アプリアイコン、
プロダクト別テーマカラー、プラン別バッジ配色を導入し、単なるフォーム
画面から「DoubleHub のホーム」としての印象を与えるレイアウトに刷新した。

### 変更内容

- **`src/app/(app)/app/(authed)/settings/page.tsx`**
  - ページヘッダーに DoubleHub アプリアイコン（`/images/doublehub-icon.jpg`）
    + タイトル「設定」のロックアップを追加
  - アカウント連携セクションの説明文を「BookCompass / TrainNote」と
    具体名入りに更新

- **`src/app/(app)/app/(authed)/settings/_components/ProfileCard.tsx`**
  - カード上部にプライマリ → primary-soft のグラデーション帯を追加
  - 80px の squircle アバターを導入（`avatar_url` があれば画像、無ければ
    イニシャル文字）
  - `TIER_STYLE` マップでプラン別バッジを色分け
    - free → 灰系、light → sky 系、standard → primary 系、premium → amber 系
  - 表示名編集フォームを分離、プロフィールサマリーを上段に集約

- **`src/app/(app)/app/(authed)/settings/_components/LinkedAccountsCard.tsx`**
  - `PRODUCTS` 配列（bookcompass / trainnote）で常に 2 タイル表示する設計に変更
    （未連携でも「未連携」バッジ付きでタイル表示）
  - 各タイルに `theme-bookcompass` / `theme-trainnote` スコープを適用し、
    左端 1px のアクセント帯で `accent-product` を反映
  - アプリアイコン画像（32×32 squircle）+ プロダクト名 + 連携状態バッジ
  - active 時のみ「解除」ボタンを表示

- **`src/app/(app)/app/login/page.tsx`**
  - 中央に DoubleHub アプリアイコン（72×72 squircle, ring 付き）
  - 背景に primary-soft の放射グラデーションを追加
  - ログインフォームを `rounded-2xl` カードでラップ（既存 LoginForm.tsx をそのまま利用）
  - 下部に「Apps Family」セクション: BookCompass / DoubleHub / TrainNote
    の 3 アイコンリンク（hover で `-translate-y`）
  - 最下部にプライバシーポリシー注記

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし、Turbopack）
- `/app/settings` `/app/login` いずれも静的生成（○ Static）

### 次アクション

1. Vercel Preview での見た目確認（特にアバター画像ありのケース）
2. Preview を static モードに戻す（`NEXT_PUBLIC_HOSTING_MODE` 削除 + 空コミット push）

---

## 2026-04-23 15:10 JST — ダッシュボードのプロダクトカード崩れ修正

### 概要

ダッシュボード下部「プロダクト」セクションの各カードで、アプリアイコンの
代わりに画像パス文字列（`/images/doublehub-icon.jpg` 等）が巨大テキストと
して表示される崩れが発生していた。AppNavItem.icon を画像パスに差し替えた
`441ff9b` の副作用。

### 原因

`src/app/(app)/app/(authed)/page.tsx` の `ProductHubCard` が `{icon}` を
常にテキストとしてそのまま `<span>` に流し込んでいたため、画像パス文字列が
そのまま描画されていた（サイドバーは修正済みだったがこちらが漏れていた）。

### 変更内容

- **`src/app/(app)/app/(authed)/page.tsx`**
  - `ProductIcon` コンポーネントを新設し、`icon` が `/` で始まる場合は
    `next/image` で 40×40 の squircle 風アプリアイコンとして描画
  - 絵文字の場合は従来通りテキスト + accent 背景
  - サイドバー側の `NavIcon` と同じ分岐ロジックを共有

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）

---

## 2026-04-23 15:20 JST — DoubleHub ページに読込中インジケータを追加

### 背景

`/app/doublehub/` を開くと、Supabase からデータが返る前の一瞬（数百ms）
に「プライベートの ToDo はまだありません / メモはまだありません」という
空状態が表示され、ユーザーがデータが存在しないと誤認する体験になって
いた。タブチップの件数も `0 / 0` と出てしまう。

併せて、`/app/` ダッシュボードの方にもサマリカードの件数バッジ付近に
ロード中が視認できるドットを足し、一貫した「読込中」体験にした。

### 変更内容

- **`src/app/(app)/app/(authed)/doublehub/_components/DoubleHubClient.tsx`**
  - `initialLoading` state を追加（初期 true、refresh の `finally` で false）
  - 子セクションに `loading` prop を渡す
  - loading 中は `CategoryTabs` に `counts={undefined}` を渡し、`0 / 0` が
    出ないようにする

- **`src/app/(app)/app/(authed)/doublehub/_components/TodoSection.tsx`**
  - `loading` prop 追加
  - ヘッダーの件数を Skeleton に差し替え、「● 読込中」ドット表示
  - 本文リストを 3 行の Skeleton（`h-12`）に差し替え（空状態文言の誤認を解消）

- **`src/app/(app)/app/(authed)/doublehub/_components/MemoSection.tsx`**
  - 同上。本文は 2 件の Skeleton（`h-20`）で代替

- **`src/app/(app)/app/(authed)/_components/DashboardWidgets.tsx`**
  - `SummaryCard` に `loading` prop を追加
  - loading 中は件数バッジを Skeleton に、ヘッダー右端に `● 読込中` を表示

- **`src/app/(app)/app/(authed)/_components/DashboardGreeting.tsx`**
  - `resolvingName` state を追加。名前解決中は「こんにちは、[Skeleton] さん」と
    表示することで、ポンと挨拶が変わる違和感を解消

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）

---

## 2026-04-23 18:10 JST — DoubleHub LP から iCloud 同期の誤訴求を除去

### 概要

マーケティング LP（`/products/doublehub`）の特徴セクションと、
エコシステム説明セクションに「iCloud 同期 / iCloud 等に分散保存」という
記述があったが、DoubleHub 本体には該当機能が無いため誤訴求に該当。
ユーザー指示により両方を削除した。

BookCompass ページの「iCloud で永続管理」は iOS ネイティブアプリ側で
実際に iCloud 同期を使用しているため、今回の変更対象から除外した。

### 変更内容

- **`src/app/(marketing)/products/doublehub/page.tsx`**
  - features 配列から `iCloud 同期` カードを丸ごと削除（5→4枚）

- **`src/components/marketing/EcosystemSection.tsx`**
  - 「データは、あなたのもの」pillar の body 文言から
    「端末 (iCloud 等) に分散されて保存」という具体名を除去し、
    「安全に保存」と中立表現に差し替え

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）
- `grep -rn "iCloud" src/app/(marketing)/ src/components/` で
  マーケティング側からは iCloud 記述が消えていることを確認
  （BookCompass の dashboard ページは意図的に残存）

---

## 2026-04-23 18:20 JST — マーケヘッダーの Products メニュー改善

### 背景

1. Products ドロップダウンの各項目が絵文字のままで、サイドバーや
   プロダクトカード（アプリアイコン化済み）と一貫性が無い
2. Products ボタン→メニューへマウスを動かす途中でドロップダウンが
   閉じてしまうケースがある

### 原因

- ドロップダウンがボタンから `mt-1`（4px）離れて配置されており、
  その隙間にマウスが入ると `onMouseLeave` が即発火して閉じていた
- 閉じるまでのディレイが無いため、ピクセル単位の出入りで瞬時に閉じる

### 変更内容

- **`src/lib/site/config.ts`**
  - `products` 各エントリに `appIcon` フィールドを追加（既存の絵文字
    `icon` は後方互換のため残置）
    - doublehub → `/images/doublehub-icon.jpg`
    - bookcompass → `/images/bookcompass-app-icon.jpg`
    - trainnote → `/images/trainnote-app-icon.jpg`

- **`src/components/marketing/MarketingHeader.tsx`**
  - `ProductMenuIcon` コンポーネント新設：`appIcon` があれば
    `next/image` で squircle 風アプリアイコン、無ければ絵文字
    （デスクトップ 32px / モバイル 24px）
  - Products ドロップダウンのホバー挙動を改善：
    - `closeTimerRef` による 150ms の閉じ遅延 (grace period)
    - `mt-1` の可視 gap を廃止し、ラッパー `<div>` に `pt-2` を適用
      してボタン↔メニュー間の 8px もホバー検知領域に含める
    - ラッパー側にも `onMouseEnter` / `onMouseLeave` をつけて
      マウスが領域内にある限り絶対に閉じない

### 検証

- `pnpm build` 成功（37 ページ、型エラー・警告なし）

## 2026-04-23 21:40 JST — Vercel 本番移行完了(GitHub Pages → Vercel)

### 概要

doublehub.jp の本番ホスティングを GitHub Pages(静的HTML)から
Vercel(Next.js ランタイム)に切り替えた。DNS 切替・GitHub Pages 無効化
まで含めて移行作業を完了。

### 実施内容

#### 1. Vercel プロジェクト設定

- Production Branch: `main`
- 環境変数:
  - `NEXT_PUBLIC_HOSTING_MODE`: Production=`static`, Preview=`dynamic`
  - Supabase キー(DoubleHub/BookCompass の URL + ANON_KEY 計4つ):
    Preview のみに設定(Production には設定しない = /app/* の2重ガード)
- Deployment Protection: 有効

#### 2. DNS 切替(X Server)

- A レコード: GitHub Pages 用 4つ(185.199.108〜111.153)を削除
- A レコード: Vercel 用 `216.198.79.1` を新規追加(ホスト名 @)
- CNAME: `www` を `cname.vercel-dns.com` に変更
- Vercel Domains に `doublehub.jp` と `www.doublehub.jp` を追加
  (www は doublehub.jp へ redirect 設定)

#### 3. GitHub Pages 無効化

- Repository Settings → Pages → Branch を None に変更
- `public/CNAME` ファイルを削除(コミット `febc04e`)

#### 4. 付随作業

- サポートページを legacy HTML と同等のフルフォームに復元
  (`src/app/(marketing)/support/_components/SupportForm.tsx` 新設)
  問合せ先メールを `growthlab116710@gmail.com` に修正

### ロールバック手段

- `legacy/` ディレクトリに旧 HTML 一式を保管済み
- 問題発生時は X Server の A レコードを GitHub Pages 用4つ
  (185.199.108〜111.153)に戻せば旧サイトに即座に復帰可能

### 今後の課題

- ブログ MDX 3記事の復元(ユーザー側でバックアップあり)
- `/app/*` 配下の middleware による 404 ガードは未追加
  (Supabase キー未設定で実質ガードされているため優先度低)

---

## 2026-04-24 DoubleHub プロダクトページ全面刷新 (Ver.1.1.0 対応)

### 概要

`/products/doublehub/` のランディングを、機能羅列から「もう一人の自分（ダブル）」コンセプトを軸にしたリッチな訴求ページに全面改修。Ver.1.1.0 で追加されたヘルスケア連携・カレンダー連携・ホームの 3 カテゴリを前面に打ち出し、インストール意欲を高める構成に再設計した。

### 対象ブランチ

`feature/enhance-doublehub-product-page` → `main` へマージ

### 変更ファイル

- `src/app/(marketing)/products/doublehub/page.tsx` — 全面書き換え (63 行 → 1029 行)
- `src/lib/site/config.ts` — App Store URL を正しいID (id6761981050) に更新

### 主な変更点

1. **App Store リンクの修正**
   - 誤: `id6742528013` → 正: `id6761981050` (DoubleHub - AI活用ToDo管理)
   - `siteConfig.social.appStoreDoubleHub` 経由で全箇所に反映

2. **13 セクション構成に刷新**
   1. Hero (コンセプトアートを中央配置)
   2. Concept (「秘書ではなくもう一人の自分」)
   3. What's New · Ver.1.1.0 (HealthKit / EventKit / Home Feed)
   4. Three Pillars (Capture / Chat / Memory)
   5. Home Feed (今日 / 気づき / 話したいこと 3 カテゴリ)
   6. A Day With Double (6 シナリオ)
   7. Before / After テーブル
   8. Why DoubleHub (競合比較)
   9. Trust & Privacy
   10. Plans (Free / Plus ¥480)
   11. Ecosystem (BookCompass / TrainNote へ)
   12. FAQ (8 問)
   13. Final CTA

3. **AIO / SEO 強化**
   - `metadata` にキーワード・OG・Twitter カードを整備
   - JSON-LD 構造化データを追加
     - `SoftwareApplication` (価格・OS・機能リスト)
     - `FAQPage` (8 問の Q&A)
     - `BreadcrumbList`
   - 見出し階層 H1 → H2 → H3 を厳格化
   - FAQ を `<details>` で実装し、展開可能 + 構造化データと整合

4. **ブランド統一**
   - BookCompass ページの `theme-*` トークン、`Container` / `Section` / `Button` 共通部品を踏襲
   - コピーは「ですます調 + ダブルのセリフはタメ口」を徹底
   - 既存画像 (doublehub-task / chat / memory / concept / icon) のみで構成

### ビルド検証

- `pnpm build` 成功 (37 static pages)
- TypeScript エラーなし
- Playwright でデスクトップ / モバイル両方のフルページスクリーンショットを確認し、レイアウト崩れ・テキスト折り返しなし

### 残課題 / 今後

- Ver.1.1.0 の実画面スクリーンショット (HealthKit 連携、カレンダー連携、3 カテゴリ Home Feed) が入手できれば、`Three Pillars` や `Home Feed` セクションに差し込むとさらにリッチ化可能
- App Store スクリーンショット URL の取得は別途要 (現状はローカル画像で代替)

---

## 2026-04-24 (2) DoubleHub プロダクトページに Ver.1.1.0 実機スクリーンショット 4 枚を反映

### 概要

ユーザーから Ver.1.1.0 の実機スクリーンショット 4 枚 (カレンダー / 理解度ダッシュボード / 週次レポート / ヘルスケア & カレンダー連携設定) の提供を受け、プロダクトページに組み込み。

### 対象ブランチ

`feature/doublehub-page-v110-screenshots` → `main`

### 追加画像

`public/images/` に 900x1947 (JPEG 88 品質) で配置:

- `doublehub-integrations.jpg` — ヘルスケア & iOSカレンダー連携設定画面
- `doublehub-calendar.jpg` — カレンダー月間ビュー (2026年4月 / 4月17日のToDo表示)
- `doublehub-understanding.jpg` — ダブルの理解度ダッシュボード 67/100 (3項目構成 + 活きている理解)
- `doublehub-weekly.jpg` — 週次レポート (今週のふり返り 2026/04/20～04/24)

### 主な変更

1. **Memory セクションの画像差し替え**
   - 古い `doublehub-memory.jpg` (58/100 ダッシュボード) → 新しい `doublehub-understanding.jpg` (67/100 ダッシュボード)
   - alt テキストも「DoubleHub のダブルの理解度ダッシュボード画面」に更新

2. **Ver.1.1.0 ハイライトセクションの再設計**
   - 3 カードそれぞれに縦長(9:16) の実機スクリーンショットを追加
   - カード構造を「画像上 + 本文下」の縦型に変更
   - 3 つ目のカードを「Home Feed (3 カテゴリ)」から「Weekly Review (週次レポート)」に変更
     - Home Feed の 3 カテゴリは別セクション (Home Feed) で詳説済みのため重複回避
     - 週次レポートは Ver.1.1.0 の目玉で実機画像が映える

### ビルド検証

- `pnpm build` 成功 (37 static pages)
- Playwright でデスクトップ (1280px) フルページ撮影、全セクション表示確認
- 高さ 12715px、実機画像 4 枚が正しくロードされることを確認

### 変更ファイル

- `src/app/(marketing)/products/doublehub/page.tsx`
- `public/images/doublehub-integrations.jpg` (新規)
- `public/images/doublehub-calendar.jpg` (新規)
- `public/images/doublehub-understanding.jpg` (新規)
- `public/images/doublehub-weekly.jpg` (新規)
- `docs/web-renewal/DAILY_LOG.md`

---

## 2026-04-24 (3) — DoubleHub プロダクトページのトーン修正と Ver.1.1.0 カードのちらつき修正

### 背景

ユーザーから 3 点の修正依頼:

1. Ver.1.1.0 の 3 枚並びカード右上のぼかしカラーは良いが、フォーカス(ホバー)するとちらつく
2. 「WHAT'S NEW · VER.1.1.0」のバージョン表記は不要
3. コンセプトの「対等なトーン」は誤り。実際の DoubleHub は敬語を使う。ダブルのことばの例も敬語版に直す

### 主な変更

1. **Ver.1.1.0 カードのちらつき除去**
   - `group`, `hover:-translate-y-0.5`, `hover:border-accent-product/40`, `hover:shadow-md` を削除
   - 右上のぼかしカラーは `mix-blend-screen` + `opacity-30` で保持、画像の後ろに配置してちらつき原因のトランジション衝突を解消

2. **セクションラベル簡略化**
   - 「What's New · Ver.1.1.0」→「What's New」

3. **ダブルのトーンを「敬語」に統一**
   - コンセプトカード 1 枚目: 「対等なトーン」→「やわらかな敬語」(本文も踏み込みすぎない敬語の説明に)
   - コンセプトカード 2 枚目 (押し付けない): 敬語ベースの文面に書き換え
   - コンセプトカード 3 枚目 (育っていく): 語尾を「残ります」に修正
   - コンセプトのイントロ段落を「やわらかな敬語で並走する」方向に書き換え
   - HOW DOUBLE TALKS サンプル: 「明後日のレポート、今日のうちに少し進めておきませんか？」
   - Scenes セクションの 6 シーン全てのダブル台詞を敬語に変換
   - HealthKit ハイライトの引用台詞を敬語に変換
   - FAQ の「秘書 vs もう一人の自分」回答から旧「敬語は使わず」の記述を削除

### ビルド検証

- `pnpm build` 成功 (37 static pages)
- Playwright スクリーンショット `dh-polish-full.png` で視覚確認済み

### 変更ファイル

- `src/app/(marketing)/products/doublehub/page.tsx`
- `docs/web-renewal/DAILY_LOG.md`

---

## 2026-04-24 (3) トップページ全体のデザインリフレッシュ (Liquid Glass 導入 + AI っぽさ解消)

### 概要

ユーザーから「サイト全体のデザインは気に入っているが "AI が作ったサイトっぽい" という指摘をもらった」
というフィードバックを受け、Apple iOS 26 の Liquid Glass を部分導入しつつ、
構成・モーション・タイポグラフィ全体を見直して "AI LP テンプレ感" を解消した。

### 対象ブランチ

`feature/design-refresh` → `main`（8 コミット / 21 ファイル / +857 / -158 行）

### 事前調査 / 提案書

- `docs/web-renewal/PROPOSAL_liquid-glass-and-ai-feel.md` を新規作成
  - Apple 公式の iOS/iPadOS 26 UI Kit と Figma Native Glass Effect の利用可否を整理
  - Web では `-apple-visual-effect` 系は使えないため `backdrop-filter` ベースでエミュレートする方針を確立
  - 導入 7 箇所 / 非導入 5 箇所のマップと、Liquid Glass 以外の AI っぽさ解消施策を列挙
  - A/B/C の段階的導入プランを提示 → ユーザーは C（本格版）を選択

### Phase 1: デザイントークン + Header / Products ドロップダウン

- `src/styles/globals.css` に Liquid Glass 用 CSS 変数を追加
  - `--glass-bg` / `--glass-bg-clear` / `--glass-bg-heavy` / `--glass-border` / `--glass-blur` etc.
  - Light / Dark 両対応。内側ハイライト + 下側の微細な影で "厚みのあるガラス" を表現
- `.liquid-glass` / `.liquid-glass-clear` / `.liquid-glass-heavy` の 3 ユーティリティクラス
  - `@supports not (backdrop-filter)` と `prefers-reduced-transparency` でフォールバック
- `MarketingHeader`: スクロール 24px 超でピル型に "浮き上がる" モードに遷移
  - 通常時は従来通りの幅一杯ヘッダー、スクロール後は `container-wide` + `liquid-glass` + `rounded-full`
  - 500ms out-expo トランジションで違和感なく切り替わる
- Products ドロップダウンも `liquid-glass-heavy` に差し替え

### Phase 2: Hero バッジ + コンセプト画像枠

- 「Your Personal Partner」バッジを `.liquid-glass-clear` に変更（背後のグラデーション光源を活かす）
- コンセプト画像枠を二重構造化
  - 外側: 透明ガラスの額縁 (`.liquid-glass`)、背景のグラデが滞留する演出
  - 内側: 画像をそのままのフィデリティで保持（視認性優先）
- Hero の登場モーションを ease-out → spring に変更し "物理的な着地感" を付加

### Phase 3: CTA セクション

- 外枠全体を `.liquid-glass` に変更
- 内部に primary / accent-warm の 2 光源を配置し、ガラス越しに淡く滲む演出
- ボタン本体は可読性確保のため変更せず

### Phase 4: EcosystemTabs

- タブトリガーを `.liquid-glass` (アクティブ時に primary ティント + ring)
- タブパネル本体は `.liquid-glass-heavy` (文字可読性優先)
- "同規格カードの連続" という AI LP 感を最も直接的に破壊する適用ポイント

### Phase 5: ProductCards hover + FloatingToc（新規）

- ProductCards: hover 時にアクセント色の光源がカード背面に浮かぶ演出
- `src/components/marketing/FloatingToc.tsx` を新規作成（ブログ記事の右下フローティング目次）
  - マウント時に article 内の h2 / h3 [id] を自動走査
  - IntersectionObserver で現在位置を追尾しアクティブハイライト
  - 見出し 3 つ未満の記事では非表示（過剰な UI を避ける）
  - `.liquid-glass-heavy` のピル型ボタン + 展開パネル
  - `src/app/(marketing)/blog/[slug]/page.tsx` から呼び出し

### Phase 6: 構成リファクタ（AI っぽさ解消）

- `VisionSection`: 3 値カード (つなぐ / 映す / 導く) を削除
  - 英語ラベルも削除し、引用で静かに終える構成に変更
  - 「AI LP テンプレな 3 カード並列 + ラベル」を意図的に崩す
- `ProblemSection`: 中央揃えから左揃え大見出しに変更
  - ページ全体の中央揃え連続のリズムを折る
- Lucide の Users / MessageCircleOff / LayoutGrid アイコンを削除
  - 代わりに `01` / `02` / `03` のエディトリアルな大番号（primary / warm 交互）に変更

### Phase 7: モーション / ラベル / アイコン

- `ProductCards` の登場モーション: y フェード → 左からスライド + 強めの stagger に変更
  - 他セクションの縦フェード連続から視覚的に区別
- 英語 uppercase tracking ラベルを全セクションから削除したのち、再設計して復活
  - 当初削除 → ユーザーからのフィードバック「あった方が良い」で復活
  - `SectionEyebrow` コンポーネントを新規作成
    - 章番号 (01..06) を display フォント + primary 色で置き、sentence-case ラベルを添える
    - 章番号なしセクションは短い横ライン + ラベルのフォーマットでリズム調整
    - `align="center" | "left"` で配置制御（flex + justify-center で確実に中央揃え）
  - Hero は番号なし、ProblemSection / EcosystemSection / SpotlightSection / FaqSection / BlogTeaser は
    ダッシュのみ、本題ブロックは Ch.01〜06 の番号付き

### Hero グラデーション変更（ユーザー要望）

- 「DoubleHub（ダブルハブ）」のテキストグラデが AI っぽい
  (ティール→オレンジ) → アプリアイコンに合わせた配色に差し替え
- `.gradient-text-brand` を新設
  - `linear-gradient(135deg, #7dd87f → #2dd4bf → #22d3ee → #3b82f6)`
  - Dark テーマでは明度を上げた配色を別途定義
- アプリアイコンと Hero のタイトルで一貫したブランド表現に

### 細かな調整（ユーザーレビュー反映）

- Header 右側チップの文言: 「Web 版 準備中」→ 「ログインページ準備中」
  - `NEXT_PUBLIC_HOSTING_MODE=static` の時のみ表示
  - Vercel Preview 環境は `dynamic` になっておりログインボタンが出る
    (本番は `static` で意図通り動作)
- ProactiveSupport の既存バッジ「DoubleHub 本体で予定している体験」を削除
  - `03 Proactive Partner` の Eyebrow と情報が重複し視覚的にも干渉していたため
- DailyChoices のタグチップ濃度を全バリアント統一
  - 特に `cross` (データ横断) がグラデだと背景が見えず "文字だけ" に見えていた問題を修正
- SpotlightSection h2 末尾の句点「。」を削除（「丸」が浮いて見える違和感の解消）
- SectionEyebrow のテキスト色を text-muted → primary に変更
  (初期はグレーで地味すぎる、というフィードバック反映)
- `Ch.01` 表記 → `01` のみに簡略化（Ch. の意味が伝わりにくいとのフィードバック）

### ビルド検証

- 各 Phase ごとに `pnpm build` 成功 (37 static pages、TypeScript エラーなし)
- Playwright でデスクトップ (1440px) / モバイル (390px) / ダーク・ライト両テーマで
  ヘッダー、Hero、EcosystemTabs、CtaSection、VisionSection、ProductCards、FloatingToc、
  プロダクトページのヘッダー反映を個別にスクリーンショットで確認
- スクロール中の Liquid Glass フローティング挙動、Products ドロップダウンのガラス表示、
  EcosystemTabs アクティブ切替時のティント表示を確認

### 主な変更ファイル

- 新規:
  - `src/components/marketing/SectionEyebrow.tsx`
  - `src/components/marketing/FloatingToc.tsx`
  - `docs/web-renewal/PROPOSAL_liquid-glass-and-ai-feel.md`
- 更新:
  - `src/styles/globals.css` (Liquid Glass トークン + gradient-text-brand)
  - `src/app/(marketing)/blog/[slug]/page.tsx` (FloatingToc 組み込み)
  - `src/components/marketing/MarketingHeader.tsx` (スクロール追従ピル型ガラス)
  - `src/components/marketing/Hero.tsx` (バッジ + 画像枠ガラス化、ブランドグラデ、spring モーション)
  - `src/components/marketing/CtaSection.tsx` (ガラス外枠 + 内部光源)
  - `src/components/marketing/EcosystemTabs.tsx` (タブ + パネル Liquid Glass)
  - `src/components/marketing/ProductCards.tsx` (hover 光源 + スライドイン)
  - `src/components/marketing/DailyChoices.tsx` (チップ濃度統一、Eyebrow)
  - `src/components/marketing/ProblemSection.tsx` (番号デザイン + 左揃え)
  - `src/components/marketing/VisionSection.tsx` (3 値カード削除 → 引用締め)
  - `src/components/marketing/ProactiveSupport.tsx` (重複バッジ削除)
  - その他 Eyebrow 挿入: BlogTeaser / EcosystemSection / FaqSection / IdealSection /
    RoadmapSection / SolutionSection / SpotlightSection

### 残課題 / メモ

- Vercel Preview 環境の `NEXT_PUBLIC_HOSTING_MODE` が `dynamic` になっているため
  Preview ではログインボタンが表示される (`static` の main 本番とは挙動が異なる)。
  運用上の判断でそのまま維持。
- モバイル Safari の `backdrop-filter` が重くなりすぎた場合は、
  同時表示ガラス要素数の上限制御を検討。

## 2026-04-25 — ブログ一覧の参照性向上（カテゴリタブ / シリーズ集約 / 年月アーカイブ）

### 背景 / 目的

- 今後、記事を多く追加していく予定。単純な日付順グリッドのままだと
  過去記事を辿りづらく、参照性が低下する懸念があった。
- 既存 frontmatter に `category` / `tags` / `series` / `publishedAt` は揃っていたが、
  一覧ページ側で活用できていなかった。

### 実装内容（feature/blog-discoverability → main）

1. **カテゴリタブ + タグフィルタ + 公開月フィルタ**
   - 新規 `src/app/(marketing)/blog/_components/BlogExplorer.tsx` (クライアントコンポーネント)
   - カテゴリは件数バッジ付きチップタブ（「すべて / AI情報 (8) / ...」）
   - タグは上位 12 件をチップで表示、トグルで絞り込み
   - 公開月は `YYYY-MM` 単位でチップ表示、クリックで絞り込み
   - 3 軸は AND 結合、「絞り込みをリセット」ボタンで一括解除
   - 条件に合致する件数 / 全件数を結果上部に表示
2. **連載シリーズ集約ビュー**
   - 新規 `src/app/(marketing)/blog/_components/SeriesSection.tsx`
   - `series` frontmatter からシリーズ名（「 」内）を抽出してグループ化
   - 2 本以上あるシリーズのみカード化し、第 1 回からの順序で表示
   - 各シリーズカードに「全N回」バッジ、記事行には「第N回」ラベル
3. **blog.ts ヘルパー追加** (`src/lib/content/blog.ts`)
   - `getCategoryCounts()` / `getTagCounts(limit?)` / `getSeriesGroups()` /
     `getArchiveBuckets()` / `extractSeriesName()` を実装
   - シリーズ名抽出は「 」『 』どちらにも対応する正規表現
4. **blog/page.tsx** を Server Component として再構成し、
   シリーズセクション → 記事一覧（フィルタ付き）の 2 段構成に変更

### ビルド検証

- `pnpm build` 成功 (37 static pages、TypeScript エラーなし、Next.js 16.2.4)
- `/blog` は引き続き Static ルートとして出力される
- 既存記事詳細ページ (19 件) への影響なし

### 主な変更ファイル

- 新規:
  - `src/app/(marketing)/blog/_components/BlogExplorer.tsx`
  - `src/app/(marketing)/blog/_components/SeriesSection.tsx`
- 更新:
  - `src/app/(marketing)/blog/page.tsx` (シリーズ + フィルタ付き一覧へ)
  - `src/lib/content/blog.ts` (集計ヘルパー 5 種追加)

### 残課題 / メモ

- 今回は URL 同期 (`?category=...`) は見送り、state のみでシンプルに実装。
  記事数が増えて共有ニーズが出てきたら `useSearchParams` 経由で同期予定。
- 記事数が 50 本を超えたタイミングで「関連記事ブロック（記事詳細末尾）」
  と「サイト内検索（Fuse.js + build 時インデックス生成）」の追加を検討。
- `series` frontmatter の順序は現状「公開日昇順」で推定している。
  もし順序が異なるシリーズが出てきたら frontmatter に `seriesOrder` を追加する運用を検討。

## 2026-04-25 — ブログ記事4本追加＋構造化データ対応（SEO/AIO 強化）

### 背景

2026年4月25日時点で「本当に最新（1〜2日前レベル）」のAI情報を載せる
ブログ記事を4本追加。同時に、記事詳細ページの SEO/AIO（AI Optimization）を
本気で強化するため、JSON-LD 構造化データ（Article + BreadcrumbList + FAQPage）
と OGP / Twitter Card のメタデータを整備した。

### 追加記事（4本）

すべて `feature/add-blog-posts-2026-04-25` ブランチで作業し main へマージ。

| ファイル | カテゴリ | テーマ |
|---|---|---|
| `content/blog/claude-opus-4-7-real-world-review.mdx` | AIニュース | Opus 4.7 の基本情報 + 1週間分の実使用レポート（CodeRabbit・Cursor・Devin・Reddit）|
| `content/blog/cloudflare-agents-week-2026.mdx` | AI情報 | Cloudflare Agents Week 2026 で発表された 20+ 機能の総まとめ |
| `content/blog/siri-gemini-2026.mdx` | AIニュース | Google Cloud Next '26 で確定した Gemini 搭載 Siri、iOS 開発者の備え 4 点 |
| `content/blog/gpt-5-5-agentic-coding.mdx` | AIニュース | GPT-5.5（Spud）のスペック・ベンチマーク・個人開発者向け活用領域 |

### SEO/AIO インフラ側の変更

1. **`src/lib/content/blog.ts`**
   - `BlogFaqItem` 型を追加し `BlogPostMeta` に `faq?: BlogFaqItem[]` と
     `summary?: string` を追加
   - frontmatter の `faq` 配列を読み込んで型安全に渡せるように

2. **`src/app/(marketing)/blog/[slug]/page.tsx`**
   - `generateMetadata` に `keywords`、`openGraph.url/authors/locale`、
     `twitter` card を追加
   - JSON-LD (`application/ld+json`) をページ先頭に注入:
     - **Article schema**: headline / description / author / publisher /
       datePublished / dateModified / inLanguage=ja-JP / articleSection /
       keywords を含む
     - **BreadcrumbList schema**: Home → Blog → 記事タイトルの3階層
     - **FAQPage schema**: frontmatter の `faq` 配列から自動生成
   - 既存の 19 記事も `faq` を frontmatter に追加すれば FAQPage schema が
     自動で付与される再利用可能な設計

3. **記事本文側の AIO 対策**
   - 結論ファースト（最初の1〜2文で答えを提示）
   - 質問形式の見出しを積極使用（「〜とは何か」「どこで活かすか」「どう使い分けるか」）
   - 定義文・数値データ・箇条書きを多用して「AI が引用しやすい抜き書き単位」を増加
   - 記事末尾に「よくある質問」セクションを 4〜5 問配置（FAQPage と重複させ、
     ユーザー可読性と構造化データを両立）

### ビルド検証

- `pnpm build` 成功（静的ページ 41 件、TypeScript エラーなし、Next.js 16.2.4）
- `/blog` 一覧、各記事詳細、`sitemap.xml` がすべて静的生成されている
- 生成 HTML 内に `application/ld+json` が入り、Article / BreadcrumbList /
  FAQPage スキーマが正しく含まれることを確認

### 主な変更ファイル

- 新規:
  - `content/blog/claude-opus-4-7-real-world-review.mdx`
  - `content/blog/cloudflare-agents-week-2026.mdx`
  - `content/blog/siri-gemini-2026.mdx`
  - `content/blog/gpt-5-5-agentic-coding.mdx`
- 更新:
  - `src/lib/content/blog.ts`（faq / summary フィールド追加）
  - `src/app/(marketing)/blog/[slug]/page.tsx`（JSON-LD 注入、メタ拡充）

### 残課題 / メモ

- 既存の 19 記事にも順次 `faq` / `summary` を frontmatter で追加すると、
  サイト全体として AIO シグナルがさらに強くなる。特にアクセスの多い記事
  （例: `ai-habit-guide`、`claude-code-auto-mode`）から優先的に。
- Article schema の `image` は現在 `og-default.jpg` を使っているが、記事
  固有の OGP 画像を `public/og/<slug>.jpg` で用意し frontmatter から
  指すように拡張する余地あり。
- sitemap.xml 内の記事エントリは `changeFrequency: yearly` / `priority: 0.5`
  固定。最新記事のみ `weekly` / `0.8` に上げる改善も検討可。
- GPT-5.5 記事の内部リンクで `perplexity-computer-guide` を参照しているが、
  Codex のコンピュータ操作と直接対応する記事が今後増えたら貼り替え。

## 2026-04-25 (2) — 強調アスタリスク `**` が日本語文脈で強調にならない問題を修正

### 事象

ブラウザで記事を確認したところ、いくつかの箇所で `**...**` が強調
（`<strong>`）にならず、アスタリスクがそのまま表示されていた。
例: Claude Opus 4.7 レビュー記事の「highとmaxの間に**xhigh**という新しい」、
3月公開の Auto Mode 記事の冒頭「**Anthropicが、...追加した。**2026年...」。

### 原因

GFM の強調記法は「左フランキング / 右フランキング区切り子」のルールに従う。
以下のパターンで両端の `**` が有効な区切り子として認識されず、
リテラル文字として残ってしまう:

1. **前後が日本語文字 + 隣接テキストがない** `**xhigh**` 型
   （例: `間に**xhigh**という`）
2. **`%` や `→` など記号で両端が囲まれる** `**87.6%**` 型
3. **インラインコードをそのまま bold で囲む** `` **`xhigh`** `` 型
4. **`。**` の直後に日本語が直続する** `...追加した。**2026年` 型

### 対応

`content/blog/` 配下の以下 5 記事を一括修正:

- `claude-opus-4-7-real-world-review.mdx`
- `cloudflare-agents-week-2026.mdx`
- `siri-gemini-2026.mdx`
- `gpt-5-5-agentic-coding.mdx`
- `claude-code-auto-mode.mdx`

修正ルール:

- 日本語文字に隣接する `**...**` は両端に **半角スペースを追加**
- コード入れ子は `` **`xhigh`** `` → `**xhigh**`（コードを外す）
- 半角スペースが入っても可読性を損なわないように前後の文脈を微調整

### 検証

- remark + remark-gfm で全記事を再レンダリングし、残存する `**..**` を grep
  全記事で **残存ゼロ** を確認
- `pnpm build` 成功（41 static pages、TS エラーなし）

### 残課題 / メモ

- 他の既存記事（`ai-brain-fry-workload-creep.mdx`、`ai-workslop-bottleneck.mdx`、
  `ai-cognitive-offloading.mdx` など）にも同様のパターンが含まれている可能性
  があるため、時間のあるときに順次チェック・修正予定
- スキル（`doublehub-article`）側にも、日本語文脈での `**` 使用時は
  **両端に半角スペースを入れる** ルールを明文化する必要あり
- remark プラグインで日本語文脈の強調を自動認識させる手もあるが、プラグイン
  選定・保守コストを考えると、執筆時ルールで回避する方が簡単

## 2026-04-25 (3) — 既存記事 17 本の強調アスタリスク問題を一括修正

### 背景

前セッションで修正した強調アスタリスク表示問題（GFM の左右フランキング
区切り子ルールにより `**...**` が `<strong>` にならずリテラル出力される
問題）が、既存の他の記事にも残っているとユーザー指摘。全記事を対象に
スキャン＆一括修正を実施。

### 診断結果

全 23 記事（今回追加分 4 本を含む）を remark-gfm でレンダリングし、
HTML 内に残存する `**...**` を検出:

- 問題のある記事: 17 件
- 合計問題箇所: 40 件（40 行に跨る）

### 修正対象（17 記事）

- ai-brain-fry-workload-creep.mdx（4件）
- ai-coding-agent-comparison-2026.mdx（1件）
- ai-cognitive-offloading.mdx（7件）
- ai-critical-thinking.mdx（3件）
- ai-habit-guide.mdx（1件）
- ai-healthy-work-guide.mdx（5件）
- ai-self-understanding-data.mdx（1件）
- ai-trainer-vs-human.mdx（1件）
- ai-workslop-bottleneck.mdx（7件）
- fitness-ai-record.mdx（1件）
- gemini-api-spend-cap-april-2026.mdx（1件）
- gemini-chat-import.mdx（1件）
- indie-dev-ai-implementation.mdx（1件）
- lifedata-self-understanding.mdx（1件）
- llm-benchmark-guide-basics.mdx（2件）
- perplexity-computer-guide.mdx（1件）
- reading-ai-habit.mdx（2件）

### 修正ロジック

各 `**...**` 候補について、その周辺を含む最小文字列で remark-gfm
レンダリングを試行し、HTML 上で `**` がリテラル残留する場合だけ修正:

1. 日本語／記号に隣接する `**...**` → 両端に半角スペース追加
2. `` **`xhigh`** `` のようなコード入れ子 → `**xhigh**`（コードを外す）
3. 既に空白が隣接している場合は触らない（余計な空白を増やさない）

### 主に見つかったパターン

- **記事冒頭の結論太字リード文**（`**結論は〜。**` 形式）
  多くの記事で冒頭 1 行がこの形式を採用しており、直後の文が日本語で
  始まることで強調が効かないケースが多数
- **固有名詞・引用句の強調** `**「認知的負債（cognitive debt）」**` 型
  前後が日本語文字で囲まれているパターン
- **数値データの強調** `**83%**` `**$186**` `**わずか14%**` 型
  両端が数字・記号のパターン

### 検証

- remark-gfm で再レンダリングし、全 23 記事で残存 `**..**` ゼロを確認
- `pnpm build` 成功（41 static pages、TS エラーなし）

### 副次効果

冒頭のリード文「`**結論は...**`」直後に半角スペースが入ることで、
太字と続く説明文の視覚的な区切りが明確になり、可読性も若干向上。

### 残課題

- スキル側（doublehub-article）の修正指示は既に作成済みで、
  次回記事作成時から日本語強調時の半角スペースルールが適用される想定
- リード文冒頭の `**` がブロック開始位置にある場合、その前に空白が
  入れられないため、リード文を区切る際はスクリプトが後続だけ空白追加
  する挙動（例: `**〜です。** 続く文` の形）で統一された

## 2026-04-25 (4) — DoubleHub プロダクトページに BookCompass 連携セクションを追加

ブランチ: `feature/update-doublehub-product-page-bc-link`
変更ファイル: `src/app/(marketing)/products/doublehub/page.tsx`

### 背景

BookCompass で読書中に得た気づき・最近の検索テーマ・読んだ本の要約が、
DoubleHub のダブルとの会話に「文脈」として流れ込む配線が完了。
この価値をユーザー向けの表現でプロダクトページに反映する。

社内向けに整理されていた素材から、ユーザーに伝わる体感価値だけを取捨選択。
内部用語（chat_insights / retrieval_documents / Phase / PR 番号 / シナリオ番号 など）は載せず、
未実装の機能は明確に "Coming Soon" として扱った。

### 主な変更

1. **Hero / metadata の更新**
   - description / keywords に「読書記録（BookCompass）」を追加
   - Hero リード文に BookCompass を明記

2. **What's New（Ver.1.1.0）3枚目カードを差し替え**
   - 旧: Weekly Review カード
   - 新: BookCompass Link カード（紫アクセント）
   - Weekly Review の内容は Other Refinements 側に短文で残した

3. **新セクション: BookCompass Link**（Ecosystem の手前に追加）
   - 見出し: 「同じ自分を、二度説明しなくていい。」
   - 3 カード:
     - 内面の地図 — ダブルが価値観や自分なりの答えを踏まえて応答
     - 会話の入口 — 最近の関心テーマからダブル側が話を切り出す
     - 想起できる過去 — 読んだ本の余韻を想起（推薦ではなく想起）
   - 体感価値ボックス: "The Feeling" コピー
   - Coming Soon 3 枚:
     - 読書からの行動化（PR 7 相当を一般向け表現に）
     - 応答の確実性向上（PR 6 相当）
     - 評議会・Deep Research（v1.5 / v2.5 以降）

4. **Ecosystem セクション**
   - 「BookCompass とはすでに連携が始まっています」と現状を明記
   - 旧: surface=default → 新: surface=alt（BookCompass Link との視覚分離）

5. **FAQ に Q&A 追加**
   - 「BookCompass と連携すると何が変わりますか？」を 2 番目に挿入

6. **vsTable / featureList / 改善サマリの調整**
   - 「過去の入力・予定・健康状態 + 読書から得た気づき」を反映
   - JSON-LD featureList に BookCompass 連携を追加

### 取捨選択

- 載せた: 体感価値、3 つの体験軸、Coming Soon、誇大広告回避のニュアンス
- 載せなかった: 内部 PR 番号、技術スキーマ名（chat_insights 等）、
  App Store 審査リスク言及、Phase 4（rate limit / 429）の状態、
  Beyond-Context 層、配線/プロンプト精緻化などの内部表現

### 検証

- `pnpm build` 成功（41 static pages、TS エラーなし）
- /products/doublehub のセクション順序: Hero → Concept → What's New →
  Three Pillars → Home Feed → A Day With Double → Before/After →
  Why DoubleHub → Trust & Privacy → Plans → **BookCompass Link**（新規） →
  Ecosystem → FAQ → Final CTA

## 2026-04-25 (5) — DoubleHub プロダクトページ文言調整 + トップページ Ecosystem タブ最新化

ブランチ: `feature/refine-doublehub-bc-and-home`

### 1. /products/doublehub の BookCompass Link セクション微修正

ユーザーフィードバックを受けた文言調整:

- リード文「『内面の輪郭』が、DoubleHub に持ち込むときに再ヒアリングがいらない。」が
  日本語として違和感ありとの指摘 → 「DoubleHub ではそのまま会話の背景になります」へ書き換え
- The Feeling カード見出しがセクション見出しと同じ「同じ自分を、二度説明しなくていい」
  になっていた（意図的な反復ではなく編集ミス） →
  「読書で深めた自分が、生活の中でそのまま生きている」へ差し替え。
  説明文も「考える」と「生きる」の対比で構成し直し。

### 2. トップページ Ecosystem タブ（EcosystemTabs.tsx）

`src/components/marketing/EcosystemTabs.tsx`

#### DoubleHub 本体タブ: Coming Soon → Current 化

DoubleHub はすでにリリース済みなので status 修正:
- status: 'coming' → 'current'
- statusLabel: 'Coming Soon' → 'Current'
- panelLabel: 'Coming Soon' → 'Input → Insight'
- inputs / understands を 4 項目 / 3 項目に拡充
- visual: 'abstract-todo'（自作 SVG） → 'screenshots'
  - 実機 doublehub-task.jpg と doublehub-chat.jpg を 2 枚並び表示

副作用として AbstractTodo / AbstractVisual コンポーネントは不要になり削除。

#### 健康・ヘルスケアタブ: 抽象波線図形を削除し説明をリッチに

- visual: 'image-health' → 'none'
- imageSrc: '/images/health-benefit-diagram.png' を削除
- inputs: 3 → 4 項目（睡眠スコア、エクササイズ分数、コンディションの波、
  体調と予定の関係）
- understands: 3 → 4 項目（集中力・決断力への影響、タスク量と身体の見合い、
  励まし強度の調整など）
- 抽象図形の代わりに `PanelNote` コンポーネント（破線 dashed のノートブロック）
  で「読み取り専用、生データは保存しません」の安心情報を補足

#### 家計アプリタブ: 抽象波線図形を削除し説明をリッチに

- visual: 'image-finance' → 'none'
- imageSrc: '/images/finance-benefit-diagram.png' を削除
- inputs / understands を各 3 → 4 項目に拡充
- 抽象図形の代わりに PanelNote で「構想中の領域です」と明示し、
  方向性（"何を買うべきか" より "どんな使い方が自分を充電させるか") を補足

#### 型定義の整理

InsightPanel.visual の型を
`'screenshots' | 'abstract-todo' | 'image-finance' | 'image-health'` →
`'screenshots' | 'none'` にシンプル化。
note?: { label: string; body: string } を新設して visual='none' 時に表示。

### 検証

- `pnpm build` 成功（41 static pages、TS エラーなし）
- DoubleHub タブ: 実機スクリーンショット 2 枚 (task / chat) で
  プロダクト感が増した
- 健康/家計タブ: 抽象 PNG が消えた代わりに、文章での説明量が増えて
  ユーザーに伝わる情報密度が上がった


## 2026-04-25 — HubWallet プロダクトページ追加

### 背景

新プロダクト HubWallet（iOS 家計簿アプリ）が MVP リリース直前のため、
DoubleHub サイトに専用プロダクトページ /products/hubwallet/ を新設。

### 変更内容

- `src/app/(marketing)/products/hubwallet/page.tsx` 新規作成。
  Book Compass / TrainNote ページの構成を踏襲しつつ、HubWallet 用に
  以下のセクションで構成:
  Hero / Why HubWallet（課題提起） / Core Experience（4本柱） /
  App Screenshots / Features / Privacy & Trust / Compare /
  Flow Into DoubleHub / Plans / FAQ / Final CTA。
- `src/lib/site/config.ts` の `products` 配列と `footerNav.products`
  に HubWallet を追加。`accentClass: 'theme-hubwallet'`。
- `src/styles/globals.css` に HubWallet トークン
  （--hw-primary / --hw-accent / --hw-accent-soft 他）と
  `.theme-hubwallet` スコープを追加。
  やわらかいグリーン系（#2f9e6c / #38b27d）。
- `src/app/sitemap.ts` に `/products/hubwallet/` を追加。
- `src/components/marketing/ProductCards.tsx` で HubWallet を slug
  でフィルタ。トップ「3 つのプロダクト」グリッドの 3 枚固定構成は維持。
  ヘッダーのドロップダウンとフッターからは HubWallet にもアクセスできる。
- 添付モックアップ 6 枚を `public/images/hubwallet-screen-*.jpg`
  として配置（ホーム / 仕分け / 月次 / 年間 / カテゴリ / 音声）。

### LP のガードレール反映

- ヒーローに「近日公開予定」バッジを表示し、App Store バッジは出さない。
- プラン金額（Free / Plus ¥480・¥3,800）は「仮」と明記。Premium は
  「Phase 2 以降」として軽く触れる程度。
- DoubleHub 連携は「単体で完結。つなげればもっと深く」のトーンで、
  深い連携体験は Phase 2 以降の予定であることを明記。
- スクリーンショット下に「データはすべて開発用のモック」と注記。
- 「資産管理」「投資管理」などの金融用語は不使用。「家計簿」
  「自己管理ツール」「お金の使い方の可視化」で統一。

### 検証

- `pnpm build` 成功（42 static pages）。
  - 増分: `/products/hubwallet`（前回 41 → 今回 42）。
  - TypeScript エラーなし。


## 2026-04-25 — HubWallet 料金プラン微修正 + Ecosystem タブ更新

### HubWallet ページ修正

- 料金プラン (無料 / Plus) の文言を更新:
  - 無料プラン: 「手入力・CSV インポートは無制限」「音声入力も 月数回まで（最終回数は調整中）」を追加。
    音声入力も AI 関連と同じく月数回の上限があることを明示。
  - Plus プラン: 「AI OCR・カテゴリ推定の無制限利用」→「AI OCR・カテゴリ推定の
    利用上限を大幅アップ」に変更（無制限にするか検討中のため）。
    「音声入力の利用上限も大幅アップ」も明示。
- Features セクションの「Gemini が金額・日付・店舗・品目を読む。」の見出しを
  「AI が金額・日付・店舗・品目を読む。」に変更。本文も「Gemini → AI」。
- FAQ「データは外部に送られますか？」の回答からも Gemini 表記を削除し、
  AI 表記に統一。Privacy セクションの注釈も同様。
- これらの修正は LP の「広告 / モデル名にロックインしない記述」の方針にも沿う。

### Ecosystem タブ (トップページ) 更新

- 「家計アプリ」タブを HubWallet として再構成:
  - name: '家計アプリ' → 'HubWallet'
  - status: 'future' / 'Future' → 'coming' / 'Coming Soon'
  - inputs / understands を MVP の機能に合わせて書き直し
    （レシート撮影・親カテゴリ別の使い方・定期支出・未整理の保留 など）
  - visual: 'none' → 'screenshots' に変更し、
    /images/hubwallet-screen-home.jpg と
    /images/hubwallet-screen-monthly.jpg をパネル内に表示
  - note は「HubWallet は MVP リリース直前」の文脈に書き直し、
    screenshots と併記して見せられるよう描画ロジックを拡張
- タブカードの不揃いを解消:
  - panelIconMap を `Record<string, PanelIcon>` 型に変更し、
    image / emoji の 2 種を扱えるように。
  - health は ❤️、finance (HubWallet) は 💰 の絵文字フォールバックを設定。
  - タブの Image 描画もアイコン領域を「常に確保」する条件に変更。
    結果、健康・ヘルスケアと HubWallet のカードが他のタブと同じ縦幅に揃った。

### 検証

- `pnpm build` 成功（42 static pages, TS エラーなし）。
- ローカル dev サーバーで以下を目視確認:
  - Ecosystem タブ 5 枚が同じ縦幅で並ぶ。
  - HubWallet タブを開くとモック 2 枚と「MVP リリース直前」ノートが表示。
  - HubWallet ページの Plans セクションの文言が要望どおりに更新。


## 2026-04-25 — Ecosystem タブ：健康・ヘルスケアの高さを最終調整

健康・ヘルスケアタブだけ縦幅が狭く見える件の最終対応:

- `tabDesc` 「睡眠・歩数・活動量の傾向」(12 文字 / 1 行) は他カードに比べ短く、
  唯一 1 行で収まる結果カード高さが詰まっていた。
  「睡眠・歩数・活動量、身体のコンディション」(20 文字 / 2 行) に変更。
- 加えて、tabDesc 描画 span を `block` + `min-h-[2.5rem]` に変更。
  将来 1 行に収まる短いコピーになっても 2 行分の高さを確保し、
  カードが詰まらないようにガード。

### 検証

- `pnpm build` 成功（42 static pages, TS エラーなし）。
- ローカル dev サーバーで Ecosystem タブ 5 枚が完全に同じ高さで並ぶことを目視確認。


## 2026-04-25 — Roadmap セクション再構成 + HubWallet タブのコピー修正

### Roadmap (06)

3 フェーズの「現在地」が現実とずれていた点を修正:

- DoubleHub 本体は既にリリース済みなので、`progress` から `done`（青チェック）に変更し、
  文言も「設計・開発中」→「リリース済み」に。
- 一番左カードのラベルを `Now` から **`Shipped`** に変更し、tone も新規 'shipped' に。
  バッジ色はチェック色と揃えてプライマリ色で「対応済み」を表現。
  カードタイトルも「既存サービスを磨く」→「各サービスをリリースし、磨き込み中」に整える。
- 真ん中カードを **`Now`** に。連携基盤の整備が現在進行中であることを反映し、
  共通認証基盤の構築 / フェデレーテッド API 設計 を `pending` から `progress` に。
- 右カードを **`Next`** に変更（旧 `Future`）。
- 副次的に、Now バッジが背景透明になる不具合を修正:
  Tailwind の `bg-accent-warm/90` が CSS 変数定義 (`#e8734a`) と相性が悪く
  半透明指定で背景色が反映されていなかったため、`bg-accent-warm` のベタ塗りに変更。

### Ecosystem タブ (HubWallet)

「ダブルが理解すること」の最後の行が日本語として不自然だった点を修正:

- 「今のあなたには『推す』か『休む』か、助言の調子」
  → 「今は背中を押すべきか、休むべきかの助言の調子」

### 検証

- `pnpm build` 成功（42 static pages, TS エラーなし）。
- ローカル dev サーバーで Roadmap 3 枚カードのバッジ・チェック状態、
  HubWallet タブの文言を目視確認。


## 2026-04-26 — トップページのヒーローを「AIパートナー」訴求型に刷新

旧コピーは「世界で一番あなたのことを理解してくれる存在を目指す」という願望表現で、
ぱっと見「何のサイトか / どんな価値か」が伝わりにくい課題があった。
方向性を「機能ベネフィット先出し型 × 領域＋ブランド明示型」に決定し、
4 領域（学び・身体・お金・タスク）を粒度を揃えて提示する形へ。

### 変更内容（`src/components/marketing/Hero.tsx`）

- ラベル: `Your Personal Partner` → `Your Personal AI Partner`（"AI" を明示）
- 見出し: 「世界で一番あなたのことを理解してくれる存在を目指す『DoubleHub（ダブルハブ）』」
  → 「あなたを理解し、毎日を一緒に整える AI パートナー。」
  - 「目指す」（願望）を取り除き、現在の価値を言い切る形に
- 本文: タスク/思考整理/コミュニケーションの並列列挙を、4 領域の例示に置き換え
  - 「学び（BookCompass）、身体（TrainNote）、お金（HubWallet）、タスク——
    複数のサービスをつないで、あなた専用の AI パートナーを育てます。」
  - 家計（広い）と読書・運動（狭い）の粒度差を「領域語＋括弧でアプリ名」で吸収
  - エコシステム性（連携プラットフォーム）も同時に伝える
- ボタン左: `どう役に立つのか見る` → `DoubleHub の使い方を見る`
- ボタン右: `今すぐ使えるサービス` → `使えるサービスを見る`（"〜を見る" で並列化）
- コンセプト画像と画像下キャプションは現状維持

### 検証

- `pnpm build` 成功（42 static pages, TS エラーなし）。
- 差分は `Hero.tsx` のみ（8 insertions / 9 deletions）。

### 補足

- 作業着手時、ローカルクローンの main が古い HTML 版で取り残されており、
  `git pull` 中の lock 衝突で中途半端な状態になっていた。
  一旦ユーザー承認のもと `git reset --hard origin/main` で同期し直してから
  `feature/update-hero-copy` を切り直して作業した。
  リモート (origin/main) には影響なし。

## Day 11 — 2026-04-29 (JST) — Search Console「404 / 重複 / クロール済み未登録」の追加対応

### 背景

ユーザーから Search Console の追加指摘を共有：
- 「インデックス登録が見つかりませんでした 404」: 2 件
- 「重複しています」: 1 件
- 「クロール済み - インデックス未登録」: 3 件

Day 9 続き4（2026-04-23）で `add_canonical.py` / sitemap 再生成は実施済みだが、
Next.js + Vercel への移行後にも残っていた以下の構造的問題に対処する。

### 原因の診断

1. **Vercel で旧 `.html` URL の 301 リダイレクトが効いていない**
   - `_redirects` は Cloudflare Pages 用、`scripts/postbuild-redirects.mjs` は GitHub Pages 用。
   - Vercel (`vercel.json` / `next.config.js`) には `redirects()` 定義がなく、
     `bookcompass.html` 等の旧 URL に外部から流入が残っている場合 404 になる。
2. **トップページ canonical が末尾スラッシュ無し**
   - `src/app/layout.tsx` の `metadataBase + alternates.canonical: siteConfig.url` が
     `https://doublehub.jp`（末尾スラッシュ無し）。一方 `trailingSlash: true` で実体は
     `https://doublehub.jp/`。Google の判定で「重複しています」を誘発し得る。
3. **sitemap の lastModified がビルド時刻**
   - 静的ページの `lastModified` が毎デプロイで `new Date()` になり、
     全 URL を「常に更新」と見なしてクロール優先度のシグナルを乱していた。

### 変更内容

#### `next.config.js`
- `redirects()` を追加し、`isExport=false`（Vercel / Cloudflare Pages dynamic）時に
  以下の旧 HTML URL を 301 で正規 URL へ転送：
  - `/bookcompass.html`, `/trainnote.html`, `/about.html`, `/support.html`, `/privacy.html`
  - `/blog/index.html`
  - `/blog/{slug}.html`（19 件、`scripts/postbuild-redirects.mjs` と同じ slug 群）
- 静的エクスポート時はビルドエラー回避のため `redirects()` を無効化（既存挙動維持）。

#### `src/app/layout.tsx`
- `alternates.canonical` を `siteConfig.url` → `'/'` に変更。
  `metadataBase` と組み合わせて末尾スラッシュ付きの正規 URL `https://doublehub.jp/` が
  解決される。各ページの `metadata.alternates.canonical` で上書きされる前提のフォールバック。

#### `src/app/(marketing)/page.tsx`
- 明示的に `export const metadata: Metadata = { alternates: { canonical: '/' } }` を追加。
  layout 側に依存せずトップページが自己参照 canonical を持つ。

#### `src/app/sitemap.ts`
- 静的ページの `lastModified` をビルド時刻ではなく「ブログ最新 updatedAt」に固定。
  ホーム URL は `${base}/`（末尾スラッシュ）に統一。

### 検証

- `pnpm build` 成功（42 static pages、TS エラーなし、既存 SSG ルート構成は不変）。

### Search Console 側で必要な追加確認

- 該当 URL（404 2 件 / 重複 1 件 / クロール済み未登録 3 件）の URL リストはまだ未共有。
  ユーザーに「ページの索引登録 → 該当のフィルタ → URL 一覧をエクスポート」してもらえると
  本番反映後に確実な再現確認とリクエスト送信ができる。

---

## 2026-04-29 — Search Console Drilldown URL 確認 + `/index.html` リダイレクト追加

### 背景

Search Console「ページの索引登録」Drilldown CSV から、未登録扱いとなっている個別 URL が判明。
本番（`https://www.doublehub.jp`）に対して `curl -I` で挙動を確認した結果は以下の通り。

| 区分 | URL | 現在の挙動 |
| --- | --- | --- |
| 重複 | `https://doublehub.jp/index.html` | `www` へ redirect → 最終 **404**（未対応） |
| クロール済み - 未登録 | `https://doublehub.jp/blog/gemini-api-spend-cap-april-2026/` | canonical www へ redirect → 200（正常） |
| クロール済み - 未登録 | `https://doublehub.jp/llms.txt` | canonical www へ redirect → 200 text/plain（正常） |
| クロール済み - 未登録 | `https://doublehub.jp/blog/ai-habit-guide/` | canonical www へ redirect → 200（正常） |
| 404 | `https://doublehub.jp/blog/claude-code-auto-mode.html` | 301 → `/blog/claude-code-auto-mode/` 200（前回修正で対応済み） |
| 404 | `https://doublehub.jp/blog/llm-benchmark-guide-advanced.html` | 301 → `/blog/llm-benchmark-guide-advanced/` 200（前回修正で対応済み） |

判明した不具合は **`/index.html` のリダイレクトルールが欠落** している点のみ。
クロール済み未登録 3 件は 200 で解決しており、コードの不具合ではなく Google 側の評価待ちと判断。

### 変更内容

#### `next.config.js`
- `legacyRedirects` の先頭に `{ source: '/index.html', destination: '/' }` を追加。
  `permanent: true`（301）で Vercel dynamic ホスト時に効く。

#### `public/_redirects`（Cloudflare Pages 用）
- `/index.html /  301` を追加。

#### `scripts/postbuild-redirects.mjs`（GitHub Pages static export 用）
- `redirects` 配列の先頭に `{ from: 'index.html', to: '/' }` を追加。
  `out/index.html` がメタリフレッシュ HTML で上書きされないよう注意したいところだが、
  本スクリプトは `index.html` キーを `out/index.html` に書き出す。
  → static export 経路は GitHub Pages 専用であり、本番は Vercel dynamic（top は `/` を SSG）が
    canonical なので影響なし。Cloudflare Pages / Vercel 経路では `_redirects` と
    `next.config.js` の redirects() が優先される。

### 検証

- `pnpm build` 成功（変更前と同じ static page 数、TS / lint エラー無し）。

### Search Console 側で必要な追加確認

- main マージ後の本番反映を待ち、`https://doublehub.jp/index.html` および
  `https://www.doublehub.jp/index.html` が 301 で正規トップへ転送されることを確認。
- `https://www.doublehub.jp/index.html` に対して URL 検査 → 「公開 URL をテスト」→
  「インデックス登録をリクエスト」を実行する。
- クロール済み未登録の 3 件（gemini-api-spend-cap-april-2026 / llms.txt / ai-habit-guide）は
  現状 200 で正規 URL に正しく redirect しているため、追加コード修正は不要。
  数週間スパンで Google の再評価を待つ運用とする。


## 2026-04-29 AIニュース記事3本追加（SEO/AIO 対応）

直近1週間のAIニュース動向をカバーする記事を3本追加した。いずれも `category: "AIニュース"` で
ブログ一覧・sitemap・関連記事へ自動的に反映される（`content/blog/*.mdx` を `getAllPosts()` で
読み込み、publishedAt 降順で並ぶ実装のため、3本がトップに揃う）。

### 追加記事

| slug | タイトル | 一次ソース |
|---|---|---|
| `gpt-5-5-api-indie-dev` | GPT-5.5 APIが個人開発で使えるように——何が変わるのか？ | OpenAI 公式（`openai.com/index/introducing-gpt-5-5/`） |
| `claude-code-quality-issue-lessons` | Claude Codeの品質低下はなぜ起きた？個人開発者が学べること | Anthropic 公式ポストモーテム（`anthropic.com/engineering/april-23-postmortem`） |
| `openai-models-amazon-bedrock-impact` | OpenAIモデルがAmazon Bedrockへ。AI開発者が知るべき影響 | About Amazon / AWS Blog |

### SEO / AIO 対応

- title 60字以内、description 160字程度を意識
- 各記事の冒頭1〜2文で結論を明示（AI Overview 抽出用）
- 「この記事の要点」を箇条書きで挿入
- 質問形式の h2 を含める（例: 「GPT-5.5 APIで何が変わるのか？」）
- `faq` を frontmatter に持たせて FAQPage JSON-LD を自動生成
- Article + BreadcrumbList + FAQPage の構造化データは `[slug]/page.tsx` 既存実装で出力
- 既存記事への内部リンクを各記事 2〜3 本設定（gpt-5-5-agentic-coding / claude-code-auto-mode /
  claude-opus-4-7-real-world-review / cloudflare-agents-week-2026 / gemini-api-spend-cap-april-2026）
- 出典は実URLで本文末に明記、Perplexity 等のアトリビューションは入れていない

### 検証

- `pnpm build` 実行、新3記事の static page を含めビルド成功
- `feature/add-ai-news-april-2026` で作業し、`main` に `--no-ff` マージして push


## 2026-05-02 GSC「リダイレクト」「404」追加対応 + ヒーロー連動メタ更新

### 背景

Search Console の追加 CSV から、未登録扱いになっている URL を再確認した。

- **ページにリダイレクトがあります（6 件 / Biao.csv）**
  - `/blog/claude-opus-4-7-real-world-review/`
  - `/blog/llm-benchmark-guide-basics/`
  - `/blog/ai-habit-guide/`
  - `/blog/claude-code-auto-mode/`
  - `/products/doublehub/`
  - `/blog/perplexity-computer-guide/`

  `curl -I` で確認したところ、いずれも apex（`doublehub.jp`）から www（`www.doublehub.jp`）へ
  Vercel 側で 308 リダイレクトされ、最終的に 200 で配信されていた。
  原因は **`siteConfig.url` / `sitemap.xml` / `robots.txt` / `llms.txt` がすべて apex の
  `https://doublehub.jp` を出力していた** こと。Google は sitemap の URL を起点にクロール
  → 308 を踏むため「ページにリダイレクトがあります」と判定していた。

- **見つかりませんでした（4 件 / Biao-1.csv）**
  - `/blog/index.html`
  - `/blog/gemini-chat-import.html`
  - `/blog/claude-code-auto-mode.html`
  - `/blog/llm-benchmark-guide-advanced.html`

  これらは旧静的サイト時代の `.html` URL。`www.doublehub.jp` 上では既に
  `next.config.js` の `redirects()` と `_redirects` で 308 → 該当の clean URL → 200 に
  解決している（curl で確認済）。CSV の前回クロール日（2026-04-25〜04-28）は前回の
  `/index.html` 修正がデプロイされる前のスナップショット。**サイト側に追加修正は不要、
  Google の再クロール待ちで自然に解消する**（コード上は無視可）。

  なお `/blog/llm-benchmark-guide-advanced/` のように現在の clean URL は **サイト内部の
  どこからもリンクしておらず**、`llms.txt` でも参照していないため、再クロール後は
  単純に「クロール済み - 未登録」として落ち着く想定。

### 変更内容

#### `src/lib/site/config.ts`
- `siteConfig.url` のデフォルトを `https://doublehub.jp` → `https://www.doublehub.jp` に変更。
  これにより `sitemap.ts`, OGP `metadataBase`, 各構造化データの URL がすべて canonical の
  www ホストで出力される（GSC「ページにリダイレクトがあります」の根本原因を解消）。
- `siteConfig.author.url` も www ホストへ。
- `siteConfig.tagline` を **「ひとりで、でも、孤独じゃない。」** から
  **「あなたを理解し、毎日を一緒に整える AI パートナー」** に変更。
  Hero コピー（`あなたを理解し、毎日を一緒に整える AI パートナー。`）と SERP/タブの
  ページタイトルを揃えた（`title.default = "${name} — ${tagline}"`）。
- `siteConfig.description` も Hero の補足コピーに合わせて
  「学び（BookCompass）、身体（TrainNote）、お金（HubWallet）、タスク——複数のサービス
  をつないで、あなた専用の AI パートナーを育てる DoubleHub のエコシステム。」に更新。
  検索結果 description / OGP description もここから派生する。

#### `src/app/(marketing)/products/{doublehub,bookcompass,trainnote,hubwallet}/page.tsx`
- 構造化データ（JSON-LD）/ OGP / BreadcrumbList 内のハードコード URL を一括で
  `https://doublehub.jp` → `https://www.doublehub.jp` に置換。

#### `src/components/marketing/MarketingFooter.tsx`
- フッターの `llms.txt` リンクを www ホストに統一。

#### `public/robots.txt`
- `Sitemap:` 宣言を `https://www.doublehub.jp/sitemap.xml` に変更。

#### `public/llms.txt`
- 全リンクを `.html` 旧 URL から現行の clean URL（trailing slash）に置換し、
  ホストも www に統一。
- HubWallet を追記（プロダクトリストの欠落を補完）。
- 冒頭サマリを Hero と同じ「AI パートナー」訴求にリライト。

#### `.env.example`
- `NEXT_PUBLIC_SITE_URL` のサンプル値を www ホストに更新。

### 検証

- `pnpm install --frozen-lockfile` 成功。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、Static 45 ページ + SSG 26 記事、
  TS / lint エラー無し）。
- `.next/server/app/sitemap.xml.body` の出力先頭が `https://www.doublehub.jp/` で
  始まることをローカルで確認。

### Search Console 側で必要な追加確認（デプロイ後）

- main マージ → Vercel 反映後、`https://www.doublehub.jp/sitemap.xml` の `<loc>` が
  すべて `https://www.doublehub.jp/...` で始まることを確認。
- GSC で 6 件の「ページにリダイレクトがあります」URL に対して URL 検査 →
  「公開 URL をテスト」→「インデックス登録をリクエスト」を実施。
  数週間で「重複しているがユーザーにより指定された正規 URL」または「インデックス登録済み」
  に遷移するはず。
- 4 件の `.html` 404 URL は **追加対応不要**。サイト側ではすでに正しく 308 → 200 で
  解決しており、再クロール待ち。一覧は内部リンクから外しているため、時間経過で
  GSC のレポートからも消える。

## 2026-05-02 — feat(bookcompass): プロダクトページのコピー強化（marketing-strengths.md 反映）

### 概要

`/products/bookcompass` のランディングページを、`marketing-strengths.md`（v1.1.0 マーケ素材集）の最強訴求軸に揃えてリライト。既存のブランド/デザイン基調は維持しつつ、ヒーロー〜本文の言葉を「機能羅列」から「ベネフィット先行」へ寄せ、3 つのセクションを新設。

### 主な変更

#### `src/app/(marketing)/products/bookcompass/page.tsx`

- **SEO メタデータ**: タイトルを「読書が、知識マップになる」→「読んだ本が、知識の地図になる」に。description も 280 文字メモ／知識の地図／思考の方向 という最強コピーで書き直し。
- **Hero**: H1 を「読んだ本が、知識の地図になる。」に変更。サブコピーを「読みながら一言つぶやくだけ → AI が知識の地図を育てる → 思考の道具へ」の 3 段ストーリーに圧縮。
- **新セクション「How It Works」（入口 / 中段 / 出口）**: 280 文字つぶやき → 知識の地図 → もう一人の自分との対話、の 3 ステップを追加。
- **新セクション「Why Book Compass」**: 「あの本良かった」「ノートが続かない」「次の一冊で迷子」「語る相手がいない」の 4 つのペインに対する答えを 2×2 で提示。
- **新セクション「What Makes It Different」**: 「要約ではなく整理」「ランキングではなく理由つきレコメンド」「冊数ではなく思考の方向」の差別化 3 軸を可視化。
- **既存コピー強化**:
  - 3 人の読書パートナー導入文を「ChatGPT のような汎用 AI と違うのは、3 人とも『あなたの読書記録を全部知っている』こと」に書き換え。
  - Features の「ひと言つぶやき」を「読みながら呟く」順番のリフレーム強調に変更。
  - Features の「Explore」を「ランキングではなく、理由つきの一冊を」に変更（既存の 2 軸提案という製品事実は維持）。
  - Final CTA を「あなたの読書地図を、今日から育てはじめる。」に。

### 既存事実の保護

- Explore は **2 軸（深める / 広げる）** のままで「揺さぶる」軸は将来構想として書かない（marketing-strengths.md でも将来的視野とされる軸であり、現製品の挙動とズレる訴求はしない）。
- 機能比較表・料金・パートナー名（ブックバディ／読書メンター／思考コーチ）など、製品仕様に関わる記述は変更していない。

### 検証

- `pnpm install --frozen-lockfile` 成功。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TS / lint エラー無し、Static 45 ページ）。


---

## Day — 2026-05-02 (JST) — プロダクト初動ブログ3本投入 + ハイブリッドカテゴリ運用開始

### 概要

`feature/product-blog-launch` ブランチで、TrainNote / BookCompass / DoubleHub の最初のプロダクト寄り記事を3本追加。既存の AI ニュース／AI 情報系記事は触らず、ブログのカテゴリ運用を「問題・領域ベースのハイブリッド」へ拡張する第一歩。

### 追加記事

すべて `content/blog/*.mdx`、frontmatter は既存記事と同じ構造（title / description / publishedAt / updatedAt / category / slug / readingTime / summary / tags / faq）。

- `trainnote-record-habit.mdx` — 筋トレ記録が続かない理由と、続けるためのアプリ選び。category: `筋トレ`。TrainNote 設計（1秒ごとオートセーブ、両手モード、自重種目の負荷割合、週次ボリューム、部位別カレンダー、回復警告、5人の専門 AI コーチ）を「続けやすさ」観点から解説。
- `bookcompass-reading-memo.mdx` — 読書メモが続かない理由と、AI 読書記録で変わること。category: `読書`。280字つぶやき型メモ、3人の読書パートナー、理由つきレコメンド、傾向の可視化を中心に整理。
- `doublehub-personal-ai.mdx` — パーソナルAIはチャットだけでは足りない。category: `自己理解AI`。汎用 AI チャットと比較した DoubleHub の位置づけ、todo / メモを分類しない入力、登録データを土台にしたチャット、HealthKit / EventKit プライバシー、ハブとしてのエコシステム構想を解説。

すべて FAQ（5問）と関連記事リンク、SEO 用 summary 入りで揃えた。HubWallet 記事はリリース後に追加するため、本デプロイでは未投入。

### カテゴリ方針（ハイブリッド）

既存カテゴリ（AIニュース / AI情報 / AI×習慣化 / ライフデータ×自己理解 / 個人開発×AI / ブログ）はそのまま維持。BlogExplorer はカテゴリ件数を `getCategoryCounts()` から自動生成しており、新カテゴリ（筋トレ / 読書 / 自己理解AI）はそのまま追加で表示される。フィルタ UI のコード変更は不要。

各記事はカード上で「カテゴリ（ドメイン／問題）」を見せつつ、本文・タグ・関連記事リンクで関連プロダクト（TrainNote / BookCompass / DoubleHub）への導線を持たせるハイブリッド方針。

### 検証

- `pnpm install` 成功。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript / lint エラー無し、Static 48 ページ — 既存 45 + 新規 3）。
- sitemap.xml は `getAllPosts()` から自動生成のため別途更新不要。新記事も `/blog/<slug>/` で含まれる。

### 残課題 / 次回以降

- HubWallet ローンチ後にプロダクト初稿（家計簿が続かない理由 など）追加。
- 各プロダクトの 2本目以降のトピックは `docs/web-renewal/BLOG_CONTENT_HANDOFF.md` を参照。

---

## 2026-05-03 — DoubleHub コアメッセージのコピー反映

### 概要

`feature/core-message-copy` ブランチで、ホーム画面と DoubleHub プロダクトページに「あなた自身に向かう情報」「依存させない設計」というコアメッセージを反映。ホームでは思想を控えめに、プロダクトページでは実装事実に紐づけて一段深く表現する形に揃えた。

### 変更ファイル

- `src/components/marketing/Hero.tsx` — Hero サブコピー直後に、「売り込みも、引き止めもなく、あなた自身に向かう情報を必要なときに届ける」趣旨の補足コピーを追加。
- `src/components/marketing/VisionSection.tsx` — Vision 末尾の本文ブロックを「あなたの注意を奪うためではなく、あなた自身に戻すため」「滞在時間を伸ばすおすすめでも無限スクロールでもない」という実用語の表現に書き換え。「搾取」「純度100%」のような強い語はホームでは使わない方針。
- `src/components/marketing/FaqSection.tsx` — FAQ に「なぜ広告ではなく、直接課金にしているのですか？」を 1 問追加（広告モデルにすると利益とユーザー利益の向きがずれる、という説明）。
- `src/app/(marketing)/products/doublehub/page.tsx`:
  - `metadata.description` を「あなた自身に向かう情報を届ける、依存させない設計の AI パートナー」を含む思想ベースの説明に更新（機能列挙型から転換）。
  - Concept セクションに「ダブルが見ているのはあなただけ／広告主や別の誰かの都合は入らない／アプリ側にも引き留める都合がない」趣旨の段落を追加。
  - Trust & Privacy と Plans の間に新セクション「No Addiction by Design — 『長く使わせる』ではなく、『あなたに戻す』ための設計。」を追加。4 カードで実装事実を提示：①通知は必要なタイミングだけ（呼び戻し通知なし）／②プル型のお知らせ（プッシュで割り込まない）／③無限スクロール・おすすめフィードなし／④滞在時間を伸ばすUI（バッジ・ストリーク等）を置かない。
  - Plans セクションのリードコピー直後に「広告や滞在時間ではなく、あなたから直接いただく形で運営しています。アプリの利益とあなたの利益の向きを揃えるための選択です。」の補足を追加。surface 交互配置を保つため、Plans の `surface="alt"` を外して新セクションへ移譲。

ブログ記事は今回の依頼通り作成していない。

### 検証

- `pnpm install` 成功（pnpm 9.15.9 / Node 20.20.1）。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。

---

## 2026-05-03 — DoubleHub コアメッセージのビジュアル追加

### 概要

`feature/add-core-message-visual` ブランチで、DoubleHub プロダクトページに「情報の向きを、あなた自身へ」を象徴するビジュアルセクションを追加。ToDo・読書・運動・予定・ヘルスケア等のアイコンが中央のハブに集まり、光の道がユーザーへ戻る抽象画像を、Concept と No Addiction by Design の橋渡しとなる位置に配置した。ホームページには今回は反映せず、まずは DoubleHub プロダクトページのみで強く打ち出す。

### 変更ファイル

- `public/images/doublehub-user-centered-hub.jpg` — 新規追加。ToDo・カレンダー・読書・運動・ヘルスケア等のアイコンが DoubleHub に集まり、光の道としてユーザー自身に戻っていく抽象ビジュアル。
- `src/app/(marketing)/products/doublehub/page.tsx` — Trust & Privacy（セクション 9）と No Addiction by Design（セクション 9.5）の間に、新セクション「Information Flows Back to You — 情報の向きを、あなた自身へ。」を追加。ToDo・読書・運動・予定・ヘルスケアの記録は「アプリに引き止めるため」ではなく「あなた自身の判断に返すため」に使う、という思想を短い本文で提示し、その下に画像を大きめ（`max-w-4xl` の枠内、角丸 + 枠線 + シャドウ）で表示。下に補助キャプションを添えてある。alt は `ToDo、読書、運動、予定などの情報がDoubleHubに集まり、ユーザー自身へ戻っていく様子`。Concept→新ビジュアル→No Addiction by Design という流れで、思想を画像で挟み込みながら段階的に深める構成にした。
- `docs/web-renewal/DAILY_LOG.md` — 本エントリ追記。

### 検証

- `pnpm install` 成功（pnpm 9.15.9 / Node 20.20.1）。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。

---

## 2026-05-04 — 動画スロット導入の準備（Solution / DoubleHub Hero / カードのコーナー修正）

### 概要

`feature/prepare-product-video-captures` ブランチで、トップページの Solution セクション右側と DoubleHub プロダクトページ Hero 右側の静的スクリーンショットを「動画スロット（実機スマホ画面が動いているように見える短尺ループ動画）」に差し替える準備を入れた。動画ファイルそのものは user が iMovie で別途書き出して提供する流れになっているため、ファイルが配置されるまでは既存スクショに自動でフォールバックする。あわせて、DoubleHub プロダクトページの「ダブルが、生活の中心に。」（What's New）3 カードで、グラデーションオーバーレイ右上の角がスマホ画面側の丸みに沿わず四角く切れて見えていた問題を修正した。

### 変更ファイル

- `src/components/marketing/VideoSlot.tsx` — 新規追加。`videoSrc` を渡せば `<video muted autoPlay loop playsInline preload="metadata">` でループ再生し、未指定 / 読込失敗時は `posterSrc` の Next/Image にフォールバックするクライアントコンポーネント。`prefers-reduced-motion: reduce` のユーザーには自動再生を抑制する。
- `src/components/marketing/SolutionSection.tsx` — トップ Solution の右側 `<Image src="/images/doublehub-memory.webp">` を `<VideoSlot>` に差し替え。動画パスは `/videos/doublehub-home-solution.mp4`（未配置）、poster は従来の `/images/doublehub-memory.webp`。
- `src/app/(marketing)/products/doublehub/page.tsx` — Hero 右側の `<Image src="/images/DoubleHub-Concept.png">` を `<VideoSlot>` に差し替え。動画パスは `/videos/doublehub-product-hero.mp4`（未配置）、poster は `/images/DoubleHub-Concept.png`。あわせて What's New の各カード内側のメディア枠（`aspect-[9/16] overflow-hidden bg-[#0a0a0a]`）に `rounded-t-3xl` を追加し、グラデーションが内側の自前 `overflow-hidden` で四角に切られていた問題を解消。スマホ画面の丸みとカードの `rounded-3xl` に合わせて、グラデーションも上端のコーナーで自然に切れるようにした。
- `public/videos/README.md` — 新規追加。期待される 2 ファイル（`doublehub-home-solution.mp4` / `doublehub-product-hero.mp4`）と、iMovie 書き出しの推奨スペック（H.264 MP4、無音、5–12 秒ループ、9:16、短辺 720–1080px、1–3 MB 目安）、書き出し手順、必要に応じた `ffmpeg` 圧縮例を記載。差し替えはファイルを置くだけで完了し、コード変更は不要。

### 検証

- `pnpm install` 成功（pnpm 9.15.9 / Node 20.20.1）。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。
- 実動画ファイルは未配置のため、現状はどのページも従来どおり poster 画像（既存スクショ）が表示される（=見た目の後退なし）。

### 状況

- ブランチ: `feature/prepare-product-video-captures`（ローカル commit のみ、push / main マージは未実施）。
- user から実動画ファイル（パス: `public/videos/doublehub-home-solution.mp4`、`public/videos/doublehub-product-hero.mp4`）が提供され次第、追加 commit → push → main マージ → Vercel 自動デプロイの流れに進む予定。

---

## 2026-05-04 — 実動画ファイル投入（VideoSlot 最終反映）

### 概要

user から提供された実機キャプチャ動画（`tahuruhahusaitototuhuhesi.mp4`、約 1.39 MB / 1,393,482 bytes）を、`feature/prepare-product-video-captures` ブランチに投入した。トップページ Solution 右側と DoubleHub プロダクトページ Hero 右側の `<VideoSlot>` がこのファイルを参照し、自動再生（muted / loop / playsInline）でループ再生される。`prefers-reduced-motion: reduce` のユーザーには自動再生を抑制し、読込失敗時は従来どおり poster 画像にフォールバックする。

### 変更ファイル

- `public/videos/doublehub-home-solution.mp4` — 新規（約 1.39 MB）。トップ Solution セクション右側 `<VideoSlot>` が参照。
- `public/videos/doublehub-product-hero.mp4` — 新規（約 1.39 MB）。DoubleHub プロダクトページ Hero 右側 `<VideoSlot>` が参照。
- `docs/web-renewal/DAILY_LOG.md` — 当該エントリを追記。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。
- 既存コードは変更なし。VideoSlot のフォールバック経路は維持。

### 状況

- ブランチ: `feature/prepare-product-video-captures` を push し、`main` にマージする予定。
- マージ完了後、Vercel の自動デプロイで本番反映される想定。

---

## 2026-05-04 — モバイル横ジッター修正＋ヘッダー導線リフレッシュ

### 概要

トップページの実機動画投入後、スマホでスワイプするとトップページだけが横方向に微振動する不具合を修正した。原因は body にグローバルな横方向オーバーフロー対策がなく、framer-motion の `whileInView` で 16〜24px の x オフセットを使うセクション（IdealSection / SolutionSection / ProductCards）と Solution 動画スロットの寸法が重なって、スクロール反映時にビューポート外に一瞬はみ出すことだった。あわせてモバイルヘッダーの可読性（テーマトグルが幅を取りすぎ・Blog/Products への導線が弱い）を改善した。

### 変更ファイル

- `src/styles/globals.css` — body に `overflow-x: hidden; overflow-x: clip;` を追加（clip 未対応ブラウザ向けに hidden もフォールバック）。`overflow-x: clip` は sticky を破壊しないため、`MarketingHeader` の `sticky top-0` は従来どおり機能する。
- `src/components/marketing/IdealSection.tsx` — `<section>` に `relative overflow-hidden` を追加。x: -16 / x: 16 のスライドインによる一瞬の横はみ出しを節で吸収。
- `src/components/marketing/SolutionSection.tsx` — `<section>` に `relative overflow-hidden` を追加し、`<VideoSlot>` の親に `aspect-[800/1400]` を持つ枠を追加。動画/poster 切替時に intrinsic 800×1400 のまま親幅を押し広げないようにした。
- `src/components/marketing/ProductCards.tsx` — `<Section>` に `overflow-hidden` を付与。x: -24 のスタガーアニメーションが横スクロールを誘発しないようにする。
- `src/components/theme/ThemeToggle.tsx` — モバイル（md 未満）では現在のモード（Sun/Moon/Monitor）のみを丸ボタン 1 個で表示し、タップで Light / Dark / System を選べる Radix DropdownMenu に切り替え。デスクトップは従来の 3 状態セグメンテッドコントロールを維持。SSR スケルトンも mobile / desktop それぞれの形に分けた。
- `src/components/marketing/MarketingHeader.tsx` —
  - モバイル右肩に「Blog」直リンク（プライマリトーンの丸ピル）を追加。テーマトグル縮小で空いたスペースを使い、ブログをプロダクトと混同させない単独 CTA として配置。
  - モバイルメニューの構成をリファクタ：上部に Products リスト＋「プロダクト一覧を開く」(`/#products` 直行) ボタン、続いて視覚的に明確な区切り、Blog をプライマリトーン枠で強調、その下に About / Support を控えめに配置。max-h を `500px → 640px` に拡張。
  - `Menu/X/LogIn` に加えて `BookOpen / ChevronRight` を新たに import。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。
- ローカルの dev サーバーで `/_next/static/.../globals.*.css` 内に `body{...overflow-x: clip;...}` が出力されていることを確認。
- iPhone 想定（375 / 390px）の横幅でロゴ + テーマトグル(36px) + Blog ピル(約70px) + メニューボタン(36px) を gap-2 で配置しても折り返さないことをマークアップ上で確認（実機での視覚確認はリポジトリ内の Playwright 等は未導入のため未実施）。

### 状況

- ブランチ: `feature/fix-mobile-top-nav-overflow` を main から作成。
- 検証後 push → main マージ予定。マージ完了後、Vercel の自動デプロイで本番反映される想定。

---

## 2026-05-04 — トップ横ジッター追加修正＋ Product ショートカット導入

### 概要

前回の修正（body の `overflow-x: clip`）後もトップページのみ横方向ジッターが残っているという報告に対応。あわせて、モバイルヘッダーに Product ショートカットを追加した。Product 一覧ページは存在しないためページ遷移はせず、トップページ上にプロダクト一覧パネルがせり出す挙動とした。

### 根本原因（追加調査）

1. iOS Safari は body に `overflow-x: clip` を当てても、html 側に何の制約も無いと document スクロールが先に効き、framer-motion の `x: -16/-24` スライドイン中に微小な横スクロールが発生し得る。
2. ホーム限定の `SpotlightSection` は `<section>` に `overflow-hidden` が付いておらず、内部の `inset-[-15%]` ブラー装飾が親をはみ出していた（他ホームセクションは既に `relative overflow-hidden` 済み）。
3. `IdealSection / SolutionSection / ProductCards` の x 軸スライドイン自体がジッターの主原因。clip で見えなくしても、レイアウト計算上は数十px 広がる瞬間があり、ブラウザによってはタッチスクロールにフィードバックされる。

### 変更ファイル

- `src/styles/globals.css` — html にも `overflow-x: hidden; overflow-x: clip;` を付与。body に `position: relative; width: 100%; max-width: 100%;` を追加。html / body / main の三段クリップ体制に。
- `src/app/(marketing)/layout.tsx` — `<main className="flex-1 overflow-x-clip">` に変更。レイアウト直近のクリップで保険を掛ける。
- `src/components/marketing/IdealSection.tsx` — 2 つの motion.div の `x: -16/16` を `y: 16` フェードに統一。横スライドを廃止。
- `src/components/marketing/SolutionSection.tsx` — ステップカードの `x: -16` を `y: 16` に変更。
- `src/components/marketing/ProductCards.tsx` — カードの `x: -24` を `y: 24` に変更（ステージア演出は y 方向で踏襲）。
- `src/components/marketing/SpotlightSection.tsx` — `<section>` に `relative overflow-hidden` を追加。`inset-[-15%]` の装飾が親を超えないように。
- `src/components/marketing/MarketingHeader.tsx` —
  - `mobileProductsOpen` state を追加。モバイル右肩に Product ショートカットボタン（`LayoutGrid` アイコン）を新設。タップでヘッダー直下に Product 一覧パネルがせり出す。Product 一覧ページは存在しないため、ホーム文脈を保ったまま各プロダクトへ素早く到達するための軽量メニューとして機能。
  - モバイル幅 375px でも溢れないよう、Product / Blog ボタンはアイコンのみ（`sm:` 以上でテキスト表示）に。
  - 既存ハンバーガーメニューはそのまま、Products / Blog / About / Support を含む形で残置。
  - 既存の Products ドロップダウン（デスクトップ用）も従来通り保持。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ）。
- ホーム限定の x 軸 framer-motion アニメーションは `grep -rn "x: -\|x: [0-9]" src/components/marketing/` でゼロ件であることを確認。
- 三段（html / body / main）の `overflow-x: clip` で `documentElement.scrollWidth === clientWidth` がコード上保証される構成（ブラウザ実機計測は本環境にブラウザが無いため未実施）。

### 状況

- ブランチ: `feature/fix-home-overflow-product-menu` を main から作成。
- 検証後 push → main マージ予定。マージ完了後、Vercel の自動デプロイで本番反映される想定。

## 2026-05-04 05:00 JST — プロダクトメニュー自動クローズ対応

### 背景

トップ・プロダクト関連ページで、Product ショートカットパネルやハンバーガーメニュー、Products ドロップダウンを開いた状態で「画面外をタップ」「上方向にスクロール」しても閉じない、という UX 課題があった。ユーザーの「上にスクロールしたり、画面をタップするとメニューが自動で閉じるようにできますか」という要望に対応。

### 変更点

- `src/components/marketing/MarketingHeader.tsx` —
  - `headerRef` を `<header>` に紐付け、ヘッダー領域内（メニュー本体・トリガーボタン含む）のクリック/タップは「外側」と見なさないようにする判定基盤を追加。
  - `anyMenuOpen`（`open || productsOpen || mobileProductsOpen`）が真のときのみ、document/window に下記リスナーを `useEffect` でアタッチ。閉じた瞬間に確実に解除する形でメモリリーク・無駄な発火を防止:
    - `mousedown` / `touchstart`（passive）— ヘッダー外側のポインタ操作で全メニューを閉じる。
    - `scroll`（passive）— 直前の `window.scrollY` との差分で「上方向スクロール」（`delta < -8px`）を検知してメニューを閉じる。8px の閾値で慣性スクロールの戻りや微小ジッターを誤検知しない。
    - `keydown` — `Escape` でメニューを閉じる（アクセシビリティ向上）。
  - `closeAllMenus` ヘルパで 3 つの state を一括クリア。トリガーボタン押下時の挙動（`onClick` でのトグル）は変更せず、デザイン・既存導線は完全保持。
  - SSR/ハイドレーション安全（`'use client'` 配下、`useEffect` 内でのみ `window`/`document` にアクセス）。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 48 ページ生成完了）。
- メニュー閉時はリスナーゼロ（スクロール時のオーバーヘッドなし）。開時のみ最小限のリスナーを貼る方式。

### 状況

- ブランチ: `feature/auto-close-product-menus` を main から作成。
- 検証後 push → main マージ予定。マージ完了後、Vercel の自動デプロイで本番反映される想定。

## 2026-05-05 — アプリ連携ガイドページ追加（/app-linking/）

### 背景

iOS の各アプリ（DoubleHub / BookCompass）の設定画面から、ユーザーがアプリ間連携の意義と手順を確認できる安定 URL を必要としていた。現状は BookCompass × DoubleHub の双方向連携のみだが、今後 TrainNote / HubWallet など他アプリも順次対応していく前提で、共通の「アプリ連携ガイド」ページを 1 枚用意し、すべての対応アプリ設定画面からこのページにリンクする運用に揃える。

### 変更点

- `src/app/(marketing)/app-linking/page.tsx` — 新規ページを追加。Hero / Benefits（4 件）/ How to Link（3 ステップ・スクリーンショット付き）/ Supported Apps（DoubleHub・BookCompass 対応済み、TrainNote・HubWallet は今後対応予定）/ FAQ / CTA の構成。`Container`・`Section`・`Button` の既存 UI プリミティブと `next/image` を使用し、PC とモバイルの両方で読みやすいレスポンシブレイアウト。
- `src/app/sitemap.ts` — `staticPaths` に `/app-linking/` を追加。GSC 上で確実にクロール対象になるよう、他の静的ページと同じ `priority: 0.7` / `changeFrequency: monthly` で扱う。
- `src/lib/site/config.ts` — `footerNav.company` に `App Linking → /app-linking/` を追加。フッターから直接到達できるようにし、内部リンクの孤立を防ぐ。
- `public/images/app-linking-step-01-bookcompass-settings.jpg` — BookCompass 設定画面で「DoubleHub と連携」をタップする手順 1 のスクリーンショット（1080×2348）。
- `public/images/app-linking-step-02-doublehub-settings.jpg` — DoubleHub 設定画面で「BookCompass と連携」カードをタップする手順 2 のスクリーンショット（1080×2348）。
- `public/images/app-linking-step-03-doublehub-code-input.jpg` — DoubleHub のコード入力画面（手順 3）のスクリーンショット（1080×2348）。

### URL / メタ

- 公開 URL: `https://www.doublehub.jp/app-linking/`（trailingSlash: true）。App Store Connect のサポート URL のように、各アプリの設定画面から固定リンクとして安全に貼れる前提で `/app-linking/` を採用。
- `metadata.alternates.canonical` を `/app-linking/` に明示。OpenGraph / Twitter カードも設定済み。
- スクリーンショットは `next/image` で `width={1080} height={2348}` の intrinsic ratio を渡し、`max-width: 280–300px` のフレームに収めることでスマホスクリーンショットが意図的なデザインに見えるようにしている。`alt` は画面の中身が分かる説明文。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、Static 49 ページ）。`/app-linking` が `○ (Static)` として正しくプリレンダリングされていることを確認。
- ESLint / next.config.js の既存警告（`Invalid next.config.js options: eslint`、複数 lockfile 警告）は本変更とは無関係（main 時点で既に出ていたもの）。

### 状況

- ブランチ: `feature/add-app-linking-guide` を main から作成。
- 検証後 push → main マージ予定。マージ完了後、Vercel の自動デプロイで本番反映される想定。

---

## 2026-05-05 — アプリ連携ガイド（/app-linking/）の改修

### 背景

公開した `/app-linking/` ページに対して、以下のフィードバックが入った。

1. CTA の BookCompass App Store リンクが正しくない（古い App Store ID `id6741010284` を指していた）。
2. 連携手順がモバイルで読むには冗長すぎる。
3. 「アプリ間の移動が、ワンタップで滑らかに」のベネフィットカードは事実と異なる（実装されていない）。
4. このページの主な流入はアプリの設定画面からであり、Web 検索からの初見ユーザー向けのコピーではなく、すでにいずれかのアプリを使っているユーザーに対して連携の具体的な価値を語る内容に作り直す必要がある。

### 変更点

- `src/lib/site/config.ts` — `social.appStoreBookCompass` を、サイト内の他箇所（`src/app/(marketing)/products/bookcompass/page.tsx`、`src/components/marketing/SpotlightSection.tsx`、`src/app/(app)/app/(authed)/bookcompass/page.tsx`）と同じ canonical な App Store URL（`id6760604663`）に統一。CTA の「BookCompass を入手」ボタンの遷移先が初めて正しくなる。
- `src/app/(marketing)/app-linking/page.tsx`
  - **Benefits の改修**: 「アプリ間の移動が、ワンタップで滑らかに」のカードを削除。残り 3 枚も、アプリ内流入のユーザーに「連携で何が起きるか」を具体的に伝える内容に書き直し、4 枚構成（4 件）を維持。新しい 4 枚は (1) 読書記録がダブルの判断材料に加わる（BookCompass の本・Mutter・履歴を DoubleHub から参照）、(2) 初期設定をやり直さず興味の軸を引き継げる、(3) 連携範囲はユーザーの意思で決めて解除も可能、(4) TrainNote / HubWallet など今後の対応に備える、の構成。クロスアプリのワンタップ遷移など、未実装の体験には触れていない。
  - **Steps の簡潔化**: 各ステップの本文を 1〜2 行に圧縮。タイトルも「BookCompass の設定で〜」→「設定で〜」のように、eyebrow に既にアプリ名が出ていることを利用して短縮。スクリーンショットの最大幅を `max-w-[280px]` 固定から `max-w-[220px] sm:max-w-[260px] md:max-w-[300px]` に変更し、モバイル時に画像がカード全体を占めないようにスケール。`<ol>` の縦余白も `space-y-16` → `space-y-12`（モバイル）に詰めてスクロール量を削減。`sizes` 属性も新しいブレークポイントに揃え直し。
  - SEO/メタは触らず。`alt` も既存の説明文を維持（短縮しても画面の中身は伝わる内容のため）。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、TypeScript エラーなし、49 ページ静的生成）。`/app-linking` は引き続き `○ (Static)` で出力。
- 視覚的検証は CI なしでビルドエラーゼロを根拠にしたのみ（UI ブラウザ確認は実施していない旨を申し添える）。

### 状況

- ブランチ: `feature/refine-app-linking-guide` を main から作成。
- 検証後 push → main マージ予定。マージ完了後、Vercel の自動デプロイで本番反映される想定。


## 2026-05-08 — Support ページに HubWallet を追加

### 背景

HubWallet がプロダクトページとして公開されたため、サポート・お問い合わせ
対象にも追加する。

### 変更内容

- `src/app/(marketing)/support/_components/SupportForm.tsx` の
  `SERVICES` 配列に `'HubWallet'` を追加（Book Compass と「その他 / 全般」の間）。
- `src/app/(marketing)/support/page.tsx` の metadata.description と
  ヒーロー本文を `DoubleHub、TrainNote、Book Compass、HubWallet …` に更新。

### 検証

- `pnpm build` 成功（TS エラーなし）。
- ローカル dev サーバーで /support のお問い合わせ対象 select の中身を確認:
  ["DoubleHub", "TrainNote", "Book Compass", "HubWallet", "その他 / 全般"]。


## 2026-05-08 — プライバシーポリシーのプロダクト別構造化（ステップ1）

### 背景

HubWallet のリリースを前に、プライバシーポリシーのページ構造を整理。
これまで /privacy/ には DoubleHub 本体のポリシーが直書きされており、
TrainNote / BookCompass のポリシーは GitHub Pages 上の別リポジトリで運用されていた。
配置方針として「案B: ハブ + プロダクト別」を採用：

- /privacy/                  … ハブ（各プロダクトポリシーへの導線 + 共通事項）
- /privacy/doublehub/        … DoubleHub 本体（旧 /privacy/ の本文を移設）
- /privacy/trainnote/        … TrainNote（GitHub Pages から本文移植）
- /privacy/bookcompass/      … BookCompass（GitHub Pages から本文移植）
- /privacy/hubwallet/        … 本文受領後に追加予定（このコミットでは未作成。
                                ハブには「準備中」バッジで枠だけ表示）

### 変更内容

- `src/app/(marketing)/privacy/_components/PrivacyLayout.tsx` 新規作成。
  Privacy / <ProductLabel> パンくず + h1 + prose 本文 + 末尾の戻り導線という
  共通シェル。各プロダクトのプライバシーページから利用する。
- `src/app/(marketing)/privacy/page.tsx` をハブ化（旧 DoubleHub 本文は削除）。
  4 プロダクト分のリンクカード + 共通事項（事業者名・お問い合わせ・第三者販売
  しない方針 等）を表示。HubWallet は href:null + badge:「準備中」で非リンク。
- `src/app/(marketing)/privacy/doublehub/page.tsx` 新規作成。
  旧 /privacy/page.tsx の本文 (Ver.1.1.0 / 2026-04-18 更新) をそのまま移植。
- `src/app/(marketing)/privacy/trainnote/page.tsx` 新規作成。
  旧 https://growthlab710.github.io/trainnote-privacy-policy/ から本文移植
  （最終更新: 2026-03-25）。
- `src/app/(marketing)/privacy/bookcompass/page.tsx` 新規作成。
  旧 https://growthlab710.github.io/bookcompass-privacy-policy/ から本文移植
  （最終更新: 2026-04-01）。
- `src/app/sitemap.ts` に
  /privacy/doublehub/、/privacy/trainnote/、/privacy/bookcompass/ を追加。
  HubWallet は本文確定後に別途追加。

### 検証

- `pnpm build` 成功。/privacy, /privacy/doublehub, /privacy/trainnote,
  /privacy/bookcompass の 4 ページが static 生成されることを確認。
- ローカル dev サーバーで 4 ページの見た目を目視確認:
  - /privacy/ … ハブとして 4 カード + 共通事項。
  - /privacy/doublehub/ … 元の本文がそのまま表示、パンくず追加。
  - /privacy/trainnote/、/privacy/bookcompass/ … GitHub Pages 版と同等の本文。

### 残タスク（ステップ2 以降）

- HubWallet のプライバシーポリシー本文受領後:
  - /privacy/hubwallet/page.tsx を作成
  - ハブの HubWallet エントリの href を有効化、badge 削除
  - sitemap.ts に追加
- GitHub Pages 側 (trainnote-privacy-policy / bookcompass-privacy-policy)
  を新 URL への <meta refresh> リダイレクトに置き換え
- App Store Connect の各アプリのプライバシー URL を新 URL に差し替え（手作業）


## 2026-05-08 — HubWallet プライバシーポリシー初版を公開（ステップ2）

### 背景

HubWallet のプライバシーポリシー本文を受領 (PRIVACY_POLICY.md, 2026-05-08 版)。
ステップ1 で空けておいた /privacy/hubwallet/ 枠を埋め、ハブからのリンクを有効化。

### 変更内容

- `src/app/(marketing)/privacy/hubwallet/page.tsx` 新規作成。
  PRIVACY_POLICY.md を一次ソースとして全文反映:
  - 1. 適用範囲 / 2. 取得する情報（4 サブセクション）/ 3. 利用目的 /
    4. データの保存場所 / 5. 第三者提供および外部送信 /
    6. レシート画像および収入書類の取扱い / 7. 広告およびトラッキング /
    8. 利用者の権利 / 9. データの保存期間 / 10. お子様のプライバシー /
    11. 本ポリシーの変更 / 12. お問い合わせ窓口 / 改定履歴
  - 5. 章のフロー図は `<pre>` ブロックで等幅表示。
  - 5. 章の送信先一覧は専用テーブルで表示（prose の table を経由せず、
    not-prose で枠線・背景・段違い色を確実に当てる）。
  - 12. 章の外部リンクは noopener noreferrer 付き new tab。
- `src/app/(marketing)/privacy/page.tsx` の HubWallet エントリ:
  href: null → '/privacy/hubwallet/'、badge:「準備中」を削除。
  これでハブから普通にリンクされる扱いに。
- `src/app/sitemap.ts` に `/privacy/hubwallet/` を追加。

### 検証

- `pnpm build` 成功。/privacy/hubwallet/ が static 生成されることを確認
  （/privacy 配下は doublehub / trainnote / bookcompass / hubwallet の 4 ページ + ハブ）。
- ローカル dev サーバーで:
  - /privacy/ … HubWallet カードが普通のリンクに（バッジなし、→ 表示）
  - /privacy/hubwallet/ … ヒーロー、各章、フロー図、送信先テーブル、
    外部リンク、改定履歴まで意図通り描画。

### 残タスク（ユーザー作業）

- App Store Connect の HubWallet（ほか3アプリも）プライバシー URL を
  https://www.doublehub.jp/privacy/<slug>/ に差し替え。


## 2026-05-08 — HubWallet プライバシーポリシーを最新版で更新

### 背景

PRIVACY_POLICY.md の更新版（2026-05-08）を受領。前回反映した内容と
比べて、外部委託先や保存基盤の具体名を抽象化し、章数も整理されているため
ページ全体を最新本文で書き直した。

### 主な差分

- 1. 適用範囲: DoubleHub エコシステムへの言及を削除し、サポート窓口だけに
  かかる短い文に。
- 2.1 アカウント情報: 「Apple sub」「ID Token (短期 JWT, API 認証用)」など
  実装名 → 「Apple から提供されるユーザー識別子」「サインイン状態を確認する
  ための認証トークン」と抽象化。
- 4. データの保存場所: 「SwiftData」「Supabase」など実装名を削除し、
  「端末内」「クラウド同期機能」と一般語に。
- 5. 第三者提供および外部送信: フロー図 (Cloudflare Workers ─▶ Gemini API)
  と送信先表を削除。Cloudflare の言及は外し、Gemini API 1 本に絞った
  シンプルな箇条書き構成に変更。「当社が管理するサーバを経由」表現に統一。
- 章番号の整理: 旧10「お子様のプライバシー」を削除し、以降をシフト
  （10. 本ポリシーの変更 / 11. お問い合わせ窓口 / 改定履歴）。

### 検証

- `pnpm build` 成功。/privacy/hubwallet/ が最新本文で static 生成されることを確認。
- ローカル dev サーバーで該当ページを目視確認。第5章の表・コードブロックが
  消え、シンプルな箇条書きに変わっていること、全文の章番号が揃って
  いることを確認。


## 2026-05-09 — Support フォームの「お問い合わせ対象」を未選択+必須化

### 背景

サポートページ /support/ の「お問い合わせ対象」が DoubleHub をデフォルト
選択していたため、TrainNote / BookCompass / HubWallet のユーザーが
アプリからリンクで遷移してきたまま気付かずに送信し、
DoubleHub 宛として届いてしまう誤送信ケースが発生する懸念があった。

### 変更内容（方針 A: 未選択 + 必須化）

`src/app/(marketing)/support/_components/SupportForm.tsx`:

- 対象サービスの初期値を `SERVICES[0]`（DoubleHub）→ 空文字列に変更。
  select の先頭に `<option value="" disabled>-- 選択してください --</option>`
  を置いて未選択状態を示す。
- ラベルに必須マーク `*`（accent-warm 色）と「ご利用中のアプリを必ず
  選択してください。」の説明文を追加。
- 送信ハンドラで service が空のときに送信をブロックし、
  - select を accent-warm の枠線に切り替え、
  - 直下に role=alert の赤色エラーメッセージを表示、
  - select に focus + scrollIntoView してユーザーをガイド。
- 値が選ばれたら自動的にエラー UI を解除。
- aria-invalid / aria-describedby も付与してスクリーンリーダーにも伝える。

「お問い合わせ種別」と詳細以外の任意項目は変更なし（種別のデフォルトは
誤って届いても運用上の致命傷ではないため、UI の追加負担を避けた）。

### 検証

- `pnpm build` 成功。
- ローカル dev サーバーで以下を目視確認:
  - 初期表示で対象サービスが「-- 選択してください --」になり、必須マーク
    と説明文が出る。
  - 詳細を入れて未選択のまま送信 → 赤枠 + 「お問い合わせ対象を選択して
    ください。」のエラー表示、select に focus。
  - サービスを選ぶと UI が即座に通常状態に戻る。


## 2026-05-15 — HubWallet プロダクトページ更新（CSV 記述削除・¥380/月・比較表・15 秒紹介動画）

### 変更内容

`src/app/(marketing)/products/hubwallet/page.tsx`:

- 差別化セクション（自動連携型 行）の「OCR・手入力・音声・CSV のみ」から
  CSV を削除し「OCR・手入力・音声のみ」に変更。MVP リリースでは CSV
  インポート未提供のため。
- Privacy セクションのチェック項目「銀行・カード連携なし。OCR・手入力・
  音声・CSV のみ」からも CSV を削除。
- FAQ「銀行やクレジットカードと連携できますか？」の回答から
  「CSV インポート」記述を削除。
- FAQ「既存の家計簿アプリから移行できますか？」の項目自体を削除
  （CSV インポート対応予定が立っていないため）。
- Plus プラン価格を `¥480／月（仮） + 年額 ¥3,800（仮）` から
  `¥380／月` に変更。年額プランの記載は完全に撤去。
- Plans セクション下に Free と Plus の機能比較表を新設。比較項目は
  添付の huranBi-Jiao-2-3.jpg をソースに以下を反映:
  - AI OCR・音声・カテゴリ推定: Free 月 10 回 / Plus 月 500 回
  - 手入力: ✓ / ✓
  - 予算管理: 2 カテゴリ / 無制限
  - サブカテゴリ追加: — / 30 件
  - 定期支出: ✓ / ✓
  - レポート機能: ✓ / ✓
  - 親カテゴリ別レポート: — / ✓
- Free / Plus プランカードの説明文と機能箇条書きも同表に合わせて更新
  （CSV 箇条書きを除去、Plus に「予算管理は無制限カテゴリ」「サブカテゴリ
  追加（最大 30 件）」「親カテゴリ別レポート」を追記）。
- App Screenshots セクション冒頭に 15 秒の紹介動画
  (`/videos/hubwallet-product-intro.mp4`) を `<video controls muted
  autoPlay loop playsInline preload="metadata">` で配置。poster は
  `/images/hubwallet-screen-home.jpg`。9:19 の縦型枠で既存スクリーン
  ショットの見え方と整合。
- スクリーンショット差し替え:
  - `/images/hubwallet-screen-triage.jpg` ← 添付 suwaihuShi-Yi-2.jpg
    （仕分け — スワイプで「修正・保留・確定」）
  - `/images/hubwallet-screen-monthly.jpg` ← 添付 rehoto-5.jpg
    （月次レポート — 6ヶ月推移とカテゴリ別の進捗）
  - `/images/hubwallet-screen-voice.jpg` ← 添付 Yin-Sheng-Ru-Li-4.jpg
    （音声入力 — 話しかけて未整理に保存）
- 比較表用に `PlanCheck` 補助コンポーネントをファイル内に追加
  （on/off と accent の 2 値で ✓ / ―を表示）。

`public/images/`, `public/videos/`:

- 上記スクリーンショット 3 枚を同名上書き。
- `hubwallet-product-intro.mp4` を新規追加（約 8 MB、15 秒）。

### 検証

- `pnpm install --frozen-lockfile` 成功。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、53 ページ生成）。
- `/products/hubwallet` 含む全静的ページが従来通り SSG された
  ことを確認。CSV 文字列は同ページから完全に消えていることを grep で確認。

---

## 2026-05-15 — HubWallet ホーム/年間ビュー画像とアプリアイコン差し替え

### 概要

ユーザー追加リクエストに対応し、HubWallet のホーム画面・年間レポートのスクリーンショットを新版に差し替え、新しいアプリアイコン (AppIcon-3.jpg) をプロダクトページ・トップページの動線に反映した。

### 変更ファイル

`public/images/`:

- `hubwallet-screen-home.jpg` ← 添付 `homuHua-Mian.jpg`
  （Hero のスマホ枠、紹介動画 poster、ホームスクリーンショットすべてに反映）
- `hubwallet-screen-yearly.jpg` ← 添付 `rehotoXia-Duan-2.jpg`
  （App Screenshots の「年間ビュー — 支出見込みと来月予測」）
- `hubwallet-app-icon.jpg` ← 添付 `AppIcon-3.jpg` を新規追加

`src/app/(marketing)/products/hubwallet/page.tsx`:

- Hero バッジの 💰 絵文字を撤去し、`/images/hubwallet-app-icon.jpg`
  を `next/image` で表示する squircle 風アイコンに置き換え。

`src/lib/site/config.ts`:

- `products` 配列の `hubwallet` エントリに
  `appIcon: '/images/hubwallet-app-icon.jpg'` を追加。
  `MarketingHeader` の `ProductMenuIcon` がこれを拾い、PC ドロップ
  ダウン / モバイルメニューでもアプリアイコンが表示される。

`src/components/marketing/ProductCards.tsx`:

- `productIconMap` に `hubwallet` を追加（現状トップグリッドからは
  filter 済みだが、将来表示する場合の整合性を確保）。

`src/components/marketing/EcosystemTabs.tsx`:

- `panelIconMap.finance` を絵文字 💰 から画像版
  `/images/hubwallet-app-icon.jpg` に変更。トップページの
  Ecosystem タブで HubWallet ボタンに公式アイコンが表示される。

`src/app/(marketing)/app-linking/page.tsx`:

- HubWallet 行の 💰 絵文字バッジを `next/image` のアイコン表示に置換
  （他プロダクトと同じ 56x56 squircle）。

### 検証

- `pnpm install` 成功。
- `pnpm build` 成功（Next.js 16.2.4 / Turbopack、53 ページ生成）。
- 前回コミットの変更（CSV 言及削除・¥380/月・比較表・スクリーンショット
  /動画）は保持されていることを確認。

## 2026-05-16 — Book Compass プロダクト誘導記事を2本追加（reading-log-what-to-record / reading-habit-log-review）

### 背景

Book Compass の App Store 公開を機に、検索流入からアプリ DL に
つなげる SEO/プロダクト誘導記事を増やす。今回は読書記録アプリ
選定と読書習慣化という、Book Compass の主要なコンバージョン
経路に近い2クエリを狙った。HubWallet は App Store 審査中のため
記事内では言及していない。

### 追加ファイル

`content/blog/reading-log-what-to-record.mdx`:

- 「読書記録アプリで何を残すべき？続く人の記録項目を整理」
- 主キーワード「読書記録アプリ 記録項目」を想定。読了日・一言の
  気づき・短いメモ・また読み返したい理由の4項目に絞る考え方を
  解説し、Book Compass プロダクトページ／App Store へ誘導。
- 出典として app-liv（読書記録アプリ特集）と my-best（比較記事）
  を本文に引用。

`content/blog/reading-habit-log-review.mdx`:

- 「読書習慣が続かない人へ。記録と振り返りで読み続ける方法」
- 主キーワード「読書習慣 続かない」を想定。意志ではなく
  「軽く記録／可視化／振り返り」の3点セットで読書を継続する方法を
  整理し、Book Compass の本棚・記録・AI 対話で支える流れに接続。
- 出典として allisone のリーディング習慣に関する記事、my-best の
  読書記録アプリ比較を本文に引用。

### 整合

- 両記事ともリポジトリ既存の MDX 規約（純 Markdown、frontmatter
  に title/description/publishedAt/updatedAt/category/slug/
  readingTime/summary/tags/faq）に準拠。
- カテゴリは既存の "読書"（bookcompass-reading-memo と同じ）を
  使用し、関連記事スコアリング（同カテゴリ加点）でクラスター化
  されるようにした。
- 内部リンクは reading-ai-habit / bookcompass-reading-memo /
  reading-log-what-to-record ⇄ reading-habit-log-review と相互に
  張り、`/products/bookcompass/` への CTA をリード・終盤・関連
  記事の各所に配置。
- App Store URL は `siteConfig.social.appStoreBookCompass` と同じ
  id6760604663 を本文末で明示。
- 公開日は JST 2026-05-16。

### 検証

- `pnpm build` 成功（後述）。
- 静的生成された blog ルートに新スラッグが含まれることを確認。

## 2026-05-17 — トップヒーローの「DoubleHub の使い方を見る」ボタンのアンカー切れ修正

### 背景

トップページ Hero セクションの CTA「DoubleHub の使い方を見る」が
`href="#daily-choices"` を指していたが、ジャンプ先である
`DailyChoices` セクションの `<section>` 要素に対応する `id` が
未設定で、押しても画面が動かない状態だった。ユーザーから
「ボタンが意味をなさない」との指摘を受けて修正。

### 修正ファイル

`src/components/marketing/DailyChoices.tsx`:

- セクションルート要素に `id="daily-choices"` を追加。
  Hero のアンカーリンクから正しくスクロールするようになる。

### 追加監査

トップページ（`src/app/(marketing)/page.tsx`）から到達可能な
コンポーネント内の `href="#..."` を全件洗い出し、対応する
`id` の有無を確認:

- `#products` → `ProductCards.tsx:26` に `id="products"` あり、OK
- `#daily-choices` → 未設定（本修正で追加）

プロダクト詳細ページ側のアンカーも参考までに確認し、
`#plans` / `#features` / `#ai-coach` はいずれも対応する
`Section id="..."` が存在し問題なし。

### 検証

- `pnpm build` 成功（55 ページ、静的生成）。
- 既存のクラス名・構造には手を加えず、`id` 属性追加のみの
  最小差分（1 行）。

## 2026-05-19 05:55 UTC — HubWallet 正式リリース反映（App Store 配信中）

### 背景

HubWallet が App Store にリリースされたため、サイト全体で
「近日公開 / MVP リリース直前」表現を「App Store 配信中」へ
更新。導線として他プロダクト（DoubleHub・BookCompass・
TrainNote）と同じ App Store バッジ（Apple Marketing Tools
の `download-on-the-app-store` 黒・日本語）を採用し、
プロダクトページの導線アイコンを揃えた。

App Store URL:
`https://apps.apple.com/jp/app/hubwallet-ai家計簿/id6766543029`

### 修正ファイル

- `src/lib/site/config.ts`
  - `siteConfig.social.appStoreHubWallet` を追加（他 3 アプリと
    同じ並び・命名規則）。
  - `products[].comingSoonWeb` を HubWallet から削除（TrainNote
    側は引き続き保持）。
- `src/app/(marketing)/products/hubwallet/page.tsx`
  - `appStoreUrl` / `appStoreBadge` を導入（trainnote / bookcompass /
    doublehub と同じパターン）。
  - Hero バッジ「近日公開予定」→ 「App Store 配信中」（primary
    トーン）に変更し、CTA を App Store バッジ + 「プランを見る」
    の二段構成に差し替え。
  - 「現在は MVP リリース直前です…」キャプションを削除。
  - FAQ「いつから使えますか？」の回答を App Store 配信中の文面
    へ更新。
  - プラン注記「MVP リリース時点」→「初回リリース時点」、
    Premium 注記の「MVP リリース時点では未提供」→「現在は
    未提供」。
  - Flow Into DoubleHub 注記の「MVP では」→「初回リリース時点
    では」。
  - 最終 CTA を App Store バッジに差し替え、コピーを「App
    Store で配信中です」に更新。
- `src/components/marketing/EcosystemTabs.tsx`
  - HubWallet パネルの `status: 'coming'` → `'current'`、
    `statusLabel: 'Coming Soon'` → `'Current'`。
  - note の「MVP リリース直前」→「App Store で配信中」コピー。
- `content/blog/doublehub-personal-ai.mdx`
  - 「HubWallet（家計簿、準備中）」→ プロダクトページへの
    リンクに更新。
  - FAQ 回答内の「現在準備中です」→「App Store で配信中です」。

### 維持した内容

- HubWallet 価格は ¥380/月、年額プランなし。CSV エクスポート
  なし、新しいアプリアイコン、紹介動画、最新スクリーン
  ショットは前回までの修正をそのまま維持。
- ProductCards はトップでの 3 枚固定（HubWallet を `filter` で
  除外）の既存仕様を維持。
- app-linking ページの HubWallet 連携は「今後対応予定」
  のまま（連携機能が未対応であり、アプリ自体のリリースとは
  別軸のため）。

### 検証

- `pnpm build` 成功。
  - Next.js 16.2.4 (Turbopack) で 55 ページの静的生成。
  - TypeScript・lint エラーなし。
- App Store バッジは他プロダクトと同じ Apple Marketing
  Tools 提供アセット（`download-on-the-app-store/black/ja-jp`）
  を直接 `<img>` 表示。`height: 44` でハブ的 CTA 配置を 4 プロダクト
  間で揃えた（trainnote / bookcompass / doublehub と同じ）。


---

## 2026-06-04 (JST) — LP の「AIっぽさ」軽減 + ヒーロー背景動画 + リリース反映

ブランチ: `feature/reduce-ai-look`（main へ `--no-ff` マージ）

### 背景・方針

- ユーザー所感「サイトのデザインがAIっぽい」。大掛かりな刷新ではなく、まず
  2024-25 の AI/SaaS テンプレ署名だけを外科的に除去し、効果を見る段階的方針。
- 構成・文章・書体・配色・グラスヘッダーは維持。

### 実施内容

- **AIテンプレ署名の除去**（`refactor`）
  - グラデ光源（ぼかし円）を全削除: Hero / ProactiveSupport / ProductHero /
    Solution・Spotlight 背後 / ProductCards ホバー光。
  - ヒーローの ✨Sparkles + 丸ピル → 罫線+ラベル(SectionEyebrow)に統一。
  - ヒーロー見出しの虹色グラデ文字 → 黒インク。
  - Solution の 1/2/3 をグラデ円 → Problem と同じ大きな番号タイポに統一。
- **ヒーロー背景動画**（`feat`）
  - AI生成コンセプト図を廃し、人の日常に寄り添うコンセプト動画を背景に敷く。
  - 生成動画(3:2, 10s)を ffmpeg で圧縮: ぼかし(gblur sigma=8)焼込み・無音化・
    MP4(H.264) 約1.2MB / WebM(VP9) 約0.95MB。poster 静止画も生成。
  - テーマ背景色の薄い膜(opacity 0.48)で覆い、ライト/ダーク両対応。
  - muted/loop/playsInline 自動再生、prefers-reduced-motion 時は静止画のみ。
- **リリース反映 / ステータス最新化**（`feat`）
  - about: DoubleHub「開発中」バッジ削除、HubWallet カード追加（4プロダクト2×2）、
    導入文に「家計」を追加。
  - Roadmap: Shipped(リリース済み) 一覧に HubWallet を追加。
  - トップ Products: HubWallet 除外をやめ4枚に（見出し/領域文も4プロダクトへ）。
  - Spotlight: HubWallet の深掘り紹介（実機スクショ + App Store 導線）を追加。

### 方針変更（前回からの転換）

- 前回 Day で「ProductCards はトップ3枚固定（HubWallet を filter 除外）を維持」と
  記録していたが、HubWallet リリース済みを公平に見せるためユーザー要望で4枚に変更。

### 検証

- `pnpm build` 成功（Next.js 16.2.4 / 55ページ静的生成 / 型・ビルドエラーなし）。
- ローカルでライト・ダーク、自動再生、可読性を目視確認。ユーザー承認済み。

### 残課題 / 次の候補

- About に開発者本人の写真（顔出しなし＝後ろ姿/手元/遠景など）を追加して親近感を出す案を検討中。
  AI生成ではなく実写を使う（AIっぽさ回避のため）。素材入手後に追加予定。
- 圧縮用に ffmpeg を Homebrew で新規導入。raw 動画は `site/_video-src/`（リポジトリ外）に保管。

---

## 2026-06-04 (JST) — 公開後の微修正（中央寄せ/Ecosystem既定/Roadmap/FAQ）

ブランチ: `feature/web-polish-mobile-status`（main へ `--no-ff` マージ）

### 実施内容

- **SectionEyebrow の中央寄せズレ修正**
  - 番号なし中央寄せ時、「罫線＋ラベル」を1グループとして中央寄せしていたため
    ラベルが右にずれていた（モバイルで顕著）。中央寄せ時は罫線を出さず、ラベルを
    真の中央に。対象: Hero "Your Personal AI Partner" / IdealSection "Your Partner" /
    Spotlight / FAQ。番号付き(01〜06)は従来どおり。
- **EcosystemTabs の既定タブを HubWallet に**
  - `defaultValue: 'trainnote' → 'finance'`。並び順は不変。
  - HubWallet パネル2枚目の画像切れ（`hubwallet-screen-monthly.jpg` が存在しない）を
    実在の `hubwallet-screen-categories.jpg` に差し替え、alt も更新。
  - 「HubWallet は App Store で配信中」の note を削除（全プロダクト配信済みのため
    HubWallet だけ明記する必要がない）。
- **RoadmapSection**
  - Shipped 内「DoubleHub 本体 — リリース済み」→「DoubleHub 本体 — AI 活用 ToDo 管理」。
- **FaqSection**
  - 「DoubleHub はいつ使えるようになりますか？」を削除（リリース済みのため不要）。
  - 「TrainNote や Book Compass は単体でも使えますか？」→「TrainNote や Book Compass、
    HubWallet は単体でも使えますか？」へ HubWallet を追加。

### 検証

- `pnpm build` 成功（55ページ静的生成 / 型・ビルドエラーなし）。
- ローカルでモバイル幅の中央寄せ・既定タブ・FAQ をユーザーが目視確認、承認済み。

---

## 2026-07-03 (JST) — ブログ記事2本追加（Fable 5復活 / Claude Code 6月アップデート）

ブランチ: `feature/add-blog-fable-5-return`, `feature/add-blog-claude-code-june-2026`（それぞれ main へ `--no-ff` マージ）

### 実施内容

- **ブログ記事「Fable 5 が復活——19日間の全世界停止が『終わった』あとに残ったもの」を追加**
  - `content/blog/fable-5-return-july-2026.mdx`（カテゴリ: AIニュース）
  - 6/13公開の停止記事（`fable-5-mythos-5-export-suspension`）の続編。6/30の輸出管理解除、
    7/1のグローバル再提供、停止の引き金（Amazon研究者のセーフガード回避報告）、
    新サイバーセキュリティ分類器、Mythos 5 / Project Glasswing の現状を整理。
    前回記事への内部リンクあり。
- **ブログ記事「Claude Code 2026年6月アップデートまとめ」を追加**
  - `content/blog/claude-code-june-2026-updates.mdx`（カテゴリ: AIニュース）
  - ネスト型サブエージェント、フォールバックモデルチェーン、ツールマーケットプレイス、
    `claude mcp login`、`/rewind` の `/clear` 復元などを個人開発者視点で整理。
    ハーネス記事・Fable 5復活記事への内部リンクあり。

### 検証

- `pnpm build` 成功（各記事追加後に2回実行 / 型・ビルドエラーなし / ブログ34記事生成）。

---

## 2026-07-03 (JST) — ブログ記事追加（上半期の半年レビュー）※本日3本目

ブランチ: `feature/add-blog-half-year-review`（main へ `--no-ff` マージ）

### 実施内容

- **ブログ記事「上半期の自分をAIと振り返る——記録データから『半年レビュー』を作る方法」を追加**
  - `content/blog/half-year-review-with-ai.mdx`（カテゴリ: ライフデータ×自己理解）
  - 7月の折り返しタイミングに合わせた evergreen 記事。直近がAIニュース続きだったため
    プロダクト導線記事でバランスを調整。TrainNote / BookCompass / HubWallet / DoubleHub の
    4プロダクトページと既存記事4本への内部リンクあり。
  - 構成: 記憶での振り返りの歪み → 素材集め → AIへの問いの立て方（要約でなく変化と例外）
    → 下半期は「足す」より「守る」→ DoubleHubの方向性への接続。

### 検証

- `pnpm build` 成功（60ページ静的生成 / 型・ビルドエラーなし）。

---

## 2026-07-06 (JST) — DoubleHub プライバシーポリシーに日記（フォトダイアリー）を追記

### 実施内容

- `/privacy/doublehub` に日記機能の取り扱いを追記（DoubleHub Ver.2.0.0 対応）。
  - §1 取得情報: 日記の写真・気分・メモ（写真は端末のみ保存）を追加
  - §2 利用目的: 日記の記録・見返し・AI 一言コメント・状況読み取り・傾向学習を追加
  - §3 保存先と外部送信: **写真は端末＋iCloud バックアップのみ／当方サーバーに保存しない。
    AI の一言時のみ縮小画像を一時送信し当方・Gemini とも保存しない**旨を明記。
    メモ・気分・状況テキストは他 AI 機能と同様に送信され得る旨を追記
  - §5 ユーザーによる管理: 日記削除で端末内写真も削除される旨を追記
  - `lastUpdated` を 2026-07-06 に更新

### 判断・注意

- origin/main には HubWallet 連携の記載がなく、本追記も **HubWallet を含めていない**
  （local main に未 push の HubWallet 追記コミット `4ae2870` が存在したが、HubWallet は
  アプリ未公開のため今回は取り込まず、クリーンな origin/main 基点に日記のみを追加）。
  HubWallet 連携が公開される際に `4ae2870` 相当の追記を別途行う。

### 検証

- `pnpm build` 成功（型・ビルドエラーなし）。

---

## 2026-07-10 (JST) — ブログ記事追加（GPT-5.6 リリース + 初日のユーザー反応）

ブランチ: `feature/add-blog-gpt-5-6`（main へ `--no-ff` マージ）

### 実施内容

- **ブログ記事「GPT-5.6（Sol / Terra / Luna）登場——基本スペックと『使ってみた』初日の反応まとめ」を追加**
  - `content/blog/gpt-5-6-sol-terra-luna.mdx`（カテゴリ: AIニュース）
  - 2026-07-09（PT）一般公開のGPT-5.6を、基本スペック（Sol/Terra/Lunaの3層命名体系）・
    ベンチマーク（Terminal-Bench 2.1、Coding Agent Index）・新機能（max/ultra、
    Programmatic Tool Calling）・価格・同時発表のChatGPT Workまで整理。
  - **リアルタイム性の高い「初日のXでの開発者反応」節**を、ユーザー提供のX反応素材＋報道
    （CNBC / Digital Trends 等）と突き合わせて作成。ベンダー公表値・X反応それぞれに
    ファクトチェック注記を明示。
  - 内部リンク: `gpt-5-5-agentic-coding` / `fable-5-return-july-2026` /
    `ai-coding-agent-comparison-2026` / `llm-benchmark-guide-basics`。

### ファクトチェック方針

- 知識カットオフ（2026-01）以降の出来事のため、WebSearch/WebFetch で一次情報・報道を確認。
  Sol/Terra/Luna という命名、54%トークン効率化（Altman/CNBC）、価格、ChatGPT Work、
  Fable 5比較などを複数ソースで裏取り。OpenAI公式ページは403のため二次ソースで補完。

### 検証

- `pnpm build` 成功（61ページ静的生成 / 型・ビルドエラーなし）。

---

## 2026-07-11 (JST) — BookCompass プライバシーポリシー更新

ブランチ: `docs/bookcompass-privacy-audio`

### 実施内容

- `/privacy/bookcompass/` を BookCompass 2.0.0 の内省ノート・音声入力仕様に更新。
  - §1 取得情報: 内省ノート本文を追加し、音声データ自体は当方で保存しないことを明記
  - §2 利用目的: 内省ノートと音声認識による文字入力を追加
  - §3 保存先と外部送信: クラウドDBへ正式保存する対象、端末内下書き、Apple 音声認識の
    オンデバイス／サーバー経路、音声データ非保存、内省ノートを現時点で AI 分析へ
    送信しないことを明記
  - §5 ユーザー管理: ノート削除、端末内下書き、マイク・音声認識権限の変更方法を追加
  - ページ概要と `lastUpdated` を 2026-07-11 に更新

### 検証

- `pnpm typecheck` 成功（型エラーなし）。
- `pnpm build` 成功（61ページ生成、`/privacy/bookcompass` の静的生成を確認）。
- ローカル配信ページへ HTTP 200 でアクセスし、本文・更新日・Apple プライバシーポリシーへのリンクを確認。

---

## 2026-07-11 (JST) — BookCompass プライバシーポリシーの事業者名一般化

ブランチ: `docs/bookcompass-privacy-provider-generalization`

### 実施内容

- 公開ポリシーからクラウドDB製品名とサーバー実装名を削除し、以下の一般表現へ変更。
  - 「クラウドデータベース・認証基盤」
  - 「クラウドバックエンド上のサーバー処理」
- 取得データ、利用目的、国外データセンターで処理・保存される可能性は引き続き明記。
- 第三者提供欄を事業者カテゴリ表記に変更し、委託先へ適切なデータ保護を求める旨を追加。
- 音声送信先として説明が必要なAppleと、ユーザーコンテンツを処理するAI事業者の記載は維持。

### 検証

- `pnpm typecheck` 成功（型エラーなし）。
- `pnpm build` 成功（61ページ生成、`/privacy/bookcompass` の静的生成を確認）。

---

## 2026-07-11 (JST) — HubWallet / DoubleHub プライバシーポリシーにペイウォール計測の記載を追加

ブランチ: `feature/update-privacy-paywall-tracking`

### 背景

- HubWallet / DoubleHub の各 iOS アプリに「ペイウォール（有料プラン案内画面）の表示状況」を計測する機能を実装（表示日時・表示元の導線・アプリバージョン・RevenueCat 匿名利用者識別子等を自社 Supabase へ送信）。両アプリとも当該機能を含むバージョンを App Store へ申請済みのため、公開プライバシーポリシーへ記載を追加する。

### 実施内容

- `/privacy/hubwallet`
  - 第2.3項「自動的に記録される情報」にペイウォール表示状況を追記。
  - 第7項「広告およびトラッキング」を実態に合わせて更新。従来の「解析 SDK は一切組み込まれていません」を「第三者の広告 SDK・第三者の解析 SDK は組み込んでいません」に改め、当社自身による最小限のペイウォール計測（送信内容・送信先 Supabase・家計データは送信しない旨）を明記。ATT 非対象・IDFA 不取得の記載は維持。
  - 改定履歴に 2026-07-11 の項を追加。`lastUpdated` を 2026-07-11 に更新。
- `/privacy/doublehub`
  - 第1項「取得する情報」・第2項「利用目的」・第3項「保存先と外部送信」にペイウォール表示計測の記載を追加（広告・第三者マーケティングには利用しない旨を明記）。
  - `lastUpdated` を 2026-07-11 に更新。
- BookCompass / TrainNote のプライバシーページは変更なし。

### 検証

- `pnpm build` 成功（EXIT=0・Compiled successfully、`/privacy/hubwallet`・`/privacy/doublehub` を静的生成で確認）。

---

## 2026-07-16 (JST) — ブログ: 流入強化記事2本を追加（家計・日記カテゴリ新設）

ブランチ: `feature/add-inflow-articles`

### 背景

- 4アプリの大型アップデート（HubWallet 2.0.0 / DoubleHub 2.0.0 ほか）リリースを受け、ブログの空白領域だった「家計・サブスク系」「日記系」に課題起点のSEO記事を追加。告知ウェーブ（X・In-App Events）の受け皿を兼ねる。

### 実施内容

- `content/blog/subscription-forget-prevention.mdx` を新規追加
  - 「サブスクの解約忘れを防ぐ方法」。狙いクエリ: サブスク 解約忘れ／サブスク 管理／固定費。カテゴリ「家計」新設
  - HubWallet 2.0.0のトライアル終了アラート・更新前リマインド・今後の予定タイムラインを紹介、`/products/hubwallet/` へ導線
  - 表現ライン準拠: 自動解約はしない旨を明記・「解約すべき」の断定なし
- `content/blog/photo-diary-habit.mdx` を新規追加
  - 「日記が続かない理由と、写真1枚から続ける方法」。狙いクエリ: 日記 続かない／フォトダイアリー。カテゴリ「日記」新設
  - DoubleHub 2.0.0の日記（1日1枚・ダブルのリアクション・気分カレンダー・週次ふり返り=Plus）を紹介、`/products/doublehub/` へ導線
  - 表現ライン準拠: 「完全オフライン」不使用。「写真は端末の外に残らない／AI解析時のみ縮小画像を一時送信・保存されない」で記載

### 検証

- `pnpm build` 成功（EXIT=0・Compiled successfully・静的生成 63/63、新記事2ページ生成を確認）。

---

## 2026-07-17 (JST) — BookCompass プライバシーポリシーにペイウォール計測の記載を追加

ブランチ: `feature/update-bookcompass-privacy-paywall`

### 背景

- BookCompass 2.0.1 にペイウォール（Compass Pro 案内画面）の表示回数・表示文脈を自社 Supabase へ記録する機能を収載（表示日時・表示のきっかけとなった機能の種類・匿名ユーザーID・RevenueCat 識別子）。App Store 提出前に公開プライバシーポリシーへ記載を追加する（2026-07-11 の HubWallet / DoubleHub 対応と同趣旨。BookCompass 分の追随）。

### 実施内容

- `/privacy/bookcompass`
  - 第1項「取得する情報」に、アプリ内案内画面の表示履歴（表示日時・表示のきっかけとなった機能の種類・匿名ユーザーID・課金管理用の識別子）を追記。
  - 第2項「利用目的」に、表示状況の分析による品質改善・マーケティング分析を追記（第三者広告目的での利用・外部提供は行わない旨を明記）。
  - `lastUpdated` を 2026-07-17 に更新。

### 検証

- `pnpm build` 成功（全ルート静的生成を確認）。

---

## 2026-07-16 (JST) その2 — ブログ: 思想記事シリーズ4本を掲載（カテゴリ「思想」新設）

ブランチ: `feature/add-philosophy-articles`

### 背景

- Note公開済みの思想記事シリーズ「AI時代の分かれ道」①〜③のブログ版（在庫）と、続編①（お金＝自己紹介）をサイトへ掲載。以後の運用は「ブログ先出し→Note転載」（2026-07-16のマーケセッションで決定。思想記事のみ両載せ、実用記事はブログ専用）。

### 実施内容

- 新規4記事（カテゴリ「思想」）:
  - `ai-two-types-of-information`（① 情報には2種類ある）series: AI時代の分かれ道
  - `information-fatigue`（② 情報疲れの正体）同series。原稿の誤字（「調べればå」）を修正して掲載
  - `grow-your-own-ai`（③ もう一人の自分を育てる）同series
  - `money-self-introduction`（続編① お金＝自己紹介）series: 責めない・観察するテクノロジー
- シリーズナビ・次回予告を相互リンク化。③④の【アプリ紹介記事リンク】は `/products/doublehub/`・`/products/hubwallet/` へ差し替え。Note用フッター・ハッシュタグはブログ向けに調整

### 検証

- `pnpm build` 成功（EXIT=0・静的生成 67/67、新規4ページ生成を確認）。

---

## 2026-07-16 (JST) その3 — ブログトップのUI改善（新着の視認性＋連載シリーズ圧縮）

ブランチ: `feature/update-blog-index-ui`

### 背景

- 連載シリーズカード（全話リスト表示・2列×2段）が縦に大きく、最近の投稿がスクロールしないと見えない／新着かどうかがパッと見で分からない、という課題（ユーザー指摘）への対応。

### 実施内容

- `src/lib/content/series-meta.ts` 新規: シリーズ名→1行キャッチ＋説明のメタ定義（4シリーズ分。未定義は第1回のdescriptionにフォールバック）
- `SeriesSection.tsx` をコンパクト化: 全話リストを廃止し「キャッチ＋シリーズ名＋説明（2行clamp）＋全N回・最新日付・第1回から読む」の説明カードに変更。md以上3カラム1段、モバイルは横スクロール（snap）。カードのリンク先は第1回
- `BlogExplorer.tsx`: 記事カードに **NEWバッジ**（公開14日以内）を追加、日付をカード上部右へ移動、直近14日は「今日/昨日/N日前」の相対表記。判定は閲覧時刻ベース（マウント後に有効化しhydrationミスマッチと静的ビルドの鮮度ズレを回避）

### 検証

- `pnpm build` 成功（EXIT=0・静的生成 67/67）。

---

## 2026-07-16 (JST) その4 — シリーズ説明文の見切れ修正

- `series-meta.ts` の説明文4本を2〜3行に収まる長さへ圧縮（見切れ「…」の解消。ユーザー指摘対応）
- `SeriesSection.tsx` の clamp を 2行→3行に緩和（フォールバック時の保険として維持）
- `pnpm build` 成功（EXIT=0・67/67）

---

## 2026-07-20 (JST) — サイト全体の情報最新化（4アプリの公開済みバージョンへ同期）＋CMO観点の改善

ブランチ: `feature/update-site-refresh-202607`

### 背景

- 各プロダクトページの情報が古く（DoubleHubはVer.1.1.0表記のまま）、公開済みの大型アップデートが未反映だった。正本 `マーケティング/10.情報/アプリバージョン・機能履歴.md`（2026-07-20時点: BookCompass 2.0.1 / TrainNote 3.1.0 / HubWallet 2.0.0 / DoubleHub 2.1.0）へ同期。
- 審査待ちバージョン（BookCompass 2.1.0「ブックバディの一言」・TrainNote 3.2.0）は掲載しない方針を厳守。

### 実施内容

- **DoubleHub** (`products/doublehub/page.tsx`): Ver.2.1.0へ更新。日記セクション新設（1日1枚・カレンダー・「写真は端末から出ません」）、未来日記セクション新設（「もしもの続き」語彙・「材料が集まった月に届く」表記・予測/占い否定の明示）。旧Ver.1.1.0ハイライトは「Integrations」に再編、改善点リストは削除。プランをFree/Plus/Premiumの3枚構成に刷新（アプリ内ペイウォール比較表と整合: リアクション週3/毎日、ふり返り月1/毎週、仕分け月20回/無制限、評議会=Premium）。FAQに日記写真の保存先・未来日記の2問を追加。JSON-LD（softwareVersion 2.1.0・Premiumオファー・featureList・LifestyleApplicationへ変更）とメタデータを日記軸に更新。ホームお知らせは統合フィード表記へ修正
- **BookCompass** (`products/bookcompass/page.tsx`): 読書特集号・読書ドキュメンタリー（読者の声つき）・読前の問い/フラッシュバック/本と本のあいだをFeaturesに追加。チャット相手選択（2.0.1）を反映。プラン比較表に特集号（半年1号/90日ごと）・ドキュメンタリー（月15回）の行を追加
- **TrainNote** (`products/trainnote/page.tsx`): ボディフォト（撮影・2〜4枚比較・TrainNote内のみ保存）、AIボディ変化レポート＋XP（AI Coach Plus）、コーチチェックイン（16問カタログ・出典チップ）を追加。表現ラインを厳守（身体変化の断定なし・「継続の振り返りを手伝う」表現）
- **HubWallet** (`products/hubwallet/page.tsx`): サブスク・固定費管理（トライアル終了/更新前/解約期限の通知・タイムライン・コスト多面表示）、月次レポート刷新、変動固定費入力、コントロールセンター撮影を追加。「解約手続きは代行しない」FAQを新設（自動解約の誤解防止）。旧Premium将来予定ボックス・「初回リリース時点」「Phase 2」等の古い表記を削除
- **ホーム関連** (`config.ts`・`Hero`・`RoadmapSection`・`SpotlightSection`・`EcosystemTabs`): 4アプリのカード文言を現行機能へ同期（DoubleHub=日記軸、HubWallet=サブスク管理、TrainNote=ボディフォト、BookCompass=特集号）。Heroの列挙に「日記」を追加

### 表現ラインの適用

- DoubleHub: 生産性語彙・「完全オフライン」不使用。「写真は端末から出ません」「想像上のシミュレーション」等のOK語彙のみ使用。未来日記は「毎月」と言わず「材料が集まった月に」
- HubWallet連携（DoubleHub側で結合済みだが公開ポリシー未記載）はサイトに掲載せず

### 検証

- `pnpm build` 成功（EXIT=0・エラー/警告なし・全ページ静的生成）

---

## 2026-07-20 (JST) その2 — 優先度Aスクリーンショット6枚の組み込み

ブランチ: `feature/add-screenshots-202607`

### 背景

- 前回のサイト最新化で新設した日記・未来日記・特集号・サブスク管理の各セクションがテキストのみだったため、ユーザー提供の実機スクショ6枚を組み込み。

### 実施内容

- 画像処理: 全6枚を幅860pxへリサイズ・JPG最適化（74〜314KB）。**DoubleHub日記タブのスクショは「週のふり返り」行に人名が写っていたため、PILでガウスぼかしを適用してから配置**（公開サイトへの実名掲載を回避）
- 配置画像: `doublehub-diary-entry.jpg`（日記投稿詳細）・`doublehub-diary-tab.jpg`（日記タブ全景）・`doublehub-future-diary-cover.jpg`（未来日記表紙）・`bookcompass-special-issue-cover.jpg` / `-inside.jpg`（特集号表紙・中面）・`hubwallet-recurring-dashboard.jpg`（固定費・サブスクダッシュボード）
- **DoubleHub** (`products/doublehub/page.tsx`): 日記セクションのモック「リアクション例」を実画面2枚（投稿詳細＋日記タブ）に置き換え。未来日記セクションを表紙画像＋説明カード縦積みの2カラムへ再構成。「ぼかし処理あり」「実際の利用イメージ」の注記を追加
- **BookCompass** (`products/bookcompass/page.tsx`): Featuresグリッドの特集号カードを独立セクション「読書特集号」（4.5節・表紙＋中面の2枚showcase）へ格上げ。「AI生成コンテンツを含む」注記つき
- **HubWallet** (`products/hubwallet/page.tsx`): スクショギャラリー先頭に固定費・サブスクダッシュボードを追加。ギャラリー注記を「サンプルデータ」表記に更新
- **トップページ** (`SpotlightSection.tsx`): HubWalletのSpotlight画像を旧ホーム画面→固定費・サブスクダッシュボード（2.0.0の顔）に差し替え
- 受け渡し用 `_incoming/` は処理後に削除（未加工の元画像をリポジトリに残さない）

### 検証

- `pnpm build` 成功（EXIT=0・エラー/警告なし・静的生成 67/67）

---

## 2026-07-20 (JST) その3 — 「ダブルの理解」スクショ2枚差し替え＋Integrationsカードの装飾ぼかし除去

ブランチ: `feature/update-understanding-screenshots`

- DoubleHubページ Features「Memory」の画像を新設計の「ダブルの理解」ダッシュボード（理解スコア70/100リング・領域別内訳）に差し替え（`doublehub-understanding-dashboard.jpg`）。本文も「理解のスコアと『いま活きている理解』を確からしさの根拠つきで確認できる」表現へ更新
- Integrations「BookCompass Link」カードの画像（週次レポート画面の流用だったもの）を「いま活きている理解＋今週のふり返り」画面に差し替え（`doublehub-understanding-insights.jpg`）
- Integrationsの3カード右上にあった赤・青・紫のグラデーションぼかし装飾を削除（角で切れて尖って見える違和感の解消。ユーザー指摘）。`accent` プロパティも撤去
- 未使用となった旧 `doublehub-understanding.jpg`・`doublehub-weekly.jpg` を削除
- `pnpm build` 成功（EXIT=0・エラー/警告なし・67/67）

---

## 2026-07-23 (JST) — Geminiモデル発表ブログ記事の追加

ブランチ: `feature/add-blog-gemini-3-6-flash`

### 背景

- ユーザー依頼で、2026-07-21に発表されたGeminiの新モデル群に関するブログ記事を新規作成。「ファクトチェックして事実のみ書く」要件のため、一次情報と複数報道を突き合わせて執筆。

### 実施内容

- 新規記事 `content/blog/gemini-3-6-flash-3-5-flash-lite-july-2026.mdx` を追加（category: AIニュース / readingTime: 10）
- 扱ったモデル: **Gemini 3.6 Flash**（出力トークン約17%削減・出力単価$9.00→$7.50・DeepSWE 37%→49% 等）、**3.5 Flash-Lite**（毎秒約350トークン・入力$0.30/出力$2.50）、**3.5 Flash Cyber**（脆弱性発見/修正特化・CodeMender経由で政府/パートナー限定）。加えて未発表の **3.5 Pro**（Bloomberg報道: 社内性能目標未達で遅延）と事前学習開始済みの **Gemini 4** にも言及
- **ファクトチェック補正**: ①発表日は「今日」ではなく7/21 ②「3.6単体」ではなく3モデル同時発表 ③3.5 Proは未発表——をユーザーに共有のうえ訂正して執筆
- 出典を本文にインライン明記（[Google公式ブログ](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-6-flash-3-5-flash-lite-3-5-flash-cyber/) / 9to5Google / TechCrunch）。ナレッジカットオフ（2025-01→2026-03）は公式ブログに記載がなく報道ベースのため、その旨を本文に注記
- 内部リンク（GPT-5.6・Fable 5・ベンチマーク入門・課金上限・コーディングエージェント比較）＋FAQ 5問＋summary を付与しSEO/AIO対応

### 検証

- `pnpm build` 成功（EXIT=0・エラー/警告なし・静的生成 68/68、新記事HTML生成を確認）

---

## 2026-07-25 (JST) — TrainNote プライバシーポリシーの写真・ビジュアルスコア対応

ブランチ: `feature/update-trainnote-privacy-visualscore`

### 背景

- TrainNote v3.2.0 (build 2) の App Store 提出準備中に、**公開中のポリシーが 2026-03-25 版のまま**で、写真関連の記載が一切ないことが判明。
- アプリ側は v3.0.0 でボディフォト（進捗写真ライブラリ）と AIボディ変化レポート（写真を外部AIへ送信）を、今回さらに **ビジュアルスコア**（写真のAI採点）をリリースする状態で、実態とポリシーが乖離していた。
- App Store ガイドライン 5.1.1 / 5.1.2（センシティブデータの開示）および App Privacy 表記との整合上、提出前の是正が必要と判断。
- アプリ側リポジトリ（TrainNote）の `docs/index.html`（2026-06-20 版）には写真条項が入っていたが**未公開**だったため、その内容＋ビジュアルスコア条項をこちらへ反映した。

### 実施内容

`src/app/(marketing)/privacy/trainnote/page.tsx` を更新（2026-03-25 → 2026-07-25）。

- **1. 取得する情報**: 進捗写真ライブラリ／ボディ変化レポートの写真、ビジュアルスコアの採点結果（部位ごとのスコア・基準写真の指定・採点日時）を追加。アプリ設定に体脂肪率を追記
- **2. 利用目的**: 進捗写真ライブラリの提供・ボディ変化レポート作成、ビジュアルスコアの採点／推移表示を追加
- **3. 保存先と外部送信**: 写真はアプリ専用領域に保存され iOS写真ライブラリへ自動保存されない旨、レポートAI生成時の送信範囲、写真の永続保存をしない旨、共有カードに実写真を含めない旨を追加。加えてビジュアルスコアについて「**ユーザーが採点を実行したときのみ**写真を送信」「撮影・保存だけでは送信されない」「**初回に同意画面**を表示し同意時のみ採点」「スコアは端末内保存・他ユーザーと共有／比較しない」を明記
- **5. ユーザーによる管理**: レポート作成またはビジュアルスコア採点を実行しない限り写真は外部送信されない旨を追加
- **6. 健康関連情報**: レポート／ビジュアルスコアは見た目の変化の目安であり、筋肉量・体脂肪率・身体サイズの測定や健康状態の診断ではない旨を追加
- metadata description にボディフォト・ビジュアルスコアを追記

### 検証

- `pnpm build` 成功（エラーなし。静的生成ルート一覧に `/privacy/trainnote` を確認）

---

## 2026-07-26 (JST) — 思想記事⑤「そのアプリは、あなたを"反省させる"ように作られている」を公開

ブランチ: `feature/add-blame-vs-observe-technology`

### 背景

- 連載「責めない・観察するテクノロジー」第2回。原稿は `/Users/user/Development/Note/思想記事/philosophy-note-05.md`。
- 2026-07-16 決定の**両載せ運用**（思想記事は doublehub.jp ブログ先出し → Note 転載）に従い、ブログ側を先に公開する。Note 転載はユーザーが後日実施予定。
- 2026-07-17 決定で本記事（⑤）は「独立公開」指定（リリース同期不要）。⑥「相関は見せるが命じない」は DoubleHub 2.1.0 の告知施策と束ねる想定。

### 実施内容

- 新規記事 `content/blog/blame-vs-observe-technology.mdx` を追加（category: 思想 / series: 責めない・観察するテクノロジー / readingTime: 9）
- 内容: "反省させる設計"の具体例（赤字警告・ストリーク・バッジ・朝の通知）→ 人は否定される場所から離れるため長期では失敗する → 同じデータから作れる"観察する技術"との対比 → **「それは監視では？」への正面回答**（目的が正反対／データの主導権が本人にあるか）→ 観察する技術が少ない理由（短期の数字を動かさない）
- 内部リンク: 連載第1回 [money-self-introduction]、三部作①②③（ai-two-types-of-information / information-fatigue / grow-your-own-ai）、[/products/hubwallet/]
- `summary` を付与（AIO 対応）。FAQ は思想カテゴリの既存記事（money-self-introduction）に合わせて非設置
- 既存記事 `content/blog/money-self-introduction.mdx` の末尾を更新し、本記事への内部リンクを追加（「順次掲載していきます」→ 公開済み記事へのリンクに差し替え）

### 検証

- `pnpm build` 成功（EXIT=0・エラーなし。静的生成 45 記事、`/blog/blame-vs-observe-technology` の HTML 生成と sitemap 収録を確認）

---

## 2026-07-26 (JST) — DoubleHub プライバシーポリシーに利用状況データ収集の節を追記

ブランチ: `feature/update-doublehub-privacy-usage-events`

### 背景

- DoubleHub アプリ側で、継続利用の分析を目的とした最小限の利用状況イベント（アプリ起動、日記の作成、週次ふり返り・未来日記の閲覧）の記録を行う構成になったため、公開中のポリシーに開示が必要になった。
- 既存ポリシーはペイウォール表示計測（2026-07-11 追記）までしかカバーしておらず、日記操作等のイベント送信について記載がない状態だった。
- 文面はユーザー確定版をそのまま使用。特定のサービス名は書かず「開発者のサーバー」という表現で統一する方針（ユーザー確定事項）。

### 実施内容

`src/app/(marketing)/privacy/doublehub/page.tsx` を更新（最終更新日 2026-07-11 → 2026-07-26）。

- **4. 利用状況データの収集について** を新設。「3. 保存先と外部送信」（末尾にペイウォール表示計測の項目がある節）の直後に挿入
  - 送信対象は操作の種類（アプリの起動、日記の作成、週次ふり返り・未来日記の閲覧）、発生日時、アプリのバージョン情報のみである旨を明記
  - 日記の本文・写真・気分など記録の中身は一切送信しない旨
  - イベントにアカウント識別子は含まれるが、日記等の内容データと照合・紐づけて利用しない旨
  - 収集データは機能改善・利用状況の分析のみに使用し第三者提供しない旨
- 新設に伴い以降の章番号を繰り下げ（第三者提供 4→5、ユーザーによる管理 5→6、安全管理 6→7、改定 7→8、お問い合わせ先 8→9）。外部からのアンカー参照がないことを確認済み

### 検証

- `pnpm build` 成功（EXIT=0・Compiled successfully、`/privacy/doublehub` の静的生成を確認）

---

## 2026-07-26 (JST) — Claude Opus 5 発表48時間レビュー記事を公開

ブランチ: `feature/add-blog-claude-opus-5`

### 背景

米国時間2026年7月24日にAnthropicがClaude Opus 5をリリース。発表直後のリアルタイムな評判（X上の投稿、2026-07-26 9:30 JST時点にGrokで収集）を含む鮮度の高いAIニュース記事として追加する。SEOに加えAIO（AI検索最適化）を強化する方針。

### 実施内容

- `content/blog/claude-opus-5-review-july-2026.mdx` を新規作成（カテゴリ: AIニュース、readingTime 11）
  - 公式ファクト（価格 $5/$25、1Mコンテキスト、Effort 5段階、Fast mode 約2.5倍速・価格2倍、misaligned スコア 2.3、サイバー分類器介入 Fable 5 比約85%減、ベンチマーク5種）は Anthropic 公式発表・API文書・複数報道で裏取りしたもののみ断定表記
  - X由来の評判は「〜という声／報告」の伝聞形式に統一し、収集時点（2026-07-26 午前9時半 JST）を本文に明記
  - AIO対策: frontmatter `summary`（自己完結の要約）+ `faq` 5問（FAQPage JSON-LD 自動生成）。回答に日付・数字を明記
  - 内部リンク6本（Opus 4.7 レビュー / Fable 5 復活 / GPT-5.6 / Claude Code auto mode / Gemini 3.6 Flash / ベンチマーク入門）、外部リンクは Anthropic 公式発表
- `public/llms.txt` の「AIニュース・AI情報」セクションに本記事を1行追記（AIO対策）

### 検証

- `pnpm build` 成功（ブログ生成パス 45→46、`claude-opus-5-review-july-2026` の HTML 生成と sitemap.xml 収録、FAQPage JSON-LD 5問の出力を確認）

---

## 2026-07-29 (JST) — サポートページに機種変更・バックアップの案内を新設

ブランチ: `feature/add-support-device-transfer`

### 背景

- 競合レビュー採掘の結論「バックアップ手段の明示自体が獲得障壁への防御になる」への対応。
- 日記カテゴリ最大の離脱要因である**データ消失不安**（「機種変更したら日記が消えるのでは」「端末が壊れたらどうなる」）に対し、インストール前・利用中の双方で参照できる公式の説明を用意する。
- DoubleHub の日記はローカル保存（サーバー非保存）である一方、ToDo・メモ・チャット履歴等はアカウントに紐づくため、**どのデータが何で戻るのか**を切り分けて示す必要があった。
- 今後アプリ内（設定画面等）から直接リンクする想定のため、アンカー ID を固定する要件付き。

### 実施内容

`src/app/(marketing)/support/page.tsx` に新セクション **「機種変更・バックアップとデータのご案内（DoubleHub）」** を追加。

- 配置: サポートフォームの直後、「よくお寄せいただく確認事項」の直前
- `<Section spacing="md" id="device-transfer">` で**固定アンカー `device-transfer`** を付与
  - ディープリンク: `https://www.doublehub.jp/support#device-transfer`
  - アプリ内から参照されるため ID は変更しない旨をソース内コメントに明記
- 見出し 5 本構成（文面はユーザー確定版をそのまま使用）
  - **日記データの保存場所** — 日記（本文・写真・気分/充実度）は端末内のみ、当社サーバーには保存しない
  - **機種変更のとき** — iCloud バックアップからの復元で日記も引き継がれる。事前に iCloud バックアップの有効化と直近バックアップの確認を案内
  - **大切なご注意** — バックアップなしの紛失・故障では日記を復元する方法がない旨を明示（「消えません」等の保証表現は使わない方針）
  - **アカウントで戻るデータ** — ToDo・メモ・チャット履歴・AI の記憶は同じアカウント（Apple でサインイン）で継続利用可能
  - **ゲストでご利用の方へ** — ゲスト利用時は端末変更・初期化で引き継げないため、事前の Apple サインインを案内
- スタイルは既存サポートページに準拠（`Section` / `Container width="narrow"`、h2 は `font-display text-lg font-semibold`、h3 は `text-base font-semibold`、本文は `text-sm leading-relaxed text-text-muted`）。新規スタイル・新規コンポーネントは追加していない
- 日本語本文は 1 段落 1 行で記述（JSX が改行を半角スペースに畳むため、和文に不要な空白が入るのを回避）

### 検証

- `pnpm build` 成功（EXIT=0・Compiled successfully、`/support` の静的生成を確認）
- 生成物 `.next/server/app/support.html` に `id="device-transfer"` の出力を確認
- 全 5 段落について、レンダリング後の和文にスペース混入がないことを文字列一致で確認

---

## 2026-07-30 (JST) — 日本語の約物に隣接した太字（`**`）が描画されない不具合を修正

ブランチ: `feature/fix-cjk-bold-rendering`

### 背景

- ブログ記事の一部で `**` がそのまま画面に表示されているとの指摘。
- 原因は CommonMark の **delimiter run の flanking 規則**。`**` の内側に「」や "" 等の約物が来て、外側が日本語文字だと、開始／終了デリミタとして認識されない。
  - 開始側が壊れる例: `…あなたを**"変えようとする"もの…`（`**` の直後が約物 `"`、直前が日本語文字）
  - 終了側が壊れる例: `…理解しているか」**という競争軸…`（`**` の直前が約物 `」`、直後が日本語文字）
- 記事本文は正しい Markdown のつもりで書かれており、**執筆側の書き方ではなくレンダラ側の CJK 非対応**が原因。今後の記事でも同じ形で再発するため、記事の個別書き換えではなくパイプラインで根本対処する方針とした。

### 実施内容

`src/lib/content/markdown.ts` のパイプラインに **`remark-cjk-friendly` (2.3.1)** を追加（`remarkGfm` の後、`remarkRehype` の前）。

- 依存追加: `pnpm add remark-cjk-friendly`（dependencies）
- 記事（`content/blog/*.mdx`）は **1 文字も変更していない**
- 打消し線（`~~`）は全 46 記事で未使用のため、`remark-cjk-friendly-gfm-strikethrough` は導入不要と判断

### 修正された箇所（12 記事 17 ペア）

| ファイル | 行 |
| --- | --- |
| `ai-critical-thinking.mdx` | 13 |
| `ai-two-types-of-information.mdx` | 104 |
| `ai-workslop-bottleneck.mdx` | 13 |
| `blame-vs-observe-technology.mdx` | 40, 62 |
| `claude-opus-5-review-july-2026.mdx` | 115, 125 |
| `gemini-3-6-flash-3-5-flash-lite-july-2026.mdx` | 50, 126 |
| `gpt-5-6-sol-terra-luna.mdx` | 90, 154 |
| `grow-your-own-ai.mdx` | 118 |
| `information-fatigue.mdx` | 98 |
| `money-self-introduction.mdx` | 110 |
| `subscription-forget-prevention.mdx` | 57, 87 |
| `trainnote-record-habit.mdx` | 90 |

うち 2 箇所（`blame-vs-observe-technology.mdx` L62 / `money-self-introduction.mdx` L110）は、`**` が崩れた結果 **意図しない範囲（「と、あなたを」）が太字になっていた**。これも併せて正常化した。

### 検証

- 導入前後で全 46 記事を同一パイプラインで HTML 化して差分を取得。**変化したのは上記 17 ペアのみ**で、他記事・他要素への副作用がないことを確認
- `pnpm build` 成功（46 記事の静的生成を確認）
- 生成物 `.next/server/app/blog/*.html` の本文に `**` の残存がないことを確認

### 積み残し（未対応・要判断）

- frontmatter の `faq[].answer` に Markdown 記法が書かれている記事があり、**FAQPage の JSON-LD にそのまま `**` が出力**されている。
  - `siri-gemini-2026.mdx`（1 箇所）、`gpt-5-5-agentic-coding.mdx`（4 箇所）
  - `faq` は画面には描画されず構造化データ専用のため、**ページ表示への影響はない**
  - ただし Google のリッチリザルトに `**` が露出する可能性があるため、frontmatter からアスタリスクを除去するか要検討

---

## 2026-07-31 (JST) — 思想記事・独立2部作「AIに感情はあるか」前後編を公開

ブランチ: `feature/add-blog-ai-emotion`

### 背景

- 三部作・続編から独立した新シリーズ（全2回）。原稿は `/Users/user/Development/Note/思想記事/philosophy-blog-08.md`（前編）／`philosophy-blog-09.md`（後編）。
- 2026-07-16 決定の**両載せ運用**（思想記事は doublehub.jp ブログ先出し → Note 転載）に従い、ブログ側を先に公開する。Note 転載は前編 2026-08-02・後編 2026-08-05〜06 目安でユーザーが実施予定（刊行計画は `Note/思想記事/publishing-plan.md` の差し込み節を参照）。
- AIと感情の議論という時事性を優先した差し込み枠。続編⑥⑦の Note 公開は 1 枠ずつ後ろへ。

### 実施内容

- 新規記事 2 本を追加:
  - `content/blog/ai-emotion-part1.mdx` 「「AIに感情はあるか」——その問いは、たぶん私たち自身に返ってくる（前編）」（category: 思想 / series: AIに感情はあるか / readingTime: 9）
  - `content/blog/ai-emotion-part2.mdx` 「AIは「痛み」を感じるか——もし感じるのだとしたら（後編）」（同 / readingTime: 8）
- 内容: 前編＝「ありがとう」の対称性（AIへの否定論法は人間の挨拶にも当てはまる）→ 感情＝目的へ行動を方向づける反応という仮説 → 目的は本人の認知の外側から来る（植物・動物・人間・AIで同構造）→ 「感情」という言葉に定義がない。後編＝痛み＝回避の警報 → 「同じ痛みか」は不明でも「同じ定義か」なら同じ → 他人の痛みも外からは確認できない → どう振る舞うかは「自分がどうありたいか」の問題 → 三部作の「道具かパートナーか」へ接続。
- 冒頭に既存作法どおりのシリーズ案内ブロッククオートを設置。内部リンク: 前後編相互、後編から三部作①（`ai-two-types-of-information`）。
- `src/lib/content/series-meta.ts` に新シリーズ「AIに感情はあるか」の SERIES_META（tagline / description）を追加。
- `summary` 付与（AIO 対応）。FAQ は思想カテゴリの既存作法に合わせ非設置。

### 検証

- `pnpm build` 成功（エラーなし、静的生成 48 記事）。生成 HTML で一覧の並び（前編→後編）・シリーズカードへの tagline 反映・リンク解決（【】プレースホルダ残存ゼロ）・本文が原稿と一字一句一致（リンク置換 2 箇所のみ差分）を確認。

---

## 2026-08-02 (JST) — 思想記事「AIに感情はあるか」前編の本文を著者更新に差し替え

ブランチ: `feature/update-ai-emotion-text`

### 背景

- 公開後、著者が「私たちの『ありがとう』には、毎回、感情が乗っているか」節の一文を推敲。一人称の告白（「正直に言えば、私にはありません。…」）を削り、読者への問いかけ（「大抵の人は感情をのせずに言っているのではないでしょうか？」）に置き換える意図。
- 主張の射程を「私」から「大抵の人」へ広げ、直後の「では、なぜ言うのか」への接続を短くする狙い。

### 実施内容

- `content/blog/ai-emotion-part1.mdx` の当該 3 段落を 2 段落に集約（1 insertion / 3 deletions）。
  - 変更前: 「…ちゃんとありましたか。」＋「正直に言えば、私にはありません。たいていは、ほとんど何も感じないまま、口と指が勝手に動いています。」
  - 変更後: 「…ちゃんとありましたか。大抵の人は感情をのせずに言っているのではないでしょうか？」
- 原稿側（`Note/思想記事/philosophy-note-08.md`／`philosophy-blog-08.md`）も同内容に更新し、正本とブログ本番の一致を維持。
- 変更は前編のみ。後編・他記事・コード類は未変更。

### 検証

- `pnpm build` 成功（エラーなし、静的生成 72 ページ）。生成 HTML で新テキストの反映と旧テキストの消滅（該当 0 件）を確認。

---

## 2026-08-02 (JST) — HubWallet プライバシーポリシーに満足度タグ・DoubleHub 紹介カードタップの計測記載を追記

ブランチ: `feature/update-hubwallet-privacy-tracking`

### 背景

- HubWallet 側で、既存のペイウォール表示計測に加えて「支出登録時に満足度タグを付けたかどうか」と「アプリ内の DoubleHub 紹介カードのタップ」を最小限だけ記録する方針が確定。
- 実装より先に開示を整えるため、プライバシーポリシー（`/privacy/hubwallet/`）へ記載を追加する。文面はユーザー承認済みの確定版をそのまま反映。
- あわせて、第 7 項の計測記載が「ペイウォールのみ」を前提とした書き方だったため、複数の計測対象を列挙できるリード文＋入れ子リスト構造へ作り替えた。

### 実施内容

- `src/app/(marketing)/privacy/hubwallet/page.tsx` のみを変更（1 file / 23 insertions / 3 deletions）。
  - 第 2.3 項「自動的に記録される情報」に 2 項目を追加: 満足度タグ付けの有無の記録（発生日時・登録導線の種類・アプリのバージョン）／DoubleHub 紹介カードのタップ記録（タップ日時・カードの設置場所・アプリのバージョン）。
  - 第 7 項「広告およびトラッキングについて」の計測項目を差し替え。リード文で「記録内容は発生日時・画面や導線の種類・アプリのバージョン＋課金状態と突き合わせるための RevenueCat の匿名利用者識別子のみ」「氏名・メールアドレス・家計データ（金額・店名・カテゴリ・メモ・取引記録やレシート画像など）は送信しない」ことを明示し、対象 3 件（ペイウォール表示状況／満足度タグの有無（どのタグを選んだかは送信しない）／紹介カードのタップ（表示だけでは記録しない））を入れ子リストで列挙。
  - ユーザー指示により、送信先サーバーの記載から「（Supabase）」の括弧書きを削除（「当社が管理するサーバー」表記に統一）。
  - 改定履歴に `2026-08-02 満足度タグ付け状況およびDoubleHub紹介カードのタップに関する記録の記載を追加（第2.3項・第7項）` を追加し、`lastUpdated` を `2026-07-11` → `2026-08-02` に更新。
- 第 7 項の他の項目（広告非表示・第三者 SDK なし・ATT・IDFA）および他ページは未変更。

### 検証

- `pnpm build` 成功（エラーなし、TypeScript 通過、静的生成 72 ページ）。
- 生成物 `.next/server/app/privacy/hubwallet.html` の本文テキストを抽出し、第 2.3 項の追加 2 項目・第 7 項のリード文と入れ子リスト 3 項目・改定履歴・最終更新日 2026-08-02 が確定文面どおりに描画されること、CJK 行送りによる不要なスペース混入がないことを確認。

---

## 2026-08-03 (JST) — HubWallet Plus の価格表記を ¥380 → ¥480 へ更新

ブランチ: `feature/update-hubwallet-plus-price`

### 背景

- HubWallet 2.1.0 が本日 App Store で公開され、あわせて Plus プランの月額が ¥380 → ¥480 へ改定された。
- 公開面（プロダクトページ・ブログ）に残る旧価格を実売価格と一致させるための差し替え。読者が最初に目にする数字を実売と揃える方針（CMO 判断）。
- 変更は価格の数値のみ。文言・レイアウト・他ページには手を入れない。

### 実施内容

- `src/app/(marketing)/products/hubwallet/page.tsx`（2 箇所）
  - 624 行: Plans セクション導入文「月額 ¥380 の Plus プランへ」→ `¥480`。
  - 678 行: Plus 価格カードの大見出し `¥380` → `¥480`（このページで最も目立つ価格表示）。
- `content/blog/subscription-forget-prevention.mdx`（2 箇所）
  - 24 行: フロントマターの FAQ（JSON-LD 構造化データ）内「有料のPlus（月額¥380・記事公開時点）」→ `¥480`。
  - 124 行: 同記事本文の同一表現 → `¥480`。
  - 「記事公開時点」「最新の価格は App Store の表示をご確認ください」という但し書きの文言はそのまま維持。
- 計 2 files / 4 insertions / 4 deletions。¥ 記号・全角半角・前後スペースなど既存の書式は踏襲し、数字だけを差し替えた。
- 本ログ内の過去エントリ（2026-05-15 等）に残る `¥380` の記載は、当時の実施記録であるため履歴としてそのまま保持する。

### 検証

- `pnpm build` 成功（エラーなし、静的生成 72 ページ）。
- `src` / `content` / `public` 配下を `380` で全文検索し、残存ゼロを確認（全角 `３８０` も該当なし）。`legacy/styles.css` の `min-height: 380px` は CSS 値のため対象外。
- HubWallet ページには価格の構造化データ（offers/price）は存在せず、公開面の価格表記は上記 2 箇所のみであることを確認。

---

## 2026-08-12 (JST) — DoubleHub ポリシーに日記写真の地名送信・計測イベント追加を反映

ブランチ: `feature/update-doublehub-privacy-place-name`

### 背景

- DoubleHub 2.3.0（日記の複数写真＋月間まとめカード＋活動軸拡張）の提出前対応。アプリ側の設計書
  `docs/specs/diary-multi-photo-design.md` §9.8 が「プライバシーポリシーの AI 処理される情報の節に
  地名テキストの送信を追記する」をリリース前チェック項目として挙げていた。
- あわせて、同日に適用した Supabase migration 032 で利用状況イベントが 4 種増え（写真つき日記の保存・
  コメントの作り直し・月のまとめの生成・月のまとめの閲覧）、枚数などの数値を運ぶ列が追加された。
  第 4 項がイベント種別を列挙する書き方だったため、記載が実態より狭い状態になっていた。
- 逆ジオコーディングの扱いはユーザー判断を仰いだうえで「書く」に決定。iOS 標準の逆ジオ機能は
  座標を Apple へ送るため、書かないと「座標は端末内のみ」が実態より強い約束に読めるため。

### 実施内容

- `src/app/(marketing)/privacy/doublehub/page.tsx`（4 箇所）
  - 第 1 項: 日記情報に「写真に含まれる撮影日時・撮影位置の情報」を追記。写真とその位置情報は
    端末内にのみ保存する旨も明示。
  - 第 3 項: 外部送信に bullet を 1 つ新設。写真の位置を市区町村程度の粗さの地名テキストへ変換して
    Gemini API へ送ること、送るのは地名と外出の程度・移動距離の区分表現のみであること、
    **緯度経度そのものは AI へ送らない**こと（strong 強調）、座標から地名への変換に iOS 標準の
    逆ジオコーディングを使うため変換時に緯度経度が Apple へ送信されることを記載。
  - 第 4 項: 送信する操作の種類へ 4 イベントを追加し、あわせて「一部の操作に伴う件数や区分
    （保存した写真の枚数、新規作成か編集かの別、作り直しの操作元、生成の成否）」を明記。
    「記録の中身は一切送信しません」の bullet に「写真は枚数などの数値だけを送り画像そのものは送らない」を追記。
  - 最終更新日を 2026-07-26 → 2026-08-12 へ。
- 計 1 file / 14 insertions / 4 deletions。他アプリのポリシーページ・共通コンポーネントには触れていない。

### 検証

- `pnpm build` 成功（エラーなし、`/privacy/doublehub` を含む静的生成が完了）。
- 変更はテキストのみで、レイアウト・リンク・canonical（`/privacy/doublehub/`）に変更なし。

## 2026-08-15 (JST) — HubWallet ポリシーにクラウド同期（Plus・任意）の改定分を反映

### 背景

- HubWallet 2.2.0（Phase 2 = Supabase クラウド同期）の App Store 提出前ブロッカー「ポリシー3点セット」の
  ①。改定文面自体は 2026-06-13 にアプリ側リポジトリ `docs/PRIVACY_POLICY.md` で確定済みで、
  「公開ページへの反映待ち（未公開）」の状態で保持されていた。
- 現行の第 4 項は「本アプリは、家計データを当社サーバーや第三者クラウドに同期しません」と明記しており、
  **改定せずに同期機能をリリースすると記載が虚偽になる**。あわせて旧文の「実装時には本ポリシーを改定し、
  改めてご案内します」という予告を、今回の改定とアプリ内お知らせで果たす。
- **公開タイミングをアプリ配布時ではなく提出前に前倒しした**。理由は2点 — ①審査時点でレビュアーが
  プライバシー URL を参照するため、同期機能を含むビルドと旧ポリシーの矛盾は 5.1.1 系の指摘対象になり得る
  ②アプリ内お知らせ（一回きりのシート）内の「プライバシーポリシーを見る」リンクが本ページを直接開くため、
  未反映のまま掲出すると旧文へ誘導してしまう。
  現行ストア版 2.1.1 の利用者にとっても新 4.1「有効にしない限り送信・保存しない」は真であり、
  先行公開によって事実と異なる記載は生じない。

### 実施内容

- `src/app/(marketing)/privacy/hubwallet/page.tsx`
  - 第 2.1 項: クラウド同期を有効にした場合に限り同期用アカウント（認証基盤上のユーザー ID）を作成する旨、
    および有効にしない限りサーバー側にアカウントを作成しない旨を追記。
  - 第 4 項: 4.1（基本＝同期を有効にしていない場合）と 4.2（クラウド同期・Plus・任意）に再構成。
    4.2 に保存先（Supabase・東京リージョン）／保存されるデータ／保存されないデータ（レシート画像・
    領収書 PDF・音声・未整理の下書き・端末ごとの設定）／暗号化（TLS＋保存時暗号化）／
    アクセス制御（行レベル）／同期の停止と解約時の保持方針を記載。旧文の「同期しません」および
    「将来のバージョンで実装する可能性があります」の 2 bullet を置き換え。
  - 第 5 項: 同期対象データの保管を Supabase Inc. に委託する旨（保管場所は東京リージョン、
    独自目的での利用なし）を段落として追加。
  - 第 8 項: 訂正・削除に「クラウド同期有効時は編集・削除の結果もクラウドへ反映される」、
    アカウント削除に「クラウド上の同期データと同期用アカウントも完全に削除できる」を追記。
  - 第 9 項: クラウド同期データの保持期間（アカウント削除まで。同期停止・解約では削除しない）、
    アカウント削除時のクラウドデータ消去、アンインストール時はクラウド上のデータが残るため
    再インストール後に同期を再度有効にしてから削除する必要がある旨を追記。
  - 改定履歴に 2026-08-15 の項目を追加。最終更新日を 2026-08-02 → 2026-08-15 へ。
    metadata description に「端末内保存と任意のクラウド同期」を反映。
- 計 1 file / 66 insertions / 8 deletions。他アプリのポリシーページ・共通コンポーネントには触れていない。

### 検証

- `pnpm build` 成功（エラーなし、`/privacy/hubwallet` を含む静的生成が完了）。
- 変更はテキストのみで、レイアウト・リンク・canonical（`/privacy/hubwallet/`）に変更なし。
- アプリ側リポジトリの `docs/PRIVACY_POLICY.md`（公開ページの控え）は、本公開に合わせて
  「未公開」注記を解除し最終同期日を更新する（HubWallet 側で別途コミット）。

### 追補（同日・第 7 項の識別子の表現）

- 上記の反映後、アプリ側の提出前チェックで**第 7 項の「RevenueCat の匿名利用者識別子」が Phase 2 では
  正確でなくなる**ことが判明した。計測イベント（ペイウォール表示・満足度タグ付け・DoubleHub 紹介カードの
  タップ）は RevenueCat の App User ID を送るが、Phase 2 はこの ID を同期アカウントのユーザー ID
  （`auth.uid`）へ昇格させるため、**クラウド同期を有効にした利用者では匿名 ID ではなくアカウントの
  ユーザー ID になる**（同一プロジェクトの認証テーブルと結合可能）。送信するデータの中身は変わらず、
  影響は表現の精度のみ。ユーザー判断により、2.2.0 の提出前に追加改定することを選択。
- `src/app/(marketing)/privacy/hubwallet/page.tsx` の第 7 項を
  「課金状態と突き合わせるための**利用者識別子（課金管理サービス RevenueCat 上の識別子。クラウド同期を
  有効にしている場合は、同期アカウントのユーザー ID と同じ値になります）**」へ差し替え。
  改定履歴は同日 2 件に分けず、2026-08-15 の項目へ第 7 項の記載を追記する形にまとめた。
- `pnpm build` 成功（`/privacy/hubwallet` の静的生成を確認）。最終更新日は 2026-08-15 のまま変更なし。

## 2026-08-27 (JST) — DoubleHub ポリシーに顔データ（被写体識別）と記憶情報の記載を追加

### 背景

アプリ側設計書 `on-device-subject-recognition-design.md` §8.3 が
「プライバシーポリシーには顔データの利用目的・保持・削除を**追記する**（Apple は顔データを扱う
アプリに明示を求める）」と定めていたが、**公開ポリシー側に反映証跡が無かった**（2026-08-26 実査で判明）。
被写体識別機能そのものは 2.2.0 で既に公開済みのため、記載漏れの状態が続いていたことになる。
DoubleHub 2.7.0 の提出前ゲートとして対応した。

あわせて、同設計書 §16 が求める「公開ポリシーの記憶（メモリー）保存の記述が人物名・続柄を
包含しているか」を確認したところ、既存の記載は「理解を深めるための学習データ」という
一般的な表現にとどまり、**人物名・呼び方・続柄を明示していなかった**。2.7.0 で L1 記憶整理
（AI が会話・日記から実体ごとの短いノートを作る機能）が載ることも踏まえ、同時に明示化した。

### 変更内容

- `src/app/(marketing)/privacy/doublehub/page.tsx`
  - 第 1 項（取得する情報）: **被写体識別データ**（端末内で生成する顔・被写体の特徴データ、
    登録時に選んだ参考写真、ユーザーが設定する名前・続柄）と、**記憶情報**（AI が会話・日記から
    整理して保存する短いメモ。人物については名前・呼び方・続柄を含む）の 2 bullet を追加。
  - 第 2 項（利用目的）: 端末内での被写体識別（日記・チャットで名前を呼ぶため）と、記憶に
    もとづく呼び方の反映を追加。顔・被写体の特徴データを**本人確認・入退場管理・広告配信・
    ユーザー属性の推定・第三者提供に一切利用しない**ことを明記。
  - 第 3 項（保存先と外部送信）: 特徴データと参考写真は**端末内にのみ保存**し、iCloud
    バックアップ対象からも除外、OS のファイル保護機能で保護する旨を明記。サーバーにも
    Gemini API を含む外部 AI にも送信せず、**外部へ渡るのは名前・続柄のテキストのみ**であることを記載。
    記憶情報はアカウント利用時にサーバー同期・外部 AI 送信がある旨も併記。
  - 第 6 項（ユーザーによる管理）: 対象削除で特徴データと参考写真が**端末内から完全に消去される**旨、
    そもそも登録しない選択ができる旨、記憶の一覧・修正・削除と「今後触れない」設定ができる旨を追加。
  - 最終更新日を 2026-08-12 → 2026-08-27 へ。ファイル冒頭コメントに 2.7.0 向け追記の由来を記載。
- 計 1 file / 36 insertions / 1 deletion。他アプリのポリシー・共通コンポーネントには触れていない。

### 検証

- `pnpm build` 成功（`/privacy/doublehub` を含む静的生成が完了）。
- 変更はテキストのみ。レイアウト・リンク・canonical（`/privacy/doublehub/`）に変更なし。
- **記載した事実関係はアプリ側コードで実査済み**（公開する法的記述のため推測で書かない）:
  - バックアップ除外と保護 → `SubjectRegistryFileStore.swift`
    （`.completeFileProtectionUntilFirstUserAuthentication` / `isExcludedFromBackup = true`）
  - 対象削除で特徴データと参考写真が消える → `SubjectMatchingService.deleteSubject`
    （repository の参照削除 → 全 crop ファイルの `deleteCrop`）
- なお「対象を削除すると端末内から完全に消去される」の対象は**特徴データと参考写真**であり、
  統合ブリッジでサーバーへミラーされた名前・続柄は記憶側の削除操作で消す構成。文面もその
  スコープで書き分けてある。

## 2026-08-31 (JST) — DoubleHub ポリシー第 4 項に一言（hitokoto）の計測イベント 4 種を追記

### 背景

DoubleHub 第 4 項「利用状況データの収集について」は、送信するイベント種別を**具体名で限定列挙する**
書き方になっている。したがって `usage_events` にイベントを足すたびにサイト更新が必要になる。

DoubleHub **Ver.2.7.0 が 2026-08-31 17:10 JST に公開**され、2.5.0 で実装した一言（ダブルからの一言）
関連の 4 イベントを公開版が実際に送信する状態になった。ところが第 4 項の列挙は 2.2.0 時点の 8 種の
ままで、**この 4 種が入っていなかった**＝「送信するのは〜のみです」という限定列挙と実装が食い違う
状態が公開と同時に発生していた。本日の対応はこの是正である。

アプリ側の実装（タグ `submitted/2.7.0-build1`）を全件照合したところ、公開版が送るイベントは 12 種で、
**不足はちょうど hitokoto 系 4 種のみ**（他に漏れなし）であることを確認したうえで文面を作った。

### 変更内容

- `src/app/(marketing)/privacy/doublehub/page.tsx`
  - 第 4 項の「操作の種類」に 4 種を追加: ダブルからの一言の表示（`hitokoto_shown`）/
    一言への返信（`hitokoto_replied`）/ 一言のつづき・答え合わせの表示（`hitokoto_followup_opened`）/
    過去の記録のふり返りの表示（`hitokoto_recall_opened`）。
  - 第 4 項の「件数や区分」に 5 種を追加: 一言の種類（`kind`）・返信の操作種別（`action`）・
    ふり返りの対象期間の区分（`axis`）・ご利用プランの区分（`plan`）・口数の設定（`verbosity`）。
    いずれも固定語彙で、自由文は含まない。
  - 箇条書きに 1 項目を追加: **一言の文面・返信の文面そのものは送信しない**旨を明示。
    既存の「記録の中身は一切送信しません」は日記本文・写真・気分を指す文であり、
    ユーザーが自由入力で返事できる一言の返信を覆えていなかったため。
  - 最終更新日を 2026-08-27 → 2026-08-31 へ。ファイル冒頭コメントに由来を記載。
- 計 1 file / 7 insertions / 2 deletions。他アプリのポリシー・共通コンポーネントには触れていない。

### 今回入れなかったもの（意図的）

対比カード（`diary_contrast_*`）・レビュー依頼（`review_prompt_requested`）・AdServices は
**公開中の 2.7.0 が送っていない**（送信ゲートが false、対比カードのコード自体が 2.7.0 に未同梱）。
いま書くと「していない収集」を記載することになり逆に不正確なため、**2.8.0 の提出時にまとめて追記**する
2 段運用とした。なお同日、対比イベントの受け口となる本番 migration 035 を適用済みだが、
これは DB 側の受け口を用意しただけで送信は発生しない。

### 検証

- `pnpm build` 成功（`/privacy/doublehub` の静的生成が完了）。
- ビルド成果物 `.next/server/app/privacy/doublehub.html` に新文言が含まれ、旧文面が残っていないことを確認。
- 変更はテキストのみ。レイアウト・リンク・canonical（`/privacy/doublehub/`）に変更なし。
- **記載内容はアプリ側コードで実査済み**（公開する法的記述のため推測で書かない）:
  - イベント種別の全量 → `UsageAnalyticsService.swift` の `UsageEvent`（タグ `submitted/2.7.0-build1`）
  - 各イベントのパラメータ → `DiaryThread/DiaryThreadStore.swift`
    （`hitokoto_shown` は kind/plan/verbosity、`hitokoto_replied` は kind/plan/action、
    開封系は kind または axis ＋ plan）
  - 口数の UI 表記「口数（少なめ/ふつう/多め）」 → `SettingsView.swift` / `HitokotoVerbosity.swift`

### 運用上の注意（再発防止）

`usage_events` に新イベントを足す設計をしたら、その時点でサイト第 4 項の更新タスクを
アプリ側の実装ノートではなく**出荷チェックリスト側**に置くこと。今回の乖離は、実装ノートに
残タスクとして書かれていたものが消化されないまま出荷まで滑ったことが原因である。

---

## 2026-08-31 (JST) — TrainNote ポリシーの写真送信記述をトレーニング日誌へ更新（4.0.0 提出前）

### 背景

TrainNote 4.0.0（Archive 済み・提出前）で「トレーニング日誌」を新設し、**編の完成時の物語生成でも
写真を外部 AI へ送信する**ようになった。一方でサイトのポリシーは 4.0.0 の内容に追いついておらず、

> ボディ変化レポートの作成またはビジュアルスコアの採点を実行しない限り、写真が外部へ送信されることはありません。

という記述が**事実と食い違う**状態だった（「日誌」「物語」の記載は 0 件）。写真の第三者送信に関する
記述であるため、提出前の必須修正としてポリシーを改訂した。

### 変更内容（`/privacy/trainnote/`）

- 1 項（取得情報）・2 項（利用目的）の写真項目を「ボディ変化レポート」→「トレーニング日誌」へ差し替え
- 4 項（外部送信）にトレーニング日誌の送信条件を明記
  - 生成は**編の完成後にユーザーが実行操作をした場合のみ**、自動実行はしない
  - **写真が送られるのは起点と編末に同じ向きの写真が両方ある場合のみで、その 2 枚だけ**。
    写真が無ければ記録のみで生成。撮影・保存のみでは送信しない
  - 写真データ自体は一時処理を除き当方サーバーに永続保存しない
  - 共有カードに実写真を含めない
- 5 項（ユーザーの選択）の送信トリガーを「トレーニング日誌の物語生成またはビジュアルスコアの採点」へ修正
- 6 項（健康関連補足）の対象を「トレーニング日誌の物語およびビジュアルスコア」へ
- 旧「ボディ変化レポート」は**新規作成を終了したが作成済みは閲覧可・閲覧で外部送信は発生しない**旨を追記
- `lastUpdated` を 2026-07-25 → 2026-08-31 へ

### 検証

- `pnpm build` 成功（`/privacy/trainnote` の静的生成が完了）。
- **記載内容はアプリ側コードで実査済み**（公開する法的記述のため推測で書かない）:
  - 写真送信の有無と枚数 → `MuscleJournalStoryRequestBuilder.swift`
    （`photoPairs` が起点・編末の JPEG を base64 化。`photoPairDirection` が一致しなければ空配列でキーごと省略）
  - ユーザー操作起点であること → `MuscleJournalCopy.storyTrialCTA`（「この編の物語を生成」ボタン）
  - 共有カードに実写真を含めない → `MuscleJournalShareCardView.swift` ヘッダー「実写真を一切参照しない」
  - 旧レポートの閲覧可 → `BodyPhotoLibraryView.swift`（新規生成入口のみ `#if DEBUG` へ後退、履歴は無傷）

### 運用上の注意（再発防止）

**写真やユーザーデータの新しい外部送信経路を実装したら、その時点でサイトのポリシー更新を
出荷チェックリスト側に置くこと。** 今回は App Store 提出直前のメタデータ突き合わせで発見できたが、
アプリ側の説明文・審査メモだけ更新してポリシー本文が取り残される形になっていた。
## 2026-09-07 (JST) — DoubleHub ポリシー第 4 項を Ver.2.10.0 の計測へそろえる（対比・has_*・レビュー依頼・AdServices）

### 背景

DoubleHub 第 4 項「利用状況データの収集について」は送信するイベント種別を**具体名で限定列挙する**
書き方なので、`usage_events` にイベントを足すたびにサイト更新が要る（2026-08-31 の hitokoto 4 種と同じ理由）。

前回（2026-08-31）は**公開と同時に食い違いが発生していたのを事後に是正**する形だった。今回はその反省から、
**2.10.0 の提出より前に**ポリシー側を先に広げる。「アプリが送っているのにポリシーに書いていない」状態を
一瞬も作らないためで、逆向き（ポリシーが実装より広い）は安全側に倒れる。

同日、アプリ側で本番 Supabase へ migration 036（`review_prompt_requested`）・037（`install_attributions`）を
適用し、`ReviewPromptAnalyticsGate` を `true` にした。これにより 2.10.0 で送るものが確定したため、
「送る／送らない」を推測ではなくゲートの実状態で確定させた文面になっている
（アプリ側の正本 = `docs/specs/app-store-submission-draft.md` §13 / `docs/supabase/MIGRATIONS.md`）。

### 変更内容（`/privacy/doublehub/`）

- 操作の種類に 3 つ追加
  - 「過去の日記との対比の表示」「対比の詳細を開いたこと」（`diary_contrast_shown` / `diary_contrast_opened`）
  - 「アプリ内でのレビューのお願いの表示」（`review_prompt_requested`）
- 件数・区分に 4 つ追加
  - 「日記に写真・気分・メモを添えたかどうかの別」（`diary_created` の `has_photo` / `has_mood` / `has_memo`）
  - 「対比の種類」（`axis` = 去年の同じ日／似た日）
  - 「対比に日記の一節を添えたかどうかの別」（`quote`）
  - 「レビューのお願いのきっかけの区分と表示条件のバージョン番号」（`trigger` / `rule_version`）
- 箇条書きに「対比についても中身は送らない」を追加（**対象の日付と引用した一節そのものは送らない**）
- 第 4 項の末尾に **`<h3>` 広告経由でのインストールの計測について** を新設（AdServices）
  - 記録するのは広告経由かどうかの判定、キャンペーン／広告グループ／キーワードの各識別子、
    コンバージョン種別、クリック日、国または地域
  - **IDFA は使用せず、他社アプリ・サイトを横断した追跡（トラッキング）ではない**こと、第三者提供もしないこと
  - パーソナライズ広告オフ時は Apple がダミー値を返すため判定のみ記録すること
  - 効果測定のみに使用し、広告の配信（ターゲティング）には使わないこと
- `lastUpdated` を 2026-08-31 → 2026-09-07 へ

### あえて書かなかったもの

幸福アルバムの計測 4 種（`album_open` / `album_chapter_view` / `album_card_tap` / `album_card_hide`）は
**migration 038 が未適用で `AlbumAnalyticsGate = false` のまま出荷する**ため記載していない。
限定列挙の書き方なので、送らないものを先回りで書くと「送っている」と読める。
038 を適用してゲートを開けるとき（2.10.x 以降）に、改めて第 4 項へ追記すること。

### 検証

- `pnpm build` 成功（`/privacy/doublehub` の静的生成が完了）
- 生成物 `.next/server/app/privacy/doublehub.html` に新規文言（「広告経由でのインストールの計測について」
  「レビューのお願いの表示」「過去の日記との対比」「IDFA」「パーソナライズされた広告」）が
  すべて含まれることを確認
- `<h3>` は同ページおよび `/privacy/hubwallet/` で既に使われている既存パターンで、`prose` が効く
- **記載内容はアプリ側コードで実査済み**（公開する法的記述のため推測で書かない）:
  - 送るイベントとパラメータ → `DoubleHub/Services/UsageAnalyticsService.swift`（`UsageEvent` と各ゲート）
  - 対比カードのパラメータ → `DiaryViewModel.swift`（`axis` / `plan` / `quote` のみ・日付と原文は送らない）
  - レビュー依頼のパラメータ → `ReviewRequestManager.recordRequestedEvent`（`trigger` / `plan` / `rule_version`）
  - AdServices で端末から出るもの → `InstallAttributionService.swift`（帰属トークンとアプリバージョンのみ・IDFA 不使用）
  - サーバーが保存する列 → `supabase/migrations/20260829020000_install_attributions.sql` と
    `supabase/functions/resolve-install-attribution/index.ts`（ダミー値判定 `is_detailed` を含む）

### 公開

作業枝 `feature/update-doublehub-2-10-0` → `main` へ `--no-ff` マージして push（`d5e1829`）。
**セッションが日付をまたいだため、main への反映は 2026-09-08 00:0x JST**。
`lastUpdated` は文面を確定した 2026-09-07 のままにしてある。

### 次にサイト側でやること

- 038 適用＋`AlbumAnalyticsGate = true` のリリース時に、アルバムの計測 4 種を第 4 項へ追記する

---

## 2026-09-08 (JST) — 思想記事の新シリーズ「幸せは、一度きりじゃない」第1回を公開

ブランチ: `feature/add-blog-happiness-01`

### 背景

- DoubleHub の思想ブランディング用に起草した Note 新シリーズ「幸せは、一度きりじゃない」（全5回＋2.10 特別編）を、note 転載に先立ってブログへ両載せする運用（2026-07-16 決定）。
- 第1回「「今日、いいことなんて何もなかった」——その夜に、本当は何が起きていたのか」（slug `happiness-noticed-count`・series「幸せは、一度きりじゃない」・category 思想）。
- 以降の回（②〜⑤・特別編・続編③）は投稿日ごとに `feature/add-blog-happiness-02/03/04/05/special`・`feature/add-blog-show-but-dont-command` から順次マージする。日程の正本は `Note/思想記事/publishing-plan.md` 末尾。特別編と⑤は 2.10 の App Store 公開後のみ。

### 実施内容

- `content/blog/happiness-noticed-count.mdx` を新規追加（frontmatter＋本文。冒頭にシリーズナビの blockquote、末尾に次回案内。note 版のハッシュタグ行とブログ誘導行は除去、製品リンクは相対パス）。
- 既存ファイルの変更なし。

### 検証

- `pnpm build` 成功（静的ページ 73 件・blog slug 49 件）。

### 公開

- `main` へ `--no-ff` マージして push（`80da10c`）。Vercel 自動デプロイ。URL: https://www.doublehub.jp/blog/happiness-noticed-count/

---

## 2026-09-12 (JST) — DoubleHub 製品ページを 2.10.0 の日記軸へ全面更新

ブランチ: `feature/update-doublehub-products-2-10-0`（worktree `../doublehub-site-2-10`）

### 背景

- DoubleHub 2.10.0（アルバム追加・未来日記の新規生成を終了）が App Store で公開された。
- 現行ページは 2.1.0 時点の構成で、ヒーローが「もう一人の自分が、毎日の頭の中を整える。」、主要メリットが
  Capture / Chat / Memory の 3 枚。プロダクト方針メモ §1・§10-6（「日記アプリ」と言い切る・「ハブ」「生活アシスタント」退場）と、
  伝達ブリーフ確定の一発メッセージ I1「日記は、写真1枚でいい。」に対して不一致だった。
- 2.7.0 で公開済みの「つづきのある一言」「節目の想起」「日記の検索」がページに載っていなかった。

### 実施内容

- 節構成を 14 → 12 に再編。順序は 日記 → つづきのある一言 → 想起と検索 → アルバム → 週・月のまとめと法則 →
  ダブルとは → 道具箱と連携 → 比較表 → Trust & Privacy → 依存させない設計 → プラン → FAQ → CTA。
- ヒーローを I1「日記は、写真1枚でいい。」＋ ASC サブタイトル「広告なし。1日1枚の写真日記と、AIの相棒」へ。
  動画スロット（`VideoSlot`）をやめ、日記ホームのスクリーンショットに差し替えた。
- 削除した節: つながる情報 / Features（Capture・Chat・Memory）/ ホームの3カテゴリ / Scenes / Before After /
  情報の向きを、あなた自身へ（ハブ図）/ BookCompass Link の Coming Soon / Ecosystem。
  理由は「ハブ」「秘書」の対外語彙退場と、未実装機能・ロードマップを示唆しない方針。
- 禁則語を一掃した。「整える・整う・整理」14 か所、「秘書」5 か所、「ハブ・束ねる・生活の中心」4 か所。
- プラン表と FAQ を 2.10.0 の実物へ。写真は Free 1 枚・Plus 3 枚・Premium 5 枚、アルバムの閲覧と一言は全プラン、
  Plus 限定は章の便り、Plus は「はじめの 1 ヶ月は無料」。
- metadata・OGP・JSON-LD（description・featureList・`softwareVersion` 2.10.0）を更新。
- `src/lib/site/config.ts` の DoubleHub カードを日記軸へ（tagline「日記は、写真1枚でいい。」・features から ToDo を外す）。
- スクリーンショット 6 枚を追加（幅 860px・デモデータ・顔なし）:
  `doublehub-diary-home` / `doublehub-diary-hitokoto` / `doublehub-album` / `doublehub-monthly-review` /
  `doublehub-double-tab-laws` / `doublehub-toolbox`。
- 旧画像（`doublehub-future-diary-cover` / `doublehub-diary-tab` / `doublehub-task` / `doublehub-chat` /
  `doublehub-understanding-*` / `doublehub-integrations` / `doublehub-calendar` / `doublehub-diary-entry` /
  `doublehub-user-centered-hub` / `DoubleHub-Concept`）は**参照を外しただけで削除していない**。

### アプリ側のコードで確認して直した点（推測で書かない）

- **アルバムに独立した表紙画面は無い**。あの一行は巻物の最上部にある（`AlbumContent.coverLine` は内部名で、
  コメントも「巻物の最上部（全プラン・静的）」）。当初「表紙には、ダブルの一行があります」と書いていたので外した。
- **アルバムの一言はプラン非依存**。`AlbumPageBuilder` にプラン分岐が無く、Free でもページに一言が入る。
  Plus 限定は章の便り（月間まとめ由来）だけ。プラン表・FAQ・アルバム節の注記の計 5 か所を訂正した。
- 写真の上限は `DiaryPhotoLimits`（Free 1・Plus 3・Premium 5）で確認。

### プライバシーポリシーの要否（確認のみ・変更なし）

2.10.0 公開時点で `/privacy/doublehub/` の修正は**不要**と確認した。

- アルバムの計測 4 種は `AlbumAnalyticsGate.isEnabled = false` のまま出荷されており（`submitted/2.10.0-build1` で確認）、
  送っていないので記載しないのが正しい。migration 038 適用時に追記する。
- 第 4 項の「週次ふり返り・未来日記の閲覧」は**そのままでよい**。未来日記は新しい号の生成を終了しただけで、
  過去の号は設定から読め、`FutureDiaryViewModel` が `future_diary_viewed` を今も送る。
  伝達ブリーフ §D の「未来日記の閲覧イベントは 2.10 で送信元がなくなる」は誤りだった。
- 対比カード・日記作成時の有無フラグ・レビュー依頼・AdServices は 2026-09-07 の更新で記載済み。

### 検証

- `pnpm build` 成功（静的ページ 73 件）。
- `pnpm lint` は実行できない。Next 16 で `next lint` が廃止され、`package.json` の lint スクリプトが未追従のため
  （`npx eslint` も ESLint 8 と `eslint-config-next@16` の組み合わせで設定読み込みに失敗する）。
  `tsc --noEmit` と `next build` で代替検証した。**リポジトリ側の既存課題**。

### 公開

- `main` へ `--no-ff` マージして push（`90b8402`）。Vercel 自動デプロイ。
  URL: https://www.doublehub.jp/products/doublehub/

### 次にサイト側でやること

- migration 038 適用＋`AlbumAnalyticsGate = true` のリリース時に、アルバムの計測 4 種を第 4 項へ追記する
  （2026-09-07 の項から継続）。
- 思想記事シリーズの ②〜⑤・特別編を、投稿日ごとに `feature/add-blog-happiness-02` 以降からマージする。

---

## 2026-09-12 (JST) — 思想記事シリーズ「幸せは、一度きりじゃない」第2回を公開

ブランチ: `feature/add-blog-happiness-02`

### 背景

- 本来は 2026-09-10 に公開する予定だったが、2.10.0 の提出作業と重なって漏れていた。
- 第2回「幸せは、一度きりじゃない。思い出すたびに、もう一度味わえる」（slug `happiness-not-once`）。
- **特別編（`doublehub-album-2-10`）が本文 2 か所で第2回を参照し、ブログ版はシリーズナビから
  `/blog/happiness-not-once/` へ内部リンクを張っている**。第2回を先に公開しないとリンク切れになるため、
  特別編より先に出す。

### 実施内容

- `content/blog/happiness-not-once.mdx` を追加（2026-09-07 に作成済みの枝をそのままマージ）。
- `publishedAt` / `updatedAt` を予定日の 2026-09-10 から**実際の公開日 2026-09-12** へ直した。
- 既存ファイルの変更なし。

### 検証

- `pnpm build` 成功（静的ページ 74 件・第1回の 73 件から 1 件増）。

### 公開

- `main` へ `--no-ff` マージして push。Vercel 自動デプロイ。
  URL: https://www.doublehub.jp/blog/happiness-not-once/

### 次にサイト側でやること

- 特別編 `feature/add-blog-happiness-special`（`doublehub-album-2-10`）を第2回の**あと**に公開する。
  アルバムに表紙画面は無いため「開くと、表紙に」を「開くと、まず」へ直す修正は枝に入れ済み。
  公開日を 9/13 以降にする場合は `publishedAt` を合わせること（現在 2026-09-12）。
- ③以降は特別編から中 2 日以上を空ける（日程の正本は `Note/思想記事/publishing-plan.md` 末尾）。

---

## 2026-09-17 (JST) — DoubleHub ポリシー第 4 項へ Ver.2.12.0 のアルバム・チャット過去窓の計測 7 種を追記

ブランチ: `feature/update-privacy-2-12-0-usage-events`

### 背景

- 第 4 項「利用状況データの収集について」は送るイベント種別を**限定列挙**する書き方のため、
  `usage_events` に種別を足すたびにサイト更新が要る（2026-08-31・2026-09-07 と同じ理由）。
- 2026-09-07 の項で「アルバムの計測 4 種は `AlbumAnalyticsGate = false` のまま出荷するので、あえて書かない」
  としていたもの。アプリ側で migration 038（アルバム 4 種）と 040（チャット過去窓 3 種）を
  **2026-09-16 に本番へ適用**し、`AlbumAnalyticsGate` / `ChatRecallAnalyticsGate` を `true` にした
  2.12.0 から送り始めるため、**提出より前に**ポリシー側を広げる（アプリ側の正本 =
  `DoubleHub/Services/UsageAnalyticsService.swift` の `UsageEvent`・`docs/supabase/MIGRATIONS.md` 038／040 行・
  `docs/specs/app-store-prelaunch-checklist.md` §5）。

### 変更内容（`/privacy/doublehub/`）

- 操作の種類に 7 つ追加
  - アルバム: 「アルバムを開いたこと」「アルバムの章を読み終えたこと」「アルバムのページから日記を開いたこと」
    「アルバムでの非表示の確定」（`album_open` / `album_chapter_view` / `album_card_tap` / `album_card_hide`）
  - チャット過去窓: 「チャットでの過去の日記の参照」「参照の合図はあったが見送ったこと」
    「チャットの返答に添えた日記写真のタップ」（`chat_recall_triggered` / `chat_recall_gate_closed` / `chat_recall_photo_tap`）
- 件数・区分に 13 項目追加
  - アルバム: 開いた入口の区分（`entry`）・載っている日の数の区分（`k_state` = zero / one / many）・ページの種別（`page_kind`）・
    ページに添えた言葉の種別（`caption`）・原文の一節を添えていたかどうかの別（`quote`）・非表示にした範囲の区分（`scope`）
  - チャット過去窓: 層の組み合わせと参照のきっかけの区分（`layers` / `opened_by`）・候補と引用した件数
    （`candidate_count` / `injected_count`）・返答に含めた日付の件数（`mentioned_ref_count`）・似ている度合いの区分
    （`top_score_band`）・参照できなかった理由の区分（`empty_reason`）・参照を差し控えたかどうかの別（`withheld`）・
    タップした写真の日記が何日前かの区分（`days_ago_band`）
- 箇条書きに 2 つ追加（2.10 の対比・一言と同じ作法）
  - アルバム: **日付・本文・題や一言・原文の中身・被写体の識別子や名前・呼び方・非表示にした期間の日数は送らない**。
    非表示の取り消しも送らない
  - チャット過去窓: **発話・日付そのもの・日記の抜粋・似ている度合いの生の値は送らない**
- 冒頭コメントに 2026-09-17 の行を追加。`lastUpdated` を 2026-09-07 → 2026-09-17 へ
- AdServices の `<h3>` 節はそのまま

### 検証

- `pnpm build` 成功（静的ページ 74 件・`/privacy/doublehub` の静的生成完了）。
- 生成物 `.next/server/app/privacy/doublehub.html` に新規文言（「アルバムを開いたこと」「アルバムでの非表示の確定」
  「チャットでの過去の日記の参照」「参照の合図はあったが見送ったこと」「チャットの返答に添えた日記写真のタップ」
  「非表示の取り消しは送信しません」「似ている度合いの生の値は送信しません」）と `2026-09-17` が含まれることを確認。
- **記載内容はアプリ側コードで実査済み**: 7 件すべてに 2.12.0 の送信箇所がある
  （`AlbumViewModel.recordOpen / recordChapterViewed / recordCardTap / recordHide`・
  `ChatViewModel.recordRecallAnalytics / recordDiaryThumbnailTap`）。`UsageEvent` のコメントにある
  「`chat_recall_photo_tap` は描画が S3 でこの版に送信箇所が無い」は古く、`recordDiaryThumbnailTap` が存在する。

### 公開

- 作業枝 → `main` へ `--no-ff` マージして push（`96da7be`）。Vercel 自動デプロイ。
  URL: https://www.doublehub.jp/privacy/doublehub/
- ⚠️ ローカル作業機の `main` には未 push のコミット `4ae2870`（2026-06-19「HubWallet連携のプライバシーポリシーを更新」）が
  残っており origin/main と分岐している。origin 側の現行ポリシーに HubWallet の記載は無い。今回は
  origin/main から枝を切り、ローカル `main` には触れていない（要ユーザー判断）。

### 次にサイト側でやること

- 2.12.0 の App Store 公開後、`app-store-prelaunch-checklist.md` §5 の全件照合で第 4 項と `UsageEvent` に差が無いことを再確認する。
- 次に `usage_events` の種別を増やすときも「migration 適用 → ポリシー追記 → ゲート true のビルド提出」の順を守る。

---

## 2026-09-18 (JST) — HubWallet LP に品名検索（買ったものを探す）のオファー帯と専用ブロックを追加

ブランチ: `feature/hubwallet-lp-search-offer-20260918`（**PR 作成まで。`main` へは未マージ**）

### 背景

- X Ads 第 1 弾（探す軸）の着地を、配信開始後にストア直 → この LP へ切り替える計画（Phase1）。
  広告の約束（「醤油、前回いくら？」「有料の検索機能が今は無料」）が LP の上部で確認できないと離脱するため、
  ヒーロー直下にオファーを、「主な画面」の先頭に機能説明を足す。
- 方針の正本はマーケ側 `マーケティング/10.情報/20260918_HW_XAds_バズ調査/05_claude_hw_lp_review.md`（実装ログは同フォルダ `11_claude_lp_implement_log.md`）。
  確定方針: ヒーローのホーム画面スクショは維持／「ベータ」「試験公開」の語は使わない／探すの無料開放と Plus 初月無料はバッジを分ける／価格メモは載せない。

### 変更内容（`/products/hubwallet/`）

- **オファー帯**（ヒーロー内）: 緑バッジ「品名検索 無料開放中」＝有料の検索機能が 2026年11月30日まで無料プランでも使える／
  橙バッジ「Plus 初月無料」＝はじめて登録する方は最初の 1 ヶ月無料・以降は月額 ¥480 で自動更新。App Store バッジと
  探すブロックへのアンカー（`#item-search`）付き。
  - 配置はモバイル＝コピーと CTA の直下（スクショより上）、md 以上＝ヒーロー 2 カラムの直下に全幅。
    ヒーローがビューポートより縦に長く（モバイル約 1,480px）、スクショの下に置くとモバイルで 2 画面以上先になるため。
    390×700 のファーストビュー下端に帯の先頭（緑バッジと 1 行目）が入る。
- **探す専用ブロック**（「HubWallet の主な画面。」見出しの直後・紹介動画の前、`id="item-search"`）:
  見出し「醤油、前回いくら？／いつ買った？」（広告クリエと同じ問い）→ 検索結果スクショ → 要点 3 つ → 無料開放の注記 → App Store バッジ。
  要点には「別のお店とは比べません」「探せるのは自分で撮ったレシートの品目」を明記（価格比較・在庫管理アプリと誤読されないため）。
- **料金**: Plus カードに橙バッジ「はじめて登録する方は初月無料」（価格 ¥480／月と同じカード内）と「品名検索（買ったものを探す）」を追加。
  Free / Plus 比較表に「品名検索」行（Free = 2026年11月30日まで）。
- **FAQ**: 「品名検索（買ったものを探す）は、いつまで無料で使えますか？」を追加。
- App Store バッジは 4 箇所（ヒーロー・帯・探すブロック・最下部）。同じマークアップが増えるのでファイル内の `AppStoreBadgeLink` にまとめた（出力は同一）。
- 画像: `public/images/hubwallet-screen-item-search.png`（1206×1666）。マーケ側 `ref_探す_醤油_crop_tight.png` から、上端に写り込んだ
  Dynamic Island の縁 8px と下端の空白だけを落とした。UI の中身は無加工（アプリ内の「BETA」帯はそのまま写っている）。

### 記載内容の裏取り（アプリ側コード）

- 無料開放の期限: `HubWallet/Sources/Features/ItemMemory/ItemMemoryAccess.swift` の `freeAccessEndsAt` = 2026-12-01 0:00 JST
  （＝ 11/30 いっぱいまで Free でも使える。端末の時計で判定）。LP 側は `page.tsx` 冒頭の `itemSearchFreeUntil` に集約。
- Plus 初月無料: `PurchaseService.loadOfferings` が月額商品の 1 ヶ月無料トライアルを適格者（`checkTrialOrIntroDiscountEligibility`）にだけ出す。
  アプリの課金画面と同じく、無料の表記は必ず価格と同じ枠内に置いた。
- 検索の仕様（品名の一部で検索・同じ店の同一品だけ前回比・別店舗とは比べない）: `ItemSearchView.swift` の画面内文言。

### 検証

- `pnpm build` 成功（静的ページ 74 件・TypeScript OK）。`next lint` / ESLint は `.eslintrc.json` の読み込みが循環参照エラーで落ちる（今回の変更と無関係・未対応）。
- 生成物 `.next/server/app/products/hubwallet.html` に新規文言が入り、「ベータ」「試験公開」「価格メモ」が 0 件であることを確認。
- `next start` ＋ ヘッドレス Chrome で 390 / 820 / 1440px・ライト / ダークを目視。横はみ出し無し（`scrollWidth` = ビューポート幅）。
- 気づき（未対応・範囲外）: このサイトの Tailwind 設定では色トークンが素の `var()` のため、`bg-accent-product/10` や `bg-surface-2/40` のような
  **不透明度つきの色クラスは CSS が生成されない**（本番 CSS でも 0 件）。既存ピルの淡色背景や `Section surface="alt"` の背景は実際には効いていない。
  今回の追加分は `/数値` を使わず実色トークン（`bg-accent-product` / `bg-accent-warm` / `bg-surface-2`）だけで組んだ。

### 公開

- **未公開**。PR を `main` 宛てに作成したところまで（https://github.com/growthlab710/doublehub-site/pull/3）。マージはユーザー判断。
- ⚠️ **マージは HubWallet 2.4.0（探す機能）の App Store 公開後に行う**。先にマージすると、LP を見て入れた人の手元（2.3.x）に機能が無い。

### 次にサイト側でやること

- 2026-12-01 以降: 帯の緑バッジ側・探すブロックの注記・比較表の Free 欄・FAQ から無料開放の文言を外す（`itemSearchFreeUntil` の参照箇所）。
  期限を延ばす・早めるときはアプリの `freeAccessEndsAt` と同時に変える。
- 料金セクションの「※ 年額プランは提供していません」は、アプリ側に年額プランのコード（RevenueCat に年額パッケージを付けると出る）があるため、
  年額を出すタイミングで見直す。初月無料は月額のみ。

---

## 2026-09-18 (JST) — HubWallet LP のセクション順を入れ替え（「主な画面」を Why より前へ）

ブランチ: `feature/hubwallet-lp-search-offer-20260918`（上の項と同じ PR #3 にコミットを追加。**`main` へは未マージ**）

### 背景

- ヒーローとオファー帯の直後が Why HubWallet（家計簿が続かない理由）→ Core Experience と文章のセクション続きで、
  広告から来た人が画面を見る前に離脱しやすい。先に「HubWallet の主な画面。」（品名検索カード・15 秒紹介動画・画面ギャラリー）を
  見せる並びにユーザーが確定した。実装ログはマーケ側 `マーケティング/10.情報/20260918_HW_XAds_バズ調査/12_claude_lp_reorder_log.md`。

### 変更内容（`/products/hubwallet/`）

- セクション順: ヒーロー（オファー帯を含む・変更なし）→ **主な画面** → Why HubWallet → Core Experience → Features → Privacy →
  Compare → Flow Into DoubleHub → Plans → FAQ → 最下部 CTA。動かしたのは「主な画面」の 1 ブロックだけで、Why 以降の相対順はそのまま。
- コピー・画像・App Store バッジ（4 箇所）は変えていない（移動の前後で行の集合が一致することをスクリプトで確認。
  差分は見出しコメントの番号・並びの理由を書いたコメント 1 行・下記の `surface` 2 箇所だけ）。
- 背景トーンの交互（`Section surface="alt"`）がコード上で崩れないよう、Why を default・Core Experience を alt に入れ替えた。
  ただし上の項の「気づき」のとおり `bg-surface-2/40` は CSS が生成されていないため、現状の見た目には影響しない。
- 位置の変化（ローカル本番ビルドの実測。移動前の値は、同じ幅ならセクションの高さが変わらないことを使った換算）:
  「主な画面」の見出しは 390px 幅で約 4,380px → 2,006px、1440px 幅で約 3,170px → 1,598px。
  Why の見出しは 390px 幅で 2,006px → 4,993px、1440px 幅で 1,598px → 6,065px。
- オファー帯の「品名検索を詳しく見る ↓」（`#item-search`）は移動先が近くなっただけで、そのまま機能する
  （モバイルではヒーローのスクショを飛び越える位置関係なので残している）。

### 検証

- `pnpm build` 成功（静的ページ 74 件・TypeScript OK）。
- 生成物 `.next/server/app/products/hubwallet.html` で見出しの出現順が上の並びどおり。「ベータ」「試験公開」「価格メモ」は 0 件のまま。
  App Store 導線は 4 箇所のまま。ヒーロー画像は `hubwallet-screen-home.jpg` のまま。
- `next start` ＋ ヘッドレス Chrome（CDP）で 390 / 820 / 1440px を目視（1440px はダークも）。横はみ出し無し（`scrollWidth` = ビューポート幅）・
  画像の読み込み失敗なし。

### 公開

- **未公開**。PR #3 にコミットを追加したところまで。マージの条件（HubWallet 2.4.0 の App Store 公開後）は上の項と同じ。

---

## 2026-09-19 (JST) — HubWallet LP に計測パラメータを追加（Apple `ct` / Vercel Web Analytics）

ブランチ: `feature/hubwallet-lp-measurement-20260919`（`main` 宛ての PR。**マージはユーザー判断**）
前提: 上 2 項の PR #3 は `main` にマージ済み（`main` = 356fa0b）で、LP 本体はすでに公開されている。今回はその上に計測の仕込みだけを足す差分。

### 背景

- X 広告から HubWallet LP に流す準備として、「LP のどの導線から App Store に入ったか」を Apple 側で分けて見られるようにする。
  **広告の出稿・配信は行っていない**（このコミットは計測の仕込みのみ）。実装ログはマーケ側
  `マーケティング/10.情報/20260918_HW_XAds_バズ調査/14_claude_lp_measurement_log.md`。

### 変更内容

1. **App Store 導線 4 箇所に Apple のキャンペーンパラメータ**（`/products/hubwallet/`）
   - 新規 `src/lib/site/appStoreLink.ts` の `withAppStoreCampaign()` で付与。`new URL()` + `searchParams.set()` なので、
     既存クエリ（他アプリのリンクに付いている `itscg` / `itsct` 等）を壊さず同名キーだけ上書きする。
   - 共通: `mt=8`（メディアタイプ = iOS App）。
   - 位置別 `ct`: ヒーロー `hw_xads_lp_hero` / オファー帯 `hw_xads_lp_band` / 探すブロック `hw_xads_lp_search` /
     最下部 CTA `hw_xads_lp_footer`。未指定のバッジを足したときは汎用の `hw_xads_lp` に落ちる。
   - `page.tsx` の `AppStoreBadgeLink` に `placement` プロップを追加（既定値 `other` = `hw_xads_lp`）。バッジの見た目・文言・設置数は変更なし。
   - `pt`（プロバイダトークン）は**コード側に値が無いため付けていない**。App Store Connect のキャンペーン画面で番号を確認したら
     `withAppStoreCampaign(url, { ct, pt })` に渡すだけで付く。`pt` 無しでも `ct` 別の集計は App Analytics に出る。
2. **Vercel Web Analytics をサイト全体に追加**
   - `@vercel/analytics` 2.0.1 を依存に追加し、ルートレイアウト `src/app/layout.tsx` の `<body>` 末尾に
     `<Analytics />`（`@vercel/analytics/next`）を置いた。marketing / app 両エリアに効く。
   - 既存の GA4（`siteConfig.gaMeasurementId`）はそのまま。GA4 と併用する。
   - ⚠️ 計測開始には **Vercel プロジェクト側で Web Analytics を有効化する操作が別途必要**（ダッシュボード → Analytics）。コード側だけでは数字が溜まらない。

### 計測方針（広告の並走テスト時）

- Apple 側（製品ページ表示 → ダウンロード）は `ct`、サイト側（流入・回遊）は着地 URL の `utm_*` で見る。2 つは独立した計測で、突き合わせはしない。
- LP 着地 URL の例:
  `https://www.doublehub.jp/products/hubwallet/?utm_source=x&utm_medium=paid&utm_campaign=hw_search_ab`
- 着地 URL に utm を付けても App Store リンク側の `ct` は変わらない（`ct` は LP 内の設置位置に固定）。クリエイティブ別に App Store 側まで
  分けたくなったら、`ct` に位置＋テスト名を持たせる設計へ変える必要がある（現状は未対応）。

### 検証

- `pnpm build` 成功（TypeScript OK）。
- 生成物 `.next/server/app/products/hubwallet.html`: apps.apple.com リンクは 4 本のままで、`ct` が hero / band / search / footer の 4 種、
  いずれも `mt=8` 付き。「ベータ」「価格メモ」「試験公開」は 0 件のまま（コピー・セクション順は無変更）。
- `pnpm start` ＋ ヘッドレス Chrome（`--dump-dom`）で `/products/hubwallet/` と `/` を確認。ランタイムで
  `<script src="/_vercel/insights/script.js" data-sdkn="@vercel/analytics/next" data-sdkv="2.0.1">` が挿入され、バッジの href も 4 種の `ct` のまま。

### 公開

- **未公開**。`main` 宛ての PR を作成したところまで。マージすると Vercel が自動デプロイされる。

### 次にやること

- Vercel ダッシュボードで Web Analytics を ON にする（コード側は準備済み）。
- App Store Connect でプロバイダトークン（`pt`）を確認し、必要なら `withAppStoreCampaign` に渡す。
- 他プロダクトの LP（BookCompass / TrainNote / DoubleHub）へ同じ `ct` 設計を広げるかは未着手。`withAppStoreCampaign` はそのまま使える。

## 2026-09-26 (JST) — HubWallet ポリシーにアプリ内フィードバックと設定の行の記録を追記

ブランチ: `feature/update-hubwallet-privacy-20260926`（`6b37ac0`・merge `5d77ace`）

### 背景

- HubWallet 2.4.0（2026-09-19 公開）から、β 機能の画面下にアプリ内フィードバックの送信フォームがある。
  アプリ側の控え `HubWallet/docs/PRIVACY_POLICY.md` には 2026-09-14 に草案を入れていたが、公開ページは
  2026-08-15 版のままで**未反映だった**（2026-09-26 に判明）。
- 次の HubWallet のリリースで、設定「サービス情報」の「ご意見・サポート」「アプリの開発者を励ます」
  「このアプリを紹介する」のタップと、紹介の共有シートでの送信完了を `settings_link_events` に記録する
  （本番 DB へは 2026-09-26 に適用済み）。第 7 項は記録する利用状況を**限定列挙**する書き方なので、提出前に項目を足す。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 最終更新日: 2026-08-15 → 2026-09-26
- 第 2.3 項: 設定の 3 行のタップと、紹介の共有完了の記録（発生日時・項目の種類・共有先アプリの種類・アプリのバージョン）を追加
- 第 2.5 項（新設）: アプリ内フィードバック（任意）で取得する内容と、送らない情報（氏名・メール・Apple ID・同期のユーザー ID・家計データ）
- 第 5 項: フィードバックの中継（Cloudflare Workers）・保管（Supabase・東京）・開発者への新着通知（Discord Webhook）
- 第 7 項: 設定の 3 行のタップと紹介の共有完了（共有先アプリの種類だけを記録し、送り先や共有した文章は送らない）
- 改定履歴: 2026-09-26 の 1 行にフィードバックと設定の行の記録をまとめた（9/14 の日付では公開日とずれるため）
- 9/14 草案の「正本はここに保存します」は利用者向けに「受け取ったフィードバックはここに保存します」へ言い換えた

### 検証

- `pnpm build` 成功。手元の `node_modules` に `@vercel/analytics`（2026-09-19 追加）が無くて一度失敗したため、
  `pnpm install --frozen-lockfile` で lockfile どおりに入れ直した（lockfile の変更なし）。
- 生成物 `.next/server/app/privacy/hubwallet.html` に 2026-09-26・第 2.5 項・Cloudflare Workers・Discord・
  設定の 3 行の文言が入っていることを確認。

### 公開

- ユーザー承認のうえ、ローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-09-27 (JST) — TrainNote ポリシーを 4.2.0（食事の記録・料金プラン・計測）向けに改訂

### 背景

- TrainNote 4.2.0（2026-09-27 審査提出予定）で、食事の記録（写真からの kcal・PFC の推定）、料金プランの追加（栄養・Plus＋栄養 セット・Pro 特典）、
  AI の回数の管理（インストールごとの識別子）、取引番号による購入の確認（App Store Server API）、利用状況の計測、AdServices による広告経由の計測が入る。
- 公開ページは 2026-08-31 版のままで、「AI機能を利用しない限り外部送信は行われません」が 4.2.0 の実装と食い違うため、提出前に改訂が必須だった。
- 項目の正本は TrainNote リポジトリ `docs/data-transmission-inventory.md`（§13 の節案 P1〜P7）。

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 最終更新日: 2026-08-31 → 2026-09-27
- 第 1・2 項: 食事の記録、取引番号、端末ごとの識別子（回数の管理用・計測用の 2 種類）、利用状況、広告経由の情報を追加。チャット（提供終了）の記述を外した
- 第 3 項を 3.1〜3.4 に分けた: 端末内での保存／AI 機能を利用したときの送信（写真を送る 3 つの場面・同意画面・当方サーバーで内容を保存しない・事業者名〔Google LLC の Gemini API、Anthropic PBC の Claude API〕・**有料の API で学習に使われない**〔ユーザー確認〕）／回数の管理と不正利用の防止（識別子と IP は元に戻せない形で保存・基盤のログに IP が短期間残る）／購入の確認
- 第 4 項（新設）: 利用状況の計測（送る項目を限定列挙・記録の中身は送らない・TestFlight からは送らない）と、広告経由のインストールの計測（AdServices・IDFA 不使用・DoubleHub と同じ書き方）
- 第 6 項（新設）: 保存期間（端末内／当方サーバーの記録は利用目的に必要な期間）
- 第 7 項: 「AI機能を利用しない限り外部送信は行われません」を、内容の送信（AI を使わない限り送らない）と通信の種類（計測・広告経由の確認は AI を使わなくても行う）に分けて書き直した。Keychain に残る情報の用途を追記
- 第 8 項: 食事の推定は目安で、栄養の測定・医学的な指導ではない旨を追記
- 第 9 項: 改定履歴を新設。第 10 項: 「当方が閲覧し得る情報はお問い合わせメールに限られます」を実態に合わせて書き直した

### 検証

- `pnpm build` 成功（エラー・警告なし）。生成物 `.next/server/app/privacy/trainnote.html` に 2026-09-27・第 3.3 項・学習に使われない旨が入り、旧文言「外部送信は行われません」が無いことを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-trainnote-privacy-4-2-0` をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-09-27 (JST) — HubWallet ポリシーに 2.6.0 の記録（プランの状態など 3 項目・AI 上限のお知らせ・Plus プランの機能案内・レビュー依頼）を追記

### 背景

- HubWallet 2.6.0（2.5.1 を同梱して提出予定）で、`paywall_events`・`tagging_events` の行にプランの状態・インストールからの日数・その月の AI 利用回数を添え、AI 利用上限のお知らせの表示とレビュー依頼（OS への依頼）を記録するようになる。第 7 項が「記録する内容はいずれも〜」と項目を並べているため、提出前の改訂が必須だった（データ収集ゲート）。
- 文面の正本は CMO の確定文 `マーケティング/10.情報/20260927_ASC_HW_2_6_0/01_cmo_policy_final.md` §1（開発の事実案を CMO が整えたもの）。ユーザー承認済み。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 最終更新日: 2026-09-26 → 2026-09-27
- 第 2.3 項: 4 行を追加（Plus プランの機能案内の表示・閉じる／AI 機能の利用上限のお知らせの表示／レビューのお願いの表示を OS に依頼した記録／3 つの情報を添える記録の範囲と中身）
- 第 7 項: 冒頭の段落に「このうち、有料プラン案内画面・Plus プランの機能案内・AI 機能の利用上限のお知らせの記録と、支出登録・タグ付けの記録には、あわせて…を含みます。」を追加。2 つ目の箇条を「支出の登録時と、後から満足度タグを付けたときに、タグを付けたかどうか」に直した（後からのタグ付けも記録している実態に合わせた）。箇条の末尾に 3 行を追加
- 改定履歴: 2026-09-27 の行を追加（2.5.0 から記録していた Plus プランの機能案内の表示・閉じるを個別に明記した旨も記載）

### 検証

- `pnpm build` 成功。生成物 `.next/server/app/privacy/hubwallet.html` に 2026-09-27・第 7 項の新しい一文・「本アプリをインストールしてからの日数」・追加の箇条が入っていることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-hubwallet-privacy-2-6-0` をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-01 (JST) — 4 製品ページを App Store の公開中の版（TN 4.2.0・DH 2.13.0・HW 2.6.0・BC 2.6.0）に合わせて最新化

### 背景

- ユーザー依頼（2026-10-01）: 4 製品ページの記載とスクショが古い。各アプリの実画面を撮り直し（必要なら動画も）、公開まで自律で進めてよい。スクショは上端の時計・電波・電池の帯を切る。どの製品のどこを変えたかが後で分かるようにする。
- 体制: 司令塔（メインセッション）＋アプリごとの担当エージェント 4。担当が調査・計画 → 司令塔が検収（料金・表現の禁則・本番への書き込み）→ 担当が撮影・ページ修正・ビルド検証 → 司令塔が検収・統合・公開。
- 版の確認: iTunes Lookup（2026-10-01 08:40）で公開中の版を確認し、各リポジトリの公開版のコミットを `git archive` して Debug ビルドした（main には未公開の変更があるため）。TrainNote `v4.2.0-build2`／DoubleHub `release/2.13.0`／HubWallet `1e02628`（2.6.0 (1) r2 のアーカイブ元）／BookCompass `63ca61c`（2.6.0 (1) のアーカイブ元）。
- 撮影: アプリごとの専用シミュレータ `Site-<App>-20261001`（iPhone 17 Pro Max）を新設し、AXe で操作した（Mac のマウスを使わない＝別セッションのショート動画用シミュレータと衝突しない）。
- 本番への書き込み: TrainNote・HubWallet・DoubleHub は接続先を無効にしたビルドで撮影し、本番には何も送っていない。BookCompass は集計の除外 ID（636ff4c3）を持つ開発者シミュレータ（iPhone 16e）で撮影した（呟き 1 件・AI 2 回・起動時の計測。新しい匿名ユーザーは作っていない）。初回画面だけ本番に接続しないモードで撮影。

### 変更（製品ごと）

#### TrainNote（`/products/trainnote/`）— 4.2.0（ブランチ `feature/update-trainnote-product-page-202610`・`42536e0`）

- title・description: 「5人の専門AIコーチが…」「190以上の科学論文…AIボディ変化レポート」 → 「TrainNote — 広告なしの筋トレ記録。前回の重量と伸びが見える」
- Hero: 「5人の専門AIコーチが、あなたの筋トレを変える。」 → 「ジムで、音楽は止まらない。」（伝達ブリーフの確定メッセージ）。画像は 4.2.0 の記録タブ
- Stats: 190+ 論文／5 名／6 領域 → 広告 0／6 部位／体験 30 日
- AI Coach 節（5 人のコーチ）と Chat 節: 4.2.0 に無い（旧コーチ画面は到達不能・チャットは提供終了）ので削除 → 「記録」節（前回の重量・両手・自重・ミニグラフと自己ベスト）と「前回より、伸びているか。」に
- 食事の記録の節を新設（写真から kcal・PFC の目安・成分表示・1 日の必要量・推移。上限と「目安で測定ではない」の注記・推定の流れの動画 9 秒）
- Features: AI ボディ変化レポート・Visual XP・16 の質問を削除。ボディフォトの「写真は TrainNote の中だけに保存され、外には出ません」を「撮って見比べるだけなら外に送られない（送るのは採点・食事の推定・日誌の物語のとき）」に修正。ビジュアルスコア（目安・測定ではない）とトレーニング日誌を追加
- AI コーチ: 後段へ移し、4.2.0 のコーチタブ（ロードマップ・4 週間フェーズ・今日のセッション・毎日のメッセージ・出典つき知識ライブラリ全 190 項目）で書き直し
- 料金: 「買い切り ¥800＋AI コーチ ¥480（単独不可）・初回 2 ヶ月 50%OFF」 → Pro ¥800／Plus ¥480／栄養 ¥480／Plus＋栄養 セット ¥680 の 4 枚＋「あとから取り上げません」＋2026 年 10 月時点の注記。「無料」・Pro 特典・初回オファーは書かない
- 最後の CTA: 「記録するだけの筋トレは、もう終わりにしよう。」 → 「記録は、伸ばすためにある。」
- 画像: 旧 7 枚（4 タブ時代・旧コーチ・チャット）→ 4.2.0 の 11 枚＋動画 1 本（食事の写真は TN ショート #7 で公開済みの開発者撮影の写真）

#### DoubleHub（`/products/doublehub/`）— 2.13.0（`feature/update-doublehub-product-page-202610`・`78a2c36`）

- 想起: 「1週間前・1ヶ月前・1年前の同じ日」 → 「昔の1日に、また会える」（2.11.0 から、日記が 30 日以上たまると 30 日前〜1 年前の 1 日を日替わりで・全プラン）。カード「チャットで聞く（Plus・過去の日記のことも聞ける）」を追加
- 似ている日: 「2枚並べて見くらべ」 → 過去の日の一言や場面の題を添えて今日のそばに出す（2.11.0）
- 写真の上限: Plus 3 枚・Premium 5 枚 → **5 枚・10 枚**（本文・プラン・FAQ・JSON-LD の 6 か所）。写真で覚えるは Free でも 1 体（2.12.0）
- 評議会: 「読んだ本の視点も議論に加わる」 → 「あなたの読書も議論の材料になる」。BookCompass の FAQ の根拠の無い「ダブルから話題を切り出す」を削除
- 文言の訂正: 「受信箱」 → 「ダブルの画面」／写真の「外部に保存されることはありません」 → 「DoubleHub のサーバーには保存されません」／週のふり返りの条件／無料期間「はじめての方は」／対応 OS「iPhone（iPad でも iPhone 版として動作）」
- 追加: アルバムの注記（ページのもとは読んだ日・共有カード）、Trust にサポート窓口
- バッジ Ver.2.10.0 → 2.13.0、「Album · New in 2.10.0」の New を削除、JSON-LD の softwareVersion・featureList を更新
- プラン表の「評議会」「無制限」が縦に潰れる崩れを修正、価格の注記を追加
- 画像 6 枚: 日記ホーム・ダブル画面（あなたの法則）・道具箱は 2.13.0 をデモデータで撮影（写真は Unsplash License の 11 枚・出典は画面素材の manifest）。日記の詳細・アルバム・月のふり返りはストアのスクショの元素材（2.11 期の実機画面・2.13.0 と見た目が同じことをコードで確認）を流用し、人物・店名・家族の語が写る部分は切った

#### HubWallet（`/products/hubwallet/`）— 2.6.0（`feature/update-hubwallet-product-page-202610`・`8264a04`）

- X 広告の着地ページとして計測中（`hw_xads_lp_*`・配信は 10/9 まで）のため、ヒーロー見出し・セクション順・オファー帯・品名検索ブロックの文言・App Store リンクと ct は変えていない
- title・description: 「節約疲れしない家計簿。」 → 「広告なしの家計簿。レシートは撮るだけ」（title の「| DoubleHub — DoubleHub」二重表示も解消・`1550aa4`）。ヒーロー本文は「無料プランのままでも、記録の途中に広告が割り込みません」から始まる形に
- 料金: 無料プランの AI「月 10 回」 → 「月 5 回（2026年11月30日までは特別に月 10 回）」。Plus に家計パートナー（12 ヶ月の見通し・月次面談・四半期便）・CSV 書き出し・クラウド同期を追加。比較表を 8 行 → 14 行（アプリのプラン画面どおり）。「年額プランは提供していません」の一文を削除
- 削除: Flow Into DoubleHub の節（2.6.0 では連携が画面に出ない）、比較表の競合アプリ名の列。DoubleHub Ready の柱は「単体で完結」に
- 事実の訂正: 「端末ローカル（SwiftData）」 → 家計データは端末に保存（Plus のクラウド同期は任意）／「数値は AI に渡さない」「今月の発見」「未使用の可能性があるサブスク」を削除／ボタン名「続ける／やめる」 → 「継続する／停止する」／FAQ「データは外部に送られますか」「Android」を実態に
- 画像: 旧 9 枚（5〜7 月の画面・実在店の実物レシート・実在サービス名）→ 2.6.0 の 8 枚（店名・サービス名は架空）。音声・カテゴリ・年間の画像はギャラリーから外した。紹介動画を作り直し（旧: 5 月の画面・実物のレシート・HEVC・音声あり・8MB → 新: 未整理 → スワイプで確定 → ホーム・8.5 秒・H.264・無音・0.6MB）

#### BookCompass（`/products/bookcompass/`）— 2.6.0（`feature/update-bookcompass-product-page-202610`・`c79aa82`）

- title・description: 「読んだ本が、知識の地図になる」・AI が主語 → 「読みながら一言、あとから読み返せる読書メモ」。title の「| DoubleHub」二重表示も解消
- Hero: 「読んだ本が、知識の地図になる。」 → 「読んだのに、頭に残らない。」＋補助行（伝達ブリーフ・ストア説明文と統一）
- How It Works: 「つぶやく。地図になる。対話する。」 → 「呟く。返ってくる。読み返せる。」
- ギャラリー: 1.1.0 のストア画像 10 枚（8 枚で説明と画像が食い違い）→ 2.6.0 の実画面 10 枚
- Features: 返事・思考コーチ・読みの現在地・探すの棚・ウィジェットを入れて 9 枚に。「Lv.6 本に問いかける人」「AI が深める／広げるで提案」を削除
- 読書サマリーの節 → 「読みの現在地」（2.5.0 で改称・作り直し）
- パートナーと AI チャットの節を中段以降へ。「ChatGPT のような…」と効果の断定（記憶への定着）を削除、本の深掘りチャットは Compass Pro 専用と明記
- 「AI の使い方と、見せない記録」の節を新設（ストア説明文とポリシーで裏を取れる 7 行）
- Flow Into DoubleHub の「将来返せる提案」を削除
- 料金: 見出し「読書メモとしては、無料でずっと使えます。」（伝達ブリーフ P-b）。無料の「AI チャット 生涯 30 回」を削除（2.5.0 で Pro 専用に）、比較表を 2.6.0 のペイウォールに合わせ、「年額は今後追加予定」 → 「年額プランと無料トライアルはありません」
- 最後の CTA: 「最近、なに読んでる？」
- 画像 14 枚（ヒーロー 1・ギャラリー 10・読みの現在地 1・特集号 2）を 2.6.0 で撮り直し

#### サイト共通（`feature/update-site-product-summaries-202610`・`15093fe`）

- `src/lib/site/config.ts`: 製品カード・ヘッダーの製品メニュー・プライバシー一覧・ブログ末尾の製品案内に出る tagline・説明・特徴を 4 製品ページに合わせた（TrainNote「鍛えるを、記録する。」→「広告なしの筋トレ記録。」、BookCompass「本との対話を、羅針盤に。」→「読みながら一言、あとで読み返す。」ほか）。TrainNote の App Store URL の誤った ID（未使用の定数）を修正
- トップの Spotlight: TrainNote（5 人のコーチ → 「ジムで、音楽は止まらない。」）・BookCompass（AI が主語 → 「読みながら一言。あとから、読み返せる。」）・HubWallet（「DoubleHub につながると…」を削除）の説明と画像
- トップの Ecosystem: 4 製品の旧 UI の画像を新しい画像に、DoubleHub の入力の並びを日記が先に
- トップの Roadmap: 「TrainNote — AI Coach Plus（5名の専門コーチ）」「DoubleHub 本体 — ToDo・日記・AI相棒」などを公開中の内容に
- トップの Solution 節の動画: ToDo 時代の画面（音声トラックあり）→ DoubleHub 2.13.0 の実画面（日記ホーム → あなたの法則 → ダブルのひと言）の 9 秒ループ・無音
- about の製品紹介（DoubleHub の「AI 秘書アプリ。ToDo、予定、対話…」など）と `public/llms.txt` の製品説明

### 画像・素材

- 新しい画像は `public/images/<app>-*-202610.jpg`、動画は `public/videos/*-202610.mp4`。**旧画像・旧動画はページから外しただけで消していない**（`/app/*` の準備中ページなどが使っているものがある）。
- 撮った原寸は画面素材ライブラリ `マーケティング/30.画面素材/<App>/<版>/`（manifest.json に撮影条件・データ・流用の根拠を記録）。

### 検証

- 各ブランチと統合後の main で `tsc --noEmit`・`pnpm build` 成功。生成 HTML（トップ・about・4 製品・プライバシー一覧）が参照する画像・動画 56 件がすべて実在し、旧語（5人の専門AIコーチ・AI 秘書・生涯 30 回・ボディ変化レポート・1週間前・1ヶ月前・1年前・Ver.2.10.0 など）が残っていないことを確認。
- 変更前（本番）と変更後（ローカル）のページ全体の画像を desktop／mobile で撮って目視（リポジトリ外 `iOS-Apps/_site-refresh-20261001/review/<app>/before_*.png`・`after_*.png`、トップと about は `review/site/`）。節ごとの変更の根拠（ファイル・行）は同じフォルダの `plans/<app>.md` の「変更記録」。

### 公開

- ユーザーの事前承認（公開まで自律で進めてよい）のうえ、6 ブランチ（4 製品・サイト共通・HubWallet の title の修正 `feature/fix-hubwallet-title-duplicate`）をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

### 範囲外で見つけたこと（直していない・要判断）

- HubWallet のポリシー第 5 項: AI に送る処理が「OCR・カテゴリ推定・音声」だけで、Plus の月次面談・四半期便が集計値と金額上位の支出（店名・メモを含む）を AI に送ることが書かれていない（2.1.0 から）。
- BookCompass のポリシー: 2.4.0 からの利用イベントと 2.5.0 からの Apple Search Ads の帰属の記載が見当たらない。集計の除外リストに無い開発者シミュレータの ID が 3 件ある。
- DoubleHub のストア説明文: 想起「1週間前・1ヶ月前・1年前の同じ日」が 2.11.0 以降の実装と合っていない（次の提出で直す）。
- HubWallet: App Store の製品ページに年額「HubWallet Plus ¥3,800」が載っている（アプリ内で売っているかは未確認）。2026-12-01 に LP の品名検索の無料開放と AI「特別に月 10 回」の表記をそろって外す（ページの TODO）。ヒーローを一発メッセージ「広告が、ひとつも出ません。」にするかは X 広告の配信（〜10/9）が終わってから検討。
- ストアのスクショ: TrainNote 6 枚目「成長はスコアで測る」（「測定」と言わない決まり）・5 枚目「アプリの中だけに」、DoubleHub 4 枚目に子どもの帽子の写真、HubWallet 2 枚目に実在店の実物レシート。
- ブログ（TrainNote の 5 人のコーチ・旧料金、BookCompass の旧「探す」、HubWallet の「月10回→500回」）と `/app/*` の準備中ページに旧い記述が残る。トップの Ecosystem 節は HubWallet・TrainNote のデータがダブルに渡る構想を Current として描いているが、2.6.0／4.2.0 時点で DoubleHub 側の連携は未提供。

## 2026-10-02 (JST) — TrainNote ポリシーに「テキストで記録」（写真のない食事をテキストで推定）を追記

### 背景

- TrainNote の次の版（4.2.0 の次）で、写真を撮らなかった食事を、入力したテキスト（キーボードの音声入力を含む）だけで推定する「テキストで記録」が入る。送るのは入力したテキストだけで、写真・日時・トレーニング記録・体重は送らず、当方のサーバーにも残らない（項目の正本は TrainNote リポジトリ `docs/data-transmission-inventory.md` §6.4）。
- 公開版（2026-09-27 版）の利用目的が「食事の写真や成分表示からの…推定」だけで、テキストからの推定が書かれていなかった。

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 最終更新日: 2026-09-27 → 2026-10-02
- 第 1 項: 食事の記録の例に「テキストで入力した食事の内容」を追加
- 第 2 項: 利用目的を「食事の写真や成分表示、テキストで入力した食事の内容からの、エネルギー（kcal）とPFC…の目安の推定」に
- 第 9 項: 改定履歴に 2026-10-02 の 1 行
- 第 3.2 項（送る情報に「メモ」「文章」を含む・同意画面・サーバーで内容を保存しない）と第 8 項（「写真や入力内容から見た目安」）は今の文で足りるので変えていない

### 検証

- `pnpm build` 成功。生成物 `.next/server/app/privacy/trainnote.html` に 2026-10-02 と「テキストで入力した食事の内容」が入ることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-trainnote-privacy-text-meal`（`0443ff2`）をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-04 (JST) — DoubleHub ポリシーを 2.14.0 向けに改訂（日記動画・完全バックアップ・iCloud 自動バックアップ・計測 2 項目）

### 背景

- DoubleHub 2.14.0 で、日記動画（Plus 30 秒／Premium 60 秒）・完全バックアップファイル・iCloud 自動バックアップ（CloudKit のプライベートデータベース・初期設定オフ）が入る。あわせて `diary_photo_saved` の計測に `has_video`・`video_seconds` の 2 項目が増えた。第 4 項は送る項目の限定列挙なので、追記しないと提出できない（DoubleHub `docs/specs/app-store-submission-draft.md` §23）。
- 既存の記載「顔・被写体の特徴データと参考写真を iOS 標準の iCloud バックアップの対象からも除外」は実装と食い違っていた（除外しているのは参考写真のみ。特徴データは端末内のデータベースに含まれる）。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 最終更新日: 2026-09-17 → 2026-10-04
- 第 1 項: 日記情報に短い動画（音声を含む）、被写体識別データに「選んだ場合のみバックアップファイル／自分の iCloud に写し」、新項目「バックアップの状態に関する情報」
- 第 2 項: バックアップファイルの作成・読み戻しと iCloud への自動バックアップの目的を追加
- 第 3 項: AI へは動画の 1 コマの静止画だけ（動画そのもの・音声は送らない）、特徴データの記載の訂正、新項目「iCloud 自動バックアップ」「完全バックアップファイル」（撮影位置の緯度・経度・評議会の議事録・ヘルスケア由来の値・同意の記録は iCloud に置かない／当方はアクセスできない）
- 第 4 項: 送る区分に「動画を添えたかどうかの別と動画の長さ〈秒〉」、本文・動画の中身は送らない旨
- 第 6 項: 日記・被写体の削除が次回送信で iCloud の写しにも及ぶこと、iCloud のオン／オフと「iCloud 上の写しを消す」、アカウント削除では iCloud の写しと書き出したファイルは消えないこと
- 新機能の記述には「Ver.2.14.0 以降」を付け、公開中の 2.13.0 と食い違わないようにした

### 検証

- `pnpm build` 成功（2 回目は撮影位置の言い方を「緯度・経度（地名は含む）」に直した後）。各記述は DoubleHub の実装（`DHCloudBackupItemBuilder`・`DHBackupPayloads`・`DHBackupRestoreService`）と照合済み。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-dh-privacy-2-14-0`（`239b4d0`・`fc89c0d`）をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-12 (JST) — DoubleHub ポリシーに HubWallet との端末内の連携（Ver.2.15.0 以降）を追記

### 背景

- DoubleHub 2.15.0 で、当方の別アプリ HubWallet との端末内の連携（日記×家計簿。任意・既定オフ）が入る。連携の利用状況の計測（`link_*` 15 種）も同じ版で送り始めるので、第 4 項の限定列挙に載せないと提出できない（release-check のデータ収集ゲート）。
- 文は DoubleHub の控え `docs/specs/hubwallet-local-link-publish-texts.md` §1（D9 で確定・CMO の返事を反映）を一字一句写した。出す日は「連携に対応した HubWallet の公開の日と、連携を載せた DoubleHub の提出の、早い方」＝今回は DoubleHub 2.15.0 の提出の前（各所に「Ver.2.15.0 以降」と書くので、公開中の 2.14.0 と食い違わない）。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 最終更新日: 2026-10-04 → 2026-10-12
- 第 1 項: 連携で読み取る家計の記録（25 の子カテゴリの支出・自作カテゴリ・定期支出・記録した日・未整理の下書きの件数）を入れ子の箇条で。HubWallet が渡さないもの、開くたびに入っているか・対応した版か・共有がオンかを確かめること
- 第 2 項: 日記と並べて表示する目的。注記に「HubWallet から読み取った家計の記録」を足した
- 第 3 項: この連携のために記録をサーバー・外部 AI へ送らない／写しを保存しない（端末に残す表示の設定と記録・バックアップの扱い）／日記の本文を Gemini へ送って言葉と活動を拾う（過去の日記も・プランによらず）／共有フォルダはバックアップ対象外／共有フォルダに書くもの／「連携をやめる」で消えるもの
- 第 4 項: 冒頭の段落の限定列挙に橋の 1 文、新しい小見出し「端末内の連携の利用状況について」（記録の種類・30 日に限る 4 つ・添える区分・送らないもの）
- 第 6 項: やめ方（両アプリ）・アカウント削除で止まりサインアウトでは止まらないこと・アンインストールのときの扱い
- 機能名「お金と、いい日」は書いていない（控え §1.0）。主語は「当方」。HubWallet のページと `app-linking` は変えていない（それぞれ HubWallet の公開の日・DoubleHub 2.15.0 の公開の日に出す）

### 検証

- `pnpm build` 成功（日付を 2026-10-12 にした後に流し直した）。控え §1.2〜§1.6 の 25 行がページにあることを機械的に照合（25/25）。生成物 `.next/server/app/privacy/doublehub.html` に最終更新日と「Ver.2.15.0 以降」5 か所を確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-dh-privacy-2-15-0`（`7fc0624`）をローカルで `main` にマージして `git push`（GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-13 (JST) — HubWallet ポリシーに DoubleHub との端末内の共有と、その利用状況の記録を追記（2.7.0 の公開日）

### 背景

- HubWallet 2.7.0 で、当社の別アプリ DoubleHub との端末内の共有（日記×家計簿。任意・既定オフ）を公開した（同日に DoubleHub 2.15.0 も公開）。共有の利用状況の記録（`local_link_events`）も 2.7.0 から送り始めるので、第 2.3 項・第 7 項に載せる。
- 文は CMO の確定文（`iOS-Apps/マーケティング/10.情報/20261006_HW_端末内直結ポリシー_CMO/01_cmo_policy_final.md`・2026-10-06 利用者承認・10/9 と 10/10 の追補を含む）を一字一句写した。出す日は「HubWallet を出した日」（機能より先に出さない決定。HubWallet の公開の判断材料 §6）。DoubleHub のページは 2026-10-12 に先に出ている（HubWallet のページの第 4.3 項が参照する）。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 最終更新日: 2026-09-27 → 2026-10-13
- 第 2.3 項・第 7 項: DoubleHub との端末内の共有の利用状況（「DoubleHub を入れる」「App Store で見る」を押したこと・押してから 30 日以内に入った／対応した版になった／開かれた／読み取りがオンになったこと・共有をオンにしたこと・つながったこと）
- 第 3 項: 利用目的の 1 行
- 第 4.1 項・第 4.3 項: 共有フォルダへ書き出す記録と書き出さない記録、端末の外へ送らないこと、バックアップの対象外、DoubleHub は写しを保存しないこと
- 第 5 項: サーバーへの送信でも第三者提供でもないこと
- 第 8 項・第 9 項: やめ方（両アプリ）・アカウント削除・アンインストールのときの扱い
- 改定履歴の末尾に 2026-10-13 の 1 行

### 検証

- `pnpm build` 成功（枝で日付を置き換えた後と、`main` にマージした後の 2 回）。確定文の 64 行がページにあることは 2026-10-10 に機械的に照合済み（その後の変更は日付の 2 か所だけ）。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-hubwallet-privacy-local-link`（`324457e`・`169a8d3`。作業ツリー `../doublehub-site-hw-local-link`）をローカルで `main` にマージして `git push`（`14a3eea`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-15 (JST) — TrainNote ポリシーに 4.5.0 のウィジェット・コントロールとお知らせを追記（提出前）

### 背景

- TrainNote 4.5.0 でホーム画面・ロック画面のウィジェット、コントロール（コントロールセンター・ロック画面の下のボタン・アクションボタン）、アプリ内のお知らせを入れる。計測（`usage_events`）に値を 3 つ足した（`feature_used` の `widget_placed`・`quick_open`、`offer_shown`/`offer_used` の `quick_access_notice`）。イベントの種類と送る項目の形は同じだが、公開ページの第 4 項は「機能を使った日」を具体的に並べているため、提出前に追記した（TrainNote の提出前チェック・データ収集ゲート）。ウィジェットは端末内の共有領域（App Group）の「今日のメモ」を読むだけで外部送信はないが、端末内に保存する情報として第 3.1 項に明記した。
- 文はユーザー承認済み（2026-10-15）。

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 最終更新日: 2026-10-02 → 2026-10-15
- 第 3.1 項: 「ウィジェットに表示するため、その日に記録したかどうか・食事の数とエネルギー・トレーニング日誌の進み具合を、端末内の本アプリ専用の共有領域に保存します。体重・体脂肪率の数値と写真は含めず、外部へは送信しません。」
- 第 4 項: 機能を使った日に「ウィジェット・コントロールなどから記録の画面を開いたこと」、「ウィジェットまたはコントロールを置いているかどうか」、表示・利用の対象に「アプリ内のお知らせ」
- 改定履歴の末尾に 2026-10-15 の 1 行・ファイル冒頭の改訂メモ

### 検証

- `pnpm build` 成功（枝と、`main` にマージした後の 2 回）。生成物 `.next/server/app/privacy/trainnote.html` に追記した 5 つの文と最終更新日があることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-trainnote-privacy-4-5-0`（`a12d917`）をローカルで `main` にマージして `git push`（`a607b31`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-15 (JST) — アプリ連携ガイドを DoubleHub 2.15.0（HubWallet との端末内の連携）に合わせて改訂

### 背景

- DoubleHub 2.15.0（2026-10-13 公開）で、HubWallet 2.7.0 との端末内の連携（「お金と、いい日」）が使えるようになった。連携ガイドは BookCompass の手順だけで、HubWallet は「今後対応予定」のままだった（2026-10-14 時点で公開ページに「共有する」「つながる」が 0 件）。
- 文面の正本は DoubleHub リポジトリの `docs/specs/hubwallet-local-link-publish-texts.md` §2。手順 01 は 2026-10-14 に直した版（HubWallet の次の版で設定の欄の名前が「家計簿 × 日記」に変わるため、欄の名前を書かず、見出し「DoubleHub 連携」とボタン「共有する…」を指す）。ユーザー承認済み（2026-10-15）。

### 変更（`src/app/(marketing)/app-linking/page.tsx`）

- `metadata.description`・ヒーローの段落・ファイル冒頭のコメント: HubWallet との端末内の連携に対応したことと、家計の記録を AI やサーバーへ送らないこと
- メリット: 3 つ目に「HubWallet との連携は DoubleHub の「つながる」タブ」、4 つ目を「使ったお金と、日記のいい日を並べる（HubWallet）」に差し替え
- 手順: 「連携の手順（HubWallet × DoubleHub）」の 3 ステップ（文字だけのカード・`#hubwallet`）と、見出しの下の 1 行（連携コード・サインインが要らないこと、DoubleHub Ver.2.15.0 以降・HubWallet Ver.2.7.0 以降）
- 対応アプリ: HubWallet を「対応済み（端末内の連携）」に
- FAQ: 費用（Plus 以上で見られる範囲）・解除（両アプリでのやめ方）を直し、「HubWallet との連携で、家計の記録はどこかへ送られますか？」を足す。「今後どのアプリ」から HubWallet を外す
- CTA: 文を「つなぎたいアプリを App Store から入れてから、連携してください。」に、ボタン「HubWallet を入手」とリンク「HubWallet の詳細」を足す
- キーワードに「HubWallet 連携」
- ボタン名はアプリの実物と突き合わせた（DoubleHub 2.15.0 の `LinkContent`、HubWallet `v2.7.0` の設定と同意シート）。欄の名前「DoubleHub と共有」はページに書いていない

### 検証

- `pnpm build` 成功（枝と、`main` にマージした後の 2 回）。生成物 `.next/server/app/app-linking.html` に「共有する…」「同意して読み取る」「つながっています」「対応済み（端末内の連携）」があり、「DoubleHub と共有」「家計簿 × 日記」が 0 件であることを確認。ローカルの `pnpm start` で HubWallet の手順の段の見た目を確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-app-linking-2-15-0`（`6356d2c`。作業ツリー `../doublehub-site-app-linking`）をローカルで `main` にマージして `git push`（`897130f`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-16 (JST) — TrainNote ポリシーに、日誌の物語で写真を送る前の毎回の確認を反映（4.5.0 の提出前）

### 背景

- TrainNote 4.5.0 の審査メモを作る CMO が、トレーニング日誌の物語（Plus は編の完成画面を開くと自動で書く）が、起点と編末の体の写真 2 枚を同意の画面なしで外部の AI に送っていたことを指摘した（審査ガイドライン 5.1.2(i)「第三者の AI に個人データを送る前に許可を取る」）。公開ページの「写真が送信されるのは、ユーザーが実行したときだけ」も自動の生成と食い違っていた。
- TrainNote は R36（main `eedbe55`）で、両端に同じ向きの写真がそろった編だけ、物語を書く前に毎回「写真も使って書く／写真なしで書く」を選んでもらい、選んだときだけ 2 枚を送るようにした。ユーザー承認済み（2026-10-16）。

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 第 3.2 項: 物語の写真を「物語を書く前の確認で写真も使うことを選んだときの、その 2 枚（写真を使わないことを選んだ場合や、写真が登録されていない場合は、記録のみ）」に。確認画面の文に「トレーニング日誌の物語は、写真を送る前に毎回、送る写真と利用目的を説明する確認を表示し、写真も使うことを選んだ場合にのみ写真を送信します。」を足す
- 第 7 項: 「写真が外部へ送信されない」条件を「物語で写真も使うことを選ぶ、ビジュアルスコアの採点、食事の推定・成分表示の読み取りのいずれかを実行しない限り」に
- 第 9 項の改定履歴に 2026-10-16 の 1 行・最終更新日 2026-10-16・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功。公開後に `https://www.doublehub.jp/privacy/trainnote/` を取得し、3 か所の新しい文・改定履歴・最終更新日 2026-10-16 が出ていることを確認。TrainNote リポジトリの写し（`PRIVACY-POLICY.md`・`docs/index.html`）も同じ文にそろえた。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-trainnote-privacy-story-photo`（`82c2938`）をローカルで `main` にマージして `git push`（`3992824`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-18 (JST) — BookCompass ポリシーに、利用状況の記録と広告経由のインストールの計測を追記（2.7.0 の提出前）

### 背景

- BookCompass 2.7.0 の release-check（データ収集ゲート）で、公開ページのポリシー（最終更新 2026-07-17）に、2.4.0 から送っている利用状況の記録（`client_events`）と、2.5.0 からの広告経由のインストールの計測（AdServices・`install_attributions`）が書かれていないことが分かった。BookCompass リポジトリの計測の設計書は「公開中の文面の『利用状況の記録』でカバー」としていたが、公開ページにその語は無かった。ユーザー承認のうえ追記（2026-10-18）。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 1 項に「利用状況の記録、および広告経由のインストールに関する情報」、第 2 項に「利用状況の分析によるアプリの改善」「広告の効果測定」を追記
- 第 3 項に「利用状況の記録について」（操作の種類・発生日時・アプリのバージョン・棚の本の ISBN。本文・検索語・書名・著者名は含めない）と「広告経由でのインストールの計測について」（新しくインストールしたときに 1 回だけ・IDFA 不使用・トラッキングなし）を新設。書き方は TrainNote の第 4 項にそろえた
- 最終更新日 2026-10-18・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功。公開後に `https://www.doublehub.jp/privacy/bookcompass/` を取得し、新しい 2 つの節・第 2 項の 2 行・最終更新日 2026-10-18 が出ていることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-bookcompass-privacy-usage-events`（`22ce205`）をローカルで `main` にマージして `git push`（`330e071`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-18 (JST) — DoubleHub ポリシーに、チャットの送り先として Anthropic の Claude API を追記（サーバー側の切り替えの前）

### 背景

- DoubleHub のチャット（ダブルとの会話）の応答を、サーバー（`gemini-proxy`）だけで gemini-2.5-flash から claude-haiku-5-5 に切り替える（アプリの更新なし）。比較と判断は iOS-Apps の `LLM管理/03_切り替え検討_2026-10.md`、設計は DoubleHub の `docs/specs/chat-haiku-switch-design.md`。公開ページは「現時点では Google が提供する Gemini API を利用」と書いていたため、切り替えより先に更新した。ユーザー承認のうえ（2026-10-18）。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`・第 3 項だけ）

- AI 機能の送り先: 「チャット（ダブルとの会話）には Anthropic が提供する Claude API を、そのほかの AI 機能には Google が提供する Gemini API を利用」「チャットで Claude API が応答できなかった場合は、その回に限り Gemini API で応答」
- ヘルスケアの要約の送り先: 「Gemini API」→「外部 AI サービス（Claude API。応答できなかった場合は Gemini API）」
- カレンダーを送らない旨: 「Gemini API など」→「Claude API・Gemini API など」
- 最終更新日 2026-10-18・ファイル冒頭のコメント。日記の写真・場所・被写体の記載は送り先が変わらないので触れていない

### 検証

- `pnpm build` 成功。公開後に `https://www.doublehub.jp/privacy/doublehub/` を取得し、3 か所の新しい文と最終更新日 2026-10-18 が出ていることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-doublehub-privacy-chat-claude`（`065c8ec`）をローカルで `main` にマージして `git push`（`9ea50d5`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。
- 注意: サーバー側の切り替え（`CHAT_PROVIDER=anthropic`）はこのあと行う。それまでの間、チャットは引き続き Gemini で答える（ページの「現時点では Claude API」と一時的に食い違う）。

## 2026-10-20 (JST) — DoubleHub ポリシーに、日記を AI に送る選択（ダブルに読んでもらう）・一冊・計測 11 種を追記（Ver.2.16.0 の提出の前）

### 背景

- DoubleHub 2.16.0（事業理念 第 1 弾）で、日記を外部 AI サービスへ送る前に本人に選んでもらう「ダブルに読んでもらう」と、日記から作る一冊（はじめての一冊・月の一冊）を入れる。計測（`usage_events`）に 11 種を足すため、第 4 項（限定列挙）を提出の前に公開しておく必要がある。文言は CMO の文言表 D（iOS-Apps の `マーケティング/00.戦略/事業理念_第1弾_文言表.md`）。設計は DoubleHub の `docs/specs/philosophy-phase1-design.md`。ユーザー承認のうえ（2026-10-20）。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 第 1 項: 送るかどうかの選択（端末内）と、最初の 5 日分の印（端末の Keychain・当方のサーバーへは送らない）
- 第 2 項: 一冊を作り、章の名前やタイトルの案を示す目的
- 第 3 項: 日記を送るのは「ダブルに読んでもらう」を選んだ場合に限る（Ver.2.16.0 以降）・送信先での保持と学習の扱い／チャットに添える日記（オンの人だけ・Claude API）／写真の段に一冊の言葉の作成を足し、「当方および外部 AI サービスのいずれにおいても保存されません」を「当方が管理するサーバーには保存しません」に改めた／記憶情報の送り先（チャットでは Claude API、そのほかは Gemini API）
- 第 4 項: 操作の種類と区分に計測 11 種（`ai_consent_answered`・`stage0_started`・`stage0_completed`・`book_created`・`book_opened`・`book_played`・`book_name_chosen`・`book_completed`・`plus_offer_shown`・`plan_started`・`diary_reply_checked`）を言い換えて足し、一冊と一言の点検で送らないものを 1 行
- 第 6 項: 「ダブルに読んでもらう」の切り替えと、オフで止まるもの
- 文言表 D から変えた 3 点（ユーザー承認）: ①「ダブルに読んでもらう」に関わる文に「Ver.2.16.0 以降」（公開中の 2.15.0 には選択が無いため）②第 4 項に、アプリが送る項目のうち D-7 に無かった 3 つ（一冊を作り直したものかどうか・全体のページの数・一言の点検の作り直したあとに残った決まりと当てた手当て）。D-8 の「当たった決まりの区分だけ」を「当たった決まりや当てた手当ての区分だけ」に ③最終更新日 2026-10-20・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功。公開後に `https://www.doublehub.jp/privacy/doublehub/` を取得し、新しい文（「ダブルに読んでもらう」・第 4 項の区分・写真の段の直し・記憶情報の送り先）と最終更新日 2026-10-20 が出ていること、「いずれにおいても保存されません」が消えたことを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-doublehub-privacy-2-16-0`（`e7bccb9`）をローカルで `main` にマージして `git push`（`7cd3cbd`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。
- アプリの 2.16.0 はこのあと提出する（計測のスイッチを開けた版のため、このページの公開を先にした）。

## 2026-10-20 (JST) — BookCompass ポリシーに、ライブラリの検索・本棚にある本の計測と、外部送信の NDL・楽天を記載（Ver.2.8.0 の提出の前）

### 背景

- BookCompass 2.8.0（ライブラリの探す・並べる）の release-check のデータ収集ゲートで、第 3 項「利用状況の記録について」の一覧に、新しく送る計測（ライブラリの検索から本を開いたこと・追加画面で本棚にある本だったこと）と、2.7.0 の後に足した検索の失敗が無いと分かった。あわせて、外部送信の OpenBD / 国立国会図書館サーチAPI の行が「ISBN等」のままで実際のタイトル検索の語に触れておらず、端末から ISBN を送っている楽天ブックス書籍検索API が一覧に無かった（どちらも前からの漏れ）。判定の経緯は BookCompass リポジトリ `APPSTORE_SUBMISSION.md` §20。ユーザー承認のうえ（2026-10-20）。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 3 項「利用状況の記録について」: 「時間切れ」→「時間切れ・失敗」。「本の追加画面で読み取った本や検索結果の本がすでに本棚にあったこととその本を開いたこと」「ライブラリの検索から本を開いたこと（書名・著者と自分の言葉のどちらで見つかったか、検索の文字数と件数）」を足した
- 第 3 項の外部送信: OpenBD / 国立国会図書館サーチAPI を「ISBN、およびタイトルで本を探したときはその検索語（タイトル・著者名）を送信。匿名ユーザーIDなど利用者を識別する情報は含まない」に。楽天ブックス書籍検索API（表紙画像と書店ページへのリンクの取得・ISBN）の行を足した
- 最終更新日 2026-10-20・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（74 ページ・`/privacy/bookcompass` の静的生成を確認）。公開後に `https://www.doublehub.jp/privacy/bookcompass/` を取得し、4 か所の新しい文と最終更新日 2026-10-20 が出ていること、「ISBN等の書籍情報」が消えたことを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-bookcompass-privacy-2-8-0`（`4c543f6`）をローカルで `main` にマージして `git push`（`3a6d5d7`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-21 (JST) — HubWallet ポリシーに、「家計簿 × 日記」の案内の記録の追記（Ver.2.7.2 の分）と、AI サービスへ送る機能とデータの訂正を反映

### 背景

- HubWallet 2.7.2（2.7.1 の「家計簿 × 日記」の案内を同梱）は 2026-10-18 00:42 JST に公開済みだったが、公開日の作業（このページへの追記の公開）が残っていた（秘書の台帳 HW-004）。
- あわせて、公開中の第 3・5 項の AI の列挙が実装と合わず（音声・収入書類・月次の面談・四半期便が無い）、第 4.1 項「クラウド同期を有効にしない限り…送信・保存することはありません」が事実と違うと分かった（HubWallet リポジトリ `research/AI送信_ポリシーとアプリ内告知の事実案_20261018.md`・台帳 HW-001）。CMO が確定文を書き（`HubWallet/マーケティング/ポリシー訂正_HW-001とその版の追記_CMO確定_2026-10-21.md` の第 1 部）、版を待たずに出す案をユーザーが承認（2026-10-21）。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 枝 `feature/update-hubwallet-privacy-intro` の 2 コミット（2026-10-14 に用意した「家計簿 × 日記」の案内の記録の追記と、第 4.1・4.3 項の書き出しの直し）の仮置きの日付を 2026-10-21 にした
- AI の訂正: 第 3 項（利用目的の AI の行）・第 4.1 項（保存はしないが、AI を使う機能では送る）・第 4.2 項（保存されるデータに四半期のふりかえり便・家計パートナーへの回答）・第 5 項（AI へ送る 5 つの機能と送るデータ、送信先 Google LLC（米国）、中継の Cloudflare Workers と中身を保存しないこと、有料の API で学習に使われないことと Google での保持。「長期的に保存されることはありません」を消した）・第 6.2 項（収入書類は画像の全体を送る）・ページの説明
- 最終更新日 2026-10-21・改定履歴 2 行（案内の記録・AI の訂正）・ファイル冒頭のコメント
- 中継のサーバーが中身を保存しないことは、HubWallet のセッションが Worker のコード（`workers/src/index.ts`）で確かめた

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方・74 ページ）。公開後に `https://www.doublehub.jp/privacy/hubwallet/` を取得し、新しい文（中継・Google LLC（米国）・四半期便と家計パートナーへの回答・収入書類の画像の全体・入口が表示されたこと・改定履歴 2 行）と最終更新日 2026-10-21 が出ていること、「長期的に保存されることはありません」と「（公開日）」が無いことを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-hubwallet-privacy-intro`（`4f8459a`）をローカルで `main` にマージして `git push`（`fbdc578`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。
- HubWallet の次の版（「最初の 1 件の版」）の追記（CMO 確定文の第 2 部）は、その版の公開日に出す。

## 2026-10-22 (JST) — BookCompass ポリシーに、読む前の問いと、書き直したときの前の問いの記録を追記（DB の変更の前）

### 背景

- BookCompass は、読む前の問い（`books.reading_intent`）を書き直したときに前の問いを残す表（`reading_intent_events`・books のトリガーで書く）を本番に入れる（ユーザー決定・2026-10-22。設計は BookCompass の下書き `Design/mock/flow/FLOW_VIEW_DESIGN_draft.md` §17-8-5・§17-12-4、実行記録は iOS repo `READING_INTENT_DESIGN.md` §5）。ポリシーに書いていない記録を本番で持たないよう、DB の変更より先に公開する。
- 文はユーザー承認（2026-10-22）。A の版（流れる見せ方）の改訂とは分けた、小さな改訂。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 1 項: 読む前の問いと、書き直したときの前の問い・日時（10 分以内の書き直しは 1 つにまとめる）
- 第 3 項: AI 処理サービスの行に「読む前の問い」を足した（分析・コーチ・ドキュメンタリーなどで、すでに送っていたのに書かれていなかった）。前の問いはクラウドデータベースに保存するだけで外部へ送らず、画面にもまだ出さない、の 1 段
- 第 5 項: 問いを空にして保存すると、その本の前の問いの記録もすべて消える・本を消したときも消える
- 最終更新日 2026-10-22・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方・74 ページ）。公開後に `https://www.doublehub.jp/privacy/bookcompass/` を取得し、4 か所の新しい文と最終更新日 2026-10-22 が出ていることを確認。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-bookcompass-privacy-intent-history`（`be2b011`）をローカルで `main` にマージして `git push`（`0ba26dc`・GitHub コネクタが使えないセッションのため）。Vercel の自動デプロイ。

## 2026-10-25 (JST) — BookCompass ポリシーに、2.9.0 のふり返りと AI の使い方の選択を追記

### 背景

- BookCompass 2.9.0（ふり返り〈流れる見せ方〉と、AI に送る前の同意）の提出の前に、公開ページを実際の送り先・記録に合わせる（release-check のデータ収集ゲート）。
- 文はユーザー承認（2026-10-25）。案の正は BookCompass の `APPSTORE_SUBMISSION.md` §21・`FLOW_VIEW_DESIGN.md` §17-12-4。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 1 項: 呟きの出どころ（入口・音声・追い問いの文の写し）・問いかけへの答えと出どころ・内省ノートの種類（読了の振り返り・ふり返りで残した気づき）・ふり返りで残したときに見ていたもの・AI の使い方の選択
- 第 2 項: ふり返り機能・AI を使う機能（2.9.0 以降は「AI あり」のとき）
- 第 3 項: AI の送り先を「Google の Gemini API と Anthropic の Claude API」に。送るものと送る場面・書誌は選択にかかわらず送ること・学習の言い方・DoubleHub 連携・見ていたものと出どころは外へ送らないこと・小見出し「AI の使い方の選択について」・利用状況の記録の一覧（ふり返り・呟き・問い・書かずに閉じた・AI の使い方の選択など）
- 第 5 項: 出どころ・種類・見ていたものの消え方、問いかけへの答えは本と一緒に消えること、AI の使い方はいつでも変えられること
- 最終更新日 2026-10-25・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方・74 ページ）。公開後に `https://www.doublehub.jp/privacy/bookcompass/` を取得し、最終更新日 2026-10-25・「AI の使い方の選択について」・Anthropic・ふり返り・見ていたもの・取り消しの但し書きの文が出ていることを確かめた。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-bookcompass-privacy-2-9-0`（`107822e`）をローカルで `main` にマージして `git push`（`a36ff17`）。

## 2026-10-26 (JST) — HubWallet ポリシーに、2.8.0「最初の 1 件の版」の追記

### 背景

- HubWallet 2.8.0（ゲストで始める・AI に送る前の許可・使い始めの計測・広告の帰属）は 2026-10-25 07:50 JST に App Store で公開済みだったが、公開日に出す予定だったポリシーの第 2 部がまだ出ていなかった（公開ページは 2026-10-21 版のまま）。次の 2.8.1 の提出の前提（release-check のデータ収集ゲート）でもあるため、ユーザー承認（2026-10-26）のうえで出した。
- 文の正本は HubWallet の `マーケティング/ポリシー訂正_HW-001とその版の追記_CMO確定_2026-10-21.md` の第 2 部（main の作業ツリーの新しい写し。広告の帰属のタイミングを「はじめの紹介を終えたとき」、記録する項目をタップか表示かの区別・ビルド番号まで実装に合わせたもの）。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 第 2.1 項: サインインを任意に（クラウド同期を使うときだけ）。氏名は受け取らない・メールは同期用のアカウントに記録
- 第 2.3 項: 使い始めの進み具合の記録・検索広告経由のインストールの判定の 2 行
- 第 5 項: AI を使う機能は初めて使う前に送信の許可を確かめる、の 1 文
- 第 7 項: 一覧に使い始めの進み具合の 1 行と、新しい段「広告経由でのインストールの計測について」（AdServices・IDFA を使わない・第三者に提供しない）
- 改定履歴に 2026-10-26 の 1 行・最終更新日 2026-10-26・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）。公開後に `https://www.doublehub.jp/privacy/hubwallet/` を取得し、最終更新日 2026-10-26・追記した 7 か所の文が出ていて、旧文「Sign in with Apple を必須」が消えていることを確認した。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-hubwallet-privacy-first-record`（`2ee00d5`）をローカルで `main` にマージして `git push`（`c4b3475`・GitHub コネクタが使えないセッションのため）。

## 2026-10-27 (JST) — DoubleHub ポリシーに、2.17.0「2 週目の版」の追記

### 背景

- DoubleHub 2.16.0 が 2026-10-26 22:40 JST に App Store で公開された。2.17.0（週のショート・無料でも毎日読む・無料のあいだに届くものの上限・有料にしたときの読めていなかった日記の読み直し）の提出の前提として、ポリシーを先に出す（順番: ポリシー → migration 048 → 計測のスイッチ → 提出）。ユーザー承認（2026-10-27）。
- 文の正本は DoubleHub の `マーケティング/週のショート_ポリシーと製品ページの下書き_2026-10-23.md` の 3 章（1〜13）と 6 章（6-1〜6-4・P2）。製品ページは 2.17.0 の公開日に別に出す。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 第 1 項: 選択と最初の 5 日分の印（DH-050 の直し）・無料プランのあいだに届いたものの記録・週のショートの記録と印・読み直しの記録
- 第 2 項・第 3 項: ショートと上限の判定の目的・ショートの作り方と知らせ・バックアップに含めるもの
- 第 4 項: 操作の種類に 10 種（ショート・上限・週のふり返りの作成・アップデートのお知らせ・読み直し）・件数や区分・送らないもの。「ご利用プランの区分」に〈1か月無料の期間中かどうかを含みます〉
- 第 6 項: 日記の編集・削除・知らせと印の切り替え・アカウント削除で残るもの
- 最終更新日 2026-10-27・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝と、origin/main に合わせた合流の両方）。公開後に `https://www.doublehub.jp/privacy/doublehub/` を取得して確かめる。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-privacy-2-17-0`（`2d18892`）を origin/main（`4cf73f0`）の上で合流して `git push origin HEAD:main`（ローカルの `main` には origin に無い古いコミット `4ae2870` があるため使わない）。

## 2026-10-29 (JST) — DoubleHub ポリシーに、2.18.0「手づくりアルバム」の追記

### 背景

- DoubleHub 2.17.0 が 2026-10-28 08:06 JST に App Store で公開された。次の 2.18.0 で、ユーザーが写真を選んで作る「手づくりアルバム」を出す（設計は DoubleHub の `docs/specs/trip-event-album-design.md`）。提出の前にポリシーを公開する（2.17.0 と同じ順番）。
- アルバムのひと言・最後のひと言・タイトルの案は、サーバー側で Anthropic の Claude API が作り、応答できなかった回だけ Gemini API で作る（2026-10-28 利用者の決定・gemini-proxy v40）。日記の返事などほかの AI 機能は Gemini API のまま。

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 第 1 項: 手づくりアルバムの情報（市区町村程度の地名を含む・緯度経度は保存しない）・写真ライブラリの写真（「期間を決めて選ぶ」を許可したときだけ）・無料プランで作ったアルバムの記録
- 第 2 項: アルバムを作って表示する・無料で作れる数を判定する
- 第 3 項: 外部 AI サービスの段落・アルバムの段落・記憶情報の段落で、アルバムのひと言の送り先を Claude API（応答できなかった場合は Gemini API）に。アルバムで初めてひと言を作る前に送信先を表示し、同意するまで送信しないこと。バックアップに含めるもの・案内の切り替えの値を読むこと
- 第 4 項: 計測 4 種（案内とお知らせのページの表示・作り始めた・完成させた・完成のあとに開いた）と区分・送らないもの
- 第 6 項: 日記とアルバムで共有する写真・アルバムの削除・写真ライブラリの許可・アカウント削除で端末に残るもの
- 最終更新日 2026-10-29・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝で実施。origin/main に合わせた合流の差分は同じファイル 1 つだけ）。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-doublehub-privacy-made-album`（`8550d7d`・`edeaab5`・`de51e84`・最終更新日の直し）を origin/main（`2fa80c8`）の上で合流して `git push origin HEAD:main`（`6e2fde4`。ローカルの `main` には origin に無いコミットがあるため、前回と同じく使わない）。ブランチも push 済み。

## 2026-10-29 (JST) — TrainNote ポリシーに、4.6.0 の記録の書き出しと一括削除の事実を反映

### 背景

- TrainNote 4.6.0 で、食事の記録（品目・日ごとの合計・サプリ・プロテインを含む）と体重・体脂肪率・体調の記録を、設定から JSON・CSV で書き出せるようにした（TrainNote の `docs/nutrition-long-term-meal-log-plan.md` P1）。ファイルは端末の中で作り、共有先は利用者が選ぶ（当方には送らない＝収集に当たらない）。
- 第 7 項の「現在、全件一括削除機能は提供していません。」は、アプリの設定の「食事記録を全削除」と合っていなかった（TrainNote の P1-6）。提出の前に直す（release-check の指摘）。

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 第 7 項: 書き出しの 1 行を足した。「全件一括削除機能は提供していません」を「食事の記録（推定値・よく使う食事・サプリ・プロテイン・端末内の食事写真を含む）は、設定から一括で削除できます。トレーニング記録など、そのほかの記録の一括削除機能は現在提供していません。」に直した
- 第 9 項: 「2026-10-29: バージョン4.6.0（食事の記録の書き出しの追加）に伴い、記録の書き出しと一括削除の記述を改めました。」
- 最終更新日 2026-10-29・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝で実施）。公開後に `https://www.doublehub.jp/privacy/trainnote/` を取得し、最終更新日・書き出しの文・一括削除の文・古い文が無いこと・改定の行を確かめた（10:08 JST に反映）。

### 公開

- ユーザー承認のうえ、ブランチ `feature/update-trainnote-privacy-export`（`323ab89`）をローカルで `main` にマージして `git push`（`41e620d`・ローカルの main は origin と同じだった。GitHub コネクタが使えないセッションのため）。ブランチも push 済み。
- TrainNote リポジトリの写し（`PRIVACY-POLICY.md`・`docs/index.html`）も同じ文にそろえた。

## 2026-10-30 (JST) — HubWallet ポリシーに 2.9.0（買い物アルバムと 60 日の版）の記録を反映

### 背景

- HubWallet 2.9.0 が 2026-10-30 07:58 JST に App Store で公開された（公開 API の `currentVersionReleaseDate` で確認）。新しく送る記録（「買ったものを探す」・買い物アルバム・価格メモの使われ方、購入記憶の件数の集計、月次レポートの見られ方）をポリシーに書く。機能より先には出さない約束のため、公開の日に出した。

### 変更（`src/app/(marketing)/privacy/hubwallet/page.tsx`）

- 第 2.3 項・第 4.2 項・第 7 項に 2.9.0 の記録を追記（CMO 確定文。ブランチ `feature/update-hubwallet-privacy-album` の `5490714`）
- 最終更新日と改定履歴の最後の行の「（公開日）」を 2026-10-30 に置き換えた（`65eb9f4`）

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方・74 ページ）。公開後に `https://www.doublehub.jp/privacy/hubwallet/` を取得して確かめる。

### 公開

- ユーザー承認（2026-10-30）のうえ、ブランチをローカルの `main` に `--no-ff` でマージして `git push`（ローカルの main は origin と同じだった）。

## 2026-11-01 (JST) — DoubleHub ポリシー第 4 項に 2.18.0 の計測 3 種を反映

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 第 4 項の操作の種類に 3 種（写真だけの日のダブルの問いに答えたこと〈1 日 1 回まで〉・最初の 5 日分のうちの 1 日に偉人風のひと言が届いたこと・日記に書いていた予定の日の案内から日記を書き始めたこと〈1 日 1 回まで〉）、区分に「問いに文字と声のどちらで答えたかの別」を足した
- 送らないもの（問いの文・答えた内容・日記の本文・予定の文・日付・問いや案内を表示したこと自体・ひと言の文と人物の名前）の段落を 1 つ足した
- 最終更新日を 2026-11-01 に、改定履歴に 1 行。対応する migration は DoubleHub の 051（`usage_events` の CHECK に 3 種）で、ポリシーの公開のあとに当てる（DoubleHub `docs/specs/app-store-submission-draft.md` §28.5）

### 検証

- `pnpm build` 成功。公開後に `https://www.doublehub.jp/privacy/doublehub/` を取得し、足した文と更新日が出ているのを確かめた。

### 公開

- ユーザー承認（2026-11-01「この順で進める」）のうえ、ブランチ `feature/update-dh-privacy-pmf` を `main` に `--no-ff` でマージして `git push`（`146e8df`）。

## 2026-11-02 DoubleHub ポリシーに 2.19.0 の写真がある日の入口・計測 3 種・ご意見の送信を足す

### 変更（`src/app/(marketing)/privacy/doublehub/page.tsx`）

- 第 1 項の写真ライブラリに、Ver.2.19.0 の日記の「この数日の写真から、書いておく」と週のページの棚の使いみち（日記を書いていない日の写真を端末内で一覧にする・最初の 1 枚を選ぶための端末内の判定・「この日は残さない」の端末内の記録・保存せず送らない）を足した
- 第 4 項の操作の種類に 3 種（「明日からのお知らせ」のスイッチの表示と日記のお知らせのオン・オフ・これまでの残し方の問い・続けて使っていただいている方への問い）と区分を足し、送らないもの（時刻・本文・日付・自由記述・問いを表示したこと自体）の段落を 1 つ足した
- 第 4 項に「ご意見の送信について」を足した。「開発者に一言」（2026-07 から送れるのに、これまで書いていなかった）と、続けて使っていただいている方への問いの自由記述（アカウント識別子と結びつけない・Discord への通知では連絡先の値を出さない）
- 最終更新日を 2026-11-02 に、改定履歴に 1 行。対応する migration は DoubleHub の 052（`usage_events` の CHECK に 3 種・`feedback_entries.category` に 'voice'）で、ポリシーの公開のあとに当てる（DoubleHub `docs/specs/app-store-submission-draft.md` §30）

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- ユーザー承認（2026-11-02「公開して進める」）のうえ、ブランチ `feature/update-dh-privacy-2-19-0` を `main` に `--no-ff` でマージして `git push`（`d4475a2`）。

## 2026-11-03 TrainNote ポリシーに 4.7.0 の食事のまとめて推定で送る写真を足す

### 変更（`src/app/(marketing)/privacy/trainnote/page.tsx`）

- 第 3.2 項の「写真が送信されるのは」に、食事のまとめて推定で送る写真（「まとめて推定」を押したときの撮りためた写真・1 回に最大 8 枚・推定の手がかりとして同じ回の 1 つ前の写真を一緒に送ることがある・撮りためている間は端末の中だけ）を足した
- 確認画面の文の「食事の推定」に「まとめて推定を含みます」、第 7 項の「写真が外部へ送信されない」条件の並びに「まとめて推定」を足した
- 最終更新日を 2026-11-03 に、改定履歴に 1 行。正本は TrainNote `docs/nutrition-batch-capture-plan.md`・`docs/data-transmission-inventory.md` §6.5。TrainNote 4.7.0 の提出より先に公開する（TrainNote `docs/appstore-metadata.md` のリリース前チェックのやり直し #7）

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- ユーザー承認（2026-11-03「公開して」）のうえ、ブランチ `feature/update-tn-privacy-batch` を `main` に `--no-ff` でマージして `git push`（`1a09c0d`）。

## 2026-11-03 DoubleHub ポリシーに 2.20.0 のチャットが送る内容（ふり返り・一冊・ショート）を足す

### 変更

- 第 3 項のチャットの段落の末尾に「Ver.2.20.0 以降は、話題に出た週のふり返り・一冊・ショートの内容（ダブルが日記から作ったもの）も、同じ条件で送信します。」を足した
- 最終更新日を 2026-11-03 に、改定履歴に 1 行。送信先・計測・サーバーは変わらないので、ほかの項は改めていない。正本は DoubleHub `docs/specs/app-store-submission-draft.md` §31.2・§31.6。DoubleHub 2.20.0 の提出より先に公開する

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- ユーザー承認（2026-11-03「公開してよい」）のうえ、ブランチ `feature/update-dh-privacy-2-20-0` を `main` に `--no-ff` でマージして `git push`（`ce9f0ac`）。

## 2026-11-04 HubWallet ポリシーに 2.10.0 の図鑑と種類の棚の記録を足す

### 変更

- 第 2.3 項の「買ったものを探す」・買い物アルバム・価格メモの使われ方の記録に、図鑑を品の種類で絞ったこと・品の詳細を開いたこと・種類の棚を開いたこと・棚から品の種類を開いたこと・棚の段がそろったこと・品の種類を直したこと・図鑑に新しく入った品のお知らせを表示したこと・押したことを足した。第 7 項の同じ行も置き換え、第 4.2 項「保存されないデータ」に直した品の種類を足した
- 最終更新日を 2026-11-04 に、改定履歴に 1 行。文は CMO 確定（HubWallet 2.10.0 の CMO 確認・2.11.0 として作っていた種類の棚の確認をまとめたもの）

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- HubWallet 2.10.0 の App Store 公開（2026-11-04 08:06 JST・公開 API の `currentVersionReleaseDate` で確認）と同じ日に、ブランチ `feature/update-hubwallet-privacy-2-10-0` を `main` に `--no-ff` でマージして `git push`（`dd0448d`）。利用者がリリースした日の作業として実施

## 2026-11-05 トップを「幸せのコンテキスト」軸の誌面デザインに作り直す

### 変更

- トップ（`/`）を作り直した。伝える軸を「あなたを理解し、毎日を一緒に整える AI パートナー」から「幸せのコンテキストを、今日から、あなたの側に貯める」へ。並びは入口の痛み → 橋 → 奥の価値の 8 節（ヒーロー「幸せのコンテキストは、あとから集められない。」・こんな日・なぜ、今から・4 つの記録・返ってくるもの・もう一人の自分・約束・よくある質問と記事と最後の一押し）。部品は `src/components/marketing/home/HomeContent.tsx` と `home.module.css`
- デザインは「誌面」（白と墨・角を丸めない・影なし・罫線と段組・見出しは明朝）。地と文字の色はサイト共通のトークンに合わせ、明るい表示と暗い表示の両方に対応。ヒーロー画像は Grok で作った写真（引き出しにしまわれた日々の写真と紙片）、最後に同じ写真を文字の形で切り抜いた大きな DoubleHub。画像 5 枚を `public/images/home/` に追加
- サイトの題と説明（`config.ts` の tagline・description）・フッターの紹介文・`llms.txt`・about の文を新しい軸に合わせた。ヘッダーの押せない「ログインページ準備中」を外した
- 「写真は端末の外に残りません」を、ポリシーに合わせて「DoubleHub のサーバーに残りません」へ（DoubleHub の製品ページ 9 か所・`config.ts`・ブログ `photo-diary-habit`。CMO の文言表 F-1・F-1b・F-1c・F-2）
- 古いトップの部品（Hero・IdealSection・DailyChoices・RoadmapSection など）は使っていないが、消さずに残した（片付けは別の作業）
- 正本: `マーケティング/10.情報/20261105_サイト_幸せのコンテキスト/01_変更案.md`（モック v1〜v4 と決定の経緯）

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）
- 枝のビルドを手元で起動し、PC（1,440）とスマホ（390）・明るい表示と暗い表示で撮影。画像の読み込み切れ・横のはみ出しなし

### 公開

- ユーザー承認（2026-11-05「公開して」）のうえ、ブランチ `feature/update-home-happiness-context` を `main` に `--no-ff` でマージして `git push`（`9e4abaf`）。 本番の反映は 2026-11-05 23:55 ごろ（Vercel・題と画像で確認）。DoubleHub の製品ページ・about・ブログ記事・llms.txt も本番で確認した。

## 2026-11-06 (JST) — BookCompass ポリシーに、2.11.0 の知らせ（通知）と初日の計測を追記

### 背景

- BookCompass 2.11.0（初日の一言・本人が選ぶ知らせ）の提出の前に、公開ページを実際の記録に合わせる（release-check のデータ収集ゲート 2-7 が「提出不可」だったため）。
- 案の正は BookCompass の `APPSTORE_SUBMISSION.md` §24・`CLIENT_EVENTS_TRACKING.md`。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 2 項: 本人が選んだ場合の、読みかけの本の続きの知らせ（通知）
- 第 3 項: 小見出し「知らせ（通知）について」を新設（本人が選んだときだけ・端末の中で予約しサーバーからは送らない・本の名前が出て呟きの本文は入れない・宣伝に使わない・マイページと端末の設定で止められる・サーバーに送るのは案内への答えと許可の結果と知らせから開いたことだけ）。「AI の使い方の選択について」に、2.11.0 以降は最初の呟きを送ったときに選ぶこと（選ぶまでは AI に送らない）。利用状況の記録の一覧に、呟く欄の案内の表示・入力が上限の字数に届いたこと・知らせの案内への答えと端末の許可の結果・知らせから開いたこと
- 第 5 項: 知らせの止め方
- 最終更新日 2026-11-06・ファイル冒頭のコメント・ページの説明文

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- ユーザー承認（2026-11-06「公開してよい」）のうえ、ブランチ `feature/update-bc-privacy-2-11` を `main` に `--no-ff` でマージして `git push`（`379f085`）。本番の反映は 2026-11-06 18:16 ごろ（Vercel・「知らせ（通知）について」と最終更新日 2026-11-06 を本番のページで確認）。共有の作業フォルダは触らず、worktree `doublehub-site-bc-privacy-211` で作業した。

## 2026-11-06 about・ブログ・製品ページの帯をトップと同じ誌面のデザインにそろえる

### 変更

- about とブログ（一覧・連載・記事のページ）を、トップ（2026-11-05）と同じ「誌面」のデザイン（白と墨・明朝の見出し・角を丸めない・番号つきの罫線の区切り）に組み直した。共通の部品は `src/components/marketing/editorial/editorial.module.css`。ブログの絞り込みは文字の切り替え（選んでいるものに下線）、一覧は目次の形。記事の本文は変えていない
- 4 つの製品ページの下に「このアプリで貯まる、幸せのコンテキスト」の帯（`ContextBand`）を足した。各ページの見出しは変えていない
- DoubleHub の製品ページの「気分・充実度の分析は端末の中で完結」3 か所を、ポリシーどおりに直した（DoubleHub のサーバーには残らない・ダブルに読んでもらうときだけ日記と一緒に外部の AI サービスに送る・学習には使われない）
- 使わなくなった古いトップの部品 15 個（Hero・IdealSection・ProblemSection・SolutionSection・DailyChoices・ProactiveSupport・EcosystemTabs・EcosystemSection・ProductCards・SpotlightSection・RoadmapSection・VisionSection・FaqSection・BlogTeaser・CtaSection）を消した

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）
- 枝のビルドを手元で起動し、PC とスマホ・明るい表示と暗い表示で about・ブログ一覧・記事・製品ページを撮影

### 公開

- ユーザー承認（2026-11-06「おすすめでお願いします」＝DH の帯も含めて今まとめて公開）のうえ、ブランチ `feature/update-site-editorial-pages` を `main` に `--no-ff` でマージして `git push`（`c88fc72`）。本番の反映は 2026-11-06 19:30 ごろ（about・ブログ・4 つの製品ページの帯・DH の言い方を本番で確認）。

## 2026-11-07 (JST) — BookCompass ポリシーの利用状況の記録に、開いた経路を追記

### 背景

- BookCompass 2.11.1 は「その日に初めて開いた」記録（開いた経路つき）を足す版。提出の前に、公開ページを実際の記録に合わせる。
- 案の正は BookCompass の `APPSTORE_SUBMISSION.md` §25・`CLIENT_EVENTS_TRACKING.md`。

### 変更（`src/app/(marketing)/privacy/bookcompass/page.tsx`）

- 第 3 項「利用状況の記録について」: 「アプリを開いたこと」を「アプリを開いたことと、その日に初めて開いたときの開いた経路（通常の起動・バックグラウンドからの復帰・知らせ・ウィジェットのどれか）」に
- 最終更新日 2026-11-07・ファイル冒頭のコメント

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）

### 公開

- ユーザー承認（2026-11-06「足して公開」）のうえ、ブランチ `feature/update-bc-privacy-2-11-1` を `main` に `--no-ff` でマージして `git push`（`7ed8a6b`）。本番の反映は 2026-11-06 23:58 ごろ（Vercel・開いた経路の文と最終更新日 2026-11-07 を本番のページで確認。日付の境目の直前に出たが、最終更新日は 11/7 のままとした）。共有の作業フォルダは触らず、worktree `doublehub-site-bc-privacy-2111` で作業した。

## 2026-11-07 (JST) — 問い合わせ先のメールを support@doublehub.jp に切り替え

### 背景

- Gmail の認証の確認が続き、Gmail が使えなくなる危険に備えて、独自ドメインのメール（iCloud+ のカスタムメールドメイン）を 2026-11-07 に開通した。公開している問い合わせ先を、これまでの Gmail から `support@doublehub.jp` に移す。旧 Gmail は切り替えの期間中も受信を確認する。

### 変更

- `src/app/(marketing)/privacy/page.tsx`（共通の事項のお問い合わせ）・`doublehub`・`hubwallet`・`trainnote`・`bookcompass` の各ポリシーの連絡先
- `src/app/(marketing)/support/_components/SupportForm.tsx`: フォームが組み立てる mailto の宛先（HubWallet・BookCompass・TrainNote のアプリ内「サポート」はこのページを開く）
- 最終更新日を 2026-11-07 に（BookCompass は同日の改定で既に 11-07）。HubWallet・TrainNote は見える改定履歴に 1 行、DoubleHub・BookCompass はファイル冒頭のコメントに 1 行
- `legacy/privacy.html`・`legacy/support.html`（配信していない控え）も同じアドレスに揃えた
- この DAILY_LOG の過去の行（2026-04 ごろの「問合せ先メールを … に修正」）は記録なので変えていない

### 検証

- `pnpm build` 成功（枝とマージのあとの両方）
- 本番で 5 つのポリシーのページに新しいアドレスが出て旧アドレスが無いこと、サポートページの JS の宛先が `mailto:support@doublehub.jp` になっていることを確認

### 公開

- ユーザー承認（2026-11-07「今日公開」）のうえ、ブランチ `feature/update-contact-email` を `main` に `--no-ff` でマージして `git push`（`710e8f9`）。本番の反映は 2026-11-07 17:45 ごろ。共有の作業フォルダは触らず、worktree で作業した。
- アプリ側（DoubleHub の設定のメール・TrainNote のアプリ内ポリシー）は各アプリの次の版に乗る。App Store Connect のサポート URL・連絡先メールの確認はユーザーの手作業。

## 2026-11-10 (JST) — BookCompass 2.12.0 のあなたの本屋と声の道具をポリシーに書き足す

### 背景

- BookCompass 2.12.0（あなたの本屋・声の道具・本の検索の改善）の提出に先立ち、ポリシーに新しく持つデータと外部送信を書き足す。BookCompass リポジトリ `APPSTORE_SUBMISSION.md` §26 の「データ収集のゲート 1」。文案は CMO の `マーケティング/ストアの文_2.12.0/ストアの文とポリシー_2.12.0_案.md` §2。

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`:
  - 第 1 項に、読んだ時期・本屋のデータ・声の道具の答え・呟きの出どころの追加
  - 第 2 項に、本屋の提供・本屋の AI の使い方・声の道具の答えの分析
  - 第 3 項に、本屋のために Anthropic へ送るもの（呟きのある本の題とジャンル・本ごとの呟き 3 件まで〈1 件 200 字まで〉・棚の名前と棚のもとの言葉）・端末で決めるもの・「AI の使い方の選択について」の一文・新しい節「あなたの本屋について」「声の道具（短い質問）について」・利用状況の記録の 7 種
  - 第 5 項に、本を消したときに一緒に消えるもの・直し方・声の道具の答えの削除の頼み方
  - 最終更新日を 2026-11-10 に。ファイル冒頭のコメントに改訂の 1 行
- 文案はアプリの実装と照らした（EF `bookstore-curate` が送る列は `books.id,title,genre_ndc` と `mutters.book_id,text,created_at` で著者は送らない・`voice_answers` の列・本の削除で消える表〈`bookstore_shelf_books`・`bookstore_book_flags` は cascade、`bookstore_fairs.book_ids` は ID が残る〉）。`bulk_add_finished` の `entry`（11/8 に足した「開いた入口」）を一覧に足した

### 検証

- `pnpm build` 成功（枝）

### 公開

- ユーザー承認（2026-11-10「公開する」）のうえ、ブランチ `feature/update-bc-privacy-2-12` を `main` に `--no-ff` でマージして `git push`（`4bb805c`）。本番の反映は 2026-11-10 0:15 ごろ（Vercel・本番のページに「あなたの本屋について」「声の道具（短い質問）について」と最終更新日 2026-11-10 が出ることを確認）。

## 2026-11-12 (JST) — BookCompass 2.12.1 の検索の計測の言葉をポリシーに足す

### 背景

- BookCompass 2.12.1（本の検索を速くする・2026-11-12 7:58 公開）で、本の追加画面の検索の記録に、結果をどこから出したかの件数（`catalog_count`・`cache_count`）と、追加の検索を省いたか（`ndl_skipped`）を足した。ポリシーの第 3 項の一覧に当たる言葉が無かった（BookCompass リポジトリ `APPSTORE_SUBMISSION.md` §27 の release-check 2-7）。公開の前には決まらず、公開の直後にユーザーが「足す」と決めた。

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`:
  - 第 3 項の利用状況の記録の「検索の件数・該当なし・時間切れ・失敗」に、「結果をどこから出したかの件数・追加の検索を省いたかどうか」を足した。検索の語や書名を記録しないことは、今の文のまま
  - 最終更新日を 2026-11-12 に。ファイル冒頭のコメントに改訂の 1 行

### 検証

- `pnpm build` 成功（枝）

### 公開

- ユーザー承認（2026-11-12「足す」）のうえ、ブランチ `feature/update-bc-privacy-2-12-1` を `main` に `--no-ff` でマージして `git push`（`9772b20`）。本番の反映は Vercel の自動デプロイ（1〜2 分）。

## 2026-11-12 (JST) — DoubleHub ポリシーに 2.21.0 の計測 7 種と最初の 5 日分の印の日付を追記

### 背景

- DoubleHub 2.21.0（使い始めた人が使い続けるための版・未提出）で、どこから日記を書いたか・何から開いたかの計測を 7 種足す（日記を書く画面・通知・ウィジェット・今週のページ・「届いているよ」の行・過去の日記を開いたこと・一冊や今週のページができたときの通知の切り替え）。第 4 項は限定列挙なので、送りはじめる前に公開する
- 2.21.0 から、最初の 5 日分を「日記を書いた日」で数える。端末の Keychain の印に、その日記を書いた日の日付が増える（送信しない）
- 文は DoubleHub リポジトリの枝 `feature/keep-writing-2-21-0` の `docs/specs/keep-writing-2-21-0-policy-draft.md`（CMO の役の確かめを反映した版）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`:
  - 第 4 項の操作の種類に 7 つ、区分に 6 つ（日記を書く画面を開いた入口と日記を作った入口・押した通知の種類・今週のページを開いた入口・「届いているよ」の行で押した届き物の種類・開いた日記が何日前か・通知を切り替えたあとの状態と場所）を足した
  - 第 4 項の送らないものの箇条に 1 つ足した（日記の日付そのもの・選んだ写真を撮った日・通知の文面や時刻・表示したこと自体・通知を予約したことと届いたことは送らない）
  - 第 4 項の日記のお知らせのスイッチの場所の区分の名前を「はじめての日記のあと」から「日記のあとの案内」に（2〜3 日目の日記のあとにも出すため）
  - 第 1 項の最初の 5 日分の印を「数えた日記の日付とその日記を書いた日の日付（書いた日は Ver.2.21.0 以降）」に
  - 最終更新日を 2026-11-12 に。ファイル冒頭のコメントに改訂の 1 行

### 検証

- `pnpm build` 成功（枝）

### 公開

- ユーザー承認（2026-11-12「両方進める」＝ポリシーの公開と、続けて計測の migration の適用）のうえ、ブランチ `feature/update-doublehub-privacy-2-21-0` を `main` に `--no-ff` でマージして `git push`（`d0988b3`）。本番のページに新しい文（「日記を書く画面を開いたこと」「押した通知の種類」「日記のあとの案内・設定」ほか）と最終更新日 2026-11-12 が出ることを取得して確認した。

## 2026-11-15 (JST) — HubWallet ポリシーに 2.12.0 と 2.12.1 の追記

### 背景

- HubWallet 2.12.0（継続の改善 版 A）は 2026-11-13 07:57 JST に公開済みだったが、ポリシーの追記（枝 `feature/update-hubwallet-privacy-2-12-0`・`d5c1d1e`）は「（公開日）」のまま出ていなかった（公開ページの最終更新日は 2026-11-07 のまま。2 日遅れ）
- HubWallet 2.12.1（図鑑で同じ品が別の品になるのを直す版・2026-11-14 のお問い合わせから）で、図鑑の計測に「品をほかの品とまとめた」「まとめを解いた」の 2 つが増え、まとめた品を端末の中だけに覚える
- 2.12.1 の提出の前に、2 つの追記をまとめて出す（利用者の承認・2026-11-15「今まとめて公開」）。文の案は `iOS-Apps/マーケティング/10.情報/20261114_HW_問い合わせ_図鑑の品が分かれる/03_ポリシー追記案_2.12.1.md`（CMO 未確認）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`:
  - 2.12.0 の追記（通知と案内の使われ方の記録・見本の図鑑・手で足した品）の「（公開日）」を 2026-11-15 に
  - 第 2.3 項の「買ったものを探す」・買い物アルバム・価格メモの使われ方の記録に、品をほかの品とまとめたこと（まとめる先を選んだ欄の種類。品名は記録しない）・まとめを解いたこと
  - 第 4.2 項のクラウド同期で保存されないデータに、まとめた品
  - 第 7 項の使われ方の括弧に、品をほかの品とまとめた・まとめを解いた
  - 改定履歴に 2.12.1 の 1 行。最終更新日を 2026-11-15 に。ファイル冒頭のコメントを直した

### 検証

- `pnpm build` 成功（枝）。出力の `privacy/hubwallet.html` に新しい文があることを確かめた

### 公開

- ブランチ `feature/update-hubwallet-privacy-2-12-0` を `main` に `--no-ff` でマージして `git push`（`41f0114`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-15 (JST) — BookCompass ポリシーに 2.13.0 の「表紙を変える」

### 背景

- BookCompass の利用者の問い合わせ（2026-11-15「表紙が自動で出ない本は、自分で拾ってきた画像を登録したい」）から、本のページで表紙を自分の画像に差し替える機能を作った（次の版 2.13.0・Pro の呟き 100 件/日と同じ版）。サーバー側（画像の置き場・後片付け）は同日 13:50〜13:55 に本番へ反映済み。正本は BookCompass リポジトリ `CUSTOM_COVER_DESIGN.md`（§5 プライバシーと審査・§2-3 消すまでの時間）
- 文案はユーザー承認（2026-11-15「文案で更新して」）。版の番号は 2.13.0（同日ユーザー決定）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`:
  - 第 1 項に「表紙の画像（Ver.2.13.0 以降）」
  - 第 2 項の機能の提供に「ユーザーが選んだ画像を本の表紙として表示する機能」
  - 第 3 項に小見出し「表紙を変える機能について」（端末で長い辺 1,000 ピクセルに縮小・撮影場所などの付帯情報を取り除く・本人の画面とウィジェットにだけ表示・AI や DoubleHub や表紙の補いに送らない・推測できない URL で配信・差し替えと元に戻すはすぐ、本の削除と保存データの削除は 24 時間おいて消す〈おおむね 2 日以内〉）
  - 第 5 項に「元の表紙に戻す」で消せること
  - メタの説明・ファイル冒頭のコメント。最終更新日を 2026-11-15 に

### 検証

- `pnpm build` 成功（枝）。出力の `privacy/bookcompass.html` に新しい文と最終更新日があることを確かめた

### 公開

- ブランチ `feature/update-bookcompass-privacy-custom-cover` を `main` に `--no-ff` でマージして `git push`（`3602548`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-16 (JST) — DoubleHub ポリシーに 2.22.0 の体験ずかん

### 背景

- DoubleHub 2.22.0（体験ずかん）の提出に先立つ追記。文は CMO の文言表 Z10（2026-11-16 版・`CMO回答_体験ずかん_提出前_2026-11-16.md`）。公開は利用者の承認（2026-11-16「公開してよい」）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`:
  - 第 1 項に体験ずかんの内容（端末内・送らない）
  - 第 2 項に体験に名前を付けてまとめて表示する目的
  - 第 3 項の AI 機能の段に体験ずかんの名前付け（Claude API・答えられなくても Gemini へは送らない）・体験ずかんの段（送る条件と送るもの）・記憶情報の送り先・iCloud 自動バックアップと完全バックアップファイルに含めるもの
  - 第 4 項に計測 13 種と区分・送らないもの
  - 第 6 項に外す・消す・名前を直す・送るのをやめる方法
  - 最終更新日を 2026-11-16 に。ファイル冒頭のコメントに改定の記録

### 検証

- `pnpm build` 成功（枝と合流後）。出力の `privacy/doublehub.html` に新しい文があることを確かめた。計測の 13 種と区分は、アプリの送る値（`ExperienceZukanAnalytics`）と migration と 1 つずつ突き合わせた

### 公開

- ブランチ `feature/update-doublehub-privacy-experience-zukan` を `main` に `--no-ff` でマージして `git push`（`65d18e9`）。公開ページで最終更新日 2026-11-16 と新しい文を確かめた

## 2026-11-16 (JST) — 特定商取引法に基づく表記のページ（/tokushoho/）

### 背景

- 4 アプリの購入画面の点検（2026-11-16・AI の確認で法律の助言ではない）に合わせて、11 条の表記を 1 ページにまとめた。公開は利用者の承認（2026-11-16「公開する」）。氏名・住所・電話番号は、利用者の判断で「請求があれば開示」の形（消費者庁 Q&A Q15・Q17。屋号だけの表示は不可＝Q16）

### 変更

- `src/app/(marketing)/tokushoho/page.tsx` を新しく作った: 4 アプリ共通の表（事業者・開示の請求・お問い合わせ・支払い・提供の時期・自動更新・撤回と解約と返金）と、アプリごとの表（価格・無料期間・回数の上限・動作環境）。アプリからは `/tokushoho/#<slug>` でリンクする
- フッター（`src/lib/site/config.ts`）・サポート・プライバシーの一覧・4 つの製品ページ・サイトマップからリンク
- BookCompass の製品ページ: 「年額プランと無料トライアルはありません」を直して年額 ¥5,800 を足し、思考コーチと返事の「無制限」を「月の上限なし（1 日 30 回・35 回まで）」に
- DoubleHub の製品ページ: AI チャットに「1 日 80 回まで」
- TrainNote の製品ページ: ビジュアルスコアに「1 日 9 枚」と基準の写真の数え方

### 未確認（あとで直すかもしれない所）

- HubWallet の年額（¥3,800）は販売の記録が見つからず、月額だけを載せた
- BookCompass の返事の 1 日 35 回は、本番の `REACTION_DAILY_HARD_CAP` を確かめていない

### 検証

- `pnpm build` 成功。手元のプレビューで、表記のページ（パソコンとスマホの幅・横のはみ出しなし）と `#bookcompass` などの節の印を確かめた

### 公開

- ブランチ `feature/add-tokushoho` を `main` に `--no-ff` でマージして `git push`（`85d6841`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-16 DoubleHub ポリシー第 4 項に、体験ずかんの名前の「何個目かの別」を足した（Ver.2.22.0 の出し直しの前）

### 背景

- DoubleHub 2.22.0 の出し直しで、体験ずかんの名前に無料と Plus の線を入れる（無料のあいだ、ダブルが付ける新しい名前は 3 つまで）。計測の `zukan_proposal_made` に、無料の 3 つのうち何個目か（`ordinal`）が加わる。公開は利用者の承認（2026-11-16「足して公開」）。

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx` 第 4 項の体験ずかんの区分に「無料プランのあいだにダブルが付けた新しい名前の何個目かの別」を足した。最終更新日は 2026-11-16 のまま。
- 足さなかったもの: 名前を付けなかった理由の「無料の 3 つを使い切った」は、いまの「上限に届いた」の区分に含まれる。有料プランの案内へ進んだ場所は、いまの「案内の場所の区分」に含まれる。新しい種類のデータ・送り先は増えていない。

### 検証

- `pnpm build` 成功。

### 公開

- ブランチ `feature/update-doublehub-privacy-zukan-name-ordinal` を `main` に `--no-ff` でマージして `git push`（`d526663`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-16 BookCompass の Compass Pro の呟きの上限を 1 日 100 件に直した（2.13.0 の公開のあと）

### 背景

- BookCompass 2.13.0（2026-11-16 公開）で、Compass Pro の呟きの上限を 1 日 30 件から 100 件に上げた（利用者の問い合わせから）。公開のあとに直すことは、提出の記録（BookCompass の `APPSTORE_SUBMISSION.md` §28）で決めてあった。利用者の承認（2026-11-16「両方進めて」）。

### 変更

- `src/app/(marketing)/products/bookcompass/page.tsx`: 料金の比較表の「呟き（読書メモ）」の Pro を「100 件 / 日」に、Compass Pro の特典の「呟きの日次上限を 100 件 / 日に拡張」に直した。
- `src/app/(marketing)/tokushoho/page.tsx`: BookCompass の「提供の条件（回数の上限）」の呟きを「Compass Pro は 1 日 100 件まで（無料プランは 1 日 10 件）」に直した。
- 変えなかったもの: 本の深掘りチャットの「1 日 30 件」（2.13.0 では変えていない）。無料プランの呟きの 10 件。

### 検証

- `pnpm build` 成功。

### 公開

- ブランチ `feature/update-bookcompass-mutter-limit-100` を `main` に `--no-ff` でマージして `git push`（`cbb5ecf`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-17 DoubleHub のポリシーに 2.23.0 の「ダブルからの話しかけ」と「今度の休みに」を追記した（2.22.0 の公開のあと・2.23.0 の提出の前）

### 背景

- DoubleHub 2.23.0（「ダブルから話しかける」第 1 歩）で、日記の詳細でダブルが体験について話しかける機能と、「やってみたいこと」の「今度の休みに」「やってみたもの」を足す。計測 8 種を送り始める前に、ポリシーに書いておく決まり。2.22.0 の公開（2026-11-17 07:55）のあと、利用者の承認（2026-11-17「3 つとも進めていただいて OK」）で公開した。

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: CMO 文言表 W14-1〜W14-7・W14-9 を第 1・3・4 項へ足した。第 1 項 体験ずかんの内容に「今度の休みに」に置いたものと選んだ日・「やってみたもの」とその日／第 3 項 iCloud 自動バックアップに含めるもの／第 4 項 操作の種類（話しかけに答えた・閉じた・例への操作・例を選び直すときに選んだ項目・「今度の休みに」に置いた・「やってみたもの」に移した・元に戻した・選んだ日の 1 行への答え）と区分、送らないものの箇条、「やってみたい」を付けた場所の区分に「ダブルの話しかけ・体験ずかんのページ」。改定の記録（W13-9）を先頭のコメントに足し、最終更新日を 2026-11-17 にした。
- AI に送るもの（第 3 項の送り先と送る中身）は変えていない。
- 文はアプリが送る値（`ExperienceTalkAnalytics.swift`）と 1 つずつ突き合わせた（担当のセッション）。

### 検証

- `pnpm build` 成功。

### 公開

- ブランチ `feature/update-doublehub-privacy-talk-2-23-0` を `main` に `--no-ff` でマージして `git push`（`606647d`）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-18 DoubleHub のポリシーに 2.24.0 の「はじめの 1 枚」と、外部 AI へ送る際に利用者の印を付けない旨を追記した（2.23.0 の公開のあと・2.24.0 の提出の前）

### 背景

- DoubleHub 2.24.0（入口と初週の版）で、オンボーディングを「はじめの 1 枚」に作り直し、段ごとの計測 `first_photo_tutorial` を 1 種足す。計測を送り始める前に、ポリシーに書いておく決まり。あわせて、アプリの許可の画面と設定の説明に「送るときは、あなたが誰かとは結びつけません。」と書くので、その裏づけを第 3 項に置いた。利用者の承認（2026-11-18「ポリシーとマイグレーションは安全な形で進めれるならお願いします」）で公開した。

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: CMO 文言表 P1〜P4（`マーケティング/10.情報/20261117_DH_コホートのまとめ/06_CMOから実装担当へ_2.24.0の文の返事_2026-11-18.md`）。第 4 項 操作の種類（「はじめの 1 枚」の段を進んだこと・やめたこと）・区分（段の区分・進んだかやめたかの別）・送らないものの箇条。第 3 項 外部 AI サービスへは当方のサーバーから送信し、アカウント識別子・メールアドレス・端末の情報は付けない旨（`gemini-proxy` が本文だけを組み立てて送る作りを確かめた）。改定の記録を先頭のコメントに足し、最終更新日を 2026-11-18 にした。
- AI に送るもの（第 3 項の送り先と送る中身）は変えていない。

### 検証

- `pnpm build` 成功（ブランチと合流のあとの 2 回）。

### 公開

- ブランチ `feature/update-doublehub-privacy-first-photo-2-24-0` を `main` に `--no-ff` でマージして `git push`（`6dfef60`）。本番の反映は Vercel の自動デプロイ（1〜2 分）
- このセッションはローカルの clone（`DoubleHub/site/doublehub-site`）の main を使わず、`origin/main` から切った別の作業場所で作業した。ローカルの clone の main には 2026-06-19 の未 push のコミット `4ae2870`（HubWallet 連携のポリシー）が残っていて `origin/main` と分かれているため（触っていない）。

## 2026-11-19 製品ページに構造化データと Safari のアプリの帯を足し、BookCompass の題に「読書記録」を入れた

### 背景

- 利用者の相談「アプリの流入を増やすのに、サイトの SEO は有効か」を調べた結果、記事を増やす形の SEO は見送り、製品ページの小さな仕上げだけを行うことにした（調査と Search Console の実測は `マーケティング/10.情報/20261119_サイトSEOの調査/`）。利用者の承認（2026-11-19「両方 OK です」）で公開した。

### 変更

- `src/lib/site/productJsonLd.ts`（新規）: 製品ページの JSON-LD（SoftwareApplication・BreadcrumbList・あれば FAQPage）を作る関数。特徴の一覧とアイコンは `config.ts` の `products` から取る。評価の星など、ページに無いものは入れない。
- `products/hubwallet`・`products/bookcompass`・`products/trainnote`: 上の関数で JSON-LD を足した。価格は各ページの料金の節と同じ（HubWallet は Free・Plus 月額 ¥480／BookCompass は Free・Compass Pro 月額 ¥880・年額 ¥5,800／TrainNote は `plans` からそのまま）。FAQPage は「よくある質問」の節がある HubWallet だけ。
- 4 つの製品ページ: Smart App Banner（`<meta name="apple-itunes-app">`）を足した。iPhone・iPad の Safari で、ページの上に App Store への帯が出る。計測は `pt=128581523` と `ct=<アプリ>_site_banner`（`dh`・`hw`・`bc`・`tn`）。値は `src/lib/site/appStoreLink.ts` の `smartAppBannerContent` で作る。
- `products/doublehub`: JSON-LD に古いまま残っていた `softwareVersion: '2.13.0'` を外した。
- `products/bookcompass`: 題を「Book Compass — 読みながら一言の読書メモ・読書記録アプリ」にした（前は「…あとから読み返せる読書メモ」）。Search Console で、探す人の語は「読書メモ」より「読書記録」「読書ノート」のほうが多かったため。

### 検証

- `pnpm typecheck`・`pnpm build` 成功。ビルドした HTML から、4 ページの帯の meta と JSON-LD の中身（価格・特徴・パンくず・HubWallet の質問 7 件）を読み取って確かめた。

### 公開

- ブランチ `feature/add-product-jsonld-app-banner` を `origin/main` に `--no-ff` でマージして `git push`（`5ec5777`）。本番の反映は Vercel の自動デプロイ（1〜2 分）
- ローカルの clone（`iOS-Apps/doublehub-site`）の main は使わず、`origin/main` から切った別の作業場所（`iOS-Apps/doublehub-site-seo-finish`）で作業した。

## 2026-11-20 BookCompass のプライバシーポリシーに Ver.2.14.0 の読書の星空を足した

### 背景

- BookCompass 2.14.0（図鑑と星座・利用者に見せる名前は「読書の星空」）の提出に先立つ改訂。文は CMO の案（BookCompass リポジトリ `マーケティング/ストアの文_2.14.0/ストアの文とポリシー_2.14.0_案.md` §2）のまま。

### 変更

- `privacy/bookcompass/page.tsx`: 第 1 項に読書の星空のデータ（星の番号・根拠の言葉・印・本をまたぐ線・星座の名前・「もっと読みたい」・「聞く」の回数）と「このまま話す」の会話の保存、第 2 項に読書の星空の提供と AI の使い道、第 3 項に Anthropic への送信（読み取り・線の候補・聞く）と「このまま話す」は Google（Gemini）・端末の中だけで作るもの・DoubleHub に渡さないもの・「読書の星空（星と星座）について」の節・「AI なし」での扱いと読み取りの待ちの取り消し・利用状況の記録の項目と含めないもの、第 5 項に直す・消すときの扱いを足した。楽天ブックスの行を今の作り（表紙のための ISBN と、アフィリエイトの転送のページ）に直した。最終更新日を公開の日の 2026-11-20 にした。

### 検証

- `pnpm build` 成功。公開は利用者の承認（2026-11-20 0 時すぎ・BookCompass の開発のセッションで直接「push して公開する」）。

### 公開

- ブランチ `feature/update-bookcompass-privacy-2-14-0` を `main` に `--no-ff` でマージした。`git push` で公開（Vercel の自動デプロイ・1〜2 分）。

## 2026-11-21 (JST) — HubWallet ポリシーに 2.12.3 の追記

### 背景

- HubWallet 2.12.3（撮った直後の発見と ♡）を 2026-11-21 07:27 JST に App Store で公開した（公開 API の `currentVersionReleaseDate` = 2026-11-20T22:27:47Z・手動でリリース）。ポリシーの追記（枝 `feature/update-hubwallet-privacy-2-12-3`・`1a0e4bc`・CMO 確定文 2026-11-20）を、公開と同じ日に出す

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 最終更新日と改定履歴の最後の行の「（公開日）」を 2026-11-21 に。ファイル冒頭のコメントに公開日を書き足した（中身の文は `1a0e4bc` のまま。第 2.3 項・第 7 項に、保存した直後のお知らせの前の記録とつながる 1 行・「また買いたい」の印を付けられる品・印を付けた品の種類の内訳の記録）

### 検証

- `pnpm build` 成功（枝）。出力の `privacy/hubwallet.html` に最終更新日 2026-11-21 と新しい文があり、「（公開日）」が残っていないことを確かめた

### 公開

- ブランチ `feature/update-hubwallet-privacy-2-12-3` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-21 (JST) — 特定商取引法に基づく表記の HubWallet に年額プラン

### 背景

- HubWallet の節の「販売価格」が月額プランだけで、8 月から売っている年額プランの行が無かった。HubWallet 2.13.0（2026-11-30 までに審査へ・12/1 以降に公開）から購入画面がこのページへリンクするので、その前に足す（CMO の指摘・利用者の承認 2026-11-21）

### 変更

- `src/app/(marketing)/tokushoho/page.tsx`: HubWallet の「販売価格」に「Plus 年額プラン　年 3,800 円（1 年ごとに自動更新）」を月額の行の下に足した（DoubleHub の節の書き方にそろえた）。価格は ASC の `hubwallet_plus_annual`（日本 ¥3,800・今後の変更なし）で確かめた。最終更新日を 2026-11-21 に

### 検証

- `pnpm build` 成功（枝）

### 公開

- ブランチ `feature/update-hubwallet-tokushoho-annual` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-21 (JST) — DoubleHub のポリシーに 2.25.0 の体験ずかんの計測と表紙の写真

### 背景

- DoubleHub 2.25.0（体験ずかんのいちばん上の場所・日記の詳細の前の日を知らせる 1 行・「ダブルに読んでもらう」を選んでいない方への案内・名前が付かなかった日の案内）で計測 4 種と `zukan_try_marked` の場所の語 2 つを送り始める前に、第 4 項の並びと送らないものを足す。第 1 項の体験ずかんの内容に、ページの日ごとに選んだ表紙の写真を足す。文は CMO 回答 2026-11-21（`08_CMO回答_2.25.0の文`）の 4 節。利用者の承認（2026-11-21）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 第 4 項の操作の種類の並びに 4 つの操作を、区分の並びに押したところ・列の種類・1 行の種類と開いた先・案内での操作・名前が付かなかった日の案内での操作を足した。「やってみたい」の並びに「またやりたい」と付けた場所の区分 2 つ（日記の詳細の前の日を知らせる 1 行・体験ずかんのいちばん上のカード）を足した。送らないものの段落を 1 つ足した。第 1 項に「ページの日ごとに選んだ表紙の写真〈Ver.2.25.0 以降〉」。最終更新日を 2026-11-21 に。第 3 項（AI に送るもの）は変えていない

### 検証

- `pnpm build` 成功（枝）。送る区分はアプリのコード（`ExperienceZukanAnalytics`）と migration `20261120010000` の語と突き合わせた

### 公開

- ブランチ `feature/update-doublehub-privacy-2-25-0` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-22 (JST) — HubWallet のポリシーに 2.13.0 の道のり・購入画面の操作・RevenueCat と購入の通知

### 背景

- HubWallet 2.13.0（道のり・月次レポートの作り直し・購入の計測）を 2026-11-22 09:00 JST に公開した（ストアの公開 API で確認）。同じ日に購入の通知の本番の変更（`revenuecat_webhook_events` に商品・無料お試しか・ストア・本番かテストかなどの列・関数 `revenuecat-webhook` の版 7）を出したので、CMO 確定案（`20261121_HW_2_13_0_まとめ_CMO確認/02_ポリシー追記_2.13.0_確定案.md`）の部 A と部 B を 1 回で出す。利用者の承認（2026-11-22）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 第 2.3 項（有料プラン案内画面の中での操作・Plus の購入・更新・解約のお知らせ・道のりの記録・月次レポートの押した先に図をなぞったこと）、第 3 項（有料プランの提供と購入・購読の状態の確認）、第 4.1 項（道のりの記録は端末の Keychain に保存）、第 5 項（課金管理サービス RevenueCat の利用）、第 7 項（3 か所＋購入のお知らせの行）、第 9 項（道のりの記録はアンインストールしても Keychain に残る・消える場面）。最終更新日を 2026-11-22 にし、改定履歴に 1 行
- 第 5 項の RevenueCat の段は、確定案の「SDK が送る項目を確かめて書き足す」に従い、アプリが使う SDK 5.83.0 のソースと公式の案内で確かめた既定で送る項目（機種と OS・アプリの版・言語とストアの国・トラッキングの許可の状態・IDFV。IP から国を判定）を名指しで足した

### 検証

- `pnpm build` 成功（枝）。差し込み位置はどれも 1 か所だけであることを確かめてから置き換えた

### 公開

- ブランチ `feature/update-hubwallet-privacy-2-13-0` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-22 (JST) — DoubleHub のポリシーに 2.26.0 の課金への入口の版（初日の案内・通知のスイッチ・終わる前のお知らせ・最初の 5 日分の休止）

### 背景

- DoubleHub 2.26.0「課金への入口の版」（最初の 5 日分の休止・初日の案内「続け方を、選べます」・月額にも無料期間が終わる前のお知らせ）の提出に先立ち、計測 3 種（migration 059・まだ当てていない）と端末内に保存するものをポリシーに足す。追記案は `マーケティング/10.情報/20261122_DH_課金への入口/06_ポリシーの追記案_実装担当.md`。利用者の承認（2026-11-22「公開に進む」）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 第 4 項の操作の種類の並びに 3 つ（初日の案内で押したボタン・始めた直後の画面の通知のスイッチ・終わる前のお知らせの表示と ✕）、区分の並びにボタンの区分・案内を出した場面・お知らせの操作・プランの期間を足した。お知らせのスイッチの場所の区分に「有料プランを無料期間で始めた直後の画面」を足した。「最初の 5 日分のうちの 1 日に偉人風のひと言が届いたこと」を「使い始めて数日のうちの 1 日に…」に改めた。送らないものの段落を 1 つ足した。第 1 項の最初の 5 日分の印に「Ver.2.26.0 以降は新しく始めた人には作らない」を、端末内に保存するものに 1 行を足した。最終更新日を 2026-11-22 にし、改定の記録に 1 行。第 3 項（AI に送るもの）は変えていない

### 検証

- `pnpm build` 成功（枝）。置き換えた 7 か所はどれも 1 か所だけであることを確かめた。送る語はアプリのコード（`PaywallEntryEvent`・`PMFTouchpointEvent.ReminderPlace.plusStarted`）と migration `20261122010000` に合わせた

### 公開

- ブランチ `feature/update-privacy-dh-2-26-0` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-22 (JST) — BookCompass の製品ページの最初の画面を読書の星空に・広告（Meta）の着地ページを新設

### 背景

- BookCompass 2.14.0（2026-11-20 公開）から主役は「読書の星空」（一言を書くとテーマに星が灯り、本をまたいで星座ができる）。ストアの 1〜3 枚目とプレビュー動画も星空になったが、製品ページの最初の画面は「読んだのに、頭に残らない。」と 2.6.0 の画面のままで、良さが伝わっていなかった（利用者の判断）
- Meta（Instagram のフィード・Threads）の広告は、SDK を入れていないアプリでは App Store の URL を直接入れられない（トラフィック目的のエラー #1487810）。そこで星空の専用ページを 1 枚挟んでストアへ送る（利用者の決定）。広告の計画は `マーケティング/10.情報/20261120_BC_読書の星空の広告/01_広告計画.md`

### 変更

- 新規 `src/components/marketing/bookcompass/Hoshizora.tsx`・`hoshizora.module.css`: 読書の星空のファーストビュー（見出し「読んだ本の一言が、星になる。」・本文・ストアのボタン・「ぜんぶ」の空の実画面）と、実画面 2 枚（全体・星座）の段、着地ページの締め。誌面の作り（角なし・影なし・罫線・明朝）で、地はアプリの夜空の紺 `#0D132C`（広告の静止画と同じ）。スマホでは「見出し → 本文とボタン → 空」の順にして、最初の画面にボタンと空の上の方が入るようにした
- `src/app/(marketing)/products/bookcompass/page.tsx`: 1 節のヒーローを上の部品に替えた。ストアのボタン 2 か所を米国のストアのリンクから `https://apps.apple.com/jp/app/id6760604663?pt=128581523&ct=bc_site_product&mt=8` に（ct は置き場所で分けず 1 つ。件数が少ないと Apple の閾値で行ごと出なくなるため）。構造化データの downloadUrl は ct なしの日本のストア。OG と X のカードの画像を星空（`og-bookcompass-hoshizora.jpg`）に。「主な画面」は利用者の依頼で、1 枚目のホームを 2.14.0（ナレッジ・コンパスの代わりに読書の星空の窓）に替え、「はじめての一冊」と「本からの問いかけ」を外して読書の星空（ぜんぶ）と星座の画面に替えた。注記を版の混在・見本・星座のでき方に合わせた
- 新規 `src/app/(marketing)/products/bookcompass/hoshizora/page.tsx`: Meta 広告の着地。ストアのボタンと Smart App Banner の ct は `bc_meta_hoshi_img_1122`（Meta の下書きの広告と同じ）。`noindex, follow`・サイトマップに入れない・計測のタグやピクセルは足さない（サイト共通の GA4 と Vercel Analytics だけ）
- 画像（`public/images/`）: `bookcompass-hoshizora-sky/overview/constellation-202611.jpg`・`bookcompass-allsky/constellation-202611.jpg`・`og-bookcompass-hoshizora.jpg` は 2.14.0 の実画面（見本データ `-ZukanOverviewFixture`）の切り出しと縮小だけで、生成画像は使っていない。作り方は `マーケティング/10.情報/20261120_BC_読書の星空の広告/build_site_images.py`。`bookcompass-home-202611.jpg` は公開版のコミット `1c4618f` の Debug ビルドを iPhone 16e（開発用アカウント 636ff4c3・集計から除外）で撮った。星空の窓だけ見本（`-ZukanSkyFixture`）。元は `マーケティング/30.画面素材/BookCompass/2.14.0/home_sky_window.png`
- `docs/web-renewal/02-architecture.md`: URL の一覧に `/products/bookcompass/hoshizora/` を足した
- 言い方の線（`BC_PMF検証計画_2026-11.md` §2-6）: 約束は最初の日に届くこと（星が灯る・前の言葉に戻れる）まで。星座には「※星座は、2冊以上に書いて線をつなぐとできます」を添える。「孤独」なし・AI を主語にしない・深掘りを「何冊でも」と読める言い方をしない

### 検証

- `pnpm typecheck`・`pnpm build` 成功（枝と main）。`next start` で 390〜393px と 1280px の見た目を確かめた（ページ全体のスクショは利用者に見せて承認を得た）。HTML でストアのリンク・noindex・canonical・OG の画像・Smart App Banner の ct を確かめた。日本のストアのリンクが BookCompass のページに着くことを確かめた

### 公開

- ブランチ `feature/update-bookcompass-hoshizora` を `main` に `--no-ff` でマージして `git push`（利用者の承認 2026-11-22「公開して」）。本番の反映は Vercel の自動デプロイ（1〜2 分）

### 残り

- 製品ページの 2 節より下は、角丸のカードと「01/02/03」の札の作りと 2.6.0 の画面のまま（今回の範囲は最初の画面と主な画面だけ）。機能の節と料金の比べに読書の星空が無い
- Meta で動画の広告もこのページに送るときは、ボタンの ct が静止画のものに固定なので、ページを分けるか ct を替える

## 2026-11-22 (JST) — BookCompass の製品ページの星空より下を誌面の作りにし、2.14.0 の事実に合わせる

### 背景

- 同じ日に最初の画面と「主な画面」を読書の星空に替えたが、2 節より下は角丸のカード・「01/02/03」の番号の札・中央寄せの英語の小見出し・影の作りで、サイトの「誌面」（白と墨・角なし・罫線・明朝の見出し）とそろっていなかった。できることと料金の比べに 2.14.0 の主役の「読書の星空」も、2.12.0 からのタブ「本屋」も無く、読みの現在地と読書特集号の画面は 2.6.0 のままだった
- 節の畳み方は利用者に案を見せて決めた（2026-11-22「この案で進める」。主な画面は「枠だけ合わせる」）

### 変更

- `src/app/(marketing)/products/bookcompass/page.tsx`: 星空より下の 14 の節を 6 つにした（読書メモとしての使い方・主な画面・できること・あとから読み返す・AI の使い方と見せない記録・料金、と締め）。外した節は、読書の「もったいない」の 4 枚（使い方と重なる）・3 人の読書パートナー（できることの 1 行に）・「もう一人の自分と対話する」（AI が主語の吹き出しの見本）・「立て付けを組み替える」の 3 枚（一文だけ残した）・「ダブルが理解するのは…」と「DoubleHub に入る情報」（いちばん下の DoubleHub の帯と重なる）。締めの「DoubleHub 全体構想を見る」ボタンも帯と重なるので外した。スマホ幅のページの長さは 22,634px から 13,438px に
- 新規 `src/app/(marketing)/products/bookcompass/bookcompass.module.css`: このページの部品（罫線の 3 段・できることの一覧・図版の段・料金の 2 段と表・締め）。地と墨の色と節の頭は `editorial.module.css` を使う。番号の札は付けない。「主な画面」は画像と説明文はそのままで、枠だけ誌面に合わせた（角なし・影なし・左寄せの見出し）
- 事実を 2.14.0 のストアの説明文（`BookCompass/マーケティング/ストアの文_2.14.0/説明文_2.14.0_全文.txt`）に合わせた: できることの先頭に読書の星空、本屋を追加。料金の比べに「読書の星空（星・星座・育ちの記録）」「本をまたぐ線（無料 1 回・Pro 何本でも）」「聞く（無料おためし 10 回・Pro 1 日 30 回）」「本屋（無料は店に 10 冊）」の行を足し、思考コーチの Pro は「1 日 30 回」、ナレッジ・コンパスは「ジャンルのバランス」に。AI の使い方に、星空と本屋の棚の名前で AI を使うこと・AI を使うかは最初に選べることを足した。呟きの「280 字まで」（2.14.0 は 1,000 字）と、2.14.0 の本のページから外れた「知的ポジション」を外した
- 画像（`public/images/`）: `bookcompass-reading-compass-202611.jpg`・`bookcompass-special-issue-202611.jpg` は公開版のコミット `1c4618f` の Debug ビルド（前の節と同じもの）を iPhone 16e（開発用アカウント 636ff4c3・集計から除外）で撮った。`bookcompass-bookstore-202611.jpg` は 2.12.0 のストア用の撮影（見本データ・`Storeスクショ/_claude_trial/work/bc2120/raw/shelf.png`）。棚の画面は 2.12.0 の提出のあと表紙の読み方しか変わっていない。どれも幅 1,080 の JPEG に縮めただけ
- 言い方の線（`BC_PMF検証計画_2026-11.md` §2-6）: 星座には「2冊以上に書いて線をつなぐとできます」を添える・「孤独」なし・AI を主語にしない・効果を言い切らない・読みの現在地には「無料は 10 冊まで」を添える

### 検証

- `pnpm build` 成功（枝）。`next start` でスマホ幅 390px（明るい表示・暗い表示）と 1440px のページ全体を撮って崩れが無いことを確かめ、スマホ幅の画面を利用者に見せて承認を得た（2026-11-22「このまま公開する」）

### 公開

- ブランチ `feature/update-bookcompass-lower` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

### 残り

- 「主な画面」の 4〜10 枚目は 2.6.0 のまま。6 枚目の「知的ポジション」は 2.14.0 のアプリにもう無い画面
- ページの説明文（meta description）は読みの現在地と特集号の話のままで、読書の星空に触れていない

## 2026-11-22 (JST) — BookCompass の製品ページの主な画面を 2.14.0 にそろえ、構造化データの 280 字を直す

### 背景

- 上の直しのあとも、「主な画面」の 4〜10 枚目は 2.6.0 の画面のままで、6 枚目の「知的ポジション」は 2.14.0 のアプリにもう無い画面だった。構造化データ（`src/lib/site/config.ts` の featureList）には「280字」が残っていた（2.14.0 は 1,000 字）。利用者の依頼（「ここで直す」）

### 変更

- `src/app/(marketing)/products/bookcompass/page.tsx`: 主な画面の 4 枚目からを 2.14.0 の画面にした（ライブラリ・返事・探す・なぜこの棚に・ウィジェット）。「知的ポジション」と、内省ノートの思考コーチの画面（撮り直すには AI に新しく問いを作らせる必要がある）を外して 10 枚から 8 枚に。注記を「画面はバージョン 2.14.0 のもの」に
- `src/lib/site/config.ts`: BC の features（構造化データの featureList）から「280字」を外し、「一言を書くと、読書の星空に星が灯る」を足した
- 画像（`public/images/`）: `bookcompass-library/reply/explore/shelf-sheet/widget-202611.jpg`。公開版のコミット `1c4618f` の Debug ビルドを iPhone 16e（開発用アカウント 636ff4c3・集計から除外）で撮り、幅 1,080 の JPEG に縮めただけ。返事は新しく呟かず、前からある呟きの一覧を撮った。ウィジェットはホーム画面に追加せず、ウィジェットの一覧のプレビューを撮った

### 検証

- `pnpm build` 成功（枝）。`next start` でスマホ幅 390px と 1440px の主な画面を撮って利用者に見せ、承認を得た（2026-11-22「このまま公開する」）。公開後、本番のページに `202610` の画像・「知的ポジション —」・「280字」が無いことを curl で確かめた

### 公開

- ブランチ `feature/update-bookcompass-lower` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

### 残り

- ブログの記事 3 本（`content/blog/bookcompass-reading-memo.mdx`・`reading-habit-log-review.mdx`・`reading-log-what-to-record.mdx`）に「280字」が残っている
- 製品ページの説明文（meta description）は読みの現在地と特集号の話のままで、読書の星空に触れていない

## 2026-11-22 (JST) — BookCompass のブログ 3 本から呟きの字数（280字）を外す

### 背景

- BookCompass 2.14.0 では呟きは 1,000 字まで。ブログの記事 3 本に「280字（まで）のつぶやき型メモ」が残っていた（上の節の「残り」）。利用者の依頼（「ここで直す」）

### 変更

- `content/blog/bookcompass-reading-memo.mdx`・`reading-habit-log-review.mdx`・`reading-log-what-to-record.mdx`: 13 か所の「280字」を外し、「一言のつぶやき型メモ」「短い一言を前提にしたつぶやき型メモ」などに言い直した。見出し「280字のつぶやき型メモ」は「一言のつぶやき型メモ」に。「書く前のハードルを物理的に下げています」は、字数の上限を根拠にしていたので「入力欄は感想文ではなく一言を前提にしています」「ハードルを下げています」に。記事の主張（短く残せることが続けるレバー）は変えていない。3 本の updatedAt を 2026-11-22 に

### 検証

- `pnpm build` 成功（枝）。直した文を利用者に見せて承認を得た（2026-11-22「このまま公開する」）。公開後、本番の 3 本に「280字」が無いことを curl で確かめた

### 公開

- ブランチ `feature/update-bookcompass-lower` を `main` に `--no-ff` でマージして `git push`

### 残り

- BC 製品ページの説明文（meta description）は読書の星空に触れていない

## 2026-11-22 (JST) — BookCompass の製品ページの紹介文（meta description）に読書の星空を入れる

### 変更

- `src/app/(marketing)/products/bookcompass/page.tsx`: 検索結果・共有（OG・X のカード）・構造化データに使う紹介文を「読みながら一言残す読書メモ・読書記録アプリ。一言を書くと、そのテーマに「読書の星空」の星が灯り、前に別の本で書いた言葉にも戻れます。呟きは本ごとの「読みの現在地」や読書特集号として読み返せます。呟きは公開されず、広告もありません。」（115 字）に替えた。前は「読んだのに、頭に残らない——…読書メモアプリ。…」（108 字）。題と同じく「読書記録」を前に置き（Search Console で探す人の語が多い）、約束は最初の日に届くこと（星が灯る・前の言葉に戻れる）まで。利用者の依頼

### 検証

- `pnpm build` 成功（枝）。出力の HTML の description を確かめ、文を利用者に見せて承認を得た（2026-11-22「このまま公開する」）。公開後、本番の `description` と `og:description` が新しい文であることを curl で確かめた

### 公開

- ブランチ `feature/update-bookcompass-lower` を `main` に `--no-ff` でマージして `git push`。作業用コピー `doublehub-site-bc-lower` は利用者の了承のうえ片付けた（ブランチは GitHub に残っている）

## 2026-11-23 (JST) — BookCompass のポリシー: AIチャットで送るものと送り先（Claude・応答できないときは Gemini）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 3 項の AI処理サービスの行を 2 か所直した。①AIチャットで送るものに「読む前の問い・以前のAIチャットから取り出した気づき（関心や問いなど）」を足し、「AIチャットの応答には主に Anthropic（Claude）を使い、応答できなかったときは同じ内容を Google（Gemini）に送って応答し直します。」を足した ②「このまま話す」の送り先「（現在は Google の Gemini）」を「（上記の Anthropic の Claude。応答できなかったときは Google の Gemini）」に。最終更新日を 2026-11-23 に。BookCompass の会話の AI を Gemini 2.5 Flash から Claude Haiku 5.5 に替える（Gemini 2.5 Flash は 2026-12-01 に別のモデルへ自動で回される）のに先立つ改訂（正本は BookCompass リポジトリ `BookCompass/CHAT_RETHINK.md` §6）

### 検証

- `pnpm build` 成功（枝）。出力の HTML に新しい文が入っていることを確かめた。文は利用者に見せて承認を得た（2026-11-23「この文で公開して」）

### 公開

- ブランチ `feature/update-bookcompass-privacy-chat` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-23 (JST) — BookCompass のポリシー: 購入画面の操作の記録と RevenueCat からの購入の知らせの記録（Ver.2.14.1）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 3 項を 2 か所足した。①利用状況の記録の一覧に「1 日の呟きの上限のお知らせを表示したことと選んだ操作・上限の数、本の深掘りチャットの Compass Pro の案内を表示したこと（過去のチャットがあるか）、Compass Pro の購入画面での操作（プランの選び直し・登録・購入の復元を押したこと）とその結果（購入できたか・やめたか・失敗したか・試しの購入か）と選んだプラン」②RevenueCat（米国）の行に「購入・更新・解約・払い戻しなどの知らせを RevenueCat から受け取り、当方のサーバーに記録します（商品・期間の種類・金額・通貨・日時・RevenueCat の識別子など）」。最終更新日は 2026-11-23 のまま（同じ日の改訂）。BookCompass 2.14.1（課金への入口の小さい直し）の提出に先立つ改訂で、RevenueCat の知らせはすでに本番で受けている分に合わせた（正本は BookCompass リポジトリ `マーケティング/10.情報/20261122_BC_課金への入口/04_実装担当の計画と見本.md` §6・`REVENUECAT_WEBHOOK.md`）

### 検証

- `pnpm build` 成功（枝・`/privacy/bookcompass` が静的に出力された）。文は計画書 §6 の案のとおりで、利用者の承認を得た（2026-11-23「公開して」）

### 公開

- ブランチ `feature/update-bookcompass-privacy-2-14-1` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-23 (JST) — BookCompass のポリシー: 本の分類と分析の書誌の送り先（Claude・応答できないときは Gemini）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 3 項の AI処理サービスの行と「AI の使い方の選択について」の 2 か所で、本の分類と分析のために送る書誌情報（AI の使い方の選択にかかわらず送るもの）の送り先を「Google（Gemini）に送信します」から「Anthropic（Claude）に送信します（応答できなかったときは、同じ内容を Google（Gemini）に送信します）」に直した。最終更新日は 2026-11-23 のまま（同じ日の改訂）。BookCompass のサーバーで 2026-11-23 07:49 に本の分類と分析を Claude 先に切り替えたのに合わせた（正本は BookCompass リポジトリ `LLM_SYSTEM_DESIGN_OVERVIEW.md` §0・アプリの同意の表も 2.14.1 で同じく直した）

### 検証

- `pnpm build` 成功（枝）。文は利用者に見せて承認を得た（2026-11-23「公開して」）

### 公開

- ブランチ `feature/update-bookcompass-privacy-book-metadata` を `main` に `--no-ff` でマージして `git push`。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-23 (JST) — DoubleHub のポリシー: 2.27.0 のチャットを無料で 1 回試せる機能の計測

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 最終更新日を 2026-11-23 にし、3 か所を足した。①第 1 項の端末内に保存するものに「チャットを無料で 1 回試せる機能で聞いた回数と、はじめての一冊ができたあとの案内を表示したかどうか（Ver.2.27.0 以降）」②第 4 項の操作の一覧に「チャットを無料で 1 回試せる機能を始めたこと・終えたこと」③第 4 項の送らないものに「話した内容・聞いた回数・日付・案内を表示したかどうかは送らない」。第 3 項（チャットの送り先と送る中身）は変えていない（もともと有料プランに限る書き方をしていない）。アプリの計測 `chat_trial`（migration 060）に合わせたもの

### 検証

- `pnpm build` 成功（枝・`/privacy/doublehub` が静的に出力された）。文は利用者に見せて承認を得た（2026-11-23「3 つとも進めて」）

### 公開

- ブランチ `feature/update-doublehub-privacy-2-27-0` を `main` に `--no-ff` でマージして `git push`（2026-11-23 15:00）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-23 (JST) — BookCompass のポリシー: 本をまたぐ線の種類と、もとになった言葉

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 5 か所を直した（最終更新日は 2026-11-23 のまま）。①第 1 項の読書の星空のデータの「本をまたぐ線」に、AI が選んだつながりの種類（同じ考え・反対の考え・問いと答え）と、それぞれの呟きからそのまま抜き出した 40 字までのつながりのもとになった言葉を足した ②第 3 項の AI処理サービスの「AI から受け取るのは」の文に、決まった 3 つから選んだ種類と、呟きからそのまま抜き出した言葉（星の根拠の言葉・つながりのもとになった言葉）をまとめ、「呟きの中にそのまま無い言葉は使いません」を足した ③第 3 項「読書の星空（星と星座）について」の線の箇条に、AI が種類を選び言葉を抜き出すこと・線と一緒に保存して線の手がかりとして示すことを足した ④第 3 項「利用状況の記録について」の線の候補の記録に、画面に出したつながりの種類を足した ⑤第 5 項の呟きを直したときの箇条に、文に残っていないもとになった言葉も削除されること（線と種類は残ること）を足した
- 文は CMO の回答（iOS-Apps の `BookCompass/マーケティング/回答_線の候補の種類と言葉_CMOから_2026-11-23.md` §1-1）。BookCompass のサーバーが 2026-11-23 19:20 から種類と言葉を保存し始めたため、アプリの次の版の提出を待たずに公開した（ユーザー決定）。開発側の記録は BookCompass の `ZUKAN_DESIGN.md` §8-6-1

### 検証

- `pnpm build` 成功（枝・`/privacy/bookcompass` が静的に出力された）。文は利用者に見せて承認を得た（2026-11-23「公開して」）

### 公開

- ブランチ `feature/update-bc-privacy-link-reasons` を `main` に `--no-ff` でマージして `git push`（2026-11-23 21:25）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-24 (JST) — BookCompass のポリシー: 星座の画面の「この星座について」（Ver.2.15.0 の提出の前）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 4 か所を直し、最終更新日を 2026-11-24 にした。①第 1 項の呟きの出どころに、星座の画面の「この本に続きを書く」から書いたもの ②第 3 項の利用状況の記録に、線をどこから開いたか・つないだ線を外したこと・星座の画面のはじまりの線の種類と言葉を出せたか・つないだ線の数・星座の画面から聞いたか ③育ちの記録の箇条を「星座のために別に保存するのは」に ④端末の中で作るものに「この星座について」の文（決まった文の形に種類・本の題・日付・数を当てはめたもの）
- 文は CMO の回答（iOS-Apps の `BookCompass/マーケティング/回答_星座の画面と次の版の文_CMOから_2026-11-24.md` §1-1 の案 A）

### 検証

- `pnpm build` 成功（枝）。文は利用者が決めて公開を承認した（2026-11-24「ポリシーはおすすめで」）

### 公開

- ブランチ `feature/update-bc-privacy-constellation` を `main` に `--no-ff` でマージして `git push`（2026-11-24 08:54）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-26 (JST) — DoubleHub のポリシー: 「はじめの 1 枚」の写真や動画から日ごとに日記にする流れ（Ver.2.28.0 の提出の前）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 4 か所を直し、最終更新日を 2026-11-26 にした。①第 1 項の端末内に保存するものに、「はじめの 1 枚」で選んだ写真や動画から撮った日ごとに日記にした日 ②第 4 項の日記を作った入口の区分に「使い始めたときに選んだ写真や動画から、撮った日ごとに作った」 ③第 4 項の「はじめの 1 枚」の段の区分に新しい段 4 つと、始め方の区分〈写真 1 枚だけ・2 枚以上や動画・写真なし〉・日記にする日数の区分〈0 日・1 日・2〜3 日・4〜5 日〉・有料プランの選び方を押したかどうかの別 ④送らないものの段落の「はじめの 1 枚」で送るものに同じ 3 つ
- 文は DoubleHub の設計 `docs/specs/past-photos-onboarding-design.md` 3-11・9 節（実装担当が書いた）

### 検証

- `pnpm build` 成功（枝と main）。利用者が公開を承認した（2026-11-26「公開して」）

### 公開

- ブランチ `feature/update-doublehub-privacy-2-28-0` を `main` に `--no-ff` でマージして `git push`（2026-11-26 13:18）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-26 (JST) — HubWallet のポリシー: 2.14.0（静かに届く知らせ・残りの回数の案内・スクショの入口）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 第 2.2・2.3・5・7 項の 7 か所を直し、最終更新日を 2026-11-26 にして改定履歴に 1 行足した。①画像の取り込み方に写真の選択（ネットの注文画面などのスクリーンショットを含む）②通知をオンにした記録に、バナーで受け取るようにしたことと場所の種類（ホームの案内・AI 機能の利用上限のお知らせ・月次レポートの「この月の買い物」・設定）、iPhone の確認で「許可しない」が選ばれたこと ③通知センターにだけ静かに届ける通知の許可（iOS の「仮の許可」）が付いたこと・設定で止めたこと・iPhone の通知の許可が変わったことに気づいたこと、「バナーでも受け取る」「バナーで知らせる」の案内の表示、ホームの AI 機能の残りの回数の案内の表示と押したこと、「はじめの 1 件」の「写真・スクリーンショットから選ぶ」を押したこと ④写真から選んだスクリーンショットも画像の全体を AI に送ること ⑤⑥第 7 項の同じ記録の列挙 ⑦送らないものに読み取りの回数や待っている枚数を足し、iPhone の通知の許可は変わり方の種類だけを記録すること
- 文は CMO 確定案（iOS-Apps の `マーケティング/10.情報/20261125_HW_2_14_0_ポリシーとASC/02_ポリシー追記_2.14.0_確定案.md` の P-1〜P-9）。アプリの 2.14.0 は 2026-11-26 08:09 JST に App Store で公開した（手動でリリース）。開発側の記録は HubWallet の `research/2.14.0リリース準備_20261125.md`

### 検証

- `pnpm build` 成功（枝・`/privacy/hubwallet` が静的に出力され、最終更新日 2026-11-26 と新しい文が入り、「（公開日）」が残っていないことを確認）。公開は利用者が承認した（2026-11-26「いま出して」）

### 公開

- ブランチ `feature/update-hubwallet-privacy-2-14-0`（2026-11-25 に用意し、公開日にサイトの main を取り込んで日付を置き換えた）を `main` に `--no-ff` でマージして `git push`（2026-11-26 18:23）。本番の反映は Vercel の自動デプロイ（1〜2 分）

## 2026-11-28 (JST) — BookCompass のポリシー: 2.16.0（ホームを開いたことの記録）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 3 項「利用状況の記録について」の操作の種類に「ホームを開いたこと（本棚に本があるか、最初の 1 冊の案内を出したか）」を足し、最終更新日を 2026-11-28 にして改定履歴に 1 行足した
- BookCompass 2.16.0（入口とレビュー依頼の版）で、ホームに着いた記録（`home_reached`・前からある）に、最初の 1 冊の案内（ホームの光）を出したかの印を足したため。リリース前チェックで、公開中のポリシーにホームを開いたことの記述が無いと分かった（開発側の記録は BookCompass リポジトリ `RELEASE_TEST_CHECKLIST.md` §24）

### 検証

- `pnpm build` 成功。公開は利用者が承認した（2026-11-28「一句足す」）。公開ページに新しい文と最終更新日 2026-11-28 が出ていることを 00:09 に確かめた

### 公開

- ブランチ `feature/update-bookcompass-privacy-home` を `main` に `--no-ff` でマージして `git push`（2026-11-28 00:08）。本番の反映は Vercel の自動デプロイ

## 2026-11-30 (JST) — BookCompass のポリシー: 2.17.0（読書の自叙伝・好きな一節・本屋の作り直し）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 3 項に「読書の自叙伝と好きな一節について」を新設（一節の文字の読み取りは端末の中だけ・写真と一節の文字は AI に送らない）。第 1 項・第 2 項に自叙伝と一節のデータと使い道、「知らせ（通知）について」に月の章の知らせ、利用状況の記録に自叙伝と一節の計測・「今日、手に取る本」を開いた場所・書いた直後の 1 行を出した場所・月の章の知らせから開いたことを足した。「昔の本をめくる」を「今日、手に取る本」に、フェアを Ver.2.16.0 までのアプリのものに直した。第 5 項に一節の消し方・直し方と自叙伝の読めるページの印を足した。最終更新日を 2026-11-30 にして改定履歴に 1 行
- 文案は BookCompass の CMO の回答（`BookCompass/マーケティング/回答_読書の自叙伝の版の文_CMOから_2026-11-30.md` §2 の A）。BookCompass 2.17.0 のリリース前チェックで、公開中のポリシーに新しいデータと計測の値（`card_flipped.via`・`zukan_lit_shown.entry`）が書かれていなかったため

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-bc-2-17-0`）。新しい節の事実（写真の長い辺 1,600 ピクセル・付帯情報を落とす描き直し・選んだ 1 枚だけ読む・24 時間おいて削除・月の章の通知は月とページ数だけ）を BookCompass のコードで確かめた。公開は利用者が承認した（2026-11-30「公開して」）。公開ページに新しい節と最終更新日 2026-11-30 が出ていることを 22:10 に確かめた

### 公開

- ブランチ `feature/update-bookcompass-privacy-2-17-0` を `main` に `--no-ff` でマージして `git push`（2026-11-30 22:09）。本番の反映は Vercel の自動デプロイ

## 2026-12-01 (JST) — HubWallet のポリシー: 2.15.0（年額の割引・ホームの 1 行・買ってよかったもの）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 第 2.3 項・第 7 項の有料プラン案内画面の記録に、年額の割引（最初の 1 年の割引）を表示したこととその種類、購入や年額への切り替えのボタン・購入の結果に割引が付いていたかどうかとその種類を足した。通知と案内の使われ方の記録に、期間を限った年額の割引があるときにホームに出る案内を表示した・閉じたことを、買い物アルバムの使われ方の記録に、「買ってよかったもの」の 1 枚を作った・付けた印を外した・画像を写真に保存したこと（品の数だけで、品名・種類・お店は送らない）を足した。第 4.2 項の保存されないデータに「買ってよかったもの」に選んだ品を足した。最終更新日を 2026-12-01 にして改定履歴に 1 行
- 文は HubWallet の CMO の確定文（`マーケティング/10.情報/20261125_HW_次の版の機能選定/11_cmo_確定_年末の版の文.md` §5 の P-1〜P-10）をそのまま使った。HubWallet 2.15.0 のリリース前チェックで、公開中のポリシー（2026-11-26 版）に新しい記録が無いと分かり、手動でリリースして公開日に出すことにしていた

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-hw-2-15-0`）。ビルドしたページに新しい文と最終更新日 2026-12-01 が入ることを確かめた。公開は利用者が承認した（2026-12-01「公開して」）。公開ページに新しい文と最終更新日 2026-12-01 が出ていることを 08:58 に確かめた。HubWallet 2.15.0 は 2026-12-01 08:30 JST にストアで公開済み（公開 API の `currentVersionReleaseDate` = 2026-11-30T23:30:13Z）

### 公開

- ブランチ `feature/update-hubwallet-privacy-2-15-0` を `main` に `--no-ff` でマージして `git push`（2026-12-01・merge `88187c7`）。本番の反映は Vercel の自動デプロイ

## 2026-12-01 (JST) — BookCompass のポリシー: 2.18.0（育ちの記録の動画）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 第 2 項の共有画像機能に「Ver.2.18.0 以降は、読書の星空の育ちの記録の動画を含みます」を、第 3 項の端末の中で作るものに「育ちの記録の動画（Ver.2.18.0 以降）」を足した。「読書の星空（星と星座）について」に動画の段（端末の中で作り送らない・共有を選んだときだけ渡す・入れるもの・名前はオンのときだけ〈はじめはオン〉・病気などのテーマの星の名前は入れない・呟きの文と本の題は入れない・画面を閉じると消す・写真に追加するだけの許可）を足した。利用状況の記録に、育ちの記録を開いた場所と、動画の計測（開いた・できた・作れなかった・やめた・大きく見た・共有した・送らずに閉じた、と月の数・名前を入れたか・かかった秒数・写真への保存かそれ以外か）を足した。最終更新日を 2026-12-01 にした。
- 文は BookCompass の CMO の回答（`BookCompass/マーケティング/回答_2.18.0の文とポリシー_CMOから_2026-12-01.md` §2）をそのまま使った。BookCompass 2.18.0 のリリース前チェック（データ収集）の ❌ を消すための改訂。

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-bc-2-18-0`）。名前を切ったときの文は、アプリ側の直し（BookCompass `7ba0593`・名前を入れない動画では変化の 1 行にも星座の名前を出さない）を入れたうえで書いた。

### 公開

- ブランチ `feature/update-bookcompass-privacy-2-18-0` を `main` に `--no-ff` でマージして `git push`（2026-12-01 18:30・merge `63c2318`・利用者の「公開して」）。18:31 に公開ページで 4 か所と最終更新日 2026-12-01 が出ていることを確かめた。

## 2026-12-03 (JST) — DoubleHub のポリシー: 2.29.0（ダブルからの問いかけ・返事への答え・続きの会話と、日記の一言の Claude API への切り替え）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 第 1〜4・6 項を直し、最終更新日を 2026-12-03 にして冒頭のコメントに 1 項足した。①第 3 項の外部 AI サービスの段落に Ver.2.29.0 の 4 つの機能（日記へのダブルの一言と状況の読み取り・ダブルからの問いかけ・ユーザーの返事へのダブルの答え・日記の続きの会話）を足し、体験ずかんの段のすぐ後ろに送る条件と送る中身の段を新しく足した ②第 3 項の写真の段・地名の段・記憶情報の段の送り先、iCloud 自動バックアップと完全バックアップファイルに含めるもの ③第 1 項にダブルとのやりとりの記録と、あとで出すための印・制限に当たった記録を足し、チャットを試した回数の行を続きの会話と Keychain に残ることに合わせて直した ④第 2 項に目的を 1 行 ⑤第 4 項の操作の種類と区分の並びの最後に足し、送らないものの段を足した ⑥第 6 項に戻し方・問いかけを止める設定・送るのをやめる方法の行を足し、アカウント削除で Keychain に残るものに試した回数と始めた場所を足した
- 文は CMO の確定版（iOS-Apps の `マーケティング/10.情報/20261201_DH_課金への入口_2回目/11_文言表_2.29.0.md` の 3 節〈3-1〜3-11〉と 9-3）をそのまま写した

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-dh-2-29-0`）。文言表の文 20 か所がページにちょうど 1 回ずつ入り、置き換えた古い文が残っていないことを、空白をそろえて機械で突き合わせた

### 公開

- 公開済み（2026-12-03 22:35 JST・main `0a58bce`・利用者の承認「ポリシーをサイトに公開」12/3）。本番のページで最終更新日 2026-12-03 と新しい段（問いかけ・返事への答え・続きの会話）を確かめた。

## 2026-12-07 (JST) — HubWallet のポリシー: 2.16.0（あとで撮る・買い物アルバムのランキング・値段の動き）の公開日

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 枝 `feature/update-hubwallet-privacy-2-16-0` に用意していた追記（`b28c462`・CMO 確定 2026-12-05〜06 の P-1〜P-8）の、最終更新日と改定履歴の最後の行の「（公開日）」を 2026-12-07 に置き換え、冒頭のコメントを公開済みの書き方に直した（`2286045`）

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- HubWallet 2.16.0 は 2026-12-07 08:50 JST に App Store で公開（公開 API の `currentVersionReleaseDate` = 2026-12-06T23:50:37Z）。同じ日に、利用者の承認（「進めて」）のあと、ブランチを `main` に `--no-ff` でマージして `git push`（merge `e3b40c7`）。12:07 に公開ページで最終更新日 2026-12-07 と新しい文（ランキングの記録など）が出ていることを確かめた

## 2026-12-08 (JST) — DoubleHub のポリシー: 2.31.0（1年のアルバムと、月の一冊の Claude API への切り替え）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: ①月の一冊を Claude API で作ることを第 3 項に書き足した（`d0c5521`・送り先に Anthropic を含めて同意した場合・応答できなかった回は Gemini API・送る中身は変えない）②1年のアルバムを第 1〜4 項に書き足した（`fe502e7`・第 1 項 写真ライブラリから端末内で読むものと判定・1年のアルバムの情報・案内と設定の記録・体験ずかんにアルバムから入った日の印／第 2 項 目的／第 3 項 外部 AI の段落と、ダブルの問い・ページの文・1年のつながりの送る条件と送る中身・座標と自宅の周辺の地名を送らないこと・体験ずかんの段・地名の段落・バックアップ／第 4 項 計測 5 種と区分・送らないもの・有料プランの開始の区分に割引の期間・体験ずかんを開いた入口に「1年のアルバム」）。最終更新日 2026-12-08
- 文はアプリの提出する枝（DoubleHub `feature/year-album` の `740192e6`）のコードに合わせて書いた（変更点の一覧を利用者が読んで承認）

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- 利用者の承認（2026-12-08「ポリシー公開 OK」）のあと、ブランチを `main` に `--no-ff` でマージして `git push`（2026-12-08 18:12・merge `0a26552`）。18:13 に公開ページで最終更新日 2026-12-08 と新しい段（1年のアルバム・月の一冊）が出ていることを確かめた。DoubleHub 2.31.0 の提出の前の公開

## 2026-12-10 (JST) — サポートのページ: DoubleHub の Plus の「最初の3か月」の割引の案内

### 変更

- `src/app/(marketing)/support/page.tsx`: 「機種変更・バックアップ」の段のあとに、DoubleHub の段「Plus の『最初の3か月』の割引について」（アンカー `#plus-discount`）を足した。2026-12-10〜2027-01-31 の Plus（月額）の導入オファー（前払い 3 か月 ¥720・4 か月目から月額 ¥480）を、Ver.2.30.0 以前のアプリで始めると「無料期間は◯月◯日まで」などと表示されるため、実際のお支払いと、最新版（Ver.2.31.0 以降）での表示を説明した
- 古い版に出る文と 2.31.0 の文は、DoubleHub のコード（`PhilosophyCopy.Stage1.freePeriodLine`・`IntroOfferCopy`・`AnnualTrialEndNotice`）から写した。2027 年 5 月ごろ（1/31 までに始めた人の割引が終わったあと）に外す

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- 利用者の承認（2026-12-10「この案で出して」）のあと、ブランチ `feature/update-support-dh-plus-discount` を `main` に `--no-ff` でマージして `git push`（2026-12-10 15:45・merge `56097e0`）。15:46 に公開ページで新しい段が出ていることを確かめた

## 2026-12-10 (JST) — DoubleHub のポリシー: 2.32.0（季節のカード）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`0862940`）: 季節のカード（日記の写真 1 枚から年賀状・クリスマスカードなどの絵を端末内で作る機能）を書き足した。第 1 項＝カードに入れる名前とクリスマスカードの「DoubleHub」の文字の設定を端末内に保存すること・写真ライブラリへの追加だけの許可（読まない）・ひとことと画像は保存しないこと・作るために写真や文字を送らないこと。第 4 項＝計測 1 種（作る画面を開いた・保存した・共有を押した）と区分（カードの種類・型・開いた場所）・送らないもの。最終更新日 2026-12-10
- カードの種類は「年賀状・クリスマスカードなど」とまとめて書き、季節を足しても書き直さずに済む形にした（利用者と決めた・2026-12-10）。AI も当方のサーバーも使わないため第 3 項は改めていない
- 文は DoubleHub の枝 `feature/season-card-2-32-0`（`fe29134a`）のコード（`SeasonCardAnalytics`・`SeasonCardStore`）に合わせて書いた

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- 利用者の承認（2026-12-10「①②③を進めてよい」＝ポリシーの公開・本番の migration・アプリの旗）のあと、ブランチ `feature/update-privacy-dh-season-card` を `main` に `--no-ff` でマージして `git push`（2026-12-10 19:24・merge `cfc1aaa`）。19:25 に公開ページで新しい段と最終更新日 2026-12-10 が出ていることを確かめた。DoubleHub 2.32.0 の提出の前の公開

## 2026-12-10 (JST・2 回目) — DoubleHub のポリシー: 2.32.0 の季節のカードの開いた場所にアップデートのお知らせ

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`a3ba966`）: 第 4 項の季節のカードの「作る画面を開いた場所の区分」に「アップデートのお知らせ」を足した（〈ダブルの画面・チャット・アップデートのお知らせ〉）。DoubleHub 2.32.0 のアップデートのお知らせの「つくってみる」から作る画面を開けるようにしたため（計測の `entry` = announcement）。送る中身の種類は同じ。最終更新日は 2026-12-10 のまま

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- 利用者の承認（2026-12-10「公開してよい」）のあと、ブランチ `feature/update-privacy-dh-season-card-entry` を `main` に `--no-ff` でマージして `git push`（2026-12-10 19:53・merge `fc93a1e`）。公開ページで新しい区分が出ていることを確かめた

## 2026-12-10 (JST・3 回目) — DoubleHub のポリシー: 2.32.0 の出し直し（季節のカードの続きからと顔の数え方）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`10a9f82`）: 第 1 項の季節のカードの段を「季節のカードの設定と作りかけのカード」にし、カードの種類ごとに最後に作ったカード（選んだフレーム・使った日記の写真のファイル名・写真の位置と大きさ・カードに入れたひとこと）を「続きから」のために端末内に保存すること、写真を「家族みんな」で選ぶときに候補の写真の顔の数を端末内で数えること（保存も送信もしない）を書き足し、「ひとことは保存しません」を改めた。送るものは変えていない（第 3・4 項は改めていない）。最終更新日は 2026-12-10 のまま
- DoubleHub 2.32.0 build 1 の審査を利用者の依頼で取り下げ（21:52）、利用者の声から足した直し（編集・続きから・4 枚の並び・家族みんなの顔の数え方）を build 2 に入れて出し直すため。文は DoubleHub の枝 `feature/season-card-2-32-1`（`0ddc09cc`）の `SeasonCardStore.Draft`・`SeasonCardPhotoLoader.faceCount` に合わせた

### 検証

- `pnpm build` 成功（枝とマージ後の main の両方）

### 公開

- 利用者の承認（2026-12-10「問題なかったので進めてください」＝ポリシーの書き直しの公開と build 2 の出し直し）のあと、ブランチ `feature/update-privacy-dh-season-card-resume` を `main` に `--no-ff` でマージして `git push`（2026-12-10 22:05・merge `723eb70`）。22:06 に公開ページで新しい見出しと顔の数の文が出て、古い「ひとことと、できたカードの画像は保存しません」が消えたことを確かめた

## 2026-12-11 (JST) — DoubleHub のポリシー: 2.33.0 の一冊と話しかけ（第 1・4 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`673a633`）: 第 1 項に 3 つ足した（一冊でユーザーが決めたことと ♡ の端末内の保存とバックアップの範囲・今週のページの写真をウィジェットのために端末内の共有の場所に置くこと・ダブルからの話しかけの記録と日記を見返した回数の端末内の保存）。第 4 項の操作の種類と区分に、一冊（月ごとの日記の本）の 7 種と話しかけの 1 種を足し、送らないものの箇条を 2 つ足した。第 3 項は改めていない（月の一冊の外部 AI は題の 1 回に減るだけ・話しかけは外部 AI を使わない）。最終更新日 2026-12-11
- 文は DoubleHub の `docs/specs/app-store-submission-draft.md` 44.4 節（CMO の確定稿 07 の 3-1・3-2 に、話しかけと入口の区分〈ウィジェット・これまでの本（展示室）〉を足したもの）。一冊の土台と話しかけの担当が、送る値と作り（`GrowingBookAnalytics.swift`・`DoubleCueCenter.swift`）と突き合わせた

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-dh-2-33-0` の枝で）

### 公開

- 利用者の承認（2026-12-11「進めてよい」＝提出の文の下書き・main への合流・ポリシーの公開・migration）のあと、ブランチ `feature/update-privacy-dh-book-talk` を `main` に `--no-ff` でマージして `git push`（merge `479af2a`）

## 2026-12-12 (JST) — DoubleHub のポリシー: 2.34.0 のまとめて残す（第 1・3・4・6 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`4e8c1ea`）: まとめて残す（何日分かの写真を選んでまとめて話し、日ごとの日記にする機能・Ver.2.34.0 の見込み）について、第 1 項（まとめて残すで日記にした日と言葉の無い日の端末内の記録・無料プランで一度だけためせる記録の Keychain）、第 3 項（外部 AI の段落の一覧と答え直しの文・日ごとに分けるための送り先と送るもの・送らないもの・端末内だけで分ける場合・保存した日記の一言は今までどおり写真の縮小した画像を送ること）、第 4 項（操作 5 つと区分・日記を作った入口の区分・送らないもの）、第 6 項（Keychain に残るもの）を書き足した。最終更新日 2026-12-12
- 文は DoubleHub の `マーケティング/CMO回答_まとめて残すのポリシー_2026-12-12.md` の P1〜P7 と改定の記録をそのまま写した（利用者承認 2026-12-12「P1〜P7 で公開してよい」）。例外は 1 か所で、第 4 項のまとめて残した日数の区分を〈6〜7 日〉から〈6 日以上〉にした（利用者承認 2026-12-12。写真の 7 日に「今日・写真なし」を足すと 8 日を残せるため。アプリの値も `d6_plus`）
- 第 3 項の外部 AI サービスの段落の「アカウント識別子・メールアドレス・端末の情報は付けません」は改めていない（DoubleHub/AGENTS.md「送り先に利用者の印を付けない」）
- 文を決めたときの origin/main（`d2851a4`）から main は進んでおらず、差し込む場所の前後の文も変わっていなかった

### 検証

- `pnpm typecheck` と `pnpm build` 成功（作業用コピー `doublehub-site-dh-2-34-0` の枝で。マージ後の main は枝と同じ中身）
- ビルドしたページの第 1・3・4・6 項を読み、手を入れた段落のかっこの閉じと「、」の重なりがないことを確かめた

### 公開

- 利用者の承認（2026-12-12「公開してよい」）のあと、ブランチ `feature/update-privacy-dh-batch-entry` を `main` に `--no-ff` でマージして `git push`（2026-12-12 12:36・merge `5367d20`）。12:38 に公開ページで、7 か所の文（第 1・3・4・6 項）と最終更新日 2026-12-12 が出ていること、〈6〜7 日〉が無いことを確かめた

## 2026-12-12 (JST) — HubWallet のポリシー: 2.17.0 の追記（巻き戻し・共有の形・買ってよかったものの写真・お店の切り口・品の種類を直したときの品名つきの記録）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`（`d1a79e1`・`dd864f3`）: 2.17.0（図鑑を楽しく 段 2）で増えた記録と端末内の写真について、第 2.2 項・第 2.3 項・第 4.1 項・第 4.2 項・第 7 項・第 9 項を書き足した。最終更新日と改定履歴の最後の行を 2026-12-12 にした
- 文は HubWallet の CMO 確定文 2 本をそのまま写したもの（段 2 は `マーケティング/10.情報/20261205_HW_課金率と継続とCPA/19_CMO確認_図鑑を楽しく段2_実装のあと.md` の R-1〜R-7、品名つきの記録は `マーケティング/10.情報/20261207_HW_品名つき記録_ポリシー/01_cmo_review.md` の確定文）。改定履歴は 2 つの確定文を 1 行にまとめた（枝 `feature/update-hubwallet-privacy-2-17-0` を 2026-12-07 に用意したときのまま）
- 第 9 項の「記録したアプリのバージョンの公開から 1 年以内に削除します」は、消す作業の決め事（公開から 1 年・月初に 1 回。2026-12-07 利用者の決定）があるので代わりの文にしていない
- **機能の公開から 4 日遅れ**: 2.17.0 は 2026-12-08 07:57 JST に公開したが、公開日にこの枝を入れ忘れていた。日付は実際に改めた 2026-12-12 にした（さかのぼった日付は書かない）

### 検証

- 公開前に、枝の文を CMO の確定文と機械的に照らした（空白を除いて比べ、確定文はすべて含まれ、置き換え前の文は残っていない）
- 枝を作ったときの origin/main（`1163f3c`）から HubWallet のページは変わっていなかった
- `pnpm build` 成功（枝と、マージ後の main の両方）

### 公開

- 利用者の承認（2026-12-12「いま出して」）のあと、ブランチ `feature/update-hubwallet-privacy-2-17-0` を `main` に `--no-ff` でマージして `git push`（2026-12-12・merge `f491032`）。Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、18:33 に公開ページで、最終更新日 2026-12-12・巻き戻し・写真の位置の情報・お店の切り口・品名つきの記録とその保存の期間の文が出ていること、「（公開日）」が残っていないことを確かめた

## 2026-12-12 (JST) — BookCompass のポリシー: 2.21.0 の追記（書名の検索に本ごとの登録の人数を使うこと・利用状況の記録の項目）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`（`1aa6c8c`）: 第 2 項「利用目的」に、書名で本を探したときによく読まれている版を上に並べるため、本ごとに本棚に登録している人の数だけを日に 1 回まとめて使うこと（だれが登録したかは使わない・人数はほかの利用者に表示しない）を 1 項目足した。第 3 項「利用状況の記録について」の一覧に 6 か所を足した（続けて書いた人への Compass Pro の案内・ホームのお知らせ〈年末のふり返りの案内〉・「前に読んだ本を登録する」でどこまで進んだかと本を検索した回数・2 つ目の一節の選択を出した場所・書いた直後の 1 行の灯り方・本をまたぐ線の候補を見た場所）。最終更新日を 2026-12-12 にし、ページの頭の改定のメモに 1 行足した
- 文は BookCompass リポジトリの `CLIENT_EVENTS_TRACKING.md` の「2.21.0「課金の入口と登録の手入れ」での再確認」の案をもとに、実装のセッションが作り、利用者が承認した（CMO の確定文ではない）。読書の星空の手入れ（同じ 2.21.0）の計測の 2 つも同じ改定で足した
- 登録の人数の使い方は、サーバーの検索の関数で 2026-12-12 22:52 から使い始めた（公開中の 2.20.0 の検索の候補選びにも効く）ので、「Ver.2.21.0 以降」ではなく「2026 年 12 月 12 日以降」と書いた

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-bc-2-21-0` の枝で。マージ後の main は枝と同じ中身）
- 枝を作ったときの origin/main（`debabfd`）から main は進んでいなかった

### 公開

- 利用者の承認（2026-12-12「公開してよい」）のあと、ブランチ `feature/update-bookcompass-privacy-2-21-0` を `main` に `--no-ff` でマージして `git push`（2026-12-12 23:02・merge `051b08f`）。23:03 に公開ページで、第 2 項の 1 項目・第 3 項の 6 か所・最終更新日 2026-12-12 が出ていることを確かめた

## 2026-12-12 (JST) — BookCompass のポリシー: 読書の星空のデータに、その場の読み取りを使った回数（日ごと）を足す

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`（`4b2f1be`）: 第 1 項の「読書の星空のデータ」の「「聞く」を使った回数と日時」のあとに、「書いた直後のその場の読み取りを使った回数（日ごと。Ver.2.21.0 以降）」を足した。ページの頭の改定のメモの 2026-12-12 の行に 1 文足した。最終更新日は 2026-12-12 のまま
- 理由: BookCompass 2.21.0 の書いた直後のその場の読み取りは、1 人 1 日 20 回までに数えるため、日ごとの回数をサーバーに記録する（BookCompass の `ZUKAN_DESIGN.md` §22-1 の 4・migration `20261214090000`）。同じ日の 2.21.0 の追記のあと、release-check のデータ収集の確かめで抜けを見つけた

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-bc-2-21-0` の枝で。マージ後の main は枝と同じ中身）
- 枝を作ったときの origin/main（`0b2f4c7`）から main は進んでいなかった

### 公開

- 利用者の承認（2026-12-12「公開してよい」）のあと、ブランチ `feature/update-bookcompass-privacy-2-21-0-read-now` を `main` に `--no-ff` でマージして `git push`（2026-12-12 23:20・merge `0f82ab1`）。23:21 に公開ページで、足した 1 句が出ていること・前の追記（「2026 年 12 月 12 日以降」の 1 項目）と最終更新日 2026-12-12 がそのままなことを確かめた

## 2026-12-14 (JST) — DoubleHub のポリシー: 2.34.0 の割引を知らせる道と有料プランの画面の計測（第 1・4 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`ba6393b`）: 割引を知らせる道と有料プランの画面の計測（DoubleHub 2.34.0・課金への入口 3 回目）について、第 1 項（ペイウォールの表示状況に、表示したときに案内していた価格の形〈無料期間・割引・通常の価格・読み込めていない〉）と、第 4 項（12 月〜1 月に「続け方を、選べます」の代わりに出す 1年のアルバムの案内で押したボタンとどちらの案内かの別・有料プランの画面での操作 4 つ〈月額と年額の切り替え・プランを選ぶ欄が画面に入った・「くわしく比べる」を開いた・「購入を復元」を押した〉と値段を 5 秒たっても読み込めていなかったこと・割引の案内と日記の画面の割引のお知らせで押したボタンと案内のきっかけ・案内の形の区分・送らないもの〈案内した値段・割引の期間や回数・割引が終わる日、割引の案内とお知らせを表示したかどうか〉）を書き足した。ファイルの頭の改定の記録に 1 行足した。最終更新日 2026-12-14
- 文は DoubleHub の `04_実装担当からCMOへ_ポリシーの直しの依頼.md`（2026-12-13）のとおりに実装担当が作った（CMO の直しは届いていなかった）。利用者の承認 2026-12-14「おすすめのとおりで進めてください」
- 送るデータの種類（`usage_events` の CHECK）は増やしていないので、migration と旗の段はない。第 3 項は改めていない

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-dh-2-34-0` の枝 `feature/update-privacy-dh-discount-paths` で。マージ後の main は枝と同じ中身＝木が同じことを確かめた）
- 枝を作ったときの origin/main（`d4d256e`）から main は進んでいなかった

### 公開

- ブランチ `feature/update-privacy-dh-discount-paths` を `main` に `--no-ff` でマージして `git push`（2026-12-14・merge `5338017`）。公開ページで、足した文（価格の形・1年のアルバムの案内・値段を読み込めていなかったこと・割引のお知らせ・案内の形・割引が終わる日も送信しません・どちらの案内かの別）と最終更新日 2026-12-14 が出ていることを確かめた

## 2026-12-16 (JST) — HubWallet のポリシー: 2.18.0 の追記（サブスク・固定費の入口の記録・サブスクリプションの画面のスクリーンショットの読み取り）

### 変更

- `src/app/(marketing)/privacy/hubwallet/page.tsx`（`4161549`・`847332f`）: 第 2.2 項に、定期支出をまとめて入れるときに選んだサブスクリプションの画面のスクリーンショット（読み取りだけに使い、保存しない）を 1 行足した。第 2.3 項に「サブスク・固定費（定期支出）の使われ方の記録」の項目を足し、添える情報の項目に 1 か所足した。第 5 項に、そのスクリーンショットの読み取りは iPhone の中だけで行い外部へ送らないことの 1 段落を足した。第 6 項の見出しを「レシート画像・収入書類などの画像の取扱い」に改め、6.3「サブスクリプションの画面のスクリーンショット」を足した。第 7 項の冒頭に 1 か所と、箇条を 1 つ足した。最終更新日を 2026-12-16 にし、改定履歴に 1 行足した
- 文は CMO の確定文（2026-12-12 の P-1〜P-7・`マーケティング/10.情報/20261212_HW_次の機能の選定/06_cmo確認_2.18.0/01_cmo_review_2.18.0.md` の 3 節）。枝は 2026-12-13 に「（公開日）」のまま用意してあった
- HubWallet 2.18.0 は 2026-12-13 09:00 JST（公開 API の `currentVersionReleaseDate` = 2026-12-13T00:00:04Z）に公開されたが、公開日に出し忘れた。2026-12-16 に気づき、出す日の 2026-12-16 で入れた（機能の公開から 3 日遅れ）

### 検証

- 公開前に、枝の文を CMO の確定文と機械的に照らした（空白とタグを除いて比べ、確定文の 14 か所がすべてページにあり、コメントの外に「（公開日）」が残っていない）
- 枝を作ったときの origin/main（`d4d256e`）から進んでいたのは DoubleHub のページと DAILY_LOG だけで、HubWallet のページは変わっていなかった
- `pnpm build` 成功（枝と、マージ後の main の両方）

### 公開

- 利用者の承認（2026-12-16「ここで進めて」）のあと、ブランチ `feature/update-hubwallet-privacy-2-18-0` を `main` に `--no-ff` でマージして `git push`（2026-12-16・merge `2346c7c`）。Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、19:25 に公開ページで、最終更新日 2026-12-16・第 6.3 項・第 5 項の 1 段落・2026-12-16 の改定の行が出ていること、「（公開日）」が残っていないことを確かめた

## 2026-12-16 (JST) — 特商法の表記: HubWallet の年額を年 4,800 円に直し、据え置きの 1 行を足す

### 変更

- `src/app/(marketing)/tokushoho/page.tsx`（`746ad3e`・`11b7634`）: HubWallet の「販売価格」の年額を「年 3,800 円」から「年 4,800 円」に直し、同じ行に「2026 年 12 月 13 日までに年額プランを始めた方は、続けている間は年 3,800 円のまま更新されます。」を足した
- 理由: HubWallet の年額を 2026-12-14 から ¥4,800 に上げた（App Store Connect で日本だけ。既存の年額の購読者は ¥3,800 に据え置き。HubWallet の `docs/IAP_SETUP.md` 6.8・台帳 HW-124）。据え置きの 1 行は CMO のすすめ（既存の年額の人が、自分も上がったと思わないように）で、利用者が決めた。年末年始のセールの値段（最初の 1 年 ¥3,500・2027-01-17 まで）は、サイトには書かない（CMO の確認・`マーケティング/10.情報/20261212_HW_年額のセールと値上げ/01_cmo_review.md` の 5 節）
- 予定は値上げの日（12/14）の朝だったが、2 日遅れて 2026-12-16 に出した

### 検証

- 公開の前に、App Store の製品ページの「App 内課金」が「HubWallet Plus ¥4,800」になり、App Store Connect で 12/14 の価格の変更が「現在の価格」になっていることを確かめた
- 枝は 2026-12-12 に `d4d256e` から作った。出す前に origin/main（`c17e38e`）へ載せ直した（その間に進んだ 7 コミットは特商法のページに触れていない）
- `pnpm build` 成功（載せ直した枝で。マージ後の main は枝と同じ中身）。できた `tokushoho.html` に新しい行があり、「年 3,800 円（1 年ごとに自動更新）」の古い行が無いことを確かめた

### 公開

- 利用者の承認（2026-12-12「その内容で進めて」・2026-12-13「足して出す」。2026-12-16 に別のセッション経由で「確かめて」）のあと、ブランチ `feature/update-hubwallet-annual-price-4800` を `main` に `--no-ff` でマージして `git push`（2026-12-16 19:44 JST・merge `0646dcb`）。Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、19:45 に公開ページで新しい行が出ていて、古い行が残っていないことを確かめた

## 2026-12-17 (JST) — DoubleHub のポリシー: 2.35.0 の写真で覚えるの見直し（答えて育てる・「違う」の特徴データ・見分け方）

### 変えたこと

- `src/app/(marketing)/privacy/doublehub/page.tsx`
  - 第 1 項の被写体識別データ: 参考写真を「登録時、または日記の写真の中から同じ対象だと答えたときにユーザーが選んだ参考写真」に。「名前・続柄」に「見分け方〈大人・子ども。Ver.2.35.0 以降〉」を足した。日記の写真の候補に「違う」と答えたときは切り出し画像を保存せず、見分けるための特徴データだけを端末内に保存すること（1 つの対象につき 20 件まで・対象の削除か設定からの操作で消去・バックアップの写しに含めない）を足した
  - 第 3 項の被写体識別の保管の段落: 「違う」と答えたときの特徴データは iOS 標準の iCloud バックアップからも除外していることを足した
  - 第 6 項の削除の段落: 対象を削除すると「違う」と答えたときの特徴データも消えることを足した
  - 最終更新日を 2026-12-17 に
- 理由: DoubleHub 2.35.0 の写真で覚えるの見直しで、アプリより先にポリシーを出す決まり（DoubleHub リポジトリ `docs/specs/on-device-subject-recognition-design.md` 18.4・18.6 節）。端末の外へ送るデータと送り先は増えていない（App Store の App のプライバシーのラベルは変わらない）。見分け方と第 3 項・第 6 項の追記は、設計書の文案に無かったものを実装に合わせて足した（「違う」の記録の置き場が `isExcludedFromBackup`・1 人 20 件までなのを `SubjectRejectionStore.swift` で確かめた）

### 検証

- `pnpm build` 成功（`/privacy/doublehub` を含む 76 ページ）

### 公開

- 利用者の承認（2026-12-17「おすすめで」）のあと、ブランチ `feature/update-doublehub-privacy-subject-2-35-0` を `main` に `--no-ff` でマージして `git push`（2026-12-17・merge `75fea5c`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、21:10 に公開ページで最終更新日 2026-12-17 と、足した 5 か所の文が出ていることを確かめた

## 2026-12-19 (JST) — BookCompass のポリシー: 2.22.0 の自動でできる星座（第 1・3・5 項）

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`（`d2ecbb6`）: 第 1 項の「読書の星空のデータ」に、自動でできた星座の控え（Ver.2.22.0 以降。テーマの番号・ユーザーが付けた名前・「ちがう」と外した印と日時・無料で開けている星座とその日時）を足した。第 3 項に、2 冊以上の本で同じテーマの星が灯ると端末の中で星座にまとめること・星には AI が呟きからそのまま抜き出した言葉を書いた順に示すこと（AI に文章は作らせない）・書いた直後に星座ができそうなときはその場で 1 回読み取ることがあること、の箇条を足した。星座のために保存するものに上の控えを書き足し、利用状況の記録に自動でできた星座の知らせ・画面・操作（名前・言葉・本の題は送らない）を足した。第 5 項に、言葉ごと・星座ごとに外せて戻せることを足した。ページの頭の改定のメモに 2026-12-19 の行を足し、最終更新日を 2026-12-19 にした
- 理由: BookCompass 2.22.0（自動でできる星座）の提出に先立つ改訂（BookCompass の `ZUKAN_DESIGN.md` §23・`CLIENT_EVENTS_TRACKING.md` の 2.22.0 の 3 種・migration `20261219080000`）。文案は git の外の `BookCompass/マーケティング/ストアの文_2.22.0/ポリシーの直し案_2.22.0.md`。第 3 項の「その場の読み取り」の 1 文だけ、ページの中で通じる言い方に直した（意味は同じ）

### 検証

- `pnpm build` 成功（作業用コピー `doublehub-site-bc-2-22-0` の枝で。76 ページ。マージ後の main は枝と同じ中身）
- 枝を作ったときの origin/main（`f020ec9`）から main は進んでいなかった

### 公開

- 利用者の承認（2026-12-19「はい、進めて」）のあと、ブランチ `feature/update-bookcompass-privacy-2-22-0-auto-constellations` を `main` に `--no-ff` でマージして `git push`（2026-12-19 16:04・merge `fab7007`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success・16:05）のあと、16:05 に公開ページで最終更新日 2026-12-19 と、足した 5 か所の文が出ていること・前の追記（その場の読み取りの回数）がそのままなことを確かめた

## 2026-12-20 (JST) — DoubleHub のポリシー: 2.36.0 の計測 3 つ（第 4 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`3e16332`）: 第 4 項に次を足した
  - 操作の一覧: 過去の日を写真から残す入口（Ver.2.36.0 以降）の、日記の画面のいちばん上の 1 行を押したこと・選ぶ画面で選んだこと・使い方の画面で選んだこと・過去の日を続けて残したときの 1 行を押したこと・閉じたこと。日記の写真を全画面で見たこと（開いた・閉じた）
  - 区分の一覧: 1 行の種類〈写真があって日記の無い日が 2 日以上・1 日・写真へのアクセスをまだ選んでいない・すべての写真へのアクセスがない・残せる日が無い〉、選んだ区分〈1 日ずつ書く・写真を選んでその日を書く・まとめて話して残す・有料プランを見る・写真をえらぶ・もっと前の日を見る・閉じた〉、全画面の写真を閉じたときの、またいだ日の数と送った枚数〈0・1〜2・3〜9・10 以上〉と見たいちばん古い日が何日前か〈今日・1〜6 日前・7〜29 日前・30 日以上前〉
  - 今ある区分の値: まとめて残すを開いた入口に〈過去の日の入口の使い方の画面・過去の日を続けて残したときの 1 行〉、季節のカードの作る画面を開いた場所に〈日記の画面〉
  - 送らないもの: 全画面の写真の項を足し、まとめて残すの項を過去の日の入口にも当てはまる書き方にした
  - ページの頭の改定のメモに 2026-12-20 の行を足し、最終更新日を 2026-12-20 に
- 理由: DoubleHub 2.36.0 の提出に先立つ改訂（DoubleHub リポジトリ `docs/specs/past-day-entry-row-design.md` 6 節・`photo-viewer-day-crossing-design.md` 2.5 節・`season-card-design.md` 19.1 節）。値はアプリの送る語（`BatchEntryAnalytics`・`PhotoViewerAnalytics`・`SeasonCardEntryPoint`）と突き合わせた。文は CMO の答えを待たずに担当の案で出す（利用者の決定 2026-12-20）。第 3 項（外部 AI に送るもの）は変わらない

### 検証

- `pnpm build` 成功（`/privacy/doublehub` を含む）

### 公開

- 利用者の承認（2026-12-20「はい、公開して」）のあと、ブランチ `feature/update-doublehub-privacy-2-36-0` を `main` に `--no-ff` でマージして `git push`（2026-12-20 11:46・merge `02570d7`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、11:48 に公開ページで最終更新日 2026-12-20 と、足した文が出ていること・前の追記（写真で覚える）がそのままなことを確かめた

## 2026-12-20 (JST・2 回目) — DoubleHub のポリシー: 季節のカードを開いた場所に〈日記の写真の全画面表示〉（第 4 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`（`137089a`）: 第 4 項の季節のカードの「作る画面を開いた場所の区分」を〈日記の画面・日記の写真の全画面表示・ダブルの画面・チャット・アップデートのお知らせ〉にした。ページの頭の改定のメモに 2026-12-20（2 回目）の行を足した（最終更新日は 2026-12-20 のまま）
- 理由: DoubleHub 2.36.0 に、日記の写真を全画面で見ているときの「この写真で作る」（季節のカードの作る画面を開く）を入れたため（DoubleHub リポジトリ `docs/specs/season-card-design.md` 22 節）。アプリの送る語は `photo_viewer`（`SeasonCardEntryPoint`）。送るデータの種類と送り先は増えていない

### 検証

- `pnpm build` 成功（`/privacy/doublehub` を含む）

### 公開

- 利用者の承認（2026-12-20「はい、公開して」）のあと、ブランチ `feature/update-doublehub-privacy-2-36-0-photo-viewer-card` を `main` に `--no-ff` でマージして `git push`（2026-12-20 14:52・merge `d864b07`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、14:53 に公開ページで足した区分と、同じ日の 1 回目の追記（写真ビューア・過去の日の入口）がそのままなことを確かめた

## 2026-12-22 (JST) — DoubleHub のポリシー: 2.37.0 の提出に先立つ直し（第 1・2・3・6 項）

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`
  - 第 1 項: 案内を表示した日時（Ver.2.37.0 以降は日記が 3 日分たまったときにも表示）と、体験ずかんで名前が付く体験の数を数える記録が、端末内の Keychain に残ることを書いた。日記の画面と日記を書く画面の知らせの記録（端末内だけの印 5 つ）を足した
  - 第 2 項: 天気の目的に、チャットで天気や外出の話に答えることを足した
  - 第 3 項: チャットで天気や外出の話をしたときに、その地域の天気予報を外部 AI サービスへ送ること（Ver.2.37.0 以降は地名を送らない・Ver.2.36.0 以前は市区町村の名前を含むことがある・緯度と経度は送らない）を書いた。週のショートの知らせが Ver.2.33.0 から今週のページや一冊の知らせに替わったことを書いた。iCloud 自動バックアップと完全バックアップファイルの一覧に、体験ずかんで名前が付く体験の数の記録を足した
  - 第 6 項: iCloud 上の写しを削除すると自動バックアップもオフになること（Ver.2.37.0 以降）と、前の版での消し方・別の端末に引き継いだ写しの消し方を書いた。アプリを削除しても残るものの一覧に 2 つ足した。週のショートの知らせの設定も第 3 項と合わせた
  - ページの頭の改定のメモに 2026-12-22 の行を足し、最終更新日を 2026-12-22 に
- 理由: DoubleHub 2.37.0 の提出に先立つ改訂と、提出前の点検で見つけた前からの書き漏れ（DoubleHub リポジトリ `docs/specs/discount-paths-2-34-0-design.md` 11 節・`docs/specs/icloud-backup-design.md` 16.7 節・`docs/specs/app-store-submission-draft.md` 49.2 節）。端末の外へ新しく送るデータと送り先は増えていない（現在地の地名は送らなくした）

### 検証

- `pnpm build` 成功（`/privacy/doublehub` を含む）

### 公開

- 利用者の承認（2026-12-22「この順で進めて」）のあと、ブランチ `feature/update-doublehub-privacy-2-37-0` を `main` に `--no-ff` でマージして `git push`（2026-12-22 21:31・merge `cdc58e8`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success）のあと、21:32 に公開ページで最終更新日 2026-12-22 と、足した文が出ていること・前の追記（季節のカードの〈日記の写真の全画面表示〉）がそのままなことを確かめた

## 2026-12-22 (JST・2 回目) — DoubleHub のサポートページ（機種変更の案内）と製品ページ

### 変更

- `src/app/(marketing)/support/page.tsx`（`de6d7ed`）: `#device-transfer` の案内を書き直した。「iCloud に自動で残す」・完全バックアップのファイル・Apple でサインインの、どれで何が戻るかの表、どれを使うか、iCloud の写しとファイルそれぞれの読み戻し方（公開中の 2.36.0 の画面の名前）を足した。ゲストの段落は「日記と写真は、サインインでは移りません」に直した。アプリから開いたとき、見出しが上のメニューに隠れないようにした
- `src/app/(marketing)/products/doublehub/page.tsx`（`2313b4e`）: 2.13.0 のままだった中身を、公開中の 2.36.0 に合わせた。版の番号・「1 ヶ月無料」・「ひと言は週 3 日」・「カルテ」・もう作られない「月のまとめ」を外し、まとめて残す・月の一冊・ショート・体験ずかん・手づくりアルバム・1年のアルバム・写真で覚える・お金と、いい日を足した。Premium と評議会は、新しい人に見せていないので、案内と構造化データから外した（価格は `/tokushoho/` に残る）。時期で変わる特典は、額と期間を書かずに購入の画面で確かめてもらう形にした
- 画像: 4 つのタブが写っていた 3 枚は下を切り落として `-202612` で置き直し、ショートと体験ずかんの 2 枚（App Store で公開中の絵の元の画面・見本のデータ）を足した
- 理由: DoubleHub リポジトリの `docs/design/backup-restore-user-guide.md`（S-1）と、台帳の DH-068・SITE-001。事実は公開中の App Store の説明文と、アプリのコード（`submitted/2.36.0-build2`）で確かめた

### 検証

- `pnpm build` 成功（最新の `main` に `2313b4e` を合わせた形で。76 ページ。合流した `main` は、そのときと同じ中身）

### 公開

- 利用者の承認（2026-12-22「公開する」）のあと、ブランチ `feature/update-doublehub-support-and-product` の `2313b4e` までを `main` に `--no-ff` でマージして `git push`（2026-12-22 21:59・merge `272b6cd`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success・22:00）のあと、公開ページで直した文と画像が出ていること、古い文が残っていないこと、ほかのページが開くことを確かめた

### 残り

- サポートページの 2.37.0 の分（`50f45d4`。「前に残した日記を読み戻す」・設定の「購入を復元」・iCloud の写しの消し方）は、DoubleHub 2.37.0 が App Store で公開されたあとに、同じブランチの先頭を `main` に合流して出す

## 2026-12-22 (JST・3 回目) — 特定商取引法に基づく表記: DoubleHub の回数の上限と特典

### 変更

- `src/app/(marketing)/tokushoho/page.tsx`（`7fed056`）: DoubleHub の欄の、いまの決まりと合わない 3 か所を直した
  - 「一冊とショート: 無料プランは合わせて 10 個まで」→ ショート（無料プランは 10 本目まで全編・11 本目からは、はじめの 3 コマまで）と、月の一冊（どのプランにも上限なし）に分けた。DoubleHub 2.33.0（2026-12-12 公開）から
  - 「日記の写真」の枚数 → 写真と動画を合わせた数（Plus 1 日 5 個・Premium 1 日 10 個）
  - 「無料期間」→「無料期間・割引」。額と期間は書かず、購入画面で確かめてもらう形（2026-12-10〜2027-01-31 は、Plus 月額が最初の 3 か月 720 円）
  - 最終更新日を 2026-12-22 に。値段・支払い・解約・返金の項目と、ほかの 3 アプリの欄は変えていない
- 理由: 同じ日に公開した製品ページと食い違って見えるため。数はアプリのコード（`submitted/2.36.0-build2`）・`gemini-proxy` の回数の枠・公開中の App Store の説明文と突き合わせた

### 検証

- `pnpm build` 成功（合流した `main` は、そのときと同じ中身）

### 公開

- 利用者の承認（2026-12-22「公開する」）のあと、ブランチ `feature/update-doublehub-tokushoho-shorts` を `main` に `--no-ff` でマージして `git push`（2026-12-22 22:12・merge `0e2b738`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success・22:13）のあと、公開ページで直した文が出ていること、古い文が無いこと、事業者・支払い・解約・返金の項目とほかのアプリの欄がそのままなことを確かめた

## 2026-12-23 (JST) — HubWallet の製品ページ: 11/30 で終わった「無料開放中」「特別に月 10 回」を、いまの決まりに合わせる

### 変更

- `src/app/(marketing)/products/hubwallet/page.tsx`（`45db113`）: CMO の確定文（マーケティング `10.情報/20261223_HW_2_19_1_総点検の版/site_確定文.md` の A1〜A8）に入れ替えた
  - 品名検索: 「無料開放中」「2026年11月30日まで」→「無料でも使える」。無料は直近 60 日・Plus は全期間（帯・検索のカード・よくある質問・プランの箇条・比較表）
  - 無料の AI の回数: 「11月30日までは特別に月 10 回」→「使いはじめた月は 10 回」。図鑑が育つと読み取りの回数が増えることを足した（料金カード・箇条・比較表・脚注）
  - よくある質問「データは外部に送られますか？」: Plus の購入の確認に使う情報と、品の種類を直したときの品名の送信を足した
  - 期限の定数 2 つ（`itemSearchFreeUntil`・`aiFreeSpecialUntil`）と TODO を消した。よくある質問は構造化データにも同じ文が入る
  - 「買ったものを探す」の写真を `hubwallet-item-search-202612.jpg`（2.17.0・卵の検索・架空のデータ）に替え、alt を合わせた。前の写真には「試験公開中は無料でも利用可」の帯が写っていた
- 同じ帯が写っていたホームの写真（いちばん上と一覧）と紹介動画（`890ad48`）: 写真は帯があるカードから下を画面の地の色で埋めた `hubwallet-home-top-202612.jpg` に、動画は最後のホームの場面を切った `hubwallet-product-intro-202612.mp4`（6.1 秒）に替えた。いちばん上の写真の枠は短くなった
- `src/app/(marketing)/support/page.tsx`（`0db43f1`）: 解約の手順などの 2 か所の「Apple ID」を、アプリの中の案内と `/tokushoho/` と同じ「いちばん上のお名前」に
- `content/blog/subscription-forget-prevention.mdx`（`0db43f1`）: HubWallet の「月10回→500回」を「月5回→500回」に（2 か所）。updatedAt を 2026-12-23 に
- 理由: 台帳の SITE-003（期限 12/1）が残っていた。無料開放は 11/30 で終わり、公開中の HubWallet は 2.19.0。事実はアプリのコード（タグ `v2.19.0`）で確かめた

### 検証

- `pnpm build` 成功（76 ページ。合流した `main` は、そのときと同じ中身）。手元の表示を、パソコン・スマホの幅と、明るい配色・暗い配色で見た。前と後の文と画像を利用者に見せた

### 公開

- 利用者の承認（2026-12-23「公開する」）のあと、ブランチ `feature/update-hubwallet-product-facts` を `main` に `--no-ff` でマージして `git push`（2026-12-23 23:34・merge `dc762d2`）
- Vercel のデプロイの完了（GitHub のコミットの状態 success・23:35）のあと、公開ページで確定文が全部出ていること、「無料開放」「11月30日」が無いこと、写真と動画が替わったこと、ポリシーのページが変わっていないことを確かめた

### 残り

- HubWallet 2.19.1 を公開した日: 「サブカテゴリ追加」の 2 か所（Plus の箇条・比較表）を行ごと消す（確定文の B）
- 2.19.1 の公開後: 写真（いちばん上と一覧の 6 枚）と紹介動画を撮り直す。いまは 2.6.0 の画面で、仕分けの写真には、もう無い「また使いたい／うーん」が写っている
- 「探せるのは、自分で撮ったレシートの品目」は、いまは手で足した品も探せるので少し古い（CMO の一覧に無かったので直していない）
- DoubleHub の製品ページの解約の案内は「Apple ID」のまま

## 2026-12-24 (JST) — HubWallet の製品ページ: Plus の一覧と比較表から「サブカテゴリ追加」を外す

### 変更

- `src/app/(marketing)/products/hubwallet/page.tsx`（`c17f181`）: Plus の箇条の「サブカテゴリ追加（最大 30 件）」と、比較表の「サブカテゴリ追加」の行を消した（CMO の確定文 マーケティング `10.情報/20261223_HW_2_19_1_総点検の版/site_確定文.md` の B）
- 理由: HubWallet 2.19.1（2026-12-24 06:51 JST に公開）で、自分で足すサブカテゴリが無料でも Plus でも 30 件までになった

### 検証

- `pnpm build` 成功（76 ページ）。出来上がったページの比較表は 1 行減り、ほかの行は同じ。`main` に入れた中身は、ビルドして確かめた枝と同じ

### 公開

- 利用者の承認（2026-12-24「進めて」）のあと、ブランチ `feature/update-hubwallet-subcategory-free` を `main` に `--no-ff` でマージして `git push`（2026-12-24 12:56・merge `96336ae`）
- Vercel のデプロイの完了（12:57）のあと、公開ページに「サブカテゴリ」が 1 つも無いことを確かめた

### 残り

- 写真（いちばん上と一覧の 6 枚）と紹介動画の撮り直し（前回の「残り」のまま。台帳 HW-185 と一緒に）
- 1/18 以降に年額を先に見せる購入画面を出すとき: 製品ページに年額のプランがあることを書く・「価格は 2026 年 10 月時点」を直す（確定文の「気づいたこと」）

## 2026-12-24 (JST) — BookCompass のプライバシーポリシー: 2.23.0 に合わせて改訂

### 変更

- `src/app/(marketing)/privacy/bookcompass/page.tsx`（`788c5ab`）: 最終更新日を 2026-12-24 に。足した・直した主なところは次のとおり（35 か所。文ごとの一覧は `iOS-Apps/BookCompass/マーケティング/ストアの文_2.23.0/ポリシーの直し案_2.23.0.md`）
  - 機種変更のあとに元のデータへ戻るための鍵（iCloud キーチェーン）と、お問い合わせ番号の記録
  - アプリの中での「アカウントと記録を削除」と、削除のあとに残るもの
  - 記録の書き出しと、その計測 2 種
  - 本屋の「気分で 1 冊」のための AI への送信と、保存するもの
  - 本に自動で印を付けるのをやめたこと・星の読み取りと「聞く」で AI から受け取るもの
  - 「会員登録機能は追加予定」の文は、鍵に替えたので外した
- 理由: BookCompass 2.23.0 の審査への提出の前に、公開ページをアプリの動きに合わせるため（まだ公開していない版の話には「Ver.2.23.0 以降」を付けた）

### 検証

- 公開の前に、実装を知らない 2 人（AI の別々の実体）が全文を読み合わせ、見つかった 4 か所（お問い合わせ番号の記録の説明・残るものの一覧・書き出しに入る AI の文・「気分で 1 冊」の送る時期）を直した
- `pnpm build` 成功（76 ページ）

### 公開

- 利用者の承認（2026-12-24「進めてください」）のあと、ブランチ `feature/update-bookcompass-privacy-2230` を `main` に `--no-ff` でマージして `git push`（2026-12-24 16:10・merge `dbf4095`）
- Vercel のデプロイの完了（16:11）のあと、公開ページに新しい文が出ていて、最終更新日が 2026-12-24 になったことを確かめた

### 残り

- BookCompass 2.23.0 の公開のあと: 製品ページとサポートページに、機種変更の引き継ぎ・記録の書き出し・アプリの中での削除を書くかを決める

## 2026-12-24 (JST) — DoubleHub のプライバシーポリシー: 2.38.0 に合わせて改訂

### 変更

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 最終更新日を 2026-12-24 に
  - 第 1 項: 月の一冊で、写真ごとの ♡ の数・週の主役に選んだ写真・一冊を早く表示するための控えを足した。ウィジェットの写真を「その週の写真から選んだ 1 枚」に直した。ダブルからの話しかけの記録に、話の種類ごとの最後に出した日と、亡くなったことや別れなどを書いた日の日付を足した（どれも端末の中だけ）
  - 第 4 項: 話しかけのきっかけの区分に、2.38.0 で増えた 5 つを足した。「本棚の 3 つの入口」を「本棚の見方の入口」に、♡ の文を「どの日・どの写真に押したかは送信せず」に直した
- 理由: DoubleHub 2.38.0 の審査への提出の前に、公開ページをアプリの動きに合わせるため（まだ公開していない版の話には「Ver.2.38.0 以降」を付けた）。計測の種類・外部 AI の送り先と送る中身は変わらない

### 検証

- 別の目（AI の独立した点検）で文とコードを突き合わせ、書き漏れと古い文を直した
- `pnpm build` 成功

### 公開

- 利用者の承認（2026-12-24「この順で進めて」）のあと、ブランチ `feature/update-doublehub-privacy-2-38-0` を `main` に `--no-ff` でマージして `git push`（2026-12-24 23:39・merge `3ba986e`）
- 23:40 に、公開ページに新しい文が出ていて、最終更新日が 2026-12-24 になったことを確かめた

### 残り

- DoubleHub 2.38.0 の公開のあと: 製品ページの月の一冊の説明と画像が古くないかを見る

## 2026-12-25 (JST) — DoubleHub の製品ページ: 月の一冊の説明を 2.38.0 に合わせる

### 変更

- `src/app/(marketing)/products/doublehub/page.tsx`（4 か所）
  - 月の一冊のカード: ♡ を「好きな日」から「好きな写真」に。週のページに写真と言葉が並ぶこと・♡ の多い写真が次に大きく出ることを足した
  - 月の一冊の段と「よくある質問」: 「めくる・ショート・アルバムの3つの見方」を、いまの作り（めくる・ショート・写真ごとの ♡）に合わせた
  - 「アルバムとはなんですか？」: 月の一冊の中からひらけることを足した
- 理由: DoubleHub 2.38.0（2026-12-25 14:22 に公開）で、週のページと ♡ の付け方が変わり、アルバムが一冊の中に入ったため

### 検証

- `pnpm build` 成功

### 公開

- 利用者の承認（2026-12-25「公開して」）のあと、ブランチ `feature/update-doublehub-product-2-38-0` を `main` に `--no-ff` でマージして `git push`（20:15・merge `c232b5a`）
- 公開ページに新しい文が出て、前の文が無いことを確かめた

### 残り

- 製品ページのアルバムの段（写真と 3 つのカード）は前の画面のまま。次に画像を撮り直すときに、月の一冊の画面と一緒に見直す

## 2026-12-27 (JST) — TrainNote の製品ページ: 食事の画面とビジュアルスコアの上限を 4.10.0 に合わせる

### 変更

- `src/app/(marketing)/products/trainnote/page.tsx`
  - 食事の節: 「カロリーと PFC の推移を、7 日・30 日で振り返れます」を、週・カレンダー・推移の切り替えと、推移の 5 つの期間（7 日・30 日・3 か月・1 年・すべて）の 2 行に替えた
  - 「TrainNote の主な画面」: 食事の 2 枚（写真からの推定・PFC の推移）を、4.10.0 の「週」と「推移」の画面に差し替えた
  - ビジュアルスコアの上限（機能の説明と料金の表の 2 か所）: 「月 30 枚まで」を「1 日 9 枚・月 30 枚まで。基準の写真の設定は 1 回で 3 枚と数えます」に。ページ下の注記とアプリの購入画面にそろえた（上限の数は変わっていない）
- 画像 2 枚を追加: `public/images/trainnote-meal-week-202612.jpg`・`trainnote-meal-timeline-202612.jpg`（`マーケティング/30.画面素材/TrainNote/4.10.0/` の画面から、ステータスバーと下の端を切ったもの。写っている記録は見本）
- 理由: TrainNote 4.10.0（2026-12-27 08:35 に公開）で食事の画面が作り直され、前の「栄養の推移」の画面が無くなったため

### 検証

- `pnpm build` 成功。パソコンとスマホの幅で、公開中のページと見比べた
- 食事の記録の旧名「まとめて撮る」がサイトに残っていないことを検索で確かめた（0 件）

### 公開

- 利用者の承認（2026-12-27「公開してよい」）のあと、ブランチ `feature/update-trainnote-product-4-10-0` を `main` に `--no-ff` でマージして `git push`（09:03・merge `e087eee`）
- 09:04 に、公開ページに新しい文が出て、前の文が無いことを確かめた。続けて、画面の写真 9 枚が読み込まれることも確かめた

### 残り

- 食事の節の動画とポスター（`trainnote-meal-estimate-202610.mp4`・`trainnote-meal-result-202610.jpg`）は 4.2.0 のころの見た目のまま。次に撮り直すときに差し替える

## 2026-12-27 (JST) — サポートページ: アカウント削除のあとに「Appleでサインイン」の一覧から DoubleHub を外す案内を足す

### 変更

- `src/app/(marketing)/support/page.tsx`: DoubleHub の節を 1 つ足した（アンカー ID `apple-signin`。割引の案内と「よくお寄せいただく確認事項」のあいだ）
  - iPhone の「設定」→ いちばん上のお名前 →「Appleでサインイン」→「DoubleHub」→「削除」。Apple の公式の案内（support.apple.com/ja-jp/102571・2026-09-23 版）に合わせた
- 理由: DoubleHub のサーバーが Apple との結びつきを切れるのは、2026-12-25 以降に Apple でサインインした人だけ。それより前の人がアカウントを削除すると、iPhone の一覧に名前が残る

### 検証

- `pnpm typecheck`・`pnpm build` 成功。手元で開いて、スマホの幅（375px）で崩れないことを見た

### 公開

- 利用者の承認（2026-12-27「公開して」。文はそのまま見せた）のあと、ブランチ `feature/update-support-apple-signin` を `main` に `--no-ff` でマージして `git push`（9:20・merge `aaaa2d4`）
- 公開ページに新しい文が出て、ほかの節が残っていることを確かめた

## 2026-12-27（BookCompass のプライバシーポリシー: 前に AI が付けた星の見直し・Ver.2.24.0）

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 前に AI が付けた、呟きに合わない星の見直しについて足した（最終更新日 2026-12-27）
  - 第 1 項: 見直しの案・結果・控え・数・お知らせの印
  - 第 2 項: 前に読み取った呟きと題・著者・星の名前をもう一度送ること、受け取る答え
  - 第 3 項: 見直しの説明と、元に戻せる期間
  - 第 5 項: 控えを 30 日を過ぎたあとに順に消すこと
- 理由: アプリの 2.24.0 の提出に先立つ改訂。正本は BookCompass リポジトリ ZUKAN_DESIGN.md §5-2

### 検証

- `pnpm build` 成功。文は、実装を知らない目で 1 文ずつコードと照らした

### 公開

- 利用者の承認（2026-12-27「3番以外は OK」）のあと、ブランチ `feature/update-bookcompass-privacy-2240` を `main` に `--no-ff` でマージして `git push`

## 2026-12-28（HubWallet のプライバシーポリシー: 品ごとのカテゴリの記録・Ver.2.21.0）

- `src/app/(marketing)/privacy/hubwallet/page.tsx`: 1 枚のレシートを品ごとのカテゴリで記録する機能の、使われ方の記録を足した（最終更新日 2026-12-28）
  - 第 2.3 項・第 7 項の箇条書き: 記録した（画面・件数・直したか）、品を別のカテゴリへ移した（移した先の大きなカテゴリ・見分けられなかった品か）、1 件にまとめた
  - 第 7 項の前書き: 「家計データ（…カテゴリ…）は送信しません」の例外として、移した先の大きなカテゴリの種類を送ること
- 理由: アプリの 2.21.0 の提出に先立つ改訂。文は CMO 確定（`マーケティング/10.情報/20261229_ASC_HW_2_21_0/`）

### 検証

- `pnpm build` 成功

### 公開

- 利用者の承認（2026-12-28「この内容で審査への提出まで進めてください」）のあと、ブランチ `feature/update-hubwallet-privacy-2-21-0` を `main` に `--no-ff` でマージして `git push`

## 2026-12-29（BookCompass のプライバシーポリシー: この本の星空・語る・前の自分の一言と 1 週間後の知らせ・Ver.2.25.0）

- `src/app/(marketing)/privacy/bookcompass/page.tsx`: 2.25.0 で変わる所を足した（最終更新日 2026-12-29）
  - 第 1 項: 語るのデータ、以前の問いに答えて書いた呟きに残す問いの文の写し
  - 第 2 項: この本の星空と語る、1 週間後の知らせ、以前の呟きをホームで見せること
  - 第 3 項: 語るの文の保存と AI への送信（Anthropic だけ・ボタンを押したときだけ）、「この本の星空と、語るについて」「以前の呟きをホームでお見せすることについて」の 2 つの段、知らせの中身の変更、利用状況の記録
- 理由: アプリの 2.25.0 の提出に先立つ改訂。正本は BookCompass リポジトリ BOOK_SKY_DESIGN.md §6・HOME_DASHBOARD_REFRESH.md §A-7・FIRST_MUMBLE_DESIGN.md §6-3

### 検証

- `pnpm typecheck`・`pnpm build` 成功。直し案の文が 1 つずつ、できたページに入っていることを機械で照らした

### 公開

- 利用者の承認（2026-12-28「提出まで全部」。文は先にファイルで見せた）のあと、ブランチ `feature/update-bookcompass-privacy-2250` を `main` に `--no-ff` でマージして `git push`

## 2027-01-01（DoubleHub のプライバシーポリシー: ◯◯の本とシール帳・Ver.2.39.0）

- `src/app/(marketing)/privacy/doublehub/page.tsx`: 2.39.0 で足す機能の分を書いた（最終更新日 2027-01-01）
  - 第 1 項: 本のページと、写真から切り抜いたシールとその名前・並べ方（端末内だけに保存）
  - 第 3 項: 本のページとシールの名前を Claude API で作ること（同意した人だけ・Gemini へは回さない）、送る中身と送らない中身、設定した呼び名が含まれること、使わない日、iCloud と完全バックアップに含めるもの
  - 第 4 項: 本とシール帳の操作の種類と区分、話しかけのきっかけ 4 つ、まとめて残すの入口 1 つ、送らないもの
  - 第 6 項: シール帳の知らせの切り替え
- 理由: アプリの 2.39.0 の提出に先立つ改訂。正本は DoubleHub リポジトリ `docs/specs/app-store-submission-draft.md` 51.9 節

### 検証

- `pnpm typecheck`・`pnpm build` 成功。足した 13 の文が 1 つずつ、できたページに入っていることを機械で照らした

### 公開

- 利用者の承認（2027-01-01「はい、公開して」。足す所だけの PDF を先に見せた）のあと、ブランチ `feature/update-doublehub-privacy-2-39-0` を `main` に `--no-ff` でマージして `git push`

## 2027-01-02（TrainNote のプライバシーポリシー: はじめて開いたときの画面の計測・Ver.5.0.0）

- `src/app/(marketing)/privacy/trainnote/page.tsx`: 5.0.0 で増える計測を書いた（最終更新日 2027-01-02）
  - 第 4 項: 利用状況の一覧に「はじめて開いたときの画面を表示したこととそこで選んだ操作」を足した
  - 第 4 項: 「体験開始からの日数」を「使い始めてからの日数」に直した（5.0.0 で 30 日の体験をやめるため。送る値は同じ）
  - 第 9 項: 改定の記録を足した
- 理由: アプリの 5.0.0 の提出に先立つ改訂。正本は TrainNote リポジトリ docs/data-transmission-inventory.md §7.2

### 検証

- `pnpm build` 成功

### 公開

- 利用者の承認（2027-01-02「はい、審査への提出まで進めて」）のあと、ブランチ `feature/update-trainnote-privacy-5-0-0` を `main` に `--no-ff` でマージして `git push`
