import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import {
  analyzeGoogleSlidesUrl,
  buildDynamicAntigravityPrompt,
  convertToTemplatePreviewUrl,
  extractPresentationId,
  formatShortPresentationId,
  templateService,
} from "@/services/templateService";

describe("templateService & URL utilities", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads 7 rich initial seed templates covering all required categories", async () => {
    const templates = await templateService.listTemplates();
    expect(templates.length).toBe(7);

    const allCats = new Set(templates.flatMap((t) => t.categories));
    expect(allCats.has("LT・登壇")).toBe(true);
    expect(allCats.has("技術解説")).toBe(true);
    expect(allCats.has("プロダクトピッチ")).toBe(true);
    expect(allCats.has("勉強会")).toBe(true);
    expect(allCats.has("ダークモード")).toBe(true);
  });

  describe("extractPresentationId", () => {
    it("extracts presentation ID from standard Google Slides edit URL", () => {
      const res = extractPresentationId(
        "https://docs.google.com/presentation/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit#slide=id.p"
      );
      expect(res).toEqual({
        id: "1aBcDeFgHiJkLmNoPqRsTuVwXyZ",
        source: "url",
      });
    });

    it("extracts ID from /u/0/ account-scoped Google Slides URL", () => {
      const res = extractPresentationId(
        "https://docs.google.com/presentation/u/0/d/1xYz_987-AbCdEfG/edit?usp=sharing"
      );
      expect(res).toEqual({
        id: "1xYz_987-AbCdEfG",
        source: "url",
      });
    });

    it("accepts raw Presentation ID strings directly", () => {
      const res = extractPresentationId("1aBcDeFgHiJkLmNoPqRsTuVwXyZ");
      expect(res).toEqual({
        id: "1aBcDeFgHiJkLmNoPqRsTuVwXyZ",
        source: "raw-id",
      });
    });

    it("returns empty for blank strings", () => {
      expect(extractPresentationId("   ")).toEqual({ id: null, source: "empty" });
    });

    it("rejects non-Google domains even if /d/ path exists", () => {
      expect(
        extractPresentationId("https://example.com/presentation/d/1aBcDeFgHiJkLm/edit")
      ).toEqual({ id: null, source: "invalid" });
    });

    it("extracts ID from Google Workspace domain-scoped /a/domain/presentation URL", () => {
      const res = extractPresentationId(
        "https://docs.google.com/a/example.co.jp/presentation/d/1WsDomainDeckId998877/edit"
      );
      expect(res).toEqual({
        id: "1WsDomainDeckId998877",
        source: "url",
      });
    });

    it("rejects short malformed inputs", () => {
      expect(extractPresentationId("abc")).toEqual({ id: null, source: "invalid" });
    });
  });

  it("converts Google Slides URL to /template/preview format", () => {
    expect(
      convertToTemplatePreviewUrl(
        "https://docs.google.com/presentation/d/1DemoTechLTArch001AntigravityDeck/edit?usp=sharing"
      )
    ).toBe(
      "https://docs.google.com/presentation/d/1DemoTechLTArch001AntigravityDeck/template/preview"
    );
  });

  it("formats short presentation ID with ellipsis", () => {
    expect(formatShortPresentationId("1aBcDeFgHiJkLmNoPqRsTuVwXyZ")).toBe(
      "1aBcDeFg..."
    );
    expect(formatShortPresentationId("short123")).toBe("short123");
  });

  it("builds dynamic Antigravity prompt with placeholder when ID is null and replaces when provided", async () => {
    const tpl = (await templateService.listTemplates())[0];
    const promptPlaceholder = buildDynamicAntigravityPrompt(tpl, null);
    expect(promptPlaceholder).toContain("{{YOUR_PRESENTATION_ID}}");
    expect(promptPlaceholder).toContain("P1: Cover / Title");
    expect(promptPlaceholder).toContain(tpl.basePrompt);

    const promptWithId = buildDynamicAntigravityPrompt(
      tpl,
      "1aBcDeFgHiJkLmNoPqRsTuVwXyZ"
    );
    expect(promptWithId).toContain("1aBcDeFgHiJkLmNoPqRsTuVwXyZ");
    expect(promptWithId).not.toContain("{{YOUR_PRESENTATION_ID}}");
  });

  it("filters by category and search query, and sorts properly", async () => {
    const all = await templateService.listTemplates();

    const realDriveOnly = templateService.filterAndSortTemplates(all, {
      query: "",
      category: "すべて",
      sortBy: "popular",
      includeMockDemos: false,
    });
    expect(realDriveOnly.length).toBe(4);
    expect(realDriveOnly.every((t) => !t.isMockDemo)).toBe(true);

    const darkOnly = templateService.filterAndSortTemplates(all, {
      query: "",
      category: "ダークモード",
      sortBy: "popular",
    });
    expect(darkOnly.length).toBeGreaterThanOrEqual(2);
    expect(darkOnly.every((t) => t.categories.includes("ダークモード"))).toBe(true);

    const bySearch = templateService.filterAndSortTemplates(all, {
      query: "mcp",
      category: "すべて",
      sortBy: "popular",
    });
    expect(bySearch.some((t) => t.id === "tpl-dark-eng-study")).toBe(true);

    const byCompatibility = templateService.filterAndSortTemplates(all, {
      query: "",
      category: "すべて",
      sortBy: "compatibility",
    });
    for (let i = 1; i < byCompatibility.length; i++) {
      expect(byCompatibility[i - 1].antigravityScore).toBeGreaterThanOrEqual(
        byCompatibility[i].antigravityScore
      );
    }
  });

  it("persists likes and copy counts in localStorage and recovers from corrupted JSON", async () => {
    const first = (await templateService.listTemplates())[0];
    const origLikes = first.likeCount;
    const origCopies = first.copyCount;

    await templateService.toggleLike(first.id);
    let updated = (await templateService.getTemplateById(first.id))!;
    expect(updated.isLiked).toBe(true);
    expect(updated.likeCount).toBe(origLikes + 1);

    await templateService.toggleLike(first.id);
    updated = (await templateService.getTemplateById(first.id))!;
    expect(updated.isLiked).toBe(false);
    expect(updated.likeCount).toBe(origLikes);

    await templateService.incrementCopyCount(first.id);
    await templateService.incrementCopyCount(first.id);
    updated = (await templateService.getTemplateById(first.id))!;
    expect(updated.copyCount).toBe(origCopies + 2);

    // Corrupted JSON fallback
    window.localStorage.setItem("slidecraft_antigravity_state_v1", "{bad json");
    expect((await templateService.listTemplates()).length).toBe(7);
  });

  it("validates Google Slides URLs in analyzeGoogleSlidesUrl and persists newly created templates", async () => {
    const invalid = analyzeGoogleSlidesUrl("https://not-google.com/slides/123");
    expect(invalid.valid).toBe(false);

    const valid = analyzeGoogleSlidesUrl(
      "https://docs.google.com/presentation/d/1NewValidDeckId123456/edit"
    );
    expect(valid.valid).toBe(true);
    expect(valid.score).toBe(94);
    expect(valid.suggestedPages.length).toBe(5);

    const created = await templateService.createTemplate({
      title: "テスト新規テンプレート",
      description: "テスト用の説明文です",
      categories: ["技術解説"],
      theme: "テック",
      googleSlidesUrl:
        "https://docs.google.com/presentation/d/1NewValidDeckId123456/edit",
      presentationId: "1NewValidDeckId123456",
      antigravityScore: 94,
      pageRoles: valid.suggestedPages,
      basePrompt: valid.suggestedPrompt,
    });

    const list = await templateService.listTemplates();
    expect(list[0].id).toBe(created.id);
    expect(list[0].title).toBe("テスト新規テンプレート");
    expect(list.length).toBe(8);
  });

  it("rejects bare relative paths in analyzeGoogleSlidesUrl, normalizes scheme-less URLs, and guarantees newest sort even with older host clock", async () => {
    expect(analyzeGoogleSlidesUrl("/d/1RelativeOnlyId123/edit").valid).toBe(false);

    const noScheme = analyzeGoogleSlidesUrl(
      "docs.google.com/presentation/d/1SchemeLessValidId12/edit"
    );
    expect(noScheme.valid).toBe(true);
    expect(noScheme.normalizedUrl).toBe(
      "https://docs.google.com/presentation/d/1SchemeLessValidId12/edit"
    );

    // Simulate host machine clock set in 2025 (earlier than 2026 seed dates)
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-15T00:00:00Z"));

    const created = await templateService.createTemplate({
      title: "2025クロック検証テンプレート",
      description: "時計が過去でも先頭表示されること",
      categories: ["LT・登壇"],
      theme: "ライト",
      googleSlidesUrl: noScheme.normalizedUrl!,
      presentationId: noScheme.presentationId!,
      antigravityScore: 94,
      pageRoles: [
        { pageNumber: 1, roleLabel: "", shortLabel: "", layoutType: "cover" },
        ...noScheme.suggestedPages.slice(1),
      ],
      basePrompt: noScheme.suggestedPrompt,
    });

    expect(created.pages[0].roleLabel).toBe("P1: Slide 1");

    const sortedNewest = templateService.filterAndSortTemplates(
      await templateService.listTemplates(),
      { query: "", category: "すべて", sortBy: "newest" }
    );
    expect(sortedNewest[0].id).toBe(created.id);
  });
});
