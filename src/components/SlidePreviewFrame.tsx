"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { SlideCanvas } from "@/components/SlideCanvas";
import { DataMode, SlidePage, TemplateVisualStyle } from "@/types/template";

interface SlidePreviewFrameProps {
  presentationId: string;
  visualStyle: TemplateVisualStyle;
  page: SlidePage;
  totalPages: number;
  dataMode?: DataMode;
  isMockDemo?: boolean;
  compact?: boolean;
}

export const SlidePreviewFrame: React.FC<SlidePreviewFrameProps> = ({
  presentationId,
  visualStyle,
  page,
  totalPages,
  dataMode = "mock",
  isMockDemo = false,
  compact = false,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const shouldUseRealSlideImage = dataMode === "remote" && !isMockDemo;

  if (shouldUseRealSlideImage) {
    if (!page.sourcePageId && page.pageNumber > 1) {
      return (
        <div
          data-testid="slide-image-error"
          className="aspect-video w-full flex flex-col items-center justify-center bg-zinc-100 p-3 text-center text-zinc-500"
        >
          <AlertTriangle className={compact ? "h-3.5 w-3.5 text-amber-600" : "h-5 w-5 text-amber-600"} />
          {!compact && (
            <p className="mt-1.5 text-[11px] leading-snug">
              ページ ID（sourcePageId）が未取得のため実画像を表示できません。
            </p>
          )}
        </div>
      );
    }

    const query = page.sourcePageId
      ? `?pageId=${encodeURIComponent(page.sourcePageId)}`
      : "";
    const src = `/api/slides/${encodeURIComponent(presentationId)}/thumbnail${query}`;

    if (failedSrc === src) {
      return (
        <div
          data-testid="slide-image-error"
          className="aspect-video w-full flex flex-col items-center justify-center bg-zinc-100 p-3 text-center text-zinc-600"
        >
          <AlertTriangle className={compact ? "h-3.5 w-3.5 text-amber-600" : "h-5 w-5 text-amber-600"} />
          {!compact && (
            <p className="mt-1.5 text-[11px] leading-snug">
              Google Slides の実画像を取得できませんでした（共有設定またはログイン状態を確認してください）。
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="aspect-video w-full relative overflow-hidden bg-white">
        <img
          src={src}
          alt={page.roleLabel}
          loading="lazy"
          decoding="async"
          onError={() => {
            console.error(
              `[SlidePreviewFrame] Failed to load Google Slides thumbnail: presentationId=${presentationId}, pageId=${page.sourcePageId ?? "cover"}, src=${src}`
            );
            setFailedSrc(src);
          }}
          className="h-full w-full object-contain bg-white"
        />
      </div>
    );
  }

  return (
    <SlideCanvas
      visualStyle={visualStyle}
      layoutType={page.layoutType}
      pageNumber={page.pageNumber}
      totalPages={totalPages}
      data={page.previewData}
    />
  );
};
