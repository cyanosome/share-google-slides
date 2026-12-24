import { describe, expect, it, vi, afterEach } from "vitest";
import {
  analyzePresentationStructure,
  copyGoogleDriveFile,
  GoogleApiHttpError,
} from "@/lib/googleApis";

describe("googleApis", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("analyzes Google Slides presentation elements and computes layout roles and score", () => {
    const result = analyzePresentationStructure(
      {
        presentationId: "1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g",
        title: "Tech LT & アーキテクチャ解説",
        slides: [
          {
            objectId: "p1",
            pageElements: [
              {
                shape: {
                  placeholder: { type: "CENTERED_TITLE" },
                  text: { textElements: [{ textRun: { content: "Next-Gen RAG" } }] },
                },
              },
            ],
          },
          {
            objectId: "p2",
            pageElements: [
              {
                shape: {
                  placeholder: { type: "TITLE" },
                  text: { textElements: [{ textRun: { content: "本日のアジェンダ" } }] },
                },
              },
              { shape: { placeholder: { type: "BODY" } } },
            ],
          },
          {
            objectId: "p3",
            pageElements: [
              {
                shape: {
                  placeholder: { type: "TITLE" },
                  text: { textElements: [{ textRun: { content: "Before / After" } }] },
                },
              },
              { shape: { placeholder: { type: "BODY" } } },
              { shape: { placeholder: { type: "BODY" } } },
            ],
          },
          {
            objectId: "p4",
            pageElements: [
              {
                shape: {
                  placeholder: { type: "TITLE" },
                  text: { textElements: [{ textRun: { content: "まとめ" } }] },
                },
              },
            ],
          },
        ],
      },
      "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/edit",
      "https://docs.google.com/presentation/d/1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g/template/preview",
      { p1: "https://lh3.googleusercontent.com/mock-thumb-1" }
    );

    expect(result.valid).toBe(true);
    expect(result.detectedPageCount).toBe(4);
    expect(result.suggestedTitle).toBe("Tech LT & アーキテクチャ解説");
    expect(result.score).toBe(99);
    expect(result.suggestedPages[0].layoutType).toBe("cover");
    expect(result.suggestedPages[0].thumbnailUrl).toBe(
      "https://lh3.googleusercontent.com/mock-thumb-1"
    );
    expect(result.suggestedPages[2].layoutType).toBe("comparison");
    expect(result.suggestedPages[3].layoutType).toBe("summary");
    expect(result.suggestedPrompt).toContain("Tech LT & アーキテクチャ解説");
  });

  it("copies Google Drive file via v3 API and surfaces HTTP errors", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ id: "1NewDriveCopyId888", name: "Deck (SlideCraft Copy)" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const copied = await copyGoogleDriveFile(
      "1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g",
      "ya29.mock-token",
      "Deck"
    );
    expect(copied).toEqual({
      presentationId: "1NewDriveCopyId888",
      title: "Deck (SlideCraft Copy)",
      googleSlidesUrl: "https://docs.google.com/presentation/d/1NewDriveCopyId888/edit",
    });

    fetchMock.mockResolvedValueOnce(new Response("Forbidden", { status: 403 }));
    await expect(
      copyGoogleDriveFile("1CC7Ei9BcpeU0UdU5nm9PKfNJQOP1HHUmh9ek7pVbA9g", "ya29.mock-token")
    ).rejects.toBeInstanceOf(GoogleApiHttpError);
  });
});
