"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { AlertCircle, Layers, Loader2, Plus, RotateCcw, SearchX } from "lucide-react";
import {
  CommunityUser,
  CreateTemplateInput,
  DataMode,
  DriveCopyResult,
  FilterCategory,
  SortOption,
  Template,
} from "@/types/template";
import { collectTagSuggestions } from "@/lib/tagUtils";
import { templateService } from "@/services/templateService";
import { Header } from "@/components/Header";
import { DEFAULT_FILTER_TAGS, FilterBar } from "@/components/FilterBar";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplateDetailModal } from "@/components/TemplateDetailModal";
import { SubmitTemplateModal } from "@/components/SubmitTemplateModal";
import { ToastContainer, ToastMessage } from "@/components/Toast";

interface SlideCraftAppProps {
  initialUser?: CommunityUser;
  initialDataMode?: DataMode;
}

export const SlideCraftApp: React.FC<SlideCraftAppProps> = ({
  initialUser,
  initialDataMode,
}) => {
  const dataMode = initialDataMode ?? templateService.getDataMode();
  const user = useMemo(
    () => initialUser ?? templateService.getCurrentUser(),
    [initialUser]
  );

  const [templates, setTemplates] = useState<Template[]>(() =>
    dataMode === "remote" ? [] : templateService.getInitialSeedTemplates()
  );
  const [isLoading, setIsLoading] = useState<boolean>(dataMode === "remote");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showMockDemos, setShowMockDemos] = useState<boolean>(true);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("すべて");
  const [sortBy, setSortBy] = useState<SortOption>("popular");

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [selectedInitialPage, setSelectedInitialPage] = useState(0);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const loadTemplates = useCallback(async () => {
    setLoadError(null);
    if (dataMode === "remote") {
      setIsLoading(true);
    }
    try {
      const list = await templateService.listTemplates();
      setTemplates(list);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "テンプレートの読み込みに失敗しました。"
      );
    } finally {
      setIsLoading(false);
    }
  }, [dataMode]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedTemplateId(null);
  }, []);

  const handleCloseSubmit = useCallback(() => {
    setIsSubmitOpen(false);
  }, []);

  const handleSignIn = useCallback(() => {
    void signIn("google");
  }, []);

  const handleSignOut = useCallback(() => {
    void signOut();
  }, []);

  const tagSuggestions = useMemo(
    () => collectTagSuggestions(templates),
    [templates]
  );

  const filterTags = useMemo(() => {
    if (templates.length === 0) return DEFAULT_FILTER_TAGS;
    return tagSuggestions
      .filter((t) => t.count > 0)
      .slice(0, 7)
      .map((t) => t.tag);
  }, [templates.length, tagSuggestions]);

  const filteredTemplates = useMemo(() => {
    return templateService.filterAndSortTemplates(templates, {
      query,
      category: selectedCategory,
      sortBy,
      includeMockDemos: dataMode === "remote" ? true : showMockDemos,
    });
  }, [templates, query, selectedCategory, sortBy, showMockDemos, dataMode]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId]
  );

  const handleSelectTemplate = useCallback(
    (template: Template, initialPageIndex: number) => {
      setSelectedInitialPage(initialPageIndex);
      setSelectedTemplateId(template.id);
    },
    []
  );

  const handleToggleLike = useCallback(
    async (templateId: string) => {
      try {
        const updated = await templateService.toggleLike(templateId);
        setTemplates(updated);
      } catch (err) {
        pushToast({
          title: "いいねの更新に失敗しました",
          description: err instanceof Error ? err.message : undefined,
          variant: "info",
        });
      }
    },
    [pushToast]
  );

  const handleCopyPrompt = useCallback(
    async (templateId: string) => {
      try {
        const updated = await templateService.incrementCopyCount(templateId);
        setTemplates(updated);
        pushToast({
          title: "Antigravity 用プロンプトをコピーしました",
          description:
            "クリップボードに保存し、テンプレートの使用回数を更新しました。",
          variant: "success",
        });
      } catch {
        pushToast({
          title: "Antigravity 用プロンプトをコピーしました",
          description: "クリップボードに保存しました。",
          variant: "success",
        });
      }
    },
    [pushToast]
  );

  const handleCopyToDrive = useCallback(
    async (template: Template): Promise<DriveCopyResult | null> => {
      const result = await templateService.copyTemplateToDrive({
        presentationId: template.presentationId,
        googleSlidesUrl: template.googleSlidesUrl,
        title: template.title,
      });
      pushToast({
        title: "自分の Google Drive に複製しました",
        description:
          "新しい Presentation ID を Step 2 のプロンプトに自動設定しました。",
        variant: "success",
      });
      return result;
    },
    [pushToast]
  );

  const handleOpenExternalDemoNotice = useCallback(
    (previewUrl: string, isMockDemo: boolean) => {
      pushToast({
        title: isMockDemo
          ? "モックデモ用 Google Slides URL を新しいタブで開きました"
          : "Google Slides テンプレートを新しいタブで開きました",
        description: isMockDemo
          ? `変換URL (${previewUrl.slice(0, 46)}...) を開きました。デモ用IDのためGoogle側では未存在表示になりますが、Step 2 の「テスト用 URL を試す」で動的プロンプト生成を体験できます。`
          : "複製したスライドの URL をコピーして Step 2 に貼り付けてください。",
        variant: "info",
      });
    },
    [pushToast]
  );

  const handlePublishTemplate = useCallback(
    async (input: CreateTemplateInput) => {
      const created = await templateService.createTemplate(input);
      const updatedList = await templateService.listTemplates();
      setTemplates(updatedList);
      setSelectedCategory("すべて");
      setQuery("");
      setSortBy("newest");
      setIsSubmitOpen(false);

      pushToast({
        title: "テンプレートをコミュニティに公開しました",
        description: `「${created.title}」をギャラリーの先頭に追加しました。`,
        variant: "success",
      });
    },
    [pushToast]
  );

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategory("すべて");
    setShowMockDemos(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex flex-col">
      <Header
        user={user}
        dataMode={dataMode}
        onOpenSubmit={() => setIsSubmitOpen(true)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalCount={templates.length}
        filteredCount={filteredTemplates.length}
        filterTags={filterTags}
        showMockDemos={showMockDemos}
        onToggleMockDemos={dataMode === "mock" ? setShowMockDemos : undefined}
      />

      {/* Gallery Grid */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loadError && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadTemplates()}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              再読み込み
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center rounded-2xl border border-zinc-200/80 bg-white py-20 text-xs text-zinc-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-zinc-900" />
            <span>テンプレートを読み込んでいます...</span>
          </div>
        ) : templates.length === 0 ? (
          <div
            data-testid="empty-repository-state"
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-zinc-900">
              まだテンプレートが投稿されていません
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Google Slides の URL を共有して、最初のテンプレートをコミュニティに公開しましょう。
            </p>
            <button
              type="button"
              onClick={() => setIsSubmitOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              最初のテンプレートを投稿する
            </button>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500">
              <SearchX className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-zinc-900">
              条件に一致するテンプレートが見つかりません
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              検索キーワードを変更するか、タグフィルターをリセットしてください。
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              フィルターをリセット
            </button>
          </div>
        ) : (
          <div
            data-testid="template-gallery-grid"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                dataMode={dataMode}
                onSelect={handleSelectTemplate}
                onToggleLike={handleToggleLike}
              />
            ))}
          </div>
        )}
      </main>

      {/* Subtle Minimal Footer */}
      <footer className="border-t border-zinc-200/80 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-mono text-[11px]">
            Share-Slides for Antigravity • Google AI Community (
            {dataMode === "remote" ? "Drive + Supabase" : "MVP Mock"})
          </span>
          <span className="font-mono text-[11px] text-zinc-400">
            Hover cards to scrub slides • Click to copy & build dynamic prompts
          </span>
        </div>
      </footer>

      {/* Detail Modal */}
      <TemplateDetailModal
        template={selectedTemplate}
        initialPageIndex={selectedInitialPage}
        dataMode={dataMode}
        isAuthenticated={Boolean(user.isAuthenticated)}
        onClose={handleCloseDetail}
        onToggleLike={handleToggleLike}
        onCopyPrompt={handleCopyPrompt}
        onOpenExternalDemoNotice={handleOpenExternalDemoNotice}
        onCopyToDrive={handleCopyToDrive}
        onSignIn={handleSignIn}
      />

      {/* Submission Modal */}
      <SubmitTemplateModal
        isOpen={isSubmitOpen}
        dataMode={dataMode}
        isAuthenticated={Boolean(user.isAuthenticated)}
        tagSuggestions={tagSuggestions}
        onSignIn={handleSignIn}
        onClose={handleCloseSubmit}
        onPublish={handlePublishTemplate}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
