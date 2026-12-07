"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, SearchX } from "lucide-react";
import {
  CreateTemplateInput,
  FilterCategory,
  SortOption,
  Template,
} from "@/types/template";
import { templateService } from "@/services/templateService";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplateDetailModal } from "@/components/TemplateDetailModal";
import { SubmitTemplateModal } from "@/components/SubmitTemplateModal";
import { ToastContainer, ToastMessage } from "@/components/Toast";

export const SlideCraftApp: React.FC = () => {
  const user = useMemo(() => templateService.getCurrentUser(), []);

  const [templates, setTemplates] = useState<Template[]>(() =>
    templateService.getInitialSeedTemplates()
  );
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

  // Hydrate persisted state (custom templates, likes, copy counts) after mount
  useEffect(() => {
    setTemplates(templateService.getTemplates());
  }, []);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
    toastTimersRef.current.set(id, timerId);
  };

  const dismissToast = (id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCloseDetail = useCallback(() => {
    setSelectedTemplateId(null);
  }, []);

  const handleCloseSubmit = useCallback(() => {
    setIsSubmitOpen(false);
  }, []);

  const filteredTemplates = useMemo(() => {
    return templateService.filterAndSortTemplates(templates, {
      query,
      category: selectedCategory,
      sortBy,
    });
  }, [templates, query, selectedCategory, sortBy]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId]
  );

  const handleSelectTemplate = (template: Template, initialPageIndex: number) => {
    setSelectedInitialPage(initialPageIndex);
    setSelectedTemplateId(template.id);
  };

  const handleToggleLike = (templateId: string) => {
    const updated = templateService.toggleLike(templateId);
    setTemplates(updated);
  };

  const handleCopyPrompt = (templateId: string) => {
    const updated = templateService.incrementCopyCount(templateId);
    setTemplates(updated);
    pushToast({
      title: "Antigravity 用プロンプトをコピーしました",
      description: "クリップボードに保存し、テンプレートの使用回数を更新しました。",
      variant: "success",
    });
  };

  const handleOpenExternalDemoNotice = (
    previewUrl: string,
    isMockDemo: boolean
  ) => {
    pushToast({
      title: isMockDemo
        ? "モックデモ用 Google Slides URL を新しいタブで開きました"
        : "Google Slides テンプレートを新しいタブで開きました",
      description: isMockDemo
        ? `変換URL (${previewUrl.slice(0, 46)}...) を開きました。デモ用IDのためGoogle側では未存在表示になりますが、Step 2 の「テスト用 URL を試す」で動的プロンプト生成を体験できます。`
        : "複製したスライドの URL をコピーして Step 2 に貼り付けてください。",
      variant: "info",
    });
  };

  const handlePublishTemplate = (input: CreateTemplateInput) => {
    const created = templateService.createTemplate(input);
    setTemplates(templateService.getTemplates());
    setSelectedCategory("すべて");
    setQuery("");
    setSortBy("newest");
    setIsSubmitOpen(false);

    pushToast({
      title: "テンプレートをコミュニティに公開しました",
      description: `「${created.title}」をギャラリーの先頭に追加しました。`,
      variant: "success",
    });
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedCategory("すべて");
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex flex-col">
      <Header user={user} onOpenSubmit={() => setIsSubmitOpen(true)} />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalCount={templates.length}
        filteredCount={filteredTemplates.length}
      />

      {/* Gallery Grid */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {filteredTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500">
              <SearchX className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-zinc-900">
              条件に一致するテンプレートが見つかりません
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              検索キーワードを変更するか、カテゴリフィルターをリセットしてください。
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
            SlideCraft for Antigravity • Google AI Community MVP Prototype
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
        onClose={handleCloseDetail}
        onToggleLike={handleToggleLike}
        onCopyPrompt={handleCopyPrompt}
        onOpenExternalDemoNotice={handleOpenExternalDemoNotice}
      />

      {/* Submission Modal */}
      <SubmitTemplateModal
        isOpen={isSubmitOpen}
        onClose={handleCloseSubmit}
        onPublish={handlePublishTemplate}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
