"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  Rocket,
  ScanSearch,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { TagInput } from "@/components/TagInput";
import {
  buildStructuredBasePrompt,
  DEFAULT_PROMPT_BUILDER_OPTIONS,
  PROMPT_TONE_OPTIONS,
  ROLE_PRESETS,
} from "@/lib/promptBuilder";
import { RemoteApiError } from "@/repositories/remoteApiRepository";
import {
  analyzeGoogleSlidesUrl,
  templateService,
} from "@/services/templateService";
import {
  CreateTemplateInput,
  DataMode,
  PromptBuilderOptions,
  PromptTone,
  SlideLayoutType,
  SuggestedSlidePage,
  UrlAnalysisResult,
} from "@/types/template";

interface SubmitTemplateModalProps {
  isOpen: boolean;
  dataMode?: DataMode;
  isAuthenticated?: boolean;
  tagSuggestions?: { tag: string; count: number }[];
  onSignIn?: () => void;
  onClose: () => void;
  onPublish: (input: CreateTemplateInput) => Promise<void> | void;
}

const ANALYSIS_STEPS = [
  "Slides API からレイアウト構造を取得中...",
  "テキスト・プレースホルダー要素を検証中...",
  "Antigravity 用プロンプト雛形を生成中...",
];

const SAMPLE_SLIDES_URL =
  "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/edit?usp=sharing";

const CONSTRAINT_CHECKBOXES: {
  key: keyof Omit<PromptBuilderOptions, "tone">;
  label: string;
}[] = [
  { key: "replaceInPlace", label: "完成スライドの既存文字量を見本に差し替え" },
  { key: "preserveLayout", label: "図形・座標・フォントサイズを維持" },
  { key: "noNewElements", label: "新規スライド・図形・枠の追加禁止" },
  { key: "conciseBullets", label: "体言止め・簡潔表現（文字溢れ防止）" },
];

