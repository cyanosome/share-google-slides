"use client";

import React, { useState } from "react";
import { Copy, Heart, Layers } from "lucide-react";
import { SlidePreviewFrame } from "@/components/SlidePreviewFrame";
import { formatTagWithHash, getEffectiveTemplateTags } from "@/lib/tagUtils";
import { DataMode, Template } from "@/types/template";

interface TemplateCardProps {
  template: Template;
  dataMode?: DataMode;
  onSelect: (template: Template, initialPageIndex: number) => void;
  onToggleLike: (templateId: string) => void;
}

const TemplateCardComponent: React.FC<TemplateCardProps> = ({
  template,
  dataMode = "mock",
  onSelect,
  onToggleLike,
}) => {
  const [pinnedIndex, setPinnedIndex] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const pages = template.pages;
  const totalPages = pages.length;
  const activeIndex = Math.min(
    Math.max(0, totalPages - 1),
    Math.max(0, hoverIndex ?? pinnedIndex)
  );
  const activePage = pages[activeIndex] ?? pages[0];
  const isScrubbing = hoverIndex !== null;
  const displayTags = getEffectiveTemplateTags(template).slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (totalPages <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(
      0.9999,
      Math.max(0, (e.clientX - rect.left) / rect.width)
    );
    const nextIdx = Math.floor(ratio * totalPages);
    if (nextIdx !== hoverIndex) {
      setHoverIndex(nextIdx);
    }
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  return (
    <article
      data-testid={`template-card-${template.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-white transition-colors duration-150 hover:border-zinc-300"
    >
      {/* Interactive Scrubbing Preview Canvas + Unobstructed Scrubber Strip */}
      <div className="border-b border-zinc-200/70 bg-white">
        <div
          role="button"
          tabIndex={0}
          aria-label={`${template.title} を詳しく見る（全${totalPages}ページ）`}
          onClick={() => onSelect(template, activeIndex)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(template, activeIndex);
            }
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative cursor-pointer bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900"
        >
          {activePage && (
            <SlidePreviewFrame
              presentationId={template.presentationId}
              visualStyle={template.visualStyle}
              page={activePage}
              totalPages={totalPages}
              dataMode={dataMode}
              isMockDemo={template.isMockDemo}
            />
          )}
        </div>

        {/* Bottom Ultra-Thin Clickable Scrubber Progress Segments + Page Status */}
        <div className="border-t border-zinc-200/60 bg-zinc-50/70 px-3 pt-1 pb-2">
          <div className="flex items-center gap-1">
            {pages.map((page, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  aria-label={`ページ ${idx + 1}: ${page.shortLabel} を表示`}
                  onClick={() => {
                    setPinnedIndex(idx);
                    setHoverIndex(null);
                  }}
                  className="group/seg flex-1 py-1 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-900 rounded-sm"
                >
                  <div
                    className={`h-[3px] w-full rounded-full transition-colors duration-150 ${
                      isActive
                        ? "bg-zinc-950"
                        : "bg-zinc-300/80 group-hover/seg:bg-zinc-500"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10px] font-medium text-zinc-500">
              {activePage?.roleLabel}
            </span>
            <span
              data-testid={`card-page-indicator-${template.id}`}
              className={`shrink-0 font-mono text-[10px] font-semibold transition-colors ${
                isScrubbing ? "text-zinc-950" : "text-zinc-500"
              }`}
            >
              {activeIndex + 1} / {totalPages}
            </span>
          </div>
        </div>
      </div>

      {/* Card Body & Metadata */}
      <div
        onClick={() => onSelect(template, activeIndex)}
        className="flex flex-1 flex-col justify-between p-4 cursor-pointer"
      >
        <div>
          {/* Unified Tags Row */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {displayTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10.5px] font-medium text-zinc-600 whitespace-nowrap"
                >
                  {formatTagWithHash(tag)}
                </span>
              ))}
            </div>

            {!template.isMockDemo && (
              <span className="shrink-0 rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-sky-700 whitespace-nowrap">
                Drive
              </span>
            )}
          </div>

          {/* Title & Description */}
          <h2 className="mt-2.5 text-[15px] font-semibold tracking-tight text-zinc-950 group-hover:text-zinc-700 transition-colors line-clamp-1">
            {template.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-500 line-clamp-2">
            {template.description}
          </p>
        </div>

        {/* Footer Metadata */}
        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
          {/* Author */}
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${template.author.avatarBg}`}
            >
              {template.author.avatarInitials}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-zinc-800">
                {template.author.name}
              </div>
            </div>
          </div>

          {/* Slide count, Uses, Like Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
              <Layers className="h-3 w-3 text-zinc-400" />
              {template.slideCount}
            </span>

            <span
              data-testid={`card-uses-${template.id}`}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500"
            >
              <Copy className="h-3 w-3 text-zinc-400" />
              {template.copyCount} uses
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(template.id);
              }}
              aria-label={template.isLiked ? "いいねを取り消す" : "いいねする"}
              aria-pressed={Boolean(template.isLiked)}
              data-testid={`like-btn-${template.id}`}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors cursor-pointer ${
                template.isLiked
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
              }`}
            >
              <Heart
                className={`h-3 w-3 ${
                  template.isLiked ? "fill-rose-500 text-rose-500" : ""
                }`}
              />
              <span>{template.likeCount}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const TemplateCard = React.memo(TemplateCardComponent);
TemplateCard.displayName = "TemplateCard";
