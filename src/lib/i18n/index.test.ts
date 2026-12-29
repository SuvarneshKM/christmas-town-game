import { describe, expect, it } from "bun:test";
import enIN from "@/locales/en-IN.json";
import hiIN from "@/locales/hi-IN.json";
import mlIN from "@/locales/ml-IN.json";
import { translateText } from "./index";

describe("i18n locale dictionaries & fallback", () => {
  const enKeys = Object.keys(enIN);

  it("defines non-empty English, Hindi, and Malayalam locale dictionaries", () => {
    expect(enKeys.length).toBeGreaterThan(250);
    expect(Object.keys(hiIN).length).toBeGreaterThan(250);
    expect(Object.keys(mlIN).length).toBeGreaterThan(250);
  });

  it("falls back cleanly to English for missing keys", () => {
    const missing = "__MISSING_TEST_KEY__";
    expect(translateText(missing, "en-IN")).toBe(missing);
    expect(translateText(missing, "hi-IN")).toBe(missing);
    expect(translateText(missing, "ml-IN")).toBe(missing);
  });

  it("returns localized strings for core menu & story phrases", () => {
    const hi = translateText("New Game", "hi-IN");
    const ml = translateText("New Game", "ml-IN");
    expect(hi.length).toBeGreaterThan(0);
    expect(ml.length).toBeGreaterThan(0);
    expect(hi).not.toBe("New Game");
    expect(ml).not.toBe("New Game");
  });

  it("never leaves unresolved __TOK_ placeholders in translations", () => {
    for (const [k, v] of Object.entries(hiIN)) {
      expect(v.includes("__TOK_"), `hi-IN unresolved token in "${k}"`).toBe(false);
    }
    for (const [k, v] of Object.entries(mlIN)) {
      expect(v.includes("__TOK_"), `ml-IN unresolved token in "${k}"`).toBe(false);
    }
  });
});
