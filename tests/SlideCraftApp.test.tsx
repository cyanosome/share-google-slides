import React from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, act, within } from "@testing-library/react";
import { SlideCraftApp } from "@/components/SlideCraftApp";
import { TemplateDetailModal } from "@/components/TemplateDetailModal";
import { setTemplateRepositoryForTesting, templateService } from "@/services/templateService";
import { LocalMockRepository } from "@/repositories/localMockRepository";

const { mockSignIn, mockSignOut } = vi.hoisted(() => ({
  mockSignIn: vi.fn(),
  mockSignOut: vi.fn(),
}));

vi.mock("next-auth/react", () => ({
  signIn: mockSignIn,
  signOut: mockSignOut,
}));

describe("SlideCraftApp end-to-end interactions", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setTemplateRepositoryForTesting(null);
    vi.restoreAllMocks();
    mockSignIn.mockReset();
    mockSignOut.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders gallery with 7 seed templates and filters by category and search query", async () => {
    await act(async () => {
      render(<SlideCraftApp />);
    });

    const grid = screen.getByTestId("template-gallery-grid");
    expect(within(grid).getAllByRole("article").length).toBe(7);

    // Filter by #ダークモード
    fireEvent.click(screen.getByRole("tab", { name: "#ダークモード" }));
    expect(within(grid).getAllByRole("article").length).toBe(2);
    expect(screen.queryByText(/Antigravity Ready/)).not.toBeInTheDocument();

    // Search for non-existent keyword -> empty state + reset
    const searchInput = screen.getByLabelText("テンプレート検索");
    fireEvent.change(searchInput, { target: { value: "zzzznonexistent" } });
    expect(
      screen.getByText("条件に一致するテンプレートが見つかりません")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "フィルターをリセット" }));
    expect(
      within(screen.getByTestId("template-gallery-grid")).getAllByRole("article")
        .length
    ).toBe(7);
  });

  it("supports interactive slide scrubbing on mouse move and segment click without opening modal", async () => {
    await act(async () => {
      render(<SlideCraftApp />);
    });

    const card = screen.getByTestId("template-card-tpl-tech-lt-arch");
    const previewTrigger = within(card).getByRole("button", {
      name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
    });

    // Mock bounding rect for scrubbing calculation
    vi.spyOn(previewTrigger, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width: 500,
      height: 280,
      right: 500,
      bottom: 280,
      toJSON: () => {},
    });

    const pageIndicator = screen.getByTestId(
      "card-page-indicator-tpl-tech-lt-arch"
    );
    expect(pageIndicator).toHaveTextContent("1 / 5");

    // Hover at x = 250 (50% across -> page 3 / 5)
    fireEvent.mouseMove(previewTrigger, { clientX: 250 });
    expect(pageIndicator).toHaveTextContent("3 / 5");

    // Hover at x = 490 (near right edge -> page 5 / 5)
    fireEvent.mouseMove(previewTrigger, { clientX: 490 });
    expect(pageIndicator).toHaveTextContent("5 / 5");

    // Leave resets to pinned page (1 / 5)
    fireEvent.mouseLeave(previewTrigger);
    expect(pageIndicator).toHaveTextContent("1 / 5");

    // Click bottom segment 4 directly -> switches to 4 / 5 without opening modal
    const seg4 = within(card).getByRole("button", {
      name: /ページ 4:/,
    });
    fireEvent.click(seg4);
    expect(pageIndicator).toHaveTextContent("4 / 5");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("persists like toggle across remounts", async () => {
    const { unmount } = render(<SlideCraftApp />);

    const likeBtn = screen.getByTestId("like-btn-tpl-dark-eng-study");
    expect(likeBtn).toHaveTextContent("126");

    await act(async () => {
      fireEvent.click(likeBtn);
    });
    expect(likeBtn).toHaveTextContent("127");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    unmount();
    await act(async () => {
      render(<SlideCraftApp />);
    });
    expect(screen.getByTestId("like-btn-tpl-dark-eng-study")).toHaveTextContent(
      "127"
    );
  });

  it("executes full 2-step workflow inside detail modal (template preview URL, regex ID extraction, copy & counter)", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(<SlideCraftApp />);

    // Open Tech LT modal
    const card = screen.getByTestId("template-card-tpl-tech-lt-arch");
    fireEvent.click(
      within(card).getByRole("button", {
        name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
      })
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    // Switch to Showcase tab and back
    fireEvent.click(
      within(dialog).getByRole("tab", { name: /Antigravity 生成作例/ })
    );
    expect(
      within(dialog).getByText(/Gemini 2.5 Flash × Cloud Run で作る 50ms RAG パイプライン/)
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("tab", { name: /テンプレート構成/ }));

    // Step 1: Open template in Google Slides (/template/preview)
    fireEvent.click(within(dialog).getByTestId("open-google-slides-btn"));
    expect(openSpy).toHaveBeenCalledWith(
      "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/template/preview",
      "_blank",
      "noopener,noreferrer"
    );

    // Step 2: Before URL input, prompt contains {{YOUR_PRESENTATION_ID}}
    const promptOutput = within(dialog).getByTestId("dynamic-prompt-output");
    expect(promptOutput.textContent).toContain("{{YOUR_PRESENTATION_ID}}");

    // Paste copied slide URL -> extracts ID dynamically
    const urlInput = within(dialog).getByLabelText(
      "複製したあなたのスライド URL（または Presentation ID）を貼り付け"
    );
    fireEvent.change(urlInput, {
      target: {
        value:
          "https://docs.google.com/presentation/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit",
      },
    });

    expect(within(dialog).getByTestId("detected-id-badge")).toHaveTextContent(
      "ID 検出済み: 1aBcDeFg..."
    );
    expect(promptOutput.textContent).toContain("1aBcDeFgHiJkLmNoPqRsTuVwXyZ");
    expect(promptOutput.textContent).not.toContain("{{YOUR_PRESENTATION_ID}}");

    // Copy prompt -> copies to clipboard and increments copyCount
    expect(
      screen.getByTestId("card-uses-tpl-tech-lt-arch")
    ).toHaveTextContent("342 uses");

    await act(async () => {
      fireEvent.click(within(dialog).getByTestId("copy-prompt-btn"));
    });

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain(
      "1aBcDeFgHiJkLmNoPqRsTuVwXyZ"
    );
    expect(
      screen.getByTestId("card-uses-tpl-tech-lt-arch")
    ).toHaveTextContent("343 uses");
  });

  it("completes Template Submission Flow (1.2s analysis + publish to top of gallery)", async () => {
    vi.useFakeTimers();
    render(<SlideCraftApp />);

    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );

    const modal = screen.getByRole("dialog");

    // Invalid URL triggers validation error
    const urlField = within(modal).getByLabelText("Google Slides 共有 URL");
    fireEvent.change(urlField, { target: { value: "https://invalid.example.com" } });
    fireEvent.click(within(modal).getByTestId("analyze-url-btn"));
    expect(within(modal).getByRole("alert")).toBeInTheDocument();

    // Valid URL triggers 1.2s simulated check
    fireEvent.change(urlField, {
      target: {
        value:
          "https://docs.google.com/presentation/d/1SubmittedCommunityDeck99/edit",
      },
    });
    fireEvent.click(within(modal).getByTestId("analyze-url-btn"));
    expect(within(modal).getByTestId("analysis-loading")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1300);
    });

    expect(
      within(modal).getByTestId("analysis-result-card")
    ).toHaveTextContent("Google Slides 構造解析完了");

    // Customize title and publish
    const titleInput = within(modal).getByLabelText("テンプレートタイトル");
    fireEvent.change(titleInput, {
      target: { value: "最新 Gemini エージェント事例デッキ" },
    });

    await act(async () => {
      fireEvent.click(within(modal).getByTestId("publish-template-btn"));
    });

    // Modal closes and new template appears first in gallery grid
    const grid = screen.getByTestId("template-gallery-grid");
    const cards = within(grid).getAllByRole("article");
    expect(cards.length).toBe(8);
    expect(cards[0]).toHaveTextContent("最新 Gemini エージェント事例デッキ");
  });

  it("supports keyboard navigation and resets URL input when switching between templates", async () => {
    await act(async () => {
      render(<SlideCraftApp />);
    });

    // Sort by 新着順 -> newest template (tpl-lightning-5min-lt) should be first
    const sortSelect = screen.getByLabelText("並び替え");
    fireEvent.change(sortSelect, { target: { value: "newest" } });
    const firstCard = within(
      screen.getByTestId("template-gallery-grid")
    ).getAllByRole("article")[0];
    expect(firstCard).toHaveTextContent("5分爆速 LT インパクトデッキ");

    // Open first card modal
    fireEvent.click(
      within(firstCard).getByRole("button", {
        name: /5分爆速 LT インパクトデッキ を詳しく見る/,
      })
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("1 / 5");

    // ArrowRight advances slide inside modal
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(dialog).toHaveTextContent("2 / 5");

    // Paste URL in Step 2
    const urlInput = within(dialog).getByLabelText(
      "複製したあなたのスライド URL（または Presentation ID）を貼り付け"
    );
    fireEvent.change(urlInput, {
      target: {
        value:
          "https://docs.google.com/presentation/d/1aBcDeFgHiJkLmNoPqRsTuVwXyZ/edit",
      },
    });
    expect(within(dialog).getByTestId("detected-id-badge")).toBeInTheDocument();

    // Escape closes modal
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Open a different template -> input should be cleanly reset
    const pitchCard = screen.getByTestId("template-card-tpl-ai-product-pitch");
    fireEvent.click(
      within(pitchCard).getByRole("button", {
        name: /AI プロダクトピッチ/,
      })
    );
    const nextDialog = screen.getByRole("dialog");
    expect(
      within(nextDialog).getByTestId("dynamic-prompt-output").textContent
    ).toContain("{{YOUR_PRESENTATION_ID}}");
  });

  it("closes header member popover on outside click and Escape, and avoids nested interactive elements in cards", async () => {
    await act(async () => {
      render(<SlideCraftApp />);
    });

    // Verify no nested interactive elements inside card preview trigger
    const card = screen.getByTestId("template-card-tpl-tech-lt-arch");
    const previewTrigger = within(card).getByRole("button", {
      name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
    });
    expect(previewTrigger.querySelectorAll("button").length).toBe(0);

    // Header member popover opens and closes on outside mousedown & Escape
    const memberTrigger = screen.getByRole("button", {
      name: /ログイン中のメンバー/,
    });
    fireEvent.click(memberTrigger);
    expect(
      screen.getByRole("dialog", { name: "メンバーセッション情報" })
    ).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(
      screen.queryByRole("dialog", { name: "メンバーセッション情報" })
    ).not.toBeInTheDocument();

    fireEvent.click(memberTrigger);
    expect(
      screen.getByRole("dialog", { name: "メンバーセッション情報" })
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "メンバーセッション情報" })
    ).not.toBeInTheDocument();

    // Opening submit modal via click closes header member popover so only one dialog is open
    fireEvent.click(memberTrigger);
    expect(
      screen.getByRole("dialog", { name: "メンバーセッション情報" })
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    expect(
      screen.queryByRole("dialog", { name: "メンバーセッション情報" })
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole("dialog").length).toBe(1);
    fireEvent.keyDown(window, { key: "Escape" });
  });

  it("invalidates Step B when Step A URL is edited after analysis and supports raw Presentation ID in Step 2", async () => {
    vi.useFakeTimers();
    await act(async () => {
      render(<SlideCraftApp />);
    });

    // Submit modal: analyze URL, then edit URL -> Step B should reset/require re-analysis
    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    const submitModal = screen.getByRole("dialog");
    const urlField = within(submitModal).getByLabelText("Google Slides 共有 URL");

    fireEvent.change(urlField, {
      target: {
        value: "https://docs.google.com/presentation/d/1ValidFirstDeckId01/edit",
      },
    });
    fireEvent.keyDown(urlField, { key: "Enter" });
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(
      within(submitModal).getByTestId("analysis-result-card")
    ).toBeInTheDocument();

    // Edit URL after analysis -> stale analysis result clears and publish button disables
    fireEvent.change(urlField, {
      target: { value: "https://invalid-after-edit.example.com" },
    });
    expect(
      within(submitModal).queryByTestId("analysis-result-card")
    ).not.toBeInTheDocument();
    expect(
      within(submitModal).getByTestId("publish-template-btn")
    ).toBeDisabled();

    fireEvent.click(
      within(submitModal).getByRole("button", { name: "投稿モーダルを閉じる" })
    );

    // Detail modal: raw Presentation ID paste + Prev/Next buttons
    const card = screen.getByTestId("template-card-tpl-tech-lt-arch");
    fireEvent.click(
      within(card).getByRole("button", {
        name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
      })
    );
    const detailModal = screen.getByRole("dialog");
    const step2Input = within(detailModal).getByLabelText(
      "複製したあなたのスライド URL（または Presentation ID）を貼り付け"
    );
    fireEvent.change(step2Input, {
      target: { value: "1RawOnlyPresentationId99" },
    });
    expect(
      within(detailModal).getByTestId("detected-id-badge")
    ).toHaveTextContent("ID 検出済み: 1RawOnly...");
    expect(
      within(detailModal).getByTestId("dynamic-prompt-output").textContent
    ).toContain("1RawOnlyPresentationId99");

    fireEvent.click(
      within(detailModal).getByRole("button", { name: "次のスライド" })
    );
    expect(detailModal).toHaveTextContent("2 / 5");
    fireEvent.click(
      within(detailModal).getByRole("button", { name: "前のスライド" })
    );
    expect(detailModal).toHaveTextContent("1 / 5");
  });

  it("resets SubmitTemplateModal state (inputs, errors, analysis result, and pending timers) when closed via Escape", async () => {
    vi.useFakeTimers();
    render(<SlideCraftApp />);

    // 1. Trigger URL validation error, press Escape, then reopen -> clean state
    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    let modal = screen.getByRole("dialog");
    let urlField = within(modal).getByLabelText("Google Slides 共有 URL");
    fireEvent.change(urlField, { target: { value: "https://not-google.example" } });
    fireEvent.click(within(modal).getByTestId("analyze-url-btn"));
    expect(within(modal).getByRole("alert")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    modal = screen.getByRole("dialog");
    expect(
      within(modal).getByLabelText("Google Slides 共有 URL")
    ).toHaveValue("");
    expect(within(modal).queryByRole("alert")).not.toBeInTheDocument();

    // 2. Complete Step A + customize Step B, press Escape, then reopen -> all fields reset
    urlField = within(modal).getByLabelText("Google Slides 共有 URL");
    fireEvent.change(urlField, {
      target: {
        value: "https://docs.google.com/presentation/d/1EscapeResetTestDeck01/edit",
      },
    });
    fireEvent.click(within(modal).getByTestId("analyze-url-btn"));
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(within(modal).getByTestId("analysis-result-card")).toBeInTheDocument();

    const titleInput = within(modal).getByLabelText("テンプレートタイトル");
    fireEvent.change(titleInput, { target: { value: "途中で閉じるタイトル" } });
    const tagInput = within(modal).getByLabelText("タグ入力（#で追加）");
    fireEvent.change(tagInput, { target: { value: "#ダーク" } });
    fireEvent.keyDown(tagInput, { key: "Enter" });
    expect(within(modal).getByText("#ダーク")).toBeInTheDocument();

    // Also trigger formError before pressing Escape
    fireEvent.change(titleInput, { target: { value: "" } });
    await act(async () => {
      fireEvent.click(within(modal).getByTestId("publish-template-btn"));
    });
    expect(within(modal).getByRole("alert")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    modal = screen.getByRole("dialog");
    expect(
      within(modal).getByLabelText("Google Slides 共有 URL")
    ).toHaveValue("");
    expect(
      within(modal).queryByTestId("analysis-result-card")
    ).not.toBeInTheDocument();
    expect(within(modal).getByLabelText("テンプレートタイトル")).toHaveValue("");
    expect(within(modal).getByLabelText("説明文")).toHaveValue("");
    expect(
      within(modal).getByLabelText("Antigravity 用基本プロンプト（自動生成・直接編集可）")
    ).toHaveValue("");
    expect(within(modal).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(modal).getByTestId("publish-template-btn")).toBeDisabled();

    // 3. During analysis, URL input & sample button are disabled; Escape cancels pending timers
    urlField = within(modal).getByLabelText("Google Slides 共有 URL");
    fireEvent.change(urlField, {
      target: {
        value: "https://docs.google.com/presentation/d/1MidAnalysisEscape02/edit",
      },
    });
    fireEvent.click(within(modal).getByTestId("analyze-url-btn"));
    expect(within(modal).getByTestId("analysis-loading")).toBeInTheDocument();
    expect(urlField).toBeDisabled();
    expect(
      within(modal).getByRole("button", { name: "サンプル URL を入力" })
    ).toBeDisabled();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    modal = screen.getByRole("dialog");
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(
      within(modal).queryByTestId("analysis-loading")
    ).not.toBeInTheDocument();
    expect(
      within(modal).queryByTestId("analysis-result-card")
    ).not.toBeInTheDocument();
  });

  it("prevents stale copyTimerRef from affecting reopened or re-copied TemplateDetailModal in SlideCraftApp and falls back to execCommand on clipboard rejection", async () => {
    vi.useFakeTimers();

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });
    const origExecCommand = Object.getOwnPropertyDescriptor(
      document,
      "execCommand"
    );
    const execCommandMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", {
      value: execCommandMock,
      configurable: true,
    });

    try {
      render(<SlideCraftApp />);

      // Open Template A inside SlideCraftApp and copy prompt (t = 0 -> timer1 expires at t = 2000ms)
      const cardA = screen.getByTestId("template-card-tpl-tech-lt-arch");
      fireEvent.click(
        within(cardA).getByRole("button", {
          name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
        })
      );
      let dialog = screen.getByRole("dialog");
      await act(async () => {
        fireEvent.click(within(dialog).getByTestId("copy-prompt-btn"));
      });
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "コピーしました！（使用回数 +1）"
      );

      // At t = 500ms, close via Escape and immediately reopen the SAME template -> must not show copied state
      act(() => {
        vi.advanceTimersByTime(500);
      });
      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      fireEvent.click(
        within(cardA).getByRole("button", {
          name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
        })
      );
      dialog = screen.getByRole("dialog");
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "Antigravity 用プロンプトをコピー"
      );

      // At t = 600ms, copy again on reopened template (timer2 expires at t = 2600ms)
      act(() => {
        vi.advanceTimersByTime(100);
      });
      await act(async () => {
        fireEvent.click(within(dialog).getByTestId("copy-prompt-btn"));
      });
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "コピーしました！（使用回数 +1）"
      );

      // Advance 1500ms (total t = 2100ms: past timer1's 2000ms deadline, before timer2's 2600ms deadline)
      // Old timer1 must have been cleared and MUST NOT clear timer2's copied state early!
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "コピーしました！（使用回数 +1）"
      );

      // Advance another 600ms (past timer2's 2000ms duration) -> cleanly reverts
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "Antigravity 用プロンプトをコピー"
      );

      // Verify clipboard rejection falls back to document.execCommand("copy")
      writeTextMock.mockRejectedValueOnce(new Error("Clipboard permission denied"));
      await act(async () => {
        fireEvent.click(within(dialog).getByTestId("copy-prompt-btn"));
      });
      expect(execCommandMock).toHaveBeenCalledWith("copy");
      expect(within(dialog).getByTestId("copy-prompt-btn")).toHaveTextContent(
        "コピーしました！（使用回数 +1）"
      );
    } finally {
      if (origExecCommand) {
        Object.defineProperty(document, "execCommand", origExecCommand);
      } else {
        delete (document as { execCommand?: unknown }).execCommand;
      }
    }
  });

  it("clears copyTimerRef and guards async copy feedback when switching or reopening TemplateDetailModal", async () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, "clearTimeout");

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    const seeds = templateService.getInitialSeedTemplates();
    const tplA = seeds[0];
    const tplB = seeds[1];

    const onClose = vi.fn();
    const onToggleLike = vi.fn();
    const onCopyPrompt = vi.fn();
    const onOpenExternalDemoNotice = vi.fn();

    const { rerender } = render(
      <TemplateDetailModal
        template={tplA}
        initialPageIndex={0}
        onClose={onClose}
        onToggleLike={onToggleLike}
        onCopyPrompt={onCopyPrompt}
        onOpenExternalDemoNotice={onOpenExternalDemoNotice}
      />
    );

    // Copy on Template A -> active 2000ms timer starts
    await act(async () => {
      fireEvent.click(screen.getByTestId("copy-prompt-btn"));
    });
    expect(screen.getByTestId("copy-prompt-btn")).toHaveTextContent(
      "コピーしました！（使用回数 +1）"
    );

    const clearCallsBeforeSwitch = clearTimeoutSpy.mock.calls.length;

    // Switch directly to Template B before 2000ms -> clears pending copy timer and resets button
    rerender(
      <TemplateDetailModal
        template={tplB}
        initialPageIndex={0}
        onClose={onClose}
        onToggleLike={onToggleLike}
        onCopyPrompt={onCopyPrompt}
        onOpenExternalDemoNotice={onOpenExternalDemoNotice}
      />
    );
    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(
      clearCallsBeforeSwitch
    );
    expect(screen.getByTestId("copy-prompt-btn")).toHaveTextContent(
      "Antigravity 用プロンプトをコピー"
    );

    // Copy on Template B, close modal, and reopen Template A -> timer cleared again
    await act(async () => {
      fireEvent.click(screen.getByTestId("copy-prompt-btn"));
    });
    expect(screen.getByTestId("copy-prompt-btn")).toHaveTextContent(
      "コピーしました！（使用回数 +1）"
    );

    const clearCallsBeforeClose = clearTimeoutSpy.mock.calls.length;
    rerender(
      <TemplateDetailModal
        template={null}
        initialPageIndex={0}
        onClose={onClose}
        onToggleLike={onToggleLike}
        onCopyPrompt={onCopyPrompt}
        onOpenExternalDemoNotice={onOpenExternalDemoNotice}
      />
    );
    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(
      clearCallsBeforeClose
    );

    // Async clipboard promise resolving after template switch must not leak copied state
    let resolveDeferredCopy!: () => void;
    writeTextMock.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveDeferredCopy = resolve;
        })
    );

    rerender(
      <TemplateDetailModal
        template={tplA}
        initialPageIndex={0}
        onClose={onClose}
        onToggleLike={onToggleLike}
        onCopyPrompt={onCopyPrompt}
        onOpenExternalDemoNotice={onOpenExternalDemoNotice}
      />
    );
    expect(screen.getByTestId("copy-prompt-btn")).toHaveTextContent(
      "Antigravity 用プロンプトをコピー"
    );

    fireEvent.click(screen.getByTestId("copy-prompt-btn"));

    // Switch to Template B while clipboard writeText is still pending
    rerender(
      <TemplateDetailModal
        template={tplB}
        initialPageIndex={0}
        onClose={onClose}
        onToggleLike={onToggleLike}
        onCopyPrompt={onCopyPrompt}
        onOpenExternalDemoNotice={onOpenExternalDemoNotice}
      />
    );

    await act(async () => {
      resolveDeferredCopy();
    });

    expect(screen.getByTestId("copy-prompt-btn")).toHaveTextContent(
      "Antigravity 用プロンプトをコピー"
    );
  });

  it("supports remote mode Google sign-in UI, 1-click Drive copy auto-fill, and remote Slide analysis", async () => {
    setTemplateRepositoryForTesting(new LocalMockRepository());

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "/api/drive/copy") {
        return new Response(
          JSON.stringify({
            presentationId: "1CopiedRemoteDriveDeck99999",
            title: "Tech LT & アーキテクチャ解説 (SlideCraft Copy)",
            googleSlidesUrl:
              "https://docs.google.com/presentation/d/1CopiedRemoteDriveDeck99999/edit",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "/api/slides/analyze") {
        return new Response(
          JSON.stringify({
            valid: true,
            presentationId: "1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g",
            normalizedUrl:
              "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/edit",
            previewUrl:
              "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/template/preview",
            score: 97,
            detectedPageCount: 5,
            suggestedTitle: "実Slides API取得タイトル",
            summaryText:
              "Antigravity Ready スコア: 97/100（Slides API で 5 ページ検出）",
            checks: [
              {
                label: "タイトル・本文プレースホルダー検出",
                status: "passed",
                detail: "5/5 スライドで要素を確認",
              },
            ],
            suggestedPages: [
              {
                pageNumber: 1,
                roleLabel: "P1: Cover / Title",
                shortLabel: "Cover",
                layoutType: "cover",
              },
            ],
            suggestedPrompt: "Slides API から生成されたプロンプト",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("Not Found", { status: 404 });
    });

    vi.stubGlobal("fetch", fetchMock);

    // 1. Unauthenticated remote mode shows Google sign-in button
    const { unmount } = render(
      <SlideCraftApp
        initialDataMode="remote"
        initialUser={{
          name: "ゲスト",
          handle: "未ログイン",
          role: "Guest",
          avatarInitials: "?",
          badge: "Sign in",
          isAuthenticated: false,
        }}
      />
    );
    await act(async () => {
      await Promise.resolve();
    });

    const signInBtn = screen.getByTestId("google-signin-btn");
    fireEvent.click(signInBtn);
    expect(mockSignIn).toHaveBeenCalledWith("google");
    unmount();

    // 2. Authenticated remote mode: 1-click Drive copy auto-fills Step 2
    await act(async () => {
      render(
        <SlideCraftApp
          initialDataMode="remote"
          initialUser={{
            name: "Abuku Dev",
            handle: "@abukuking",
            role: "Google AI Community Member",
            avatarInitials: "AD",
            badge: "Google Connected",
            email: "abukuking@gmail.com",
            isAuthenticated: true,
          }}
        />
      );
    });

    const card = screen.getByTestId("template-card-tpl-tech-lt-arch");
    fireEvent.click(
      within(card).getByRole("button", {
        name: /Tech LT & アーキテクチャ解説 を詳しく見る/,
      })
    );

    const dialog = screen.getByRole("dialog");
    await act(async () => {
      fireEvent.click(within(dialog).getByTestId("copy-to-drive-btn"));
    });

    expect(
      within(dialog).getByTestId("copied-drive-success")
    ).toBeInTheDocument();
    expect(within(dialog).getByTestId("detected-id-badge")).toHaveTextContent(
      "ID 検出済み: 1CopiedR..."
    );
    expect(
      within(dialog).getByTestId("dynamic-prompt-output").textContent
    ).toContain("1CopiedRemoteDriveDeck99999");

    fireEvent.keyDown(window, { key: "Escape" });

    // 3. Remote SubmitTemplateModal calls /api/slides/analyze and populates suggestedTitle
    fireEvent.click(
      screen.getByRole("button", { name: /テンプレートを投稿する/ })
    );
    const submitModal = screen.getByRole("dialog");
    fireEvent.click(
      within(submitModal).getByRole("button", { name: "サンプル URL を入力" })
    );
    await act(async () => {
      fireEvent.click(within(submitModal).getByTestId("analyze-url-btn"));
    });

    expect(
      within(submitModal).getByTestId("analysis-result-card")
    ).toHaveTextContent("Antigravity Ready スコア: 97/100");
    expect(within(submitModal).getByLabelText("テンプレートタイトル")).toHaveValue(
      "実Slides API取得タイトル"
    );
  });

  it("renders empty state cleanly in remote mode when repository has 0 templates and renders real thumbnail <img> with explicit error on failure", async () => {
    const consoleErrSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    setTemplateRepositoryForTesting({
      listTemplates: async () => [],
      getTemplateById: async () => null,
      createTemplate: async () => {
        throw new Error("not used");
      },
      toggleLike: async () => [],
      incrementCopyCount: async () => [],
    });

    await act(async () => {
      render(<SlideCraftApp initialDataMode="remote" />);
    });

    expect(screen.getByTestId("empty-repository-state")).toBeInTheDocument();
    expect(
      screen.getByText("まだテンプレートが投稿されていません")
    ).toBeInTheDocument();

    // Now test real Google Slides thumbnail <img> rendering and explicit error on failure
    const seed = templateService.getInitialSeedTemplates()[0];
    setTemplateRepositoryForTesting({
      listTemplates: async () => [
        {
          ...seed,
          isMockDemo: false,
          pages: seed.pages.map((p, idx) => ({
            ...p,
            sourcePageId: `p${idx + 1}`,
          })),
        },
      ],
      getTemplateById: async () => null,
      createTemplate: async () => seed,
      toggleLike: async () => [],
      incrementCopyCount: async () => [],
    });

    await act(async () => {
      render(<SlideCraftApp initialDataMode="remote" />);
    });

    const img = screen.getByAltText(seed.pages[0].roleLabel) as HTMLImageElement;
    expect(img).toHaveAttribute(
      "src",
      `/api/slides/${seed.presentationId}/thumbnail?pageId=p1`
    );

    fireEvent.error(img);
    expect(consoleErrSpy).toHaveBeenCalled();
    expect(screen.getByTestId("slide-image-error")).toBeInTheDocument();
  });
});
