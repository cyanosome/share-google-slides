"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FolderPlus,
  Heart,
  Layers,
  Loader2,
  LogIn,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { DataMode, DriveCopyResult, Template } from "@/types/template";
import {
  buildDynamicAntigravityPrompt,
  convertToTemplatePreviewUrl,
  extractPresentationId,
  formatShortPresentationId,
} from "@/services/templateService";
import { SlideCanvas } from "@/components/SlideCanvas";

interface TemplateDetailModalProps {
  template: Template | null;
  initialPageIndex?: number;
  dataMode?: DataMode;
  isAuthenticated?: boolean;
  onClose: () => void;
  onToggleLike: (templateId: string) => void;
  onCopyPrompt: (templateId: string) => void;
  onOpenExternalDemoNotice: (previewUrl: string, isMockDemo: boolean) => void;
  onCopyToDrive?: (template: Template) => Promise<DriveCopyResult | null>;
  onSignIn?: () => void;
}

type InspectionTab = "slides" | "showcase";

export const TemplateDetailModal: React.FC<TemplateDetailModalProps> = ({
  template,
  initialPageIndex = 0,
  dataMode = "mock",
  isAuthenticated = false,
  onClose,
  onToggleLike,
  onCopyPrompt,
  onOpenExternalDemoNotice,
  onCopyToDrive,
  onSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<InspectionTab>("slides");
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(initialPageIndex);
  const [showcaseSlideIdx, setShowcaseSlideIdx] = useState(0);
  const [userSlideInput, setUserSlideInput] = useState("");
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [isCopyingToDrive, setIsCopyingToDrive] = useState(false);
  const [copiedDriveResult, setCopiedDriveResult] =
    useState<DriveCopyResult | null>(null);
  const [driveCopyError, setDriveCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copySessionRef = useRef(0);
  const onCloseRef = useRef(onClose);
  const activeTabRef = useRef(activeTab);
  const pageCountRef = useRef(template?.pages.length ?? 0);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    pageCountRef.current = template?.pages.length ?? 0;
  }, [template?.pages.length]);

  const clearCopyTimer = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearCopyTimer();
  }, [clearCopyTimer]);

  // Sync page selection, reset slide URL input, and clear any active copy timer on template change/close
  useEffect(() => {
    copySessionRef.current += 1;
    clearCopyTimer();
    setCopiedJustNow(false);

    if (template) {
      setActiveTab("slides");
      setSelectedSlideIdx(
        Math.min(
          Math.max(0, initialPageIndex),
          Math.max(0, template.pages.length - 1)
        )
      );
      setShowcaseSlideIdx(0);
      setUserSlideInput("");
      setIsCopyingToDrive(false);
      setCopiedDriveResult(null);
      setDriveCopyError(null);
    }
  }, [template?.id, initialPageIndex, clearCopyTimer]);

  // Lock background scroll and handle keyboard navigation while modal is open
  const isModalOpen = Boolean(template);
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const totalPagesCount = pageCountRef.current;
      if (activeTabRef.current === "slides" && totalPagesCount > 1) {
        if (e.key === "ArrowRight") {
          setSelectedSlideIdx((prev) =>
            prev >= totalPagesCount - 1 ? 0 : prev + 1
          );
        } else if (e.key === "ArrowLeft") {
          setSelectedSlideIdx((prev) =>
            prev <= 0 ? totalPagesCount - 1 : prev - 1
          );
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen]);

  const parsedInput = useMemo(
    () => extractPresentationId(userSlideInput),
    [userSlideInput]
  );

  const generatedPrompt = useMemo(() => {
    if (!template) return "";
    return buildDynamicAntigravityPrompt(template, parsedInput.id);
  }, [template, parsedInput.id]);

  if (!template) return null;

  const pages = template.pages;
  const activePage = pages[selectedSlideIdx] ?? pages[0];
  const showcase = template.showcaseExamples[0];
  const showcaseSlides = showcase?.slides ?? [];
  const activeShowcaseSlide =
    showcaseSlides[showcaseSlideIdx] ?? showcaseSlides[0];
  const templatePreviewUrl = convertToTemplatePreviewUrl(
    template.googleSlidesUrl
  );

  const handleOpenTemplate = () => {
    window.open(templatePreviewUrl, "_blank", "noopener,noreferrer");
    onOpenExternalDemoNotice(
      templatePreviewUrl,
      Boolean(template.isMockDemo)
    );
  };

  const handleCopyToDriveClick = async () => {
    if (!onCopyToDrive) return;
    setDriveCopyError(null);
    if (!isAuthenticated) {
      setDriveCopyError(
        "自分の Google Drive へ直接複製するには Google ログインが必要です。"
      );
      return;
    }

    setIsCopyingToDrive(true);
    try {
      const result = await onCopyToDrive(template);
      if (result) {
        setCopiedDriveResult(result);
        setUserSlideInput(result.googleSlidesUrl);
      }
    } catch (err) {
      setDriveCopyError(
        err instanceof Error
          ? err.message
          : "Google Drive への複製に失敗しました。"
      );
    } finally {
      setIsCopyingToDrive(false);
    }
  };

  const copyWithTextareaFallback = (text: string) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  };

  const handleCopyPromptClick = async () => {
    const sessionAtClick = copySessionRef.current;
    const templateIdAtClick = template.id;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(generatedPrompt);
      } else {
        copyWithTextareaFallback(generatedPrompt);
      }
    } catch {
      try {
        copyWithTextareaFallback(generatedPrompt);
      } catch {
        // Fallback or clipboard blocked; still record copy event for MVP UX
      }
    }
    onCopyPrompt(templateIdAtClick);
    if (copySessionRef.current !== sessionAtClick) {
      return;
    }
    setCopiedJustNow(true);
    clearCopyTimer();
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedJustNow(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Antigravity Ready {template.antigravityScore}%
              </span>
              {template.categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                >
                  {cat}
                </span>
              ))}
              <span className="font-mono text-[11px] text-zinc-400">
                Theme: {template.theme}
              </span>
            </div>

            <h2
              id="detail-modal-title"
              className="mt-2 text-lg font-bold tracking-tight text-zinc-950 sm:text-xl"
            >
              {template.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              {template.description}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(template.id)}
              aria-pressed={Boolean(template.isLiked)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                template.isLiked
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  template.isLiked ? "fill-rose-500 text-rose-500" : ""
                }`}
              />
              <span>{template.likeCount}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="モーダルを閉じる"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Content Split Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT / TOP AREA: Visual Inspection */}
            <div className="border-b border-zinc-200/80 bg-zinc-50/70 p-5 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
              {/* Inspection Tabs */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex rounded-lg border border-zinc-200 bg-white p-1"
                  role="tablist"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "slides"}
                    onClick={() => setActiveTab("slides")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === "slides"
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    テンプレート構成 ({pages.length}枚)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "showcase"}
                    onClick={() => setActiveTab("showcase")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === "showcase"
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Antigravity 生成作例 (Showcase)
                  </button>
                </div>

                {/* Author mini info */}
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[9px] font-semibold ${template.author.avatarBg}`}
                  >
                    {template.author.avatarInitials}
                  </span>
                  <span className="font-medium text-zinc-700">
                    {template.author.name}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    • {template.copyCount} uses
                  </span>
                </div>
              </div>

              {activeTab === "slides" && activePage && (
                <div>
                  {/* Large Main Preview (100% unobstructed) */}
                  <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white">
                    <SlideCanvas
                      visualStyle={template.visualStyle}
                      layoutType={activePage.layoutType}
                      pageNumber={activePage.pageNumber}
                      totalPages={pages.length}
                      data={activePage.previewData}
                    />
                  </div>

                  {/* AI Role & Constraints Card */}
                  <div className="mt-3.5 rounded-xl border border-zinc-200 bg-white p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-900">
                        {activePage.roleLabel}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                        <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                          見出し ≤{activePage.constraints.maxTitleChars}文字
                        </span>
                        <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                          本文 ≤{activePage.constraints.maxBodyChars}文字
                        </span>
                        {activePage.constraints.maxItems && (
                          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5">
                            要素上限 {activePage.constraints.maxItems}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      <span className="font-mono font-semibold text-zinc-800 mr-1.5">
                        AI役割指示:
                      </span>
                      {activePage.aiInstruction}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                      Constraint: {activePage.constraints.note}
                    </p>
                  </div>

                  {/* All-Page Thumbnail Strip with Prev/Next Controls */}
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-medium text-zinc-500">
                        ALL PAGES & AI ROLES (クリックで切替)
                      </span>
                      <div className="flex items-center gap-1.5">
                        {pages.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedSlideIdx((prev) =>
                                  prev === 0 ? pages.length - 1 : prev - 1
                                )
                              }
                              aria-label="前のスライド"
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 cursor-pointer"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedSlideIdx((prev) =>
                                  prev === pages.length - 1 ? 0 : prev + 1
                                )
                              }
                              aria-label="次のスライド"
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950 cursor-pointer"
                            >
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <span className="ml-1 font-mono text-[11px] font-medium text-zinc-500">
                          {selectedSlideIdx + 1} / {pages.length}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                      {pages.map((page, idx) => {
                        const isSelected = idx === selectedSlideIdx;
                        return (
                          <button
                            key={page.id}
                            type="button"
                            onClick={() => setSelectedSlideIdx(idx)}
                            className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all cursor-pointer ${
                              isSelected
                                ? "border-zinc-950 ring-2 ring-zinc-950/15 bg-white"
                                : "border-zinc-200 bg-white hover:border-zinc-300"
                            }`}
                          >
                            <div className="border-b border-zinc-100">
                              <SlideCanvas
                                visualStyle={template.visualStyle}
                                layoutType={page.layoutType}
                                pageNumber={page.pageNumber}
                                totalPages={pages.length}
                                data={page.previewData}
                              />
                            </div>
                            <div className="px-2 py-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-semibold text-zinc-900">
                                  P{page.pageNumber}
                                </span>
                                <span className="truncate font-mono text-[10px] text-zinc-500">
                                  {page.shortLabel}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "showcase" && !showcase && (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-center text-xs text-zinc-500">
                  このテンプレートの生成作例（Showcase）はまだ登録されていません。
                </div>
              )}

              {activeTab === "showcase" && showcase && (
                <div className="space-y-4">
                  {/* Showcase Meta & Prompt */}
                  <div className="rounded-xl border border-zinc-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-zinc-500">
                        SHOWCASE EXAMPLE
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-800">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        {showcase.layoutCheckLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-zinc-950">
                      {showcase.title}
                    </h3>

                    <div className="mt-3 rounded-lg border border-zinc-200/80 bg-zinc-50 p-3">
                      <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-semibold text-zinc-500">
                        <Terminal className="h-3 w-3" />
                        Antigravity への追加プロンプト例
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-700">
                        「{showcase.userPrompt}」
                      </p>
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-zinc-500">
                      {showcase.generatedNote}
                    </p>
                  </div>

                  {/* Showcase Rendered Slide */}
                  {activeShowcaseSlide && (
                    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                      <SlideCanvas
                        visualStyle={template.visualStyle}
                        layoutType={activeShowcaseSlide.layoutType}
                        pageNumber={activeShowcaseSlide.pageNumber}
                        totalPages={template.slideCount}
                        data={activeShowcaseSlide.previewData}
                      />
                    </div>
                  )}

                  {/* Showcase Page Selector */}
                  {showcaseSlides.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {showcaseSlides.map((scSlide, idx) => {
                        const isSelected = idx === showcaseSlideIdx;
                        return (
                          <button
                            key={scSlide.pageNumber}
                            type="button"
                            onClick={() => setShowcaseSlideIdx(idx)}
                            className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
                            }`}
                          >
                            {scSlide.roleLabel}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT / BOTTOM AREA: 2-Step Workflow Execution Panel */}
            <div className="flex flex-col gap-5 bg-white p-5 sm:p-6 lg:col-span-5">
              {/* Step 1: Copy to Drive */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 font-mono text-xs font-bold text-white">
                      1
                    </span>
                    <h3 className="text-sm font-bold text-zinc-950">
                      Google Slides を自分の Drive にコピー
                    </h3>
                  </div>
                  {template.isMockDemo ? (
                    <span className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
                      Demo URL
                    </span>
                  ) : (
                    <span className="rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] text-sky-700">
                      Drive 連携
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  {dataMode === "remote" && !template.isMockDemo
                    ? "自分の Google Drive に直接複製すると、Step 2 へ新しい Presentation ID が自動反映されます。手動で開く場合は下のプレビューリンクも利用できます。"
                    : "テンプレート用プレビュー画面を開き、右上の「テンプレートを使用」から自分の Google Drive に複製してください。"}
                </p>

                <div className="mt-2.5 truncate rounded-md border border-zinc-200/80 bg-white px-2.5 py-1.5 font-mono text-[10px] text-zinc-500">
                  {templatePreviewUrl}
                </div>

                {dataMode === "remote" && !template.isMockDemo && onCopyToDrive && (
                  <div className="mt-3 space-y-2">
                    <button
                      type="button"
                      onClick={handleCopyToDriveClick}
                      disabled={isCopyingToDrive}
                      data-testid="copy-to-drive-btn"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                    >
                      {isCopyingToDrive ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>自分の Google Drive に複製中...</span>
                        </>
                      ) : (
                        <>
                          <FolderPlus className="h-3.5 w-3.5" />
                          <span>自分の Google Drive に直接複製 (1-Click)</span>
                        </>
                      )}
                    </button>

                    {driveCopyError && (
                      <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                        <span>{driveCopyError}</span>
                        {!isAuthenticated && onSignIn && (
                          <button
                            type="button"
                            onClick={onSignIn}
                            className="inline-flex w-fit items-center gap-1.5 rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                          >
                            <LogIn className="h-3 w-3" />
                            <span>Google でログイン</span>
                          </button>
                        )}
                      </div>
                    )}

                    {copiedDriveResult && (
                      <div
                        data-testid="copied-drive-success"
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] text-emerald-900"
                      >
                        <span className="font-medium">
                          Drive 複製完了（Step 2 に ID を自動入力済み）
                        </span>
                        <a
                          href={copiedDriveResult.googleSlidesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
                        >
                          <span>複製を開く ↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOpenTemplate}
                  data-testid="open-google-slides-btn"
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-50 cursor-pointer"
                >
                  <span>Google Slides でテンプレートを開く ↗</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Step 2: Dynamic Prompt Builder */}
              <div className="flex flex-1 flex-col rounded-xl border border-zinc-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 font-mono text-xs font-bold text-white">
                      2
                    </span>
                    <h3 className="text-sm font-bold text-zinc-950">
                      動的プロンプトビルダー
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setUserSlideInput(
                        "https://docs.google.com/presentation/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit"
                      )
                    }
                    className="font-mono text-[10px] font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 cursor-pointer"
                  >
                    テスト用 URL を試す
                  </button>
                </div>

                <label
                  htmlFor="presentation-url-input"
                  className="mt-3 block text-xs font-medium text-zinc-700"
                >
                  複製したあなたのスライド URL（または Presentation ID）を貼り付け
                </label>

                <div className="relative mt-1.5">
                  <input
                    id="presentation-url-input"
                    type="text"
                    value={userSlideInput}
                    onChange={(e) => setUserSlideInput(e.target.value)}
                    placeholder="https://docs.google.com/presentation/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit"
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-3 pr-8 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                  {userSlideInput && (
                    <button
                      type="button"
                      onClick={() => setUserSlideInput("")}
                      aria-label="URL入力をクリア"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Live Detection Badge */}
                <div className="mt-2 min-h-[26px]">
                  {parsedInput.id ? (
                    <div
                      data-testid="detected-id-badge"
                      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      <span>
                        ID 検出済み: {formatShortPresentationId(parsedInput.id)}
                      </span>
                    </div>
                  ) : parsedInput.source === "invalid" ? (
                    <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[11px] text-amber-800">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                      <span>
                        /d/ID/ を含む Google Slides URL または ID を入力してください
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] text-zinc-500">
                      <span>
                        未入力時は {"{{YOUR_PRESENTATION_ID}}"} プレースホルダーを使用
                      </span>
                    </div>
                  )}
                </div>

                {/* Real-time Generated Prompt Code Block */}
                <div className="mt-3 flex flex-1 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
                    <span className="font-mono text-[10px] font-medium text-zinc-400">
                      ANTIGRAVITY PROMPT PREVIEW
                    </span>
                    <span className="font-mono text-[10px] text-emerald-400">
                      {parsedInput.id ? "READY" : "TEMPLATE MODE"}
                    </span>
                  </div>
                  <pre
                    data-testid="dynamic-prompt-output"
                    className="max-h-52 overflow-y-auto whitespace-pre-wrap break-words p-3.5 font-mono text-[11px] leading-relaxed text-zinc-200"
                  >
                    {generatedPrompt}
                  </pre>
                </div>

                {/* Copy Action Button */}
                <button
                  type="button"
                  onClick={handleCopyPromptClick}
                  data-testid="copy-prompt-btn"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                >
                  {copiedJustNow ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>コピーしました！（使用回数 +1）</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Antigravity 用プロンプトをコピー</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
