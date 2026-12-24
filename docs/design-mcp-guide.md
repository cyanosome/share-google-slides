# Google Design MCP & Inspector 導入ガイド

本プロジェクトの Frontend / UX 改善を MCP（Model Context Protocol）経由で支援するため、Google 公式の **Design MCP**（`https://design.googleapis.com/mcp`）と **MCP Inspector** を Docker ベースで利用できるよう構成しています。

---

## 1. Antigravity への接続設定

グローバル MCP 設定ファイル（`C:\Users\abuku\.gemini\config\mcp_config.json`）に以下を登録済みです：

```json
{
  "mcpServers": {
    "google-design": {
      "url": "https://design.googleapis.com/mcp"
    }
  }
}
```

### 利用可能な主なツール（Frontend / UX 改善用）
- `generate_color_scheme`: キーカラーから Material Design ベースのカラーパレットを生成
- `search_icons` / `icons_instructions`: UI に適した Material Symbols / Icons の検索と利用ガイド取得
- `search_fonts` / `describe_font`: タイポグラフィ選定のための Google Fonts 検索・詳細取得

---

## 2. Docker 経由での MCP Inspector 起動

[compose.yaml](file:///c:/dev/share-google-slides/compose.yaml) に `inspector` プロファイルを追加しているため、ホスト環境に Node.js をインストールせずに MCP Inspector UI を起動できます。

```powershell
docker compose --profile inspector up mcp-inspector
```

- 起動後、ログに表示される URL（通常 `http://127.0.0.1:6274` 付近・認証トークン付き URL）をブラウザで開くと、`https://design.googleapis.com/mcp` のツール一覧・引数テスト・レスポンス確認が行えます。
- 通常のアプリ開発起動（`docker compose up`）には影響しません。
- 終了する場合は `Ctrl+C` 後、必要に応じて `docker compose --profile inspector down` を実行してください。

参考: [Google Design MCP Inspector Guide](https://developers.google.com/design-mcp/inspector_guide)
