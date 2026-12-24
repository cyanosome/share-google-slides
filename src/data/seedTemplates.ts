import { Template } from "@/types/template";

export const SEED_TEMPLATES: Template[] = [
  {
    id: "tpl-tech-lt-arch",
    title: "Tech LT & アーキテクチャ解説",
    description:
      "技術カンファレンスや社内LTに最適化した15分登壇向けテンプレート。システム構成図とBefore/After比較のプレースホルダーが厳密に定義されており、図解と要点を崩さず自動生成できます。",
    author: {
      name: "高橋 健司",
      handle: "@kenji_arch",
      role: "Cloud Architect / GDE",
      avatarInitials: "KT",
      avatarBg: "bg-zinc-900 text-white",
    },
    categories: ["LT・登壇", "技術解説"],
    theme: "テック",
    visualStyle: "tech-blueprint",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/edit?usp=sharing",
    presentationId: "1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g",
    isMockDemo: false,
    antigravityScore: 98,
    slideCount: 5,
    copyCount: 342,
    likeCount: 89,
    createdAt: "2026-11-18T10:30:00Z",
    tags: ["アーキテクチャ", "Cloud", "LT", "システム図解", "技術登壇"],
    pages: [
      {
        id: "tech-lt-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Title",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "発表タイトルは26文字以内・2行まで。サブタイトルは技術スタックを簡潔に並べ、登壇者メタデータを下部に配置する。",
        constraints: {
          maxTitleChars: 26,
          maxBodyChars: 48,
          note: "背景グリッドに重ならないよう左寄せ固定",
        },
        previewData: {
          kicker: "SYSTEM ARCHITECTURE // TECH LT",
          title: "Next-Gen RAG Architecture",
          subtitle: "低遅延ベクトル検索とエージェント協調の設計パターン",
          footer: "Kenji Takahashi • @kenji_arch • 15 min Session",
        },
      },
      {
        id: "tech-lt-p2",
        pageNumber: 2,
        roleLabel: "P2: Agenda (3 items)",
        shortLabel: "Agenda",
        layoutType: "agenda",
        aiInstruction:
          "アジェンダは必ず3項目に絞り、各項目に時間配分タグと15文字以内の補足説明を付与する。",
        constraints: {
          maxTitleChars: 22,
          maxBodyChars: 36,
          maxItems: 3,
          note: "3行固定レイアウト・追加行の挿入禁止",
        },
        previewData: {
          kicker: "01 // SESSION OUTLINE",
          title: "本日のアジェンダ",
          agendaItems: [
            {
              num: "01",
              title: "従来パイプラインのボトルネック",
              detail: "直列推論によるレイテンシ増大とコンテキスト欠落",
              duration: "3 min",
            },
            {
              num: "02",
              title: "イベント駆動 Agent Orchestrator",
              detail: "並列Tool実行とHybrid Searchの統合構成",
              duration: "7 min",
            },
            {
              num: "03",
              title: "本番運用メトリクスと学び",
              detail: "p95遅延 74%削減までのチューニング記録",
              duration: "5 min",
            },
          ],
        },
      },
      {
        id: "tech-lt-p3",
        pageNumber: 3,
        roleLabel: "P3: System Architecture Diagram",
        shortLabel: "Diagram",
        layoutType: "diagram",
        aiInstruction:
          "4ノード（Client → Gateway → Orchestrator → Data Store）のテキストのみを書き換える。矢印やノード図形の座標は移動しない。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 32,
          maxItems: 4,
          note: "4ブロック図のテキスト差し替えのみ許可",
        },
        previewData: {
          kicker: "02 // ARCHITECTURE TOPOLOGY",
          title: "全体システム構成とデータフロー",
          diagramNodes: [
            { label: "Client App", sub: "Next.js Edge UI", latency: "8ms" },
            { label: "API Gateway", sub: "Auth & Rate Limit", latency: "12ms" },
            { label: "Agent Core", sub: "Gemini 2.5 Flash", latency: "110ms" },
            { label: "Vector + SQL", sub: "Hybrid Retrieval", latency: "24ms" },
          ],
          footer: "End-to-End p95 Latency: 154ms (Streaming First Token: 95ms)",
        },
      },
      {
        id: "tech-lt-p4",
        pageNumber: 4,
        roleLabel: "P4: Before & After Comparison",
        shortLabel: "Compare",
        layoutType: "comparison",
        aiInstruction:
          "左カラムに課題（Legacy）、右カラムに解決策（New）を3点ずつ並列配置する。左右の文字量を揃えること。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "左右各3箇条書き・1行あたり34文字上限",
        },
        previewData: {
          kicker: "03 // TRADE-OFF ANALYSIS",
          title: "刷新前後のアーキテクチャ比較",
          columns: [
            {
              heading: "Legacy Pipeline",
              tag: "BEFORE",
              accent: "muted",
              points: [
                "単一LLMコールに全コンテキストを投入",
                "p95 レイテンシ 2.4秒でUXが低下",
                "プロンプト肥大化によりコストが2.8倍",
              ],
            },
            {
              heading: "Router + Hybrid RAG",
              tag: "AFTER",
              accent: "primary",
              points: [
                "軽量ルーターで検索要否を事前判定",
                "並列フェッチで p95 380ms を達成",
                "キャッシュ併用で推論コスト 62% 削減",
              ],
            },
          ],
        },
      },
      {
        id: "tech-lt-p5",
        pageNumber: 5,
        roleLabel: "P5: Summary & Next Steps",
        shortLabel: "Summary",
        layoutType: "summary",
        aiInstruction:
          "持ち帰りポイント（Key Takeaways）を3点と、末尾に参照リンク/リポジトリ案内を簡潔に記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "CTAフッターテキストを1行で維持",
        },
        previewData: {
          kicker: "04 // KEY TAKEAWAYS",
          title: "まとめとネクストステップ",
          bullets: [
            "検索精度のボトルネックはモデルよりチャンキング設計にある",
            "軽量ルーター導入だけでレイテンシとコストを同時に半減できる",
            "Eval データセットをCIに組み込みプロンプト劣化を自動検知する",
          ],
          ctaLabel: "github.com/google-ai-community/rag-blueprint",
        },
      },
    ],
    basePrompt: `各ページの既存プレースホルダー（タイトル・本文・図解ノード内のテキストボックス）のみを書き換え、新規テキストボックスの作成や座標・フォントサイズの変更は絶対に行わないでください。
- 専門用語は正確な英語表記（p95, Hybrid Search 等）を残し、日本語の助詞は簡潔に整えること
- 箇条書きの行頭に「・」を手動挿入せず、テンプレート側のスタイルを維持すること`,
    showcaseExamples: [
      {
        id: "sc-tech-lt-1",
        title: "Gemini 2.5 Flash × Cloud Run で作る 50ms RAG パイプライン",
        userPrompt:
          "このテンプレート構成で「Gemini 2.5 Flash と Cloud Run を使った低遅延社内RAG基盤の構築事例」の15分LTスライドを生成して。",
        authorHandle: "@kenji_arch",
        generatedNote: "生成所要時間: 14秒 • プレースホルダー一致率: 100% • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Title",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "CLOUD RUN // GEMINI 2.5 FLASH",
              title: "50ms級 社内RAG基盤の設計",
              subtitle: "Cloud Run + Semantic Cache による高速応答アーキテクチャ",
              footer: "Google AI Community Tokyo • LT #42",
            },
          },
          {
            pageNumber: 3,
            roleLabel: "P3: System Architecture Diagram",
            shortLabel: "Diagram",
            layoutType: "diagram",
            previewData: {
              kicker: "02 // PRODUCTION FLOW",
              title: "リクエスト処理パイプライン",
              diagramNodes: [
                { label: "Slack Bot", sub: "Webhook Ingress", latency: "6ms" },
                { label: "Semantic Cache", sub: "Memorystore Redis", latency: "9ms" },
                { label: "Cloud Run", sub: "Embedding & Rank", latency: "21ms" },
                { label: "Gemini 2.5", sub: "Flash Streaming", latency: "48ms" },
              ],
              footer: "Cache Hit Rate: 44% • Median TTFT: 52ms",
            },
          },
          {
            pageNumber: 4,
            roleLabel: "P4: Before & After Comparison",
            shortLabel: "Compare",
            layoutType: "comparison",
            previewData: {
              kicker: "03 // BENCHMARK DELTA",
              title: "導入前後のパフォーマンス比較",
              columns: [
                {
                  heading: "旧・バッチ同期型",
                  tag: "BEFORE",
                  accent: "muted",
                  points: [
                    "夜間バッチ更新で最新ドキュメント反映が翌日",
                    "初回応答まで平均 1.9秒の待機時間",
                    "参照元リンクの精度が 71% に留まる",
                  ],
                },
                {
                  heading: "新・Cloud Run RAG",
                  tag: "AFTER",
                  accent: "primary",
                  points: [
                    "Drive Webhook 連携で30秒以内に即時反映",
                    "Semantic Cache 併用で TTFT 52ms を達成",
                    "Reranker 導入により根拠一致率 94% へ向上",
                  ],
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-ai-product-pitch",
    title: "AI プロダクトピッチ (Series A Style)",
    description:
      "新規AIプロダクトの提案やハッカソン最終発表、投資家向けピッチに使える明快なストーリー構成。課題→解決策→KPIトラクション→ロードマップの説得力を最大化します。",
    author: {
      name: "青木 美香",
      handle: "@mika_product",
      role: "AI Product Manager",
      avatarInitials: "MA",
      avatarBg: "bg-emerald-700 text-white",
    },
    categories: ["プロダクトピッチ", "LT・登壇"],
    theme: "ライト",
    visualStyle: "editorial-pitch",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1bcEexphAblrAGEU5BCAJiXvHZPQqVnNUe4L3zZnbcbI/edit?usp=sharing",
    presentationId: "1bcEexphAblrAGEU5BCAJiXvHZPQqVnNUe4L3zZnbcbI",
    isMockDemo: false,
    antigravityScore: 96,
    slideCount: 5,
    copyCount: 278,
    likeCount: 74,
    createdAt: "2026-11-19T14:20:00Z",
    tags: ["ピッチ", "スタートアップ", "KPI", "事業提案", "ハッカソン"],
    pages: [
      {
        id: "pitch-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Pitch Hero",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "プロダクト名と15文字以内のワンラインタグラインを大きく配置。余白を活かし余計な装飾を入れない。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 42,
          note: "タイトルは最大2行・英語プロダクト名推奨",
        },
        previewData: {
          kicker: "PRODUCT PITCH DECK // 2026",
          title: "Workflow Copilot for Ops",
          subtitle: "定型業務の判断と実行を自律化する現場向けAIエージェント",
          footer: "Seed Demo Day • Mika Aoki",
        },
      },
      {
        id: "pitch-p2",
        pageNumber: 2,
        roleLabel: "P2: Problem Statement (3 cards)",
        shortLabel: "Problem",
        layoutType: "agenda",
        aiInstruction:
          "ユーザーが抱えるペインを定量データ（時間・コスト・エラー率）とともに3点提示する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "3カードそれぞれに数字を含めること",
        },
        previewData: {
          kicker: "01 // THE PROBLEM",
          title: "なぜ既存ツールでは解決しないのか",
          agendaItems: [
            {
              num: "42%",
              title: "ツール間の転記と確認作業",
              detail: "Slack・Jira・スプレッドシートの往復で工数が流出",
              duration: "Pain #1",
            },
            {
              num: "3.5h",
              title: "インシデント一次調査の平均時間",
              detail: "ログと手順書が分散し属人化が解消されない",
              duration: "Pain #2",
            },
            {
              num: "0%",
              title: "従来チャットボットの自動実行率",
              detail: "回答は返すが実際のAPI操作・起票まで完結しない",
              duration: "Pain #3",
            },
          ],
        },
      },
      {
        id: "pitch-p3",
        pageNumber: 3,
        roleLabel: "P3: Solution & Product Flow",
        shortLabel: "Solution",
        layoutType: "diagram",
        aiInstruction:
          "プロダクトが価値を生む4ステップをシンプルに言語化する。専門用語を避け業務メリットで記述。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 30,
          maxItems: 4,
          note: "入力→推論→承認→実行の4段階を維持",
        },
        previewData: {
          kicker: "02 // SOLUTION",
          title: "1クリック承認で完結する自律ワークフロー",
          diagramNodes: [
            { label: "1. Signal", sub: "障害・依頼を自動検知", latency: "Auto" },
            { label: "2. Context", sub: "社内Docと履歴を統合", latency: "2.1s" },
            { label: "3. Plan", sub: "実行案と影響範囲を提示", latency: "1.4s" },
            { label: "4. Execute", sub: "Slack承認後にAPI実行", latency: "1-Click" },
          ],
          footer: "Human-in-the-Loop 設計により誤操作リスクをゼロに抑制",
        },
      },
      {
        id: "pitch-p4",
        pageNumber: 4,
        roleLabel: "P4: Key Metrics & Traction (4 KPIs)",
        shortLabel: "KPIs",
        layoutType: "metrics",
        aiInstruction:
          "4つの数値ハイライトカードに最も強い実績指標（導入数、削減率、継続率、成長率）を配置する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "数値は短い単位付き（例: 99.4%, 12.4x）に統一",
        },
        previewData: {
          kicker: "03 // TRACTION & IMPACT",
          title: "先行導入6ヶ月での実測KPI",
          metrics: [
            { label: "Weekly Active Teams", value: "148", delta: "+38% MoM" },
            { label: "Triage Time Saved", value: "-64%", delta: "Avg 2.2h/day" },
            { label: "Approval Accuracy", value: "96.8%", delta: "Eval Verified" },
            { label: "Net Retention", value: "132%", delta: "Zero Churn" },
          ],
          chartType: "bars",
          footer: "パイロット導入 18社における2026年Q3実績データ",
        },
      },
      {
        id: "pitch-p5",
        pageNumber: 5,
        roleLabel: "P5: Roadmap & Call to Action",
        shortLabel: "Roadmap",
        layoutType: "timeline",
        aiInstruction:
          "3フェーズのロードマップと最後の連携/採用/トライアルCTAを明確に記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "Q1〜Q3などの時系列ラベルを維持",
        },
        previewData: {
          kicker: "04 // ROADMAP & ASK",
          title: "今後の展開とパートナー募集",
          timelineSteps: [
            {
              phase: "Q4 2026",
              title: "Google Workspace 完全統合",
              detail: "Docs / Slides / Calendar 自動連携エージェント提供",
            },
            {
              phase: "Q1 2027",
              title: "エンタープライズ監査ログ対応",
              detail: "SOC2 Type II 取得と VPC 閉域デプロイ開始",
            },
            {
              phase: "Q2 2027",
              title: "APAC マーケット展開",
              detail: "多言語サポートとパートナーSIエコシステム構築",
            },
          ],
          ctaLabel: "パイロット導入のお問い合わせ: pilot@workflow-ops.example",
        },
      },
    ],
    basePrompt: `投資家・決裁者が1スライド3秒で理解できるよう、体言止めと定量数値を優先して記述してください。
- P4のKPIカードには必ず「数値＋短いラベル＋変化幅」の3要素のみを入れること
- 修飾語の多い長い文章は禁止し、1ボックス30文字以内を厳守すること`,
    showcaseExamples: [
      {
        id: "sc-pitch-1",
        title: "コードレビュー自律エージェント「DiffMind」ピッチ資料",
        userPrompt:
          "PRの設計意図とセキュリティリスクを自動検証する開発者向けAIエージェント「DiffMind」のピッチ資料を作って。",
        authorHandle: "@mika_product",
        generatedNote: "生成所要時間: 12秒 • 数値強調フォーマット準拠 • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Pitch Hero",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "DEVELOPER TOOLS // SERIES A",
              title: "DiffMind AI Reviewer",
              subtitle: "設計意図と脆弱性をPR作成と同時に検証する自律エージェント",
              footer: "AI Startup Showcase • Team DiffMind",
            },
          },
          {
            pageNumber: 4,
            roleLabel: "P4: Key Metrics & Traction (4 KPIs)",
            shortLabel: "KPIs",
            layoutType: "metrics",
            previewData: {
              kicker: "03 // TRACTION",
              title: "ベータ版導入開発チームの成果",
              metrics: [
                { label: "PR Merge Lead Time", value: "-52%", delta: "18h → 8.6h" },
                { label: "Bug Escape Rate", value: "-41%", delta: "Prod Incidents" },
                { label: "Reviewed PRs / Mo", value: "42k", delta: "+65% MoM" },
                { label: "False Positive", value: "<2.1%", delta: "Team Tuned" },
              ],
              chartType: "bars",
              footer: "国内SaaS開発組織 24チームでの60日間計測結果",
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-dark-eng-study",
    title: "ダークモード・エンジニアリング勉強会",
    description:
      "コードスニペットやCLIコマンドを美しく映えさせる開発者勉強会向けダークテーマ。高いコントラスト比と等幅フォント領域を備え、技術ハンズオンに最適です。",
    author: {
      name: "小林 蓮",
      handle: "@ren_k8s",
      role: "Staff SRE",
      avatarInitials: "RK",
      avatarBg: "bg-teal-600 text-white",
    },
    categories: ["ダークモード", "勉強会", "技術解説"],
    theme: "ダーク",
    visualStyle: "obsidian-terminal",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1Wbj4Q4dLX0prFcppqfcjo4SqAG30hA2rFuhn9iY0Kno/edit?usp=sharing",
    presentationId: "1Wbj4Q4dLX0prFcppqfcjo4SqAG30hA2rFuhn9iY0Kno",
    isMockDemo: false,
    antigravityScore: 99,
    slideCount: 5,
    copyCount: 415,
    likeCount: 126,
    createdAt: "2026-11-21T08:15:00Z",
    tags: ["ダークモード", "勉強会", "コード解説", "CLI", "MCP"],
    pages: [
      {
        id: "dark-study-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Dark Keynote",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "ターミナルパスのキッカー行（~/sessions/...）と簡潔な技術タイトルを設定する。",
        constraints: {
          maxTitleChars: 28,
          maxBodyChars: 44,
          note: "高コントラスト維持のため背景色を変更しない",
        },
        previewData: {
          kicker: "~/google-ai-community/deep-dive",
          title: "Production Agent Engineering",
          subtitle: "MCP Server と構造化出力で壊れないAIワークフローを作る",
          footer: "Ren Kobayashi (@ren_k8s) • Hands-on Study #18",
        },
      },
      {
        id: "dark-study-p2",
        pageNumber: 2,
        roleLabel: "P2: Agenda & Setup Checklist",
        shortLabel: "Agenda",
        layoutType: "agenda",
        aiInstruction:
          "勉強会の流れを3ステップで提示し、右側の所要時間タグにセクション時間を記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 36,
          maxItems: 3,
          note: "コードやコマンド名はバッククォートなしで簡潔に表記",
        },
        previewData: {
          kicker: "01 // SESSION PLAN",
          title: "今日のハンズオン進行",
          agendaItems: [
            {
              num: "01",
              title: "ツール呼び出しの型安全設計",
              detail: "JSON Schema と Zod による出力バリデーション",
              duration: "15 min",
            },
            {
              num: "02",
              title: "MCP Server 実装ライブコーディング",
              detail: "ローカルCLIをエージェントに接続する手順",
              duration: "25 min",
            },
            {
              num: "03",
              title: "トレーシングと失敗リトライ戦略",
              detail: "OpenTelemetry でエージェント思考を可視化",
              duration: "20 min",
            },
          ],
        },
      },
      {
        id: "dark-study-p3",
        pageNumber: 3,
        roleLabel: "P3: Code & Config Anatomy",
        shortLabel: "Code",
        layoutType: "code",
        aiInstruction:
          "左ペインに10行以内のコード例、右ペインに3つの解説ポイントを配置する。コードは必ず8〜10行に収めること。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 38,
          maxItems: 3,
          note: "コードブロックは最大10行・1行44文字以内",
        },
        previewData: {
          kicker: "02 // IMPLEMENTATION",
          title: "MCP ツール定義の最小構成",
          codeSnippet: {
            filename: "src/mcp/slidesTool.ts",
            lines: [
              "server.tool('update_slide_text', {",
              "  presentationId: z.string().min(10),",
              "  pageIndex: z.number().int().min(1),",
              "  title: z.string().max(28),",
              "}, async ({ presentationId, title }) => {",
              "  await slidesClient.patch(presentationId, {",
              "    replaceAllText: title",
              "  });",
              "  return { ok: true };",
              "});",
            ],
            annotations: [
              "文字数上限をスキーマ側で強制しレイアウト崩れを防止",
              "冪等な patch 操作のみを公開し誤削除リスクを排除",
              "構造化エラーを返してエージェントの自己修復を促す",
            ],
          },
        },
      },
      {
        id: "dark-study-p4",
        pageNumber: 4,
        roleLabel: "P4: Benchmark Comparison",
        shortLabel: "Bench",
        layoutType: "metrics",
        aiInstruction:
          "検証結果の4指標を等幅数値カードに表示し、各指標に簡潔なベースライン比較を添える。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "数値カード4枚のグリッドを維持",
        },
        previewData: {
          kicker: "03 // EVAL RESULTS",
          title: "スキーマ制約導入後の安定性変化",
          metrics: [
            { label: "Schema Pass Rate", value: "99.6%", delta: "+18.4% up" },
            { label: "Avg Retry Count", value: "0.08", delta: "from 1.4" },
            { label: "Tool Call Latency", value: "142ms", delta: "p95 steady" },
            { label: "Overflow Errors", value: "0", delta: "100 slides" },
          ],
          chartType: "bars",
          footer: "100回連続生成テストにおける成功率・エラー率ベンチマーク",
        },
      },
      {
        id: "dark-study-p5",
        pageNumber: 5,
        roleLabel: "P5: Wrap-up & Hands-on Repo",
        shortLabel: "Repo",
        layoutType: "summary",
        aiInstruction:
          "勉強会のまとめ3点と、参加者がすぐ試せる Git clone / リポジトリURLを最下部に記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "下部のコマンド文字列は1行に収める",
        },
        previewData: {
          kicker: "04 // WRAP UP",
          title: "今日から使える3つの設計原則",
          bullets: [
            "プロンプトのお願いではなく Tool Schema で文字数制約を強制する",
            "副作用のあるAPIは必ずドライラン確認ステップを挟む",
            "失敗時のエラーメッセージはAIが次の修正アクションを取れる粒度で返す",
          ],
          ctaLabel: "$ git clone https://github.com/google-ai-community/mcp-kit",
        },
      },
    ],
    basePrompt: `エンジニア向け勉強会のトーンに合わせ、冗長な前置きを省いた実践的・技術的に正確な日本語で出力してください。
- P3のコードブロックは必ず10行以内・インデント2スペースで記述し、枠外にはみ出さないようにすること
- CLIコマンドや型名（z.string() 等）は正確な記法を維持すること`,
    showcaseExamples: [
      {
        id: "sc-dark-study-1",
        title: "MCP (Model Context Protocol) サーバー実装ハンズオン",
        userPrompt:
          "TypeScriptで独自のMCPサーバーを書いてローカルの社内ドキュメント検索をAntigravityに繋ぐ勉強会スライドを作って。",
        authorHandle: "@ren_k8s",
        generatedNote: "生成所要時間: 15秒 • コード行数制限クリア • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Dark Keynote",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "~/workshop/mcp-server-ts",
              title: "30分で作る TypeScript MCP Server",
              subtitle: "社内Markdown検索ツールをAIエージェントに接続する実践ガイド",
              footer: "Google AI Community Study • 2026.11",
            },
          },
          {
            pageNumber: 3,
            roleLabel: "P3: Code & Config Anatomy",
            shortLabel: "Code",
            layoutType: "code",
            previewData: {
              kicker: "02 // LIVE CODING",
              title: "ローカル検索ツールの登録コード",
              codeSnippet: {
                filename: "src/index.ts",
                lines: [
                  "const server = new McpServer({",
                  "  name: 'docs-search',",
                  "  version: '1.0.0',",
                  "});",
                  "server.tool('search_docs', {",
                  "  query: z.string().max(80),",
                  "}, async ({ query }) => {",
                  "  const hits = await searchIndex(query);",
                  "  return formatToolResponse(hits);",
                  "});",
                ],
                annotations: [
                  "stdio トランスポートでエディタと即座に接続可能",
                  "検索クエリの長さを制限しトークン消費を最適化",
                  "戻り値にファイルパスと行番号を含め引用精度を担保",
                ],
              },
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-minimal-research",
    title: "ミニマル・リサーチ報告 (Paper & Eval)",
    description:
      "論文輪読会やモデルの評価実験レポートに特化したスイス・グリッド基調のミニマルテンプレート。仮説・評価パイプライン・実験結果テーブルを端正に整理します。",
    author: {
      name: "佐藤 遥",
      handle: "@haruka_nlp",
      role: "ML Research Scientist",
      avatarInitials: "HS",
      avatarBg: "bg-rose-700 text-white",
    },
    categories: ["技術解説", "勉強会"],
    theme: "ミニマル",
    visualStyle: "swiss-research",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1P2yUOjsZTaUvmTwvtvybs60MPU1k77kId7gX-sgu5Ms/edit?usp=sharing",
    presentationId: "1P2yUOjsZTaUvmTwvtvybs60MPU1k77kId7gX-sgu5Ms",
    isMockDemo: false,
    antigravityScore: 97,
    slideCount: 5,
    copyCount: 194,
    likeCount: 63,
    createdAt: "2026-11-15T16:40:00Z",
    tags: ["論文輪読", "実験報告", "評価指標", "ミニマル", "リサーチ"],
    pages: [
      {
        id: "research-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Research Abstract",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "論文/実験タイトルと、要旨（Abstract）を2行で凝縮したサブタイトルを記載する。",
        constraints: {
          maxTitleChars: 30,
          maxBodyChars: 54,
          note: "学術的かつ簡潔な表現を維持",
        },
        previewData: {
          kicker: "RESEARCH REPORT // EVAL-2026-09",
          title: "Agentic Memory Retrieval Evaluation",
          subtitle: "長文セッションにおける階層型エピソード記憶の検索精度と忘却耐性の検証",
          footer: "Haruka Sato • NLP Reading Group • Paper Review",
        },
      },
      {
        id: "research-p2",
        pageNumber: 2,
        roleLabel: "P2: Hypothesis & Research Questions",
        shortLabel: "RQs",
        layoutType: "agenda",
        aiInstruction:
          "検証すべき Research Question を RQ1〜RQ3 の3つに整理して配置する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 38,
          maxItems: 3,
          note: "番号ラベルを RQ1, RQ2, RQ3 形式で出力",
        },
        previewData: {
          kicker: "01 // RESEARCH QUESTIONS",
          title: "本検証で明らかにする3つの問い",
          agendaItems: [
            {
              num: "RQ1",
              title: "時系列要約は検索再現率を改善するか",
              detail: "フラットなチャンク分割との Recall@5 比較",
              duration: "Accuracy",
            },
            {
              num: "RQ2",
              title: "コンテキスト長増加に伴う劣化耐性",
              detail: "100k〜500k トークン領域での正答率推移",
              duration: "Scaling",
            },
            {
              num: "RQ3",
              title: "推論コストとレイテンシの損益分岐点",
              detail: "実運用に耐えうるメモリ圧縮率の特定",
              duration: "Cost",
            },
          ],
        },
      },
      {
        id: "research-p3",
        pageNumber: 3,
        roleLabel: "P3: Evaluation Pipeline",
        shortLabel: "Method",
        layoutType: "diagram",
        aiInstruction:
          "実験データの前処理からスコア算出までの4段階パイプラインを簡潔に記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 30,
          maxItems: 4,
          note: "各ノードにデータ件数またはモデル条件を記載",
        },
        previewData: {
          kicker: "02 // METHODOLOGY",
          title: "自動評価パイプラインと実験条件",
          diagramNodes: [
            { label: "Dataset", sub: "1,200 Multi-turn Logs", latency: "Seed=42" },
            { label: "Indexer", sub: "Hierarchical Summary", latency: "Top-K=5" },
            { label: "Solver", sub: "Context Injection", latency: "Temp=0.0" },
            { label: "Judge", sub: "LLM + Exact Match", latency: "3 Runs" },
          ],
          footer: "再現性担保のため全評価プロンプトとシード値を固定して計測",
        },
      },
      {
        id: "research-p4",
        pageNumber: 4,
        roleLabel: "P4: Results & Ablation Table",
        shortLabel: "Results",
        layoutType: "metrics",
        aiInstruction:
          "ベースラインとの比較数値（Precision, Recall, F1, Cost等）を4つの定量指標として配置する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "実験結果の相対差（+pt）を明記",
        },
        previewData: {
          kicker: "03 // EXPERIMENTAL RESULTS",
          title: "階層記憶手法の定量評価スコア",
          metrics: [
            { label: "Recall@5", value: "88.4%", delta: "+11.2pt vs Base" },
            { label: "Answer F1", value: "0.842", delta: "+0.094 gain" },
            { label: "Prompt Tokens", value: "-58%", delta: "Avg 4.1k tok" },
            { label: "Eval Variance", value: "±0.4%", delta: "3-run std" },
          ],
          chartType: "line",
          footer: "500k トークン条件においても Recall 85%以上を安定維持",
        },
      },
      {
        id: "research-p5",
        pageNumber: 5,
        roleLabel: "P5: Findings vs Limitations",
        shortLabel: "Limits",
        layoutType: "comparison",
        aiInstruction:
          "左カラムに有効性が確認された知見（Findings）、右カラムに今後の課題（Limitations）を3点ずつ記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "断定的すぎない客観的な考察トーンを維持",
        },
        previewData: {
          kicker: "04 // DISCUSSION",
          title: "得られた知見と残された制約",
          columns: [
            {
              heading: "Key Findings",
              tag: "CONFIRMED",
              accent: "positive",
              points: [
                "上位サマリ経由の2段階検索がノイズ混入を大幅に抑制",
                "入力トークン半減により推論単価と応答速度を改善",
                "ドメイン固有語を含む質問で特に改善幅が大きい",
              ],
            },
            {
              heading: "Limitations & Future",
              tag: "OPEN ISSUES",
              accent: "warning",
              points: [
                "非同期サマリ更新中のタイムラグ（最大3秒）",
                "画像・表を含むマルチモーダル記憶の統合は未検証",
                "日本語と英語が混在するコード検索での評価追加が必要",
              ],
            },
          ],
        },
      },
    ],
    basePrompt: `研究発表・技術評価レポートとして、主張と根拠データ（条件・サンプル数・指標名）を明確に切り分けて記述してください。
- 評価指標の数値は丸めすぎず小数点1〜3桁で正確に揃えること
- P5の比較では成果だけでなく制約・限界も客観的に記載すること`,
    showcaseExamples: [
      {
        id: "sc-research-1",
        title: "プロンプト圧縮手法の精度・速度トレードオフ評価レポート",
        userPrompt:
          "長文システムプロンプトを自動要約・圧縮する3手法のベンチマーク実験報告スライドを作って。",
        authorHandle: "@haruka_nlp",
        generatedNote: "生成所要時間: 13秒 • 学術フォーマット完全一致 • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Research Abstract",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "INTERNAL EVAL // PROMPT COMPRESSION",
              title: "Task-Aware Prompt Compression",
              subtitle: "指示遵守率を維持したまま入力トークンを60%削減する実験報告",
              footer: "AI Evaluation Team • 2026 Q4 Report",
            },
          },
          {
            pageNumber: 4,
            roleLabel: "P4: Results & Ablation Table",
            shortLabel: "Results",
            layoutType: "metrics",
            previewData: {
              kicker: "03 // RESULTS",
              title: "圧縮率別のタスク成功率比較",
              metrics: [
                { label: "JSON Accuracy", value: "97.2%", delta: "-0.3pt vs Full" },
                { label: "Token Reduction", value: "61.5%", delta: "12k → 4.6k" },
                { label: "TTFT Speedup", value: "1.85x", delta: "p50 latency" },
                { label: "Cost Saving", value: "$0.42", delta: "per 1k reqs" },
              ],
              chartType: "line",
              footer: "2.5x圧縮までは指示遵守率の有意な劣化は見られなかった",
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-handson-workshop",
    title: "ハンズオン＆コミュニティ勉強会キット",
    description:
      "GDGやコミュニティのワークショップで参加者が迷子にならないための実践キット。環境構築ステップ、実習プロンプト、トラブルシューティング表を標準装備しています。",
    author: {
      name: "中村 優太",
      handle: "@yuta_gdg",
      role: "Community Organizer",
      avatarInitials: "YN",
      avatarBg: "bg-sky-600 text-white",
    },
    categories: ["勉強会"],
    theme: "ライト",
    visualStyle: "community-workshop",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1DemoWorkshopKit005AntigravityDeck/edit?usp=sharing",
    presentationId: "1DemoWorkshopKit005AntigravityDeck",
    isMockDemo: true,
    antigravityScore: 95,
    slideCount: 5,
    copyCount: 231,
    likeCount: 58,
    createdAt: "2026-11-12T12:00:00Z",
    tags: ["ハンズオン", "ワークショップ", "初心者向け", "GDG", "勉強会"],
    pages: [
      {
        id: "workshop-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Workshop Welcome",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "ワークショップ名と到達ゴール、下部バーに所要時間や対象レベルを分かりやすく設定する。",
        constraints: {
          maxTitleChars: 26,
          maxBodyChars: 46,
          note: "初めて参加する人でも親しみやすい平易な表現にする",
        },
        previewData: {
          kicker: "HANDS-ON WORKSHOP // 90 MIN",
          title: "Antigravity Agent 入門ラボ",
          subtitle: "手元のプロジェクトで自律型コーディング＆スライド生成を体験しよう",
          footer: "Google AI Community • Level: Beginner–Intermediate",
        },
      },
      {
        id: "workshop-p2",
        pageNumber: 2,
        roleLabel: "P2: Environment Setup (3 Steps)",
        shortLabel: "Setup",
        layoutType: "timeline",
        aiInstruction:
          "事前準備の手順を STEP 1〜3 に分解し、各ステップで確認すべき完了条件を明記する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "3ステップ以上増やさず簡潔にまとめる",
        },
        previewData: {
          kicker: "01 // PRE-FLIGHT CHECK",
          title: "ハンズオン開始前の3ステップ準備",
          timelineSteps: [
            {
              phase: "STEP 1",
              title: "スターターリポジトリを取得",
              detail: "テンプレートRepoをForkまたはローカルへClone",
            },
            {
              phase: "STEP 2",
              title: "依存パッケージと環境変数を設定",
              detail: ".env.example をコピーして API キーをセット",
            },
            {
              phase: "STEP 3",
              title: "動作確認コマンドを実行",
              detail: "ローカルサーバー起動後に Hello World を確認",
            },
          ],
          ctaLabel: "困ったときはチャット欄で「#help」と投稿してください",
        },
      },
      {
        id: "workshop-p3",
        pageNumber: 3,
        roleLabel: "P3: Live Lab Exercise (Input vs Output)",
        shortLabel: "Exercise",
        layoutType: "comparison",
        aiInstruction:
          "左カラムに受講者が入力する内容（ハンズオン手順）、右カラムに期待される実行結果（Expected Result）を記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 36,
          maxItems: 3,
          note: "受講者が画面を見比べて進められる対比構成",
        },
        previewData: {
          kicker: "02 // LAB EXERCISE #1",
          title: "実習: プロンプト制約でレイアウトを守る",
          columns: [
            {
              heading: "やること (Your Action)",
              tag: "INPUT",
              accent: "primary",
              points: [
                "テンプレートを自分の Google Drive に複製する",
                "URL から Presentation ID を抽出して貼り付ける",
                "テーマを「社内LT紹介」に書き換えて実行する",
              ],
            },
            {
              heading: "期待される結果 (Expected)",
              tag: "OUTPUT",
              accent: "positive",
              points: [
                "全5ページの既存枠内にテキストが収まる",
                "文字溢れや不要な新規スライド追加が起きない",
                "30秒以内に発表可能な下書きが完成する",
              ],
            },
          ],
        },
      },
      {
        id: "workshop-p4",
        pageNumber: 4,
        roleLabel: "P4: Troubleshooting Guide",
        shortLabel: "FAQ",
        layoutType: "agenda",
        aiInstruction:
          "ワークショップ中によく起きるつまずきポイントを3つ選び、症状と即座の対処法を提示する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 36,
          maxItems: 3,
          note: "右側のラベルにエラー分類タグを入れる",
        },
        previewData: {
          kicker: "03 // TROUBLESHOOTING",
          title: "よくあるエラーと即席リカバリ",
          agendaItems: [
            {
              num: "Q1",
              title: "権限エラー (403 Forbidden) が出る",
              detail: "スライドの共有設定またはOAuthスコープを再確認",
              duration: "Auth",
            },
            {
              num: "Q2",
              title: "生成された文字が枠からはみ出す",
              detail: "プロンプト末尾の文字数上限制約を有効化して再実行",
              duration: "Layout",
            },
            {
              num: "Q3",
              title: "Presentation ID が見つからない",
              detail: "URL の /d/ と /edit の間の英数字列を指定する",
              duration: "URL",
            },
          ],
        },
      },
      {
        id: "workshop-p5",
        pageNumber: 5,
        roleLabel: "P5: Community & Next Steps",
        shortLabel: "Next",
        layoutType: "summary",
        aiInstruction:
          "ワークショップ後のチャレンジ課題3つとアンケート/コミュニティ案内を記載する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "前向きで参加しやすいトーンで締める",
        },
        previewData: {
          kicker: "04 // NEXT CHALLENGE",
          title: "持ち帰って試してみよう！",
          bullets: [
            "普段使っている社内フォーマットを1つテンプレート登録してみる",
            "作成した生成作例をコミュニティの Showcase に共有する",
            "来月のLT大会で今日のスライドをそのまま使って発表する",
          ],
          ctaLabel: "アンケート & Discord 参加リンクはイベントページに掲載中",
        },
      },
    ],
    basePrompt: `ワークショップ参加者がスクリーンを見ながら迷わず操作できるよう、専門用語には簡単な補足を添え、命令文は具体的なボタン名・手順単位で記述してください。
- P2のSTEP 1〜3は必ず順番通りに完結する手順にすること
- 受講者が詰まりやすいポイントをP4に先回りして記載すること`,
    showcaseExamples: [
      {
        id: "sc-workshop-1",
        title: "Antigravity で始めるマルチエージェント・ワークフロー入門",
        userPrompt:
          "初めてAIエージェントを使うエンジニア向けに、90分で簡単なリサーチ＆スライド作成エージェントを動かすワークショップ資料を作って。",
        authorHandle: "@yuta_gdg",
        generatedNote: "生成所要時間: 15秒 • 手順番号整合性OK • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Workshop Welcome",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "GDG TOKYO // BEGINNER LAB",
              title: "マルチエージェント入門ハンズオン",
              subtitle: "調査・要約・スライド生成を協調させる90分実践ワークショップ",
              footer: "Welcome! Wi-Fi & Repo Info in Chat",
            },
          },
          {
            pageNumber: 2,
            roleLabel: "P2: Environment Setup (3 Steps)",
            shortLabel: "Setup",
            layoutType: "timeline",
            previewData: {
              kicker: "01 // ENVIRONMENT SETUP",
              title: "最初の5分でやる3つのこと",
              timelineSteps: [
                {
                  phase: "STEP 1",
                  title: "サンプルリポジトリをクローン",
                  detail: "git clone 後にフォルダへ移動",
                },
                {
                  phase: "STEP 2",
                  title: "Gemini API キーを設定",
                  detail: "Google AI Studio で無料キーを発行",
                },
                {
                  phase: "STEP 3",
                  title: "疎通テストスクリプト実行",
                  detail: "テスト応答が返れば準備完了",
                },
              ],
              ctaLabel: "サポートスタッフが巡回中ですのでお気軽に挙手ください",
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-dark-ai-benchmark",
    title: "Dark Mode AI 評価・モデル比較レポート",
    description:
      "LLMモデル選定や社内AI基盤の意思決定会議に向けた重厚なダークモード比較デッキ。評価軸、モデル比較テーブル、コスト対レイテンシ分析を明瞭に提示します。",
    author: {
      name: "渡辺 蒼",
      handle: "@sora_eval",
      role: "AI Platform Lead",
      avatarInitials: "SW",
      avatarBg: "bg-amber-600 text-white",
    },
    categories: ["ダークモード", "プロダクトピッチ", "技術解説"],
    theme: "ダーク",
    visualStyle: "slate-telemetry",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1DemoDarkEval006AntigravityDeck/edit?usp=sharing",
    presentationId: "1DemoDarkEval006AntigravityDeck",
    isMockDemo: true,
    antigravityScore: 94,
    slideCount: 5,
    copyCount: 168,
    likeCount: 52,
    createdAt: "2026-11-10T11:00:00Z",
    tags: ["ベンチマーク", "LLM比較", "ダークモード", "モデル選定", "コスト最適化"],
    pages: [
      {
        id: "eval-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Eval Report",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "評価対象モデル群とレポートのバージョン番号、対象ユースケースを明記する。",
        constraints: {
          maxTitleChars: 28,
          maxBodyChars: 46,
          note: "タイトルは体言止めで引き締める",
        },
        previewData: {
          kicker: "BENCHMARK REPORT // v2.4",
          title: "Enterprise LLM Routing Eval",
          subtitle: "社内全プロダクト向けモデルの品質・遅延・トークン単価の横断評価",
          footer: "AI Platform Team • Decision Deck",
        },
      },
      {
        id: "eval-p2",
        pageNumber: 2,
        roleLabel: "P2: Evaluation Criteria (4 KPIs)",
        shortLabel: "Criteria",
        layoutType: "metrics",
        aiInstruction:
          "モデル比較に用いた4つの評価軸と合格基準（Threshold）を4枚のカードに整理する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "4つの合格ライン数値を明確に表示",
        },
        previewData: {
          kicker: "01 // EVALUATION RUBRIC",
          title: "本番採用に向けた4つの評価基準",
          metrics: [
            { label: "Tool Use Accuracy", value: "≥95%", delta: "JSON Schema" },
            { label: "Latency p95", value: "<600ms", delta: "First Token" },
            { label: "Cost / 1M tok", value: "<$0.40", delta: "Blended Avg" },
            { label: "JP Fluency", value: "≥4.5/5", delta: "Human Eval" },
          ],
          chartType: "scatter",
          footer: "社内実データ 500プロンプトを用いたブラインドテスト基準",
        },
      },
      {
        id: "eval-p3",
        pageNumber: 3,
        roleLabel: "P3: Model vs Model Matrix",
        shortLabel: "Matrix",
        layoutType: "comparison",
        aiInstruction:
          "高速軽量モデルと高精度推論モデルの2軸で、適した用途・強み・注意点を3点ずつ対比する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 34,
          maxItems: 3,
          note: "優劣ではなく適材適所の視点で対比する",
        },
        previewData: {
          kicker: "02 // MODEL TIER STRATEGY",
          title: "Flash 系 vs Pro 系の使い分け指針",
          columns: [
            {
              heading: "Fast Tier (Flash)",
              tag: "80% TRAFFIC",
              accent: "primary",
              points: [
                "分類・抽出・定型スライド流し込みで精度97%",
                "p95 応答速度 220ms でリアルタイムUIに最適",
                "推論コストを基準モデルの 1/8 に抑制",
              ],
            },
            {
              heading: "Reasoning Tier (Pro)",
              tag: "20% TRAFFIC",
              accent: "warning",
              points: [
                "複雑な設計判断・長文コード監査で優位",
                "マルチステップの例外復旧率が +14pt 高い",
                "非同期バッチ・深掘り調査タスクへ自動振り分け",
              ],
            },
          ],
        },
      },
      {
        id: "eval-p4",
        pageNumber: 4,
        roleLabel: "P4: Cost vs Latency Impact",
        shortLabel: "Impact",
        layoutType: "metrics",
        aiInstruction:
          "ルーティング最適化によって得られる年間コスト削減効果と速度改善を4数値で提示する。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 24,
          maxItems: 4,
          note: "決裁者向けにコスト効果を明示する",
        },
        previewData: {
          kicker: "03 // ROUTING SIMULATION",
          title: "動的モデルルーティングの導入効果",
          metrics: [
            { label: "Monthly API Cost", value: "-68%", delta: "$14.2k → $4.5k" },
            { label: "Median Latency", value: "240ms", delta: "3.1x faster" },
            { label: "Overall Quality", value: "96.4%", delta: "No regression" },
            { label: "Fallback Success", value: "99.9%", delta: "Multi-region" },
          ],
          chartType: "bars",
          footer: "トラフィックの80%を軽量モデルへルーティングした場合の試算",
        },
      },
      {
        id: "eval-p5",
        pageNumber: 5,
        roleLabel: "P5: Production Recommendation",
        shortLabel: "Decision",
        layoutType: "summary",
        aiInstruction:
          "意思決定会議での推奨アクションを3点にまとめ、承認後のロールアウト予定をフッターに置く。",
        constraints: {
          maxTitleChars: 24,
          maxBodyChars: 40,
          maxItems: 3,
          note: "提案は具体的かつ実行可能な文言にする",
        },
        previewData: {
          kicker: "04 // RECOMMENDATION",
          title: "推奨アーキテクチャと移行計画",
          bullets: [
            "標準タスクのデフォルトモデルを Flash 系へ即時切り替え",
            "複雑推論のみルーター経由で上位モデルへエスカレーション",
            "全ゲートウェイに自動品質モニタリングとフォールバックを実装",
          ],
          ctaLabel: "Decision Needed: 12月第1週からの段階ロールアウト承認",
        },
      },
    ],
    basePrompt: `技術責任者・CTO向けのモデル評価レポートとして、感情的な表現を排除し、数値・閾値・コスト試算ベースで論理的に記述してください。
- モデル名と指標単位（ms, %, $）は全ページで統一表記すること
- 各結論には必ず根拠となる比較数値を添えること`,
    showcaseExamples: [
      {
        id: "sc-dark-eval-1",
        title: "社内 AI Gateway モデルルーティング最適化レポート",
        userPrompt:
          "社内チャットとコード補助のAPIコストが急増しているため、軽量モデルへの振り分け導入を提案する意思決定スライドを作って。",
        authorHandle: "@sora_eval",
        generatedNote: "生成所要時間: 13秒 • コスト試算整合性OK • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Eval Report",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "INFRA PROPOSAL // Q4 COST OPT",
              title: "AI Gateway ルーティング最適化",
              subtitle: "品質を維持したまま月間推論コストを68%削減するモデル振り分け設計",
              footer: "Platform Engineering • Architecture Review",
            },
          },
          {
            pageNumber: 4,
            roleLabel: "P4: Cost vs Latency Impact",
            shortLabel: "Impact",
            layoutType: "metrics",
            previewData: {
              kicker: "03 // COST & SPEED",
              title: "最適化適用後の月間試算インパクト",
              metrics: [
                { label: "Annual Savings", value: "$116k", delta: "-68% API Spend" },
                { label: "Chat p95 Speed", value: "310ms", delta: "from 1,180ms" },
                { label: "Task Success", value: "97.1%", delta: "Eval Verified" },
                { label: "Migration Effort", value: "3 Days", delta: "Config Only" },
              ],
              chartType: "bars",
              footer: "既存エンドポイント互換のままゲートウェイ設定のみで導入可能",
            },
          },
        ],
      },
    ],
  },
  {
    id: "tpl-lightning-5min-lt",
    title: "5分爆速 LT インパクトデッキ",
    description:
      "文字数を極限まで削ぎ落とし、1スライド1メッセージで会場の記憶に残す5分LT専用デッキ。巨大な数字フック、Before/After、3つの秘訣でテンポよく駆け抜けます。",
    author: {
      name: "藤田 葵",
      handle: "@aoi_frontend",
      role: "Design Engineer",
      avatarInitials: "AF",
      avatarBg: "bg-orange-600 text-white",
    },
    categories: ["LT・登壇"],
    theme: "ミニマル",
    visualStyle: "bold-lightning",
    googleSlidesUrl:
      "https://docs.google.com/presentation/d/1DemoLightningLT007AntigravityDeck/edit?usp=sharing",
    presentationId: "1DemoLightningLT007AntigravityDeck",
    isMockDemo: true,
    antigravityScore: 97,
    slideCount: 5,
    copyCount: 309,
    likeCount: 95,
    createdAt: "2026-11-22T18:00:00Z",
    tags: ["5分LT", "インパクト", "デザイン", "高速プレゼン", "登壇"],
    pages: [
      {
        id: "lt5-p1",
        pageNumber: 1,
        roleLabel: "P1: Cover / Hook Title",
        shortLabel: "Cover",
        layoutType: "cover",
        aiInstruction:
          "15文字以内のパンチのあるタイトルと、1文のキャッチーなサブタイトルだけを入れる。",
        constraints: {
          maxTitleChars: 18,
          maxBodyChars: 34,
          note: "極太見出しが主役のため長文禁止",
        },
        previewData: {
          kicker: "5 MIN LIGHTNING TALK",
          title: "1晩で作る社内AI検索",
          subtitle: "完璧主義を捨ててAntigravityに任せた結果",
          footer: "Aoi Fujita • @aoi_frontend",
        },
      },
      {
        id: "lt5-p2",
        pageNumber: 2,
        roleLabel: "P2: The Big Hook (1 Stat)",
        shortLabel: "Hook",
        layoutType: "metrics",
        aiInstruction:
          "聴衆の注意を一瞬で引く象徴的な数字を先頭に置き、簡潔な課題背景を3つの短文で添える。",
        constraints: {
          maxTitleChars: 20,
          maxBodyChars: 24,
          maxItems: 4,
          note: "数字は直感的でインパクトのある1桁〜3桁にする",
        },
        previewData: {
          kicker: "01 // THE REALITY",
          title: "ドキュメント探しに消える時間",
          metrics: [
            { label: "毎週の検索ロス", value: "4.5h", delta: "1人あたり" },
            { label: "質問の再投稿率", value: "62%", delta: "既出質問" },
            { label: "社内Wiki更新率", value: "12%", delta: "陳腐化" },
            { label: "理想の解決時間", value: "3秒", delta: "目標値" },
          ],
          chartType: "bars",
          footer: "「誰かに聞く方が早い」状態をテクノロジーで終わらせる",
        },
      },
      {
        id: "lt5-p3",
        pageNumber: 3,
        roleLabel: "P3: Before & After Demo",
        shortLabel: "Demo",
        layoutType: "comparison",
        aiInstruction:
          "従来のやり方（Old）と今回の解決アプローチ（New）を極端に短いフレーズで対比する。",
        constraints: {
          maxTitleChars: 20,
          maxBodyChars: 26,
          maxItems: 3,
          note: "聴衆が0.5秒で読める短文のみ使用",
        },
        previewData: {
          kicker: "02 // GAME CHANGER",
          title: "開発スタイルがこう変わった",
          columns: [
            {
              heading: "昔の開発フロー",
              tag: "4 WEEKS",
              accent: "muted",
              points: [
                "要件定義書を1週間かけて書く",
                "UIモックを手作業で微調整",
                "リリース前に飽きてお蔵入り",
              ],
            },
            {
              heading: "昨日の開発フロー",
              tag: "1 NIGHT",
              accent: "primary",
              points: [
                "型定義とテストを先にAIへ渡す",
                "動作プロトタイプを2時間で生成",
                "翌朝メンバーにURLを配って検証",
              ],
            },
          ],
        },
      },
      {
        id: "lt5-p4",
        pageNumber: 4,
        roleLabel: "P4: How It Works (3 Secrets)",
        shortLabel: "Secrets",
        layoutType: "agenda",
        aiInstruction:
          "うまくいった3つの秘訣を 01, 02, 03 として短いタイトル＋一言解説でまとめる。",
        constraints: {
          maxTitleChars: 22,
          maxBodyChars: 30,
          maxItems: 3,
          note: "1項目につき最大25文字の鋭い表現",
        },
        previewData: {
          kicker: "03 // THREE SECRETS",
          title: "爆速で作るための3つの割り切り",
          agendaItems: [
            {
              num: "01",
              title: "DBは作らずJSONとローカル保存から",
              detail: "初日は体験検証に100%集中する",
              duration: "Scope",
            },
            {
              num: "02",
              title: "レイアウト規約を先にプロンプト化",
              detail: "AIの出力ブレを構造で封じ込める",
              duration: "Prompt",
            },
            {
              num: "03",
              title: "実データ6件を最初に入れて見せる",
              detail: "空の状態ではなく動く魅力を伝える",
              duration: "Seed",
            },
          ],
        },
      },
      {
        id: "lt5-p5",
        pageNumber: 5,
        roleLabel: "P5: One Thing to Try Today",
        shortLabel: "CTA",
        layoutType: "summary",
        aiInstruction:
          "最後に聴衆に今日やってほしい行動を1つに絞って強調し、Thank you メッセージで締める。",
        constraints: {
          maxTitleChars: 22,
          maxBodyChars: 36,
          maxItems: 3,
          note: "ポジティブで行動を促す結びにする",
        },
        previewData: {
          kicker: "04 // ONE THING TODAY",
          title: "今夜、1つだけ試してみよう",
          bullets: [
            "作りたいアイデアをまずは5枚のスライドに落とし込む",
            "テンプレート＋制約プロンプトでAIの再現性を体験する",
            "完璧を待たずにコミュニティへプロトタイプを共有する",
          ],
          ctaLabel: "Thank you! Demo Repo: @aoi_frontend/one-night-search",
        },
      },
    ],
    basePrompt: `5分間ライトニングトーク向けに、1スライドの文字量を通常の半分以下に抑えてください。
- 全角30文字を超える長い文章は禁止し、体言止め・短いフレーズでテンポを作ること
- 聴衆がスライドを読むのではなく、話者の声を聞きながら一瞬で理解できるキーワード配置にすること`,
    showcaseExamples: [
      {
        id: "sc-lt5-1",
        title: "Next.js + AI で社内ドキュメント検索を1晩で作った話",
        userPrompt:
          "週末にNext.jsとAIエージェントを使って社内向けQ&A検索アプリを1晩で構築して公開した体験談を5分LTにして。",
        authorHandle: "@aoi_frontend",
        generatedNote: "生成所要時間: 11秒 • 文字数最小ルール準拠 • 溢れなし",
        layoutCheckLabel: "Layout Integrity Verified",
        slides: [
          {
            pageNumber: 1,
            roleLabel: "P1: Cover / Hook Title",
            shortLabel: "Cover",
            layoutType: "cover",
            previewData: {
              kicker: "FRIDAY NIGHT HACK // 5 MIN LT",
              title: "1晩で作った社内QAボット",
              subtitle: "金曜22時スタート → 土曜朝には全社Slackで稼働",
              footer: "Aoi Fujita • Weekend Builder",
            },
          },
          {
            pageNumber: 3,
            roleLabel: "P3: Before & After Demo",
            shortLabel: "Demo",
            layoutType: "comparison",
            previewData: {
              kicker: "02 // SPEED DIFFERENCE",
              title: "何が時間を縮めたのか",
              columns: [
                {
                  heading: "やらなかったこと",
                  tag: "SKIP",
                  accent: "muted",
                  points: [
                    "最初から複雑な認証基盤を組む",
                    "管理画面の凝ったデザインを作る",
                    "全ドキュメントの完璧なクレンジング",
                  ],
                },
                {
                  heading: "集中したこと",
                  tag: "FOCUS",
                  accent: "primary",
                  points: [
                    "質問に対して出典リンクを必ず返す",
                    "検索結果のコピペ体験を極限まで磨く",
                    "翌朝のフィードバックで即改善する",
                  ],
                },
              ],
            },
          },
        ],
      },
    ],
  },
];
