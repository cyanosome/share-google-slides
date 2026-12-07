"use client";

import React, { useId } from "react";
import {
  SlideLayoutType,
  SlidePreviewData,
  TemplateVisualStyle,
} from "@/types/template";

interface SlideCanvasProps {
  visualStyle: TemplateVisualStyle;
  layoutType: SlideLayoutType;
  pageNumber: number;
  totalPages?: number;
  data: SlidePreviewData;
  className?: string;
}

interface ThemePalette {
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  gridColor: string;
}

function getPalette(style: TemplateVisualStyle): ThemePalette {
  switch (style) {
    case "obsidian-terminal":
      return {
        isDark: true,
        bg: "#09090B",
        surface: "#141417",
        surfaceAlt: "#1C1C21",
        border: "#27272A",
        textPrimary: "#FAFAFA",
        textSecondary: "#D4D4D8",
        textMuted: "#71717A",
        accent: "#2DD4BF",
        accentBg: "rgba(45, 212, 191, 0.12)",
        accentBorder: "rgba(45, 212, 191, 0.35)",
        accentText: "#5EEAD4",
        gridColor: "rgba(255, 255, 255, 0.04)",
      };
    case "slate-telemetry":
      return {
        isDark: true,
        bg: "#0F172A",
        surface: "#1E293B",
        surfaceAlt: "#263348",
        border: "#334155",
        textPrimary: "#F8FAFC",
        textSecondary: "#CBD5E1",
        textMuted: "#64748B",
        accent: "#F59E0B",
        accentBg: "rgba(245, 158, 11, 0.14)",
        accentBorder: "rgba(245, 158, 11, 0.35)",
        accentText: "#FBBF24",
        gridColor: "rgba(148, 163, 184, 0.06)",
      };
    case "editorial-pitch":
      return {
        isDark: false,
        bg: "#FCFBF9",
        surface: "#FFFFFF",
        surfaceAlt: "#F5F4F0",
        border: "#E7E5E4",
        textPrimary: "#18181B",
        textSecondary: "#44403C",
        textMuted: "#78716C",
        accent: "#059669",
        accentBg: "#ECFDF5",
        accentBorder: "#A7F3D0",
        accentText: "#047857",
        gridColor: "rgba(24, 24, 27, 0.035)",
      };
    case "swiss-research":
      return {
        isDark: false,
        bg: "#FFFFFF",
        surface: "#FAFAFA",
        surfaceAlt: "#F4F4F5",
        border: "#E4E4E7",
        textPrimary: "#18181B",
        textSecondary: "#3F3F46",
        textMuted: "#71717A",
        accent: "#DC2626",
        accentBg: "#FEF2F2",
        accentBorder: "#FECACA",
        accentText: "#B91C1C",
        gridColor: "rgba(24, 24, 27, 0.03)",
      };
    case "community-workshop":
      return {
        isDark: false,
        bg: "#FFFFFF",
        surface: "#F8FAFC",
        surfaceAlt: "#F1F5F9",
        border: "#E2E8F0",
        textPrimary: "#0F172A",
        textSecondary: "#334155",
        textMuted: "#64748B",
        accent: "#0284C7",
        accentBg: "#F0F9FF",
        accentBorder: "#BAE6FD",
        accentText: "#0369A1",
        gridColor: "rgba(15, 23, 42, 0.03)",
      };
    case "bold-lightning":
      return {
        isDark: false,
        bg: "#FAFAFA",
        surface: "#FFFFFF",
        surfaceAlt: "#F4F4F5",
        border: "#E4E4E7",
        textPrimary: "#09090B",
        textSecondary: "#27272A",
        textMuted: "#71717A",
        accent: "#EA580C",
        accentBg: "#FFF7ED",
        accentBorder: "#FED7AA",
        accentText: "#C2410C",
        gridColor: "rgba(9, 9, 11, 0.035)",
      };
    case "tech-blueprint":
    default:
      return {
        isDark: false,
        bg: "#FFFFFF",
        surface: "#F8FAFC",
        surfaceAlt: "#F1F5F9",
        border: "#E2E8F0",
        textPrimary: "#09090B",
        textSecondary: "#3F3F46",
        textMuted: "#71717A",
        accent: "#2563EB",
        accentBg: "#EFF6FF",
        accentBorder: "#BFDBFE",
        accentText: "#1D4ED8",
        gridColor: "rgba(37, 99, 235, 0.045)",
      };
  }
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  visualStyle,
  layoutType,
  pageNumber,
  totalPages = 5,
  data,
  className = "",
}) => {
  const p = getPalette(visualStyle);
  const rawId = useId();
  const patternId = `grid-${visualStyle}-${pageNumber}-${rawId.replace(/:/g, "")}`;

  return (
    <div
      className={`aspect-video w-full relative overflow-hidden select-none ${className}`}
      style={{
        containerType: "inline-size",
        backgroundColor: p.bg,
        color: p.textPrimary,
      }}
    >
      {/* Subtle architectural background texture (zero flashy gradients) */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
        viewBox="0 0 160 90"
      >
        {visualStyle === "tech-blueprint" || visualStyle === "slate-telemetry" ? (
          <>
            <defs>
              <pattern
                id={patternId}
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke={p.gridColor}
                  strokeWidth="0.3"
                />
              </pattern>
            </defs>
            <rect
              width="160"
              height="90"
              fill={`url(#${patternId})`}
            />
          </>
        ) : null}
        {/* Top precision hairline */}
        <rect x="0" y="0" width="160" height="0.9" fill={p.accent} />
      </svg>

      {/* Main Content Frame */}
      <div
        className="relative z-10 w-full h-full flex flex-col justify-between"
        style={{ padding: "4.6cqw 5.4cqw" }}
      >
        {layoutType === "cover" ? (
          <CoverLayout p={p} data={data} visualStyle={visualStyle} />
        ) : (
          <>
            {/* Slide Header */}
            <div
              className="flex items-start justify-between"
              style={{
                borderBottom: `1px solid ${p.border}`,
                paddingBottom: "2.1cqw",
                marginBottom: "2.2cqw",
              }}
            >
              <div className="min-w-0 flex-1 pr-[2cqw]">
                {data.kicker && (
                  <div
                    className="font-mono uppercase tracking-wider truncate"
                    style={{
                      fontSize: "1.35cqw",
                      color: p.accentText,
                      marginBottom: "0.55cqw",
                      fontWeight: 600,
                    }}
                  >
                    {data.kicker}
                  </div>
                )}
                <h3
                  className="font-bold tracking-tight truncate"
                  style={{
                    fontSize: "2.75cqw",
                    lineHeight: 1.2,
                    color: p.textPrimary,
                  }}
                >
                  {data.title}
                </h3>
              </div>
              <div
                className="font-mono shrink-0 flex items-center"
                style={{
                  fontSize: "1.35cqw",
                  color: p.textMuted,
                  backgroundColor: p.surface,
                  border: `1px solid ${p.border}`,
                  borderRadius: "0.6cqw",
                  padding: "0.45cqw 1.1cqw",
                }}
              >
                {String(pageNumber).padStart(2, "0")} /{" "}
                {String(totalPages).padStart(2, "0")}
              </div>
            </div>

            {/* Slide Body by Layout Type */}
            <div className="flex-1 min-h-0 flex flex-col justify-center">
              {layoutType === "agenda" && <AgendaLayout p={p} data={data} />}
              {layoutType === "diagram" && <DiagramLayout p={p} data={data} />}
              {layoutType === "comparison" && (
                <ComparisonLayout p={p} data={data} />
              )}
              {layoutType === "metrics" && <MetricsLayout p={p} data={data} />}
              {layoutType === "code" && <CodeLayout p={p} data={data} />}
              {layoutType === "timeline" && <TimelineLayout p={p} data={data} />}
              {layoutType === "summary" && <SummaryLayout p={p} data={data} />}
            </div>

            {/* Slide Footer */}
            {data.footer && (
              <div
                className="font-mono truncate"
                style={{
                  fontSize: "1.25cqw",
                  color: p.textMuted,
                  marginTop: "1.6cqw",
                  paddingTop: "1.2cqw",
                  borderTop: `1px solid ${p.border}`,
                }}
              >
                {data.footer}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

function CoverLayout({
  p,
  data,
  visualStyle,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
  visualStyle: TemplateVisualStyle;
}) {
  return (
    <div className="w-full h-full flex flex-col justify-between relative">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span
          className="font-mono uppercase tracking-widest inline-flex items-center"
          style={{
            fontSize: "1.45cqw",
            fontWeight: 600,
            color: p.accentText,
            backgroundColor: p.accentBg,
            border: `1px solid ${p.accentBorder}`,
            padding: "0.55cqw 1.3cqw",
            borderRadius: "0.7cqw",
          }}
        >
          {data.kicker || "SLIDE DECK"}
        </span>

        {/* Architectural geometric badge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 64 24"
          style={{ width: "8cqw", height: "3cqw" }}
        >
          <rect
            x="2"
            y="4"
            width="16"
            height="16"
            rx="2"
            fill="none"
            stroke={p.border}
            strokeWidth="1.5"
          />
          <rect
            x="24"
            y="4"
            width="16"
            height="16"
            rx="2"
            fill={p.accentBg}
            stroke={p.accent}
            strokeWidth="1.5"
          />
          <circle cx="54" cy="12" r="5" fill={p.accent} />
        </svg>
      </div>

      {/* Center Hero Title Block */}
      <div className="my-auto max-w-[88%]">
        <div
          style={{
            width: visualStyle === "bold-lightning" ? "7.5cqw" : "4.5cqw",
            height: "0.55cqw",
            backgroundColor: p.accent,
            marginBottom: "2.2cqw",
            borderRadius: "1cqw",
          }}
        />
        <h2
          className="font-bold tracking-tight"
          style={{
            fontSize: visualStyle === "bold-lightning" ? "4.9cqw" : "4.35cqw",
            lineHeight: 1.15,
            color: p.textPrimary,
            marginBottom: "1.6cqw",
          }}
        >
          {data.title}
        </h2>
        {data.subtitle && (
          <p
            style={{
              fontSize: "1.95cqw",
              lineHeight: 1.45,
              color: p.textSecondary,
              maxWidth: "92%",
            }}
          >
            {data.subtitle}
          </p>
        )}
      </div>

      {/* Bottom Speaker / Metadata Bar */}
      <div
        className="flex items-center justify-between"
        style={{
          borderTop: `1px solid ${p.border}`,
          paddingTop: "1.8cqw",
        }}
      >
        <span
          className="font-mono truncate"
          style={{ fontSize: "1.45cqw", color: p.textMuted }}
        >
          {data.footer || "Google AI Community"}
        </span>
        <span
          className="font-mono"
          style={{ fontSize: "1.3cqw", color: p.accentText, fontWeight: 600 }}
        >
          P1 / COVER
        </span>
      </div>
    </div>
  );
}

function AgendaLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const items = data.agendaItems ?? [];
  return (
    <div className="flex flex-col justify-center" style={{ gap: "1.5cqw" }}>
      {items.map((item, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between"
          style={{
            backgroundColor: p.surface,
            border: `1px solid ${p.border}`,
            borderRadius: "1cqw",
            padding: "1.75cqw 2.2cqw",
          }}
        >
          <div className="flex items-center min-w-0 flex-1" style={{ gap: "2cqw" }}>
            <span
              className="font-mono font-bold shrink-0 flex items-center justify-center"
              style={{
                fontSize: "2.1cqw",
                color: p.accentText,
                backgroundColor: p.accentBg,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: "0.75cqw",
                minWidth: "5.2cqw",
                padding: "0.55cqw 0.9cqw",
              }}
            >
              {item.num}
            </span>
            <div className="min-w-0 flex-1">
              <div
                className="font-bold truncate"
                style={{ fontSize: "1.9cqw", color: p.textPrimary }}
              >
                {item.title}
              </div>
              <div
                className="truncate"
                style={{
                  fontSize: "1.4cqw",
                  color: p.textSecondary,
                  marginTop: "0.25cqw",
                }}
              >
                {item.detail}
              </div>
            </div>
          </div>
          {item.duration && (
            <span
              className="font-mono shrink-0"
              style={{
                fontSize: "1.3cqw",
                color: p.textMuted,
                backgroundColor: p.surfaceAlt,
                border: `1px solid ${p.border}`,
                padding: "0.4cqw 1cqw",
                borderRadius: "0.6cqw",
                marginLeft: "1.4cqw",
              }}
            >
              {item.duration}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function DiagramLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const nodes = data.diagramNodes ?? [];
  return (
    <div className="flex flex-col justify-center" style={{ gap: "2.2cqw" }}>
      <div className="flex items-stretch" style={{ gap: "0.45cqw" }}>
        {nodes.map((node, idx) => (
          <React.Fragment key={idx}>
            <div className="flex-1 min-w-0 flex flex-col">
              <div
                className="flex-1 flex flex-col justify-between"
                style={{
                  backgroundColor: idx === 2 ? p.accentBg : p.surface,
                  border: `1px solid ${idx === 2 ? p.accentBorder : p.border}`,
                  borderRadius: "1cqw",
                  padding: "1.9cqw 1.4cqw",
                }}
              >
                <div
                  className="flex items-center justify-between"
                  style={{ marginBottom: "1.2cqw", gap: "0.4cqw" }}
                >
                  <span
                    className="font-mono font-bold shrink-0"
                    style={{ fontSize: "1.25cqw", color: p.accentText }}
                  >
                    0{idx + 1}
                  </span>
                  {node.latency && (
                    <span
                      className="font-mono truncate"
                      style={{
                        fontSize: "1.12cqw",
                        color: p.textMuted,
                        backgroundColor: p.bg,
                        border: `1px solid ${p.border}`,
                        borderRadius: "0.45cqw",
                        padding: "0.2cqw 0.55cqw",
                      }}
                    >
                      {node.latency}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div
                    className="font-bold truncate"
                    style={{ fontSize: "1.7cqw", color: p.textPrimary }}
                  >
                    {node.label}
                  </div>
                  <div
                    className="truncate"
                    style={{
                      fontSize: "1.25cqw",
                      color: p.textSecondary,
                      marginTop: "0.4cqw",
                    }}
                  >
                    {node.sub}
                  </div>
                </div>
              </div>
            </div>
            {idx < nodes.length - 1 && (
              <div
                aria-hidden="true"
                className="flex items-center justify-center shrink-0 font-mono font-bold"
                style={{
                  fontSize: "1.45cqw",
                  color: p.accent,
                  width: "1.3cqw",
                }}
              >
                →
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Vector Telemetry Flow Bar */}
      <div
        className="flex items-center justify-between"
        style={{
          backgroundColor: p.surfaceAlt,
          border: `1px solid ${p.border}`,
          borderRadius: "0.85cqw",
          padding: "1.1cqw 1.8cqw",
        }}
      >
        <span
          className="font-mono font-semibold"
          style={{ fontSize: "1.25cqw", color: p.accentText }}
        >
          REQUEST TRACE
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 400 18"
          style={{ width: "68%", height: "2.1cqw" }}
        >
          <line
            x1="0"
            y1="9"
            x2="400"
            y2="9"
            stroke={p.border}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <rect x="10" y="5" width="70" height="8" rx="4" fill={p.textMuted} opacity="0.45" />
          <rect x="95" y="5" width="85" height="8" rx="4" fill={p.accent} opacity="0.6" />
          <rect x="195" y="5" width="125" height="8" rx="4" fill={p.accent} />
          <rect x="335" y="5" width="55" height="8" rx="4" fill={p.textMuted} opacity="0.55" />
        </svg>
        <span className="font-mono" style={{ fontSize: "1.2cqw", color: p.textMuted }}>
          OK 200
        </span>
      </div>
    </div>
  );
}

function ComparisonLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const columns = data.columns ?? [];
  return (
    <div className="grid grid-cols-2" style={{ gap: "2.2cqw" }}>
      {columns.map((col, idx) => {
        const isHighlighted = col.accent === "primary" || col.accent === "positive";
        return (
          <div
            key={idx}
            className="flex flex-col justify-between"
            style={{
              backgroundColor: isHighlighted ? p.accentBg : p.surface,
              border: `1px solid ${isHighlighted ? p.accentBorder : p.border}`,
              borderRadius: "1.1cqw",
              padding: "2.2cqw 2.4cqw",
            }}
          >
            <div>
              <div
                className="flex items-center justify-between"
                style={{
                  marginBottom: "1.5cqw",
                  paddingBottom: "1.1cqw",
                  borderBottom: `1px solid ${
                    isHighlighted ? p.accentBorder : p.border
                  }`,
                }}
              >
                <h4
                  className="font-bold truncate"
                  style={{ fontSize: "1.95cqw", color: p.textPrimary }}
                >
                  {col.heading}
                </h4>
                {col.tag && (
                  <span
                    className="font-mono font-bold shrink-0"
                    style={{
                      fontSize: "1.15cqw",
                      color: isHighlighted ? p.accentText : p.textMuted,
                      backgroundColor: p.bg,
                      border: `1px solid ${
                        isHighlighted ? p.accentBorder : p.border
                      }`,
                      borderRadius: "0.5cqw",
                      padding: "0.3cqw 0.85cqw",
                    }}
                  >
                    {col.tag}
                  </span>
                )}
              </div>

              <ul className="flex flex-col" style={{ gap: "1.35cqw" }}>
                {col.points.map((pt, pIdx) => (
                  <li
                    key={pIdx}
                    className="flex items-start"
                    style={{ gap: "1cqw" }}
                  >
                    <span
                      className="font-mono font-bold shrink-0"
                      style={{
                        fontSize: "1.45cqw",
                        color: isHighlighted ? p.accentText : p.textMuted,
                        marginTop: "0.1cqw",
                      }}
                    >
                      {isHighlighted ? "✓" : "—"}
                    </span>
                    <span
                      style={{
                        fontSize: "1.48cqw",
                        lineHeight: 1.4,
                        color: p.textSecondary,
                      }}
                    >
                      {pt}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MetricsLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const metrics = data.metrics ?? [];
  const chartType = data.chartType ?? "bars";

  return (
    <div className="flex flex-col justify-center" style={{ gap: "1.9cqw" }}>
      <div className="grid grid-cols-4" style={{ gap: "1.5cqw" }}>
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between"
            style={{
              backgroundColor: idx === 0 ? p.accentBg : p.surface,
              border: `1px solid ${idx === 0 ? p.accentBorder : p.border}`,
              borderRadius: "1cqw",
              padding: "1.7cqw 1.6cqw",
            }}
          >
            <div
              className="truncate"
              style={{
                fontSize: "1.25cqw",
                color: p.textMuted,
                fontWeight: 500,
              }}
            >
              {m.label}
            </div>
            <div
              className="font-mono font-bold tracking-tight"
              style={{
                fontSize: "2.9cqw",
                color: idx === 0 ? p.accentText : p.textPrimary,
                margin: "0.55cqw 0",
              }}
            >
              {m.value}
            </div>
            {m.delta && (
              <div
                className="font-mono truncate"
                style={{ fontSize: "1.18cqw", color: p.accentText }}
              >
                {m.delta}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Crisp SVG Chart Strip */}
      <div
        className="flex items-center justify-between"
        style={{
          backgroundColor: p.surface,
          border: `1px solid ${p.border}`,
          borderRadius: "1cqw",
          padding: "1.3cqw 2cqw",
        }}
      >
        <div className="shrink-0 mr-[2cqw]">
          <div
            className="font-mono font-semibold"
            style={{ fontSize: "1.25cqw", color: p.textPrimary }}
          >
            TREND & DISTRIBUTION
          </div>
          <div style={{ fontSize: "1.15cqw", color: p.textMuted }}>
            Verified Benchmark Telemetry
          </div>
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 54"
          style={{ width: "68%", height: "5.2cqw" }}
        >
          <line x1="0" y1="46" x2="360" y2="46" stroke={p.border} strokeWidth="1" />
          {chartType === "line" ? (
            <>
              <polyline
                fill="none"
                stroke={p.textMuted}
                strokeWidth="1.8"
                strokeDasharray="3 3"
                points="10,40 80,36 150,31 220,27 290,24 350,21"
              />
              <polyline
                fill="none"
                stroke={p.accent}
                strokeWidth="2.6"
                points="10,38 80,29 150,21 220,15 290,11 350,8"
              />
              {[
                [10, 38],
                [80, 29],
                [150, 21],
                [220, 15],
                [290, 11],
                [350, 8],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="3" fill={p.accent} />
              ))}
            </>
          ) : chartType === "scatter" ? (
            <>
              {[
                [30, 38, false],
                [70, 32, false],
                [120, 25, true],
                [165, 29, false],
                [210, 17, true],
                [265, 13, true],
                [320, 10, true],
              ].map(([cx, cy, hi], i) => (
                <circle
                  key={i}
                  cx={Number(cx)}
                  cy={Number(cy)}
                  r={hi ? 4.5 : 3.2}
                  fill={hi ? p.accent : p.textMuted}
                  opacity={hi ? 1 : 0.45}
                />
              ))}
            </>
          ) : (
            <>
              {[20, 31, 27, 38, 35, 44, 48, 52].map((h, i) => (
                <rect
                  key={i}
                  x={12 + i * 43}
                  y={46 - h * 0.78}
                  width="26"
                  height={h * 0.78}
                  rx="3"
                  fill={i >= 5 ? p.accent : p.border}
                />
              ))}
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

function CodeLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const snippet = data.codeSnippet;
  if (!snippet) return null;

  return (
    <div className="grid grid-cols-12 items-stretch" style={{ gap: "1.8cqw" }}>
      {/* Code Window */}
      <div
        className="col-span-7 flex flex-col overflow-hidden"
        style={{
          backgroundColor: p.isDark ? "#050507" : "#18181B",
          border: `1px solid ${p.isDark ? p.border : "#27272A"}`,
          borderRadius: "1cqw",
        }}
      >
        <div
          className="flex items-center justify-between"
          style={{
            padding: "0.9cqw 1.4cqw",
            borderBottom: "1px solid #27272A",
            backgroundColor: "#111114",
          }}
        >
          <div className="flex items-center" style={{ gap: "0.6cqw" }}>
            <span
              style={{
                width: "0.85cqw",
                height: "0.85cqw",
                borderRadius: "999px",
                backgroundColor: "#52525B",
              }}
            />
            <span
              style={{
                width: "0.85cqw",
                height: "0.85cqw",
                borderRadius: "999px",
                backgroundColor: "#52525B",
              }}
            />
            <span
              style={{
                width: "0.85cqw",
                height: "0.85cqw",
                borderRadius: "999px",
                backgroundColor: p.accent,
              }}
            />
          </div>
          <span
            className="font-mono"
            style={{ fontSize: "1.15cqw", color: "#A1A1AA" }}
          >
            {snippet.filename}
          </span>
        </div>
        <div
          className="font-mono flex-1"
          style={{
            padding: "1.2cqw 1.4cqw",
            fontSize: "1.18cqw",
            lineHeight: 1.48,
            color: "#E4E4E7",
          }}
        >
          {snippet.lines.map((line, i) => (
            <div key={i} className="flex" style={{ gap: "1.1cqw" }}>
              <span style={{ color: "#52525B", userSelect: "none", width: "1.6cqw" }}>
                {i + 1}
              </span>
              <span className="truncate">{line}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Annotations */}
      <div className="col-span-5 flex flex-col justify-between" style={{ gap: "1.1cqw" }}>
        {snippet.annotations.map((note, idx) => (
          <div
            key={idx}
            className="flex-1 flex items-center"
            style={{
              backgroundColor: p.surface,
              border: `1px solid ${p.border}`,
              borderRadius: "0.9cqw",
              padding: "1.1cqw 1.4cqw",
              gap: "1.1cqw",
            }}
          >
            <span
              className="font-mono font-bold shrink-0"
              style={{
                fontSize: "1.4cqw",
                color: p.accentText,
                backgroundColor: p.accentBg,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: "0.55cqw",
                padding: "0.35cqw 0.75cqw",
              }}
            >
              0{idx + 1}
            </span>
            <p style={{ fontSize: "1.35cqw", lineHeight: 1.4, color: p.textSecondary }}>
              {note}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TimelineLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const steps = data.timelineSteps ?? [];
  return (
    <div className="flex flex-col justify-center" style={{ gap: "2cqw" }}>
      <div className="grid grid-cols-3" style={{ gap: "1.6cqw" }}>
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between"
            style={{
              backgroundColor: idx === 0 ? p.accentBg : p.surface,
              border: `1px solid ${idx === 0 ? p.accentBorder : p.border}`,
              borderRadius: "1cqw",
              padding: "2cqw 1.8cqw",
            }}
          >
            <div>
              <span
                className="font-mono font-bold inline-block"
                style={{
                  fontSize: "1.2cqw",
                  color: p.accentText,
                  backgroundColor: p.bg,
                  border: `1px solid ${p.accentBorder}`,
                  borderRadius: "0.5cqw",
                  padding: "0.3cqw 0.8cqw",
                  marginBottom: "1.3cqw",
                }}
              >
                {step.phase}
              </span>
              <h4
                className="font-bold"
                style={{
                  fontSize: "1.8cqw",
                  lineHeight: 1.3,
                  color: p.textPrimary,
                  marginBottom: "0.8cqw",
                }}
              >
                {step.title}
              </h4>
              <p
                style={{
                  fontSize: "1.38cqw",
                  lineHeight: 1.45,
                  color: p.textSecondary,
                }}
              >
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {data.ctaLabel && (
        <div
          className="font-mono text-center truncate"
          style={{
            fontSize: "1.35cqw",
            color: p.accentText,
            backgroundColor: p.accentBg,
            border: `1px solid ${p.accentBorder}`,
            borderRadius: "0.8cqw",
            padding: "1cqw 1.6cqw",
          }}
        >
          {data.ctaLabel}
        </div>
      )}
    </div>
  );
}

function SummaryLayout({
  p,
  data,
}: {
  p: ThemePalette;
  data: SlidePreviewData;
}) {
  const bullets = data.bullets ?? [];
  return (
    <div className="flex flex-col justify-between" style={{ gap: "1.8cqw" }}>
      <div className="flex flex-col" style={{ gap: "1.2cqw" }}>
        {bullets.map((bullet, idx) => (
          <div
            key={idx}
            className="flex items-center"
            style={{
              backgroundColor: p.surface,
              border: `1px solid ${p.border}`,
              borderRadius: "0.95cqw",
              padding: "1.5cqw 2cqw",
              gap: "1.6cqw",
            }}
          >
            <span
              className="font-mono font-bold shrink-0"
              style={{
                fontSize: "1.5cqw",
                color: p.accentText,
                backgroundColor: p.accentBg,
                border: `1px solid ${p.accentBorder}`,
                borderRadius: "0.6cqw",
                padding: "0.4cqw 0.9cqw",
              }}
            >
              0{idx + 1}
            </span>
            <p
              style={{
                fontSize: "1.62cqw",
                lineHeight: 1.38,
                color: p.textPrimary,
                fontWeight: 500,
              }}
            >
              {bullet}
            </p>
          </div>
        ))}
      </div>

      {data.ctaLabel && (
        <div
          className="font-mono flex items-center justify-between"
          style={{
            backgroundColor: p.isDark ? p.accentBg : "#18181B",
            color: p.isDark ? p.accentText : "#FAFAFA",
            border: p.isDark ? `1px solid ${p.accentBorder}` : "1px solid #18181B",
            borderRadius: "0.85cqw",
            padding: "1.15cqw 1.8cqw",
            fontSize: "1.35cqw",
          }}
        >
          <span className="truncate">{data.ctaLabel}</span>
          <span className="shrink-0 ml-[1cqw]">↗</span>
        </div>
      )}
    </div>
  );
}
