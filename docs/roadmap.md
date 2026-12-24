# 開発ロードマップ — Phase 1 完了実績

> 本ドキュメントは **Phase 1（MVP モック構築・ローカル検証）** で実際に完了した内容のみを記録しています。

---

## Phase 1: MVP モックの設計・実装・セルフレビュー

**目的**: 外部 DB（Supabase 等）や Google Cloud 認証を接続する前に、Google AI Community 向けのテンプレート共有体験（視覚的ブラウジング・2 ステップワークフロー・投稿シミュレーション）が実用的に機能するかをローカル環境で検証する。

### 完了済みマイルストーン（Git 履歴ベース）

1. **プロジェクト基盤・コンテナ開発環境の構築**（`b439d75`）
   - Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS v4 + `lucide-react` + Vitest (jsdom) の初期構成を構築。
   - `Dockerfile` / `compose.yaml` / `.dockerignore` を整備し、ホスト環境に Node.js が無い状態でも `docker compose build` / `docker compose up` で開発サーバーが起動できる環境を確立。

2. **ドメイン型定義と初期シードデータ 7 件の実装**（`98f580a`）
   - [template.ts](file:///c:/dev/share-google-slides/src/types/template.ts) に `Template`, `SlidePage`, `SlideConstraints`, `ShowcaseExample`, `UrlAnalysisResult`, `CreateTemplateInput` 等を定義。
   - [seedTemplates.ts](file:///c:/dev/share-google-slides/src/data/seedTemplates.ts) に全 5 カテゴリ（`LT・登壇`, `技術解説`, `プロダクトピッチ`, `勉強会`, `ダークモード`）を網羅する 7 種類のテンプレート・各 5 ページ構成・Antigravity 生成作例（Showcase）を実装。

3. **サービス層と `localStorage` 永続化の分離**（`2eb6e70`）
   - [templateService.ts](file:///c:/dev/share-google-slides/src/services/templateService.ts) にデータ操作・永続化を集約（UI コンポーネントからの直接的な `localStorage` 呼び出しを排除）。
   - Google Slides URL / Workspace URL / 生 ID からの `Presentation ID` 自動抽出（`/\/d\/([a-zA-Z0-9-_]+)/`）、`/template/preview` URL 変換、動的プロンプト生成 `buildDynamicAntigravityPrompt`、投稿時の擬似 URL 構造解析 `analyzeGoogleSlidesUrl` を実装。

4. **高精細 HTML/CSS/SVG スライドプレビュー描画エンジン**（`2de8cad`）
   - [SlideCanvas.tsx](file:///c:/dev/share-google-slides/src/components/SlideCanvas.tsx) を実装し、7 つのビジュアルスタイル × 8 種類のレイアウト（`cover`, `agenda`, `diagram`, `comparison`, `metrics`, `code`, `timeline`, `summary`）を Container Query（`cqw`）ベースで描画。

5. **ギャラリー UI・ホバースクラブ・検索/フィルタ**（`36a9fc5`）
   - [Header.tsx](file:///c:/dev/share-google-slides/src/components/Header.tsx), [FilterBar.tsx](file:///c:/dev/share-google-slides/src/components/FilterBar.tsx), [TemplateCard.tsx](file:///c:/dev/share-google-slides/src/components/TemplateCard.tsx), [Toast.tsx](file:///c:/dev/share-google-slides/src/components/Toast.tsx) を実装。
   - カード `aspect-video` 領域でのマウス X 座標連動スクラブプレビュー、下部セグメントバーでのページピン留め、リアルタイム検索・カテゴリ絞り込み・ソートを実装。

6. **テンプレート詳細モーダル & 2 ステップワークフロー**（`bd1c986`）
   - [TemplateDetailModal.tsx](file:///c:/dev/share-google-slides/src/components/TemplateDetailModal.tsx) に大型プレビュー・AI 役割/制約カード・サムネイルストリップ・`Antigravity 生成作例 (Showcase)` タブを実装。
   - Step 1（`/template/preview` オープン）および Step 2（動的プロンプトビルダー・1 クリックコピー・使用回数 `+1`）を実装。

7. **テンプレート投稿モーダル（擬似解析フロー）**（`d49955f`）
   - [SubmitTemplateModal.tsx](file:///c:/dev/share-google-slides/src/components/SubmitTemplateModal.tsx) に Step A（1.2 秒の 3 段階ローディング演出付き URL 構造解析）および Step B（メタデータ・ページ役割・基本プロンプト編集＆即時公開）を実装。

8. **アプリケーション統合・自動テスト・Phase 1 レビュー完了**（`318c28e`, `5f1e335`, `f1da20e`）
   - [SlideCraftApp.tsx](file:///c:/dev/share-google-slides/src/components/SlideCraftApp.tsx) および App Router エントリを統合。
   - [templateService.test.ts](file:///c:/dev/share-google-slides/tests/templateService.test.ts)（15 件）と [SlideCraftApp.test.tsx](file:///c:/dev/share-google-slides/tests/SlideCraftApp.test.tsx)（11 件）の計 26 テスト、`tsc --noEmit`、`next build` がすべてパス。
   - Phase 1 のコードレビュー結果（[phase1-review-result.md](file:///c:/dev/share-google-slides/docs/phase1-review-result.md), [phase1-AI-review-result.md](file:///c:/dev/share-google-slides/docs/phase1-AI-review-result.md)）を作成。