export const SubmitTemplateModal: React.FC<SubmitTemplateModalProps> = ({
  isOpen,
  dataMode = "mock",
  isAuthenticated = false,
  tagSuggestions = [],
  onSignIn,
  onClose,
  onPublish,
}) => {
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [needsAuthForAnalyze, setNeedsAuthForAnalyze] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [analysisStepIdx, setAnalysisStepIdx] = useState(0);
  const [analysisResult, setAnalysisResult] =
    useState<UrlAnalysisResult | null>(null);
  const [analyzedUrl, setAnalyzedUrl] = useState<string | null>(null);

  // Step B form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>(["LT・登壇"]);
  const [pageRoles, setPageRoles] = useState<SuggestedSlidePage[]>([]);
  const [promptOptions, setPromptOptions] = useState<PromptBuilderOptions>(
    DEFAULT_PROMPT_BUILDER_OPTIONS
  );
  const [basePrompt, setBasePrompt] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const onCloseRef = useRef(onClose);
  const wasOpenRef = useRef(isOpen);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const resetAll = useCallback(() => {
    clearTimers();
    setUrlInput("");
    setUrlError(null);
    setNeedsAuthForAnalyze(false);
    setIsAnalyzing(false);
    setIsPublishing(false);
    setAnalysisStepIdx(0);
    setAnalysisResult(null);
    setAnalyzedUrl(null);
    setTitle("");
    setDescription("");
    setTags(["LT・登壇"]);
    setPageRoles([]);
    setPromptOptions(DEFAULT_PROMPT_BUILDER_OPTIONS);
    setBasePrompt("");
    setFormError(null);
  }, [clearTimers]);

  const handleClose = useCallback(() => {
    resetAll();
    onCloseRef.current();
  }, [resetAll]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      resetAll();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, resetAll]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const rebuildStructuredPrompt = (
    nextTitle: string,
    nextPages: SuggestedSlidePage[],
    nextOptions: PromptBuilderOptions
  ) => {
    setBasePrompt(
      buildStructuredBasePrompt({
        title: nextTitle,
        pages: nextPages,
        options: nextOptions,
      })
    );
  };

  const handleAnalyze = async () => {
    clearTimers();
    setUrlError(null);
    setNeedsAuthForAnalyze(false);
    setFormError(null);

    const localValidation = analyzeGoogleSlidesUrl(urlInput);
    if (!localValidation.valid) {
      setAnalysisResult(null);
      setUrlError(
        localValidation.error ?? "有効な Google Slides URL を入力してください。"
      );
      return;
    }

    if (dataMode === "remote") {
      setIsAnalyzing(true);
      setAnalysisResult(null);
      setAnalysisStepIdx(0);
      try {
        const remoteResult = await templateService.analyzeSlidesUrlRemote(
          urlInput
        );
        const resolvedTitle =
          title.trim() ||
          remoteResult.suggestedTitle ||
          "コミュニティ共有 AI スライドテンプレート";
        setIsAnalyzing(false);
        setAnalysisResult(remoteResult);
        setAnalyzedUrl(urlInput.trim());
        setPageRoles(remoteResult.suggestedPages);
        setTitle(resolvedTitle);
        setDescription((prev) =>
          prev.trim()
            ? prev
            : "Google Slides API で構造確認済みの共有テンプレートです。"
        );
        rebuildStructuredPrompt(
          resolvedTitle,
          remoteResult.suggestedPages,
          promptOptions
        );
      } catch (err) {
        setIsAnalyzing(false);
        setAnalysisResult(null);
        if (err instanceof RemoteApiError && err.code === "AUTH_REQUIRED") {
          setNeedsAuthForAnalyze(true);
        }
        setUrlError(
          err instanceof Error
            ? err.message
            : "Google Slides API での解析に失敗しました。"
        );
      }
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisStepIdx(0);

    const t1 = window.setTimeout(() => setAnalysisStepIdx(1), 400);
    const t2 = window.setTimeout(() => setAnalysisStepIdx(2), 800);
    const t3 = window.setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult(localValidation);
      setAnalyzedUrl(urlInput.trim());
      setPageRoles(localValidation.suggestedPages);
      setBasePrompt(localValidation.suggestedPrompt);
      setTitle((prev) =>
        prev.trim() ? prev : "コミュニティ共有 AI スライドテンプレート"
      );
      setDescription((prev) =>
        prev.trim()
          ? prev
          : "Google Slides の既存レイアウトを保持したまま、Antigravity で安定したスライド生成を行うための共有テンプレート。"
      );
    }, 1200);

    timersRef.current.push(t1, t2, t3);
  };

  const updatePageRoleLabel = (index: number, value: string) => {
    setFormError(null);
    const cleanShort =
      value
        .replace(/^P\d+:\s*/i, "")
        .trim()
        .slice(0, 12) || `P${index + 1}`;
    const nextPages = pageRoles.map((item, idx) =>
      idx === index ? { ...item, roleLabel: value, shortLabel: cleanShort } : item
    );
    setPageRoles(nextPages);
  };

  const updatePageRolePreset = (index: number, nextLayout: SlideLayoutType) => {
    setFormError(null);
    const preset =
      ROLE_PRESETS.find((p) => p.value === nextLayout) ?? ROLE_PRESETS[0];
    const nextPages = pageRoles.map((item, idx) => {
      if (idx !== index) return item;
      const pageNum = item.pageNumber || idx + 1;
      return {
        ...item,
        layoutType: nextLayout,
        shortLabel: preset.shortLabel,
        roleLabel:
          nextLayout === "custom"
            ? item.roleLabel
            : `P${pageNum}: ${preset.label}`,
      };
    });
    setPageRoles(nextPages);
    rebuildStructuredPrompt(title, nextPages, promptOptions);
  };

  const toggleConstraint = (key: keyof Omit<PromptBuilderOptions, "tone">) => {
    const nextOptions: PromptBuilderOptions = {
      ...promptOptions,
      [key]: !promptOptions[key],
    };
    setPromptOptions(nextOptions);
    rebuildStructuredPrompt(title, pageRoles, nextOptions);
  };

  const updateTone = (tone: PromptTone) => {
    const nextOptions: PromptBuilderOptions = { ...promptOptions, tone };
    setPromptOptions(nextOptions);
    rebuildStructuredPrompt(title, pageRoles, nextOptions);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !analysisResult ||
      !analysisResult.presentationId ||
      urlInput.trim() !== analyzedUrl
    ) {
      setFormError("先に Step A の URL 構造解析を完了してください。");
      return;
    }
    if (!title.trim()) {
      setFormError("テンプレートのタイトルを入力してください。");
      return;
    }
    if (!description.trim()) {
      setFormError("テンプレートの説明文を入力してください。");
      return;
    }
    if (!basePrompt.trim()) {
      setFormError("Antigravity 用基本プロンプトを入力してください。");
      return;
    }

    setIsPublishing(true);
    try {
      await onPublish({
        title: title.trim(),
        description: description.trim(),
        tags: tags.length > 0 ? tags : ["一般"],
        googleSlidesUrl: analysisResult.normalizedUrl ?? urlInput.trim(),
        presentationId: analysisResult.presentationId,
        pageRoles: pageRoles.map(({ thumbnailUrl: _thumb, ...rest }) => rest),
        basePrompt: basePrompt.trim(),
      });
      resetAll();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "テンプレートの公開中にエラーが発生しました。"
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-6 py-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-zinc-500">
              <Sparkles className="h-3.5 w-3.5 text-zinc-900" />
              SUBMIT TEMPLATE TO COMMUNITY
            </div>
            <h2
              id="submit-modal-title"
              className="mt-1 text-lg font-bold tracking-tight text-zinc-950"
            >
              テンプレートを投稿する
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="投稿モーダルを閉じる"
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP A: URL Verification & Structural Analysis */}
          <section className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 font-mono text-xs font-bold text-white">
                  A
                </span>
                <h3 className="text-sm font-bold text-zinc-950">
                  Google Slides URL 検証＆構造チェック
                </h3>
              </div>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  clearTimers();
                  setIsAnalyzing(false);
                  setUrlInput(SAMPLE_SLIDES_URL);
                  setUrlError(null);
                  setNeedsAuthForAnalyze(false);
                  setFormError(null);
                  if (analyzedUrl && SAMPLE_SLIDES_URL !== analyzedUrl) {
                    setAnalysisResult(null);
                    setAnalyzedUrl(null);
                  }
                }}
                className="font-mono text-[11px] text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                サンプル URL を入力
              </button>
            </div>

            <p className="mt-2 text-xs text-zinc-600">
              公開共有設定（「リンクを知っている全員が閲覧可」）の完成済み Google Slides URL を入力すると、実ページ数とテキスト要素を解析します。
            </p>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                disabled={isAnalyzing}
                value={urlInput}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  if (isAnalyzing) {
                    clearTimers();
                    setIsAnalyzing(false);
                  }
                  setUrlInput(nextVal);
                  setUrlError(null);
                  setNeedsAuthForAnalyze(false);
                  setFormError(null);
                  if (analyzedUrl && nextVal.trim() !== analyzedUrl) {
                    setAnalysisResult(null);
                    setAnalyzedUrl(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (!isAnalyzing) void handleAnalyze();
                  }
                }}
                placeholder="https://docs.google.com/presentation/d/.../edit"
                aria-label="Google Slides 共有 URL"
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100 disabled:text-zinc-500"
              />
              <button
                type="button"
                onClick={() => void handleAnalyze()}
                disabled={isAnalyzing}
                data-testid="analyze-url-btn"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>解析中...</span>
                  </>
                ) : (
                  <>
                    <ScanSearch className="h-3.5 w-3.5" />
                    <span>構造を解析</span>
                  </>
                )}
              </button>
            </div>

            {urlError && (
              <div
                role="alert"
                className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                <div className="inline-flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{urlError}</span>
                </div>
                {(needsAuthForAnalyze ||
                  (dataMode === "remote" && !isAuthenticated)) &&
                  onSignIn && (
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="inline-flex items-center gap-1 rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                    >
                      <LogIn className="h-3 w-3" />
                      <span>Google でログイン</span>
                    </button>
                  )}
              </div>
            )}

            {/* Animated Analysis Progress */}
            {isAnalyzing && (
              <div
                data-testid="analysis-loading"
                className="mt-4 rounded-xl border border-zinc-200 bg-white p-4"
              >
                <div className="space-y-2.5">
                  {ANALYSIS_STEPS.map((step, idx) => {
                    const isDone = idx < analysisStepIdx;
                    const isCurrent = idx === analysisStepIdx;
                    return (
                      <div key={step} className="flex items-center gap-2.5">
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : isCurrent ? (
                          <Loader2 className="h-4 w-4 animate-spin text-zinc-900" />
                        ) : (
                          <span className="h-4 w-4 rounded-full border border-zinc-200" />
                        )}
                        <span
                          className={`font-mono text-xs ${
                            isCurrent
                              ? "font-semibold text-zinc-950"
                              : isDone
                              ? "text-zinc-600"
                              : "text-zinc-400"
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Diagnostic Result Card */}
            {analysisResult && !isAnalyzing && (
              <div
                data-testid="analysis-result-card"
                className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="font-mono text-xs font-bold text-emerald-900">
                      {analysisResult.summaryText}
                    </span>
                  </div>
                  <span className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 font-mono text-[10px] text-emerald-800">
                    {analysisResult.detectedPageCount} pages detected
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {analysisResult.checks.map((check) => (
                    <div
                      key={check.label}
                      className="rounded-lg border border-emerald-200/80 bg-white p-2.5"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-900">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{check.label}</span>
                      </div>
                      <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
                        {check.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* STEP B: Metadata & Publish */}
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                  analysisResult
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-200 bg-zinc-100 text-zinc-400"
                }`}
              >
                B
              </span>
              <h3 className="text-sm font-bold text-zinc-950">
                詳細設定＆公開
              </h3>
              {!analysisResult && (
                <span className="font-mono text-[11px] text-zinc-400">
                  （Step A の解析完了後に入力できます）
                </span>
              )}
            </div>

            <fieldset
              disabled={!analysisResult || isAnalyzing}
              className="space-y-4 disabled:opacity-50"
            >
              {/* Title */}
              <div>
                <label
                  htmlFor="tpl-title-input"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  テンプレートタイトル
                </label>
                <input
                  id="tpl-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="例: Gemini 実装LT向けクリーン技術デッキ"
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="tpl-desc-input"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  説明文
                </label>
                <textarea
                  id="tpl-desc-input"
                  rows={2}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="どんな発表・資料向けか、レイアウト崩れを防ぐ工夫を記載..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              {/* Unified #Tags Input (absorbing Design Theme & Categories) */}
              <div>
                <label
                  htmlFor="tpl-tags-input"
                  className="mb-1.5 block text-xs font-semibold text-zinc-800"
                >
                  タグ（# で追加・デザインテーマもタグとして登録）
                </label>
                <TagInput
                  tags={tags}
                  onChange={(next) => {
                    setTags(next);
                    if (formError) setFormError(null);
                  }}
                  suggestions={tagSuggestions}
                  disabled={!analysisResult || isAnalyzing}
                />
              </div>

              {/* Flexible Slide Page Roles Editor (Preset + Custom Text) */}
              {pageRoles.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-zinc-800">
                    各ページの役割ラベル（プリセット選択 ＋ 自由編集）
                  </span>
                  <div className="mt-1.5 space-y-2">
                    {pageRoles.map((page, idx) => (
                      <div
                        key={page.pageNumber}
                        className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 sm:flex-row sm:items-center"
                      >
                        <span className="font-mono text-[10px] font-bold text-zinc-500 shrink-0">
                          P{page.pageNumber}
                        </span>
                        <select
                          aria-label={`P${page.pageNumber} 役割プリセット`}
                          value={page.layoutType}
                          onChange={(e) =>
                            updatePageRolePreset(
                              idx,
                              e.target.value as SlideLayoutType
                            )
                          }
                          className="rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[11px] text-zinc-700 focus:border-zinc-900 focus:outline-none"
                        >
                          {ROLE_PRESETS.map((preset) => (
                            <option key={preset.value} value={preset.value}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          aria-label={`P${page.pageNumber} 役割ラベル`}
                          value={page.roleLabel}
                          onChange={(e) =>
                            updatePageRoleLabel(idx, e.target.value)
                          }
                          placeholder={`P${page.pageNumber}: 自由に入力`}
                          className="flex-1 rounded-md border border-zinc-200/80 bg-white px-2.5 py-1 font-mono text-[11px] text-zinc-800 focus:border-zinc-900 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Zero-LLM-Cost Structured Antigravity Prompt Builder */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                    <Wand2 className="h-3.5 w-3.5 text-zinc-700" />
                    <span>Antigravity 用プロンプト自動組み立て（APIコスト不要）</span>
                  </div>
                  <select
                    aria-label="出力トーン"
                    value={promptOptions.tone}
                    onChange={(e) => updateTone(e.target.value as PromptTone)}
                    className="rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[11px] text-zinc-700 focus:border-zinc-900 focus:outline-none"
                  >
                    {PROMPT_TONE_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {CONSTRAINT_CHECKBOXES.map((opt) => (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2 rounded-md border border-zinc-200/80 bg-white px-2.5 py-1.5 text-[11px] text-zinc-700 cursor-pointer hover:border-zinc-300"
                    >
                      <input
                        type="checkbox"
                        checked={promptOptions[opt.key]}
                        onChange={() => toggleConstraint(opt.key)}
                        className="rounded border-zinc-300 text-zinc-950 focus:ring-zinc-900"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="tpl-prompt-input"
                    className="block text-xs font-semibold text-zinc-800"
                  >
                    Antigravity 用基本プロンプト（自動生成・直接編集可）
                  </label>
                  <textarea
                    id="tpl-prompt-input"
                    rows={5}
                    value={basePrompt}
                    onChange={(e) => {
                      setBasePrompt(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  data-testid="publish-template-btn"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>公開中...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      <span>コミュニティに公開する</span>
                    </>
                  )}
                </button>
              </div>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  );
};
