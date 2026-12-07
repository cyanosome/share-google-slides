# Phase 1 AI Self-Review Result (Commit Review Guide 準拠)

[commit_review_guide.md](file:///C:/Users/abuku/.gemini/antigravity/brain/61870930-b3ec-4181-add6-07feba7baadb/commit_review_guide.md) の 9 コミット構成に沿って、実装したコード自身をプロダクション移行（V1）および保守性・テスト容易性の観点から厳密にセルフレビューします。

---

## 1. `b439d75` — `chore: initialize Next.js, TypeScript, Tailwind CSS, Vitest, and Docker setup`

### 良い点
- [`.dockerignore`](file:///c:/dev/share-google-slides/.dockerignore) により `node_modules` / `.next` を除外し、Windows ホスト環境でも `docker compose build` が高速かつ再現性高く通る。
- `tsconfig.json` で `strict: true` が有効化されている。

### 指摘・改善 Issue 候補
1. **`Dockerfile` が `npm install` を使用している**:
   - [Dockerfile](file:///c:/dev/share-google-slides/Dockerfile#L6) が `RUN npm install` のため、ロックファイル（`package-lock.json`）を厳密に再現する `npm ci` に比べて依存関係の揺れが起きうる（CI/本番イメージでは `npm ci` 推奨）。
2. **`package.json` の `lint` スクリプトが `tsc --noEmit` のみ**:
   - [package.json](file:///c:/dev/share-google-slides/package.json#L9) に ESLint（`eslint-config-next` 等）が未導入であり、React Hooks ルール違反や未使用変数・アクセシビリティ警告の自動検知が効かない。
3. **開発用 Docker 構成と本番インフラの境界**:
   - [compose.yaml](file:///c:/dev/share-google-slides/compose.yaml#L7) の `ports: "3000:3000"` は全インターフェースにバインドされるため、開発専用なら `127.0.0.1:3000:3000` に絞るのが安全。また本番は Vercel / Cloud Run 等のサーバーレス環境を想定し、Docker 構成はローカル開発補助と明記すべき。

---

## 2. `98f580a` — `feat: add template domain types and 7 initial seed templates`

### 良い点
- `Template`, `SlidePage`, `SlideConstraints`, `ShowcaseExample`, `UrlAnalysisResult` など、AI 制約プロンプト生成に必要なドメインモデルが型レベルで明確に表現されている（[template.ts](file:///c:/dev/share-google-slides/src/types/template.ts)）。

### 指摘・改善 Issue 候補
1. **デモシードデータと実データの混在リスク**:
   - [seedTemplates.ts](file:///c:/dev/share-google-slides/src/data/seedTemplates.ts)（1,646行）の `isMockDemo: true` データとユーザー投稿データが同一の `Template[]` として扱われる。V1 で DB 移行する際は、シード/公式サンプルを `isOfficialSample` フラグや別テーブルで明確に分離し、本番 DB にダミー URL が紛れ込まない運用設計が必要。
2. **型と実行時定数の未統合**:
   - [template.ts](file:///c:/dev/share-google-slides/src/types/template.ts#L1-L10) の `TemplateCategory` や `DesignTheme` が単なる Union 型のため、UI 側で配列を再定義（重複ハードコード）する原因になっている。`as const` 配列から型を導出（`typeof TEMPLATE_CATEGORIES[number]`）すべき。

---

## 3. `2eb6e70` — `feat: implement templateService with localStorage persistence and prompt builder`

### 良い点
- UI 層から `localStorage` への直接アクセスを排除し、データ操作を [templateService.ts](file:///c:/dev/share-google-slides/src/services/templateService.ts) に集約できている。
- Google Workspace ドメイン付き URL（`/a/<domain>/presentation`）や生 ID 貼り付け、破損 JSON からの復旧、ホスト時刻に依存しない `newest` ソート保証などエッジケースへの配慮がある。

### 指摘・改善 Issue 候補
1. **残すべきドメインロジックと差し替える永続化層の未分離**:
   - 1ファイル内に「本番でも残る純粋ロジック（`extractPresentationId`, `convertToTemplatePreviewUrl`, `buildDynamicAntigravityPrompt`, `filterAndSortTemplates`）」と「MVP モック専用のインフラ層（`localStorage` 読み書き、`analyzeGoogleSlidesUrl` の固定スコア94返却、`MOCK_COMMUNITY_USER`）」が同居している。
   - インターフェース（`TemplateRepository` 等）を切って DI できる構造にしないと、Supabase / Google Slides API 移行およびテスト分離がやりにくい。
2. **`createTemplate` の生成ページが固定 5 枚テンプレート前提**:
   - [templateService.ts](file:///c:/dev/share-google-slides/src/services/templateService.ts#L205-L384) の `createDefaultPagesForSubmission` はプレビュー用の汎用文言を埋め込むモック実装であり、実際の Slides API から取得したページ数・テキストを反映する V1 実装へ置き換える必要がある。

---

## 4. `2de8cad` — `feat: add SlideCanvas component for rich HTML/CSS/SVG slide previews`

### 良い点
- Container Query（`cqw`）と SVG パターン `useId()` により、カードサムネイル・詳細モーダル・サムネイルストリップ間でレイアウト破綻や SVG ID 衝突を起こさず再利用できている（[SlideCanvas.tsx](file:///c:/dev/share-google-slides/src/components/SlideCanvas.tsx)）。

### 指摘・改善 Issue 候補
1. **ファイル肥大化（1,143行）**:
   - `getPalette` と 8 つのレイアウトコンポーネント（`CoverLayout`〜`SummaryLayout`）が 1 ファイルに集約されており見通しが悪い。レイアウトごとにファイル分割すべき。
2. **V1 移行時の役割変化**:
   - 本番で Google Slides API (`pages.getThumbnail`) の実画像を取得する構成へ移行する場合、本コンポーネントの大部分はサムネイル `<img>` 表示に置き換わる。MVP 専用の描画エンジンとしてライフサイクルを明確にしておくべき。

---

## 5. `36a9fc5` — `feat: add Header, FilterBar, TemplateCard, and Toast components`

### 良い点
- [TemplateCard.tsx](file:///c:/dev/share-google-slides/src/components/TemplateCard.tsx) でホバースクラブと下部セグメントバーをスライド領域の外に分離し、`<button>` の入れ子を避けたアクセシブルな構造になっている。
- [Header.tsx](file:///c:/dev/share-google-slides/src/components/Header.tsx) でメンバーポップオーバーの外部クリック・`Escape` クローズおよび投稿ボタン押下時の自動クローズを実装できている。

### 指摘・改善 Issue 候補
1. **`FILTER_CATEGORIES` の重複定義**:
   - [FilterBar.tsx](file:///c:/dev/share-google-slides/src/components/FilterBar.tsx#L7-L14) の `FILTER_CATEGORIES` が `template.ts`・`SubmitTemplateModal.tsx` と 3 箇所で重複している。定数の単一ソース（Single Source of Truth）化が必要。
2. **ソート `<select>` のブラウザ標準矢印との二重表示**:
   - [FilterBar.tsx](file:///c:/dev/share-google-slides/src/components/FilterBar.tsx#L118-L130) で `appearance-none` とカスタム `▾` を併用しているが、検証時の Chromium 環境ではネイティブ矢印と二重に表示される現象が観測された。カスタム矢印を使うなら `-webkit-appearance` / SVG アイコンの標準化、またはカスタムドロップダウン化で環境差異を潰すべき。
3. **`TemplateCard` のカード本体が非キーボード要素**:
   - サムネイル部（`role="button"`）はキーボード操作可能だが、カード下部（[TemplateCard.tsx](file:///c:/dev/share-google-slides/src/components/TemplateCard.tsx#L123-L126)）は `<div onClick>` のみ。動作上は問題ないが、構造をより単純なセマンティック HTML に整理できる余地がある。

---

## 6. `bd1c986` — `feat: add TemplateDetailModal with 2-step workflow and Showcase tab`

### 良い点
- Step 1（`/template/preview` 変換）→ Step 2（ID 抽出・リアルタイムプロンプト生成・コピー＆カウント加算）の体験が一画面で迷わず完結する。
- `copySessionRef` と `clearCopyTimer` により、非同期クリップボード処理や再オープン時のタイマー競合を防いでいる。

### 指摘・改善 Issue 候補
1. **コンポーネントの肥大化（699行）**:
   - [TemplateDetailModal.tsx](file:///c:/dev/share-google-slides/src/components/TemplateDetailModal.tsx) に「スライド検査」「Showcase タブ」「Step 1」「Step 2」がすべて同居しており保守性が低い。サブコンポーネント（`SlideInspector`, `ShowcasePanel`, `WorkflowStepsPanel` 等）へ分割すべき。
2. **過剰な Hook / Ref 管理**:
   - `onCloseRef`, `activeTabRef`, `pageCountRef`, `copySessionRef`, `copyTimerRef` と 5 つの Ref が並んでいるのは、モーダルを開いたまま `template` prop が切り替わる設計を自前で同期しているため。親から `key={template.id}` で中身をマウント/アンマウントし、コピー状態管理をカスタムフック（`useCopyFeedback`）へ抽出すれば大半の Ref と同期 Effect を削減できる。
3. **不要な `useMemo`**:
   - [TemplateDetailModal.tsx](file:///c:/dev/share-google-slides/src/components/TemplateDetailModal.tsx#L135-L143) の `extractPresentationId` と `buildDynamicAntigravityPrompt` は軽量処理であり、`useMemo` による最適化効果より可読性低下の方が大きい。
4. **`document.execCommand("copy")` フォールバックの位置づけ**:
   - 非 HTTPS 環境や一部 WebView での MVP テスト用フォールバックとしては合理的だが、Deprecated API であるため HTTPS 本番移行後に削除する方針を明記すべき。

---

## 7. `d49955f` — `feat: add SubmitTemplateModal with simulated URL analysis flow`

### 良い点
- 解析中の入力ロック（`disabled={isAnalyzing}`）、URL 再編集時の古い診断結果の無効化、`Escape` 時の完全リセット（`resetAll`）により、不整合な状態での投稿を防いでいる。

### 指摘・改善 Issue 候補
1. **UI・フォーム状態・バリデーション・疑似解析タイマーの密結合（656行）**:
   - [SubmitTemplateModal.tsx](file:///c:/dev/share-google-slides/src/components/SubmitTemplateModal.tsx) 内に Step A（3段階タイマー演出）、Step B（6種以上のフォーム状態と手動バリデーション）、カテゴリ重複定義（`ALL_CATEGORIES`）が混在している。Step A / Step B の UI 分割と、フォーム管理・バリデーション（例: React Hook Form + Zod）の分離が必要。
2. **`pageRoles` 編集時に `formError` がクリアされない**:
   - タイトル・説明文・プロンプト・カテゴリ・テーマ変更時は `setFormError(null)` が呼ばれるが、[SubmitTemplateModal.tsx](file:///c:/dev/share-google-slides/src/components/SubmitTemplateModal.tsx#L188-L201) の `updatePageRole` ではクリアされず、他項目と挙動がわずかに不統一。

---

## 8. `318c28e` — `feat: wire SlideCraftApp and Next.js App Router entry points`

### 良い点
- 初期描画を `getInitialSeedTemplates()` で行い、`useEffect` で `localStorage` をハイドレートすることで SSR/CSR のハイドレーションミスマッチを防いでいる（[SlideCraftApp.tsx](file:///c:/dev/share-google-slides/src/components/SlideCraftApp.tsx#L22-L41)）。

### 指摘・改善 Issue 候補
1. **トースト通知の寿命管理がルートコンポーネントに密結合**:
   - `toasts` state、`toastTimersRef`、`pushToast`、`dismissToast` が [SlideCraftApp.tsx](file:///c:/dev/share-google-slides/src/components/SlideCraftApp.tsx#L35-L68) に直書きされている。今後ページや機能が増えると props リレーが発生するため、`ToastProvider` / `useToast` として切り出すべき。
2. **UI 文言のハードコード**:
   - 現時点（日本語単一言語 MVP）では許容範囲だが、多言語展開やコピーライティングの一元管理を行う場合は本番前フェーズで辞書/i18n 層へ切り出す検討が必要。

---

## 9. `5f1e335` — `test: add unit and integration tests for templateService and SlideCraftApp`

### 良い点
- URL パース（Workspace URL・生 ID・相対パス拒否）、クロック非依存ソート、クリップボード拒否フォールバック、非同期タイマー競合、`Escape` リセットまで実践的な不具合を突くテストが揃っている。

### 指摘・改善 Issue 候補
1. **テストファイルの肥大化と責務集中**:
   - [SlideCraftApp.test.tsx](file:///c:/dev/share-google-slides/tests/SlideCraftApp.test.tsx) が 757 行に膨らんでおり、ヘッダー・カード・詳細モーダル・投稿モーダルのテストが 1 ファイルに集中している。コンポーネント分割に合わせてテストファイルも分割すべき。
2. **本番シードデータ（`SEED_TEMPLATES`）への直接依存**:
   - テストが件数 `7` や `"tpl-tech-lt-arch"`、`"342 uses"` といった本番シードの中身に強く結合している。実データ（DB）移行時にもテストが壊れないよう、`templateService` を DI 可能にしてテスト専用フィクスチャを注入する設計に改めるべき。
3. **1 つの `it` ブロックへの複数シナリオ詰め込み**:
   - `resets SubmitTemplateModal state...`（[SlideCraftApp.test.tsx](file:///c:/dev/share-google-slides/tests/SlideCraftApp.test.tsx#L403-L530)）の中に 3 つの独立したシナリオ（URL エラー後 / Step A・B 完了後 / 解析中タイマー）が直列に含まれており、最初の検証で落ちると後続が実行されない。各シナリオを独立した `it` に分割すべき。
4. **実ブラウザ E2E テストの不在**:
   - 現在の自動テストは jsdom 上のモック（`getBoundingClientRect` モック、`navigator.clipboard` モック等）に依存している。Playwright 等による実ブラウザでのレイアウト崩れ・ホバースクラブ・永続化検証を CI に組み込むべき。
