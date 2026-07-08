import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { initTranslations } from "../src/i18n/index.js";

const en = {
  common: { ok: "OK" },
  auth: {
    login: {
      title: "Sign in",
      welcome: "Welcome, {name}!",
    },
  },
};

type Schema = typeof en;

const vi: Schema = {
  common: { ok: "Dong y" },
  auth: {
    login: {
      title: "Dang nhap",
      welcome: "Chao mung, {name}!",
    },
  },
};

const { getTranslations } = initTranslations<Schema, ["en", "vi"]>({
  messages: { en, vi },
});

describe("i18n", () => {
  it("returns correct translation for simple key", () => {
    const t = getTranslations("en");
    assert.equal(t("common.ok"), "OK");
  });

  it("returns correct translation for nested key", () => {
    const t = getTranslations("vi");
    assert.equal(t("auth.login.title"), "Dang nhap");
  });

  it("interpolates values", () => {
    const t = getTranslations("en");
    assert.equal(t("auth.login.welcome", { name: "Eddie" }), "Welcome, Eddie!");
  });

  it("returns key for missing translation", () => {
    const t = getTranslations("en");
    assert.equal(t("missing.key" as any), "missing.key");
  });

  it("switches locales correctly", () => {
    const tEn = getTranslations("en");
    const tVi = getTranslations("vi");
    assert.equal(tEn("common.ok"), "OK");
    assert.equal(tVi("common.ok"), "Dong y");
  });
});
