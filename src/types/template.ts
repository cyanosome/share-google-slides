export type DataMode = "mock" | "remote";

export type TemplateCategory =
  | "LT・登壇"
  | "技術解説"
  | "プロダクトピッチ"
  | "勉強会"
  | "ダークモード";

export type FilterCategory = "すべて" | string;

export type DesignTheme = "ライト" | "ダーク" | "テック" | "ミニマル";

export type SortOption = "popular" | "newest";

export type SlideLayoutType =
  | "cover"
  | "agenda"
  | "comparison"
  | "metrics"
  | "diagram"
  | "code"
  | "timeline"
  | "summary"
  | "custom";

export type TemplateVisualStyle =
  | "tech-blueprint"
  | "editorial-pitch"
  | "obsidian-terminal"
  | "swiss-research"
  | "community-workshop"
  | "slate-telemetry"
  | "bold-lightning";

export type PromptTone = "tech_lt" | "pitch" | "workshop" | "report";

export interface PromptBuilderOptions {
  tone: PromptTone;
  preserveLayout: boolean;
  noNewElements: boolean;
  replaceInPlace: boolean;
  conciseBullets: boolean;
}

export interface AuthorProfile {
  name: string;
  handle: string;
  role: string;
  avatarInitials: string;
  avatarBg: string;
}

export interface CommunityUser {
  name: string;
  handle: string;
  role: string;
  avatarInitials: string;
  badge: string;
  email?: string;
  image?: string;
  isAuthenticated?: boolean;
}

export interface SlidePreviewColumn {
  heading: string;
  tag?: string;
  accent?: "muted" | "primary" | "positive" | "warning";
  points: string[];
}

export interface SlidePreviewMetric {
  label: string;
  value: string;
  delta?: string;
}

export interface SlidePreviewAgendaItem {
  num: string;
  title: string;
  detail: string;
  duration?: string;
}

export interface SlidePreviewTableRow {
  cells: string[];
  highlight?: boolean;
}

export interface SlidePreviewData {
  kicker?: string;
  title: string;
  subtitle?: string;
  footer?: string;
  bullets?: string[];
  agendaItems?: SlidePreviewAgendaItem[];
  columns?: SlidePreviewColumn[];
  metrics?: SlidePreviewMetric[];
  diagramNodes?: { label: string; sub: string; latency?: string }[];
  codeSnippet?: { filename: string; lines: string[]; annotations: string[] };
  table?: { headers: string[]; rows: SlidePreviewTableRow[] };
  timelineSteps?: { phase: string; title: string; detail: string }[];
  chartType?: "bars" | "scatter" | "line";
  ctaLabel?: string;
}

export interface SlideConstraints {
  maxTitleChars: number;
  maxBodyChars: number;
  maxItems?: number;
  note: string;
}

export interface SlidePage {
  id: string;
  pageNumber: number;
  roleLabel: string;
  shortLabel: string;
  layoutType: SlideLayoutType;
  aiInstruction: string;
  constraints: SlideConstraints;
  previewData: SlidePreviewData;
  sourcePageId?: string;
  thumbnailUrl?: string;
  detectedElementsCount?: number;
}

export interface ShowcaseSlidePage {
  pageNumber: number;
  roleLabel: string;
  shortLabel: string;
  layoutType: SlideLayoutType;
  previewData: SlidePreviewData;
}

export interface ShowcaseExample {
  id: string;
  title: string;
  userPrompt: string;
  authorHandle: string;
  generatedNote: string;
  layoutCheckLabel: string;
  slides: ShowcaseSlidePage[];
}

export interface Template {
  id: string;
  title: string;
  description: string;
  author: AuthorProfile;
  categories: TemplateCategory[];
  /** @deprecated Absorbed into tags; kept optional for backward compatibility */
  theme?: DesignTheme | string;
  visualStyle: TemplateVisualStyle;
  googleSlidesUrl: string;
  presentationId: string;
  isMockDemo?: boolean;
  slideCount: number;
  copyCount: number;
  likeCount: number;
  isLiked?: boolean;
  createdAt: string;
  tags: string[];
  pages: SlidePage[];
  basePrompt: string;
  showcaseExamples: ShowcaseExample[];
}

export interface UrlCheckDetail {
  label: string;
  status: "passed" | "warning";
  detail: string;
}

export interface SuggestedSlidePage {
  pageNumber: number;
  roleLabel: string;
  shortLabel: string;
  layoutType: SlideLayoutType;
  sourcePageId?: string;
  thumbnailUrl?: string;
  detectedTitle?: string;
  detectedElementsCount?: number;
}

export interface UrlAnalysisResult {
  valid: boolean;
  presentationId: string | null;
  normalizedUrl?: string | null;
  previewUrl: string | null;
  detectedPageCount: number;
  suggestedTitle?: string;
  summaryText: string;
  checks: UrlCheckDetail[];
  suggestedPages: SuggestedSlidePage[];
  suggestedPrompt: string;
  error?: string;
}

export interface CreateTemplateInput {
  title: string;
  description: string;
  categories?: TemplateCategory[];
  tags: string[];
  /** @deprecated Absorbed into tags; kept optional for backward compatibility */
  theme?: DesignTheme;
  googleSlidesUrl: string;
  presentationId: string;
  pageRoles: {
    pageNumber: number;
    roleLabel: string;
    shortLabel: string;
    layoutType: SlideLayoutType;
    sourcePageId?: string;
    detectedTitle?: string;
    detectedElementsCount?: number;
  }[];
  basePrompt: string;
  authorOverride?: Partial<AuthorProfile> & { email?: string };
}

export interface DriveCopyResult {
  presentationId: string;
  title: string;
  googleSlidesUrl: string;
}
