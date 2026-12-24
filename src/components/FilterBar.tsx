"use client";

import React from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import { formatTagWithHash } from "@/lib/tagUtils";
import { FilterCategory, SortOption } from "@/types/template";

export const DEFAULT_FILTER_TAGS: string[] = [
  "LT・登壇",
  "技術解説",
  "プロダクトピッチ",
  "勉強会",
  "ダークモード",
  "ライト",
  "ダーク",
];

interface FilterBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  selectedCategory: FilterCategory;
  onCategoryChange: (cat: FilterCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  totalCount: number;
  filteredCount: number;
  filterTags?: string[];
  showMockDemos?: boolean;
  onToggleMockDemos?: (show: boolean) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  totalCount,
  filteredCount,
  filterTags = DEFAULT_FILTER_TAGS,
  showMockDemos = true,
  onToggleMockDemos,
}) => {
  const pills: FilterCategory[] = ["すべて", ...filterTags];

  return (
    <section className="border-b border-zinc-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Compact Hero Copy */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600">
              <span>Google Slides × Antigravity</span>
              <span className="text-zinc-300">/</span>
              <span>Zero-Friction Workflow</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Antigravity のスライド生成を、最高のテンプレートで。
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
              ホバーで全ページの構成を確認し、Drive に複製して URL を貼るだけ。レイアウト崩れを防ぐ最適化プロンプトを即座に生成します。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-500 shrink-0">
            {onToggleMockDemos && (
              <button
                type="button"
                onClick={() => onToggleMockDemos(!showMockDemos)}
                aria-pressed={!showMockDemos}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  !showMockDemos
                    ? "border-zinc-950 bg-zinc-950 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
                }`}
              >
                {showMockDemos ? "実 Drive のみ表示" : "実 Drive のみ表示中"}
              </button>
            )}
            <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1">
              {filteredCount} / {totalCount} templates
            </span>
          </div>
        </div>

        {/* Search + Unified Tag Filter Pills + Sort Controls */}
        <div className="mt-6 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Tag Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="タグフィルター"
          >
            {pills.map((category) => {
              const isActive = selectedCategory === category;
              const label =
                category === "すべて" ? "すべて" : formatTagWithHash(category);
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11.5px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-zinc-950 text-white"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="タイトル・#タグ・用途で検索..."
                aria-label="テンプレート検索"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-1.5 pl-8 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="検索をクリア"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative flex items-center w-full sm:w-auto">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="並び替え"
                className="w-full sm:w-auto rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 focus:border-zinc-400 focus:outline-none cursor-pointer"
              >
                <option value="popular">人気順 (Copies)</option>
                <option value="newest">新着順</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
