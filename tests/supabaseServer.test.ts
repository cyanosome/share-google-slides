import { describe, expect, it, afterEach } from "vitest";
import { getSupabaseConfig, normalizeSupabaseOrigin } from "@/lib/supabaseServer";

describe("supabaseServer config helpers", () => {
  const origUrl = process.env.SUPABASE_URL;
  const origSecret = process.env.SUPABASE_SECRET_KEY;

  afterEach(() => {
    process.env.SUPABASE_URL = origUrl;
    process.env.SUPABASE_SECRET_KEY = origSecret;
  });

  it("normalizes SUPABASE_URL even when /rest/v1/ suffix is included", () => {
    expect(normalizeSupabaseOrigin("https://abc123.supabase.co/rest/v1/")).toBe(
      "https://abc123.supabase.co"
    );
    expect(normalizeSupabaseOrigin("https://abc123.supabase.co/")).toBe(
      "https://abc123.supabase.co"
    );
  });

  it("reads SUPABASE_SECRET_KEY and normalized baseUrl", () => {
    process.env.SUPABASE_URL = "https://xyz999.supabase.co/rest/v1/";
    process.env.SUPABASE_SECRET_KEY = "sb_secret_test_key";

    expect(getSupabaseConfig()).toEqual({
      baseUrl: "https://xyz999.supabase.co",
      secretKey: "sb_secret_test_key",
    });
  });
});
