import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ApiResponse } from "../src/response/index.js";

describe("ApiResponse", () => {
  describe("json", () => {
    it("creates JSON response with default success true", () => {
      const res = ApiResponse.json({ data: { id: 1 } });
      const body = res.getBody() as any;
      assert.equal(body.success, true);
      assert.deepEqual(body.data, { id: 1 });
    });

    it("sets Content-Type to application/json", () => {
      const res = ApiResponse.json({ data: null });
      const init = res.getResponseInit();
      assert.equal(init.headers?.["Content-Type"], "application/json");
    });

    it("preserves explicit success", () => {
      const res = ApiResponse.json({ success: false, error: { message: "fail" } });
      const body = res.getBody() as any;
      assert.equal(body.success, false);
    });

    it("respects custom status", () => {
      const res = ApiResponse.json({ data: null }, { status: 201 });
      assert.equal(res.getResponseInit().status, 201);
    });
  });

  describe("redirect", () => {
    it("creates redirect with 302 default", () => {
      const res = ApiResponse.redirect("https://example.com");
      assert.equal(res.getIsRedirect(), true);
      assert.equal(res.getRedirectUrl(), "https://example.com");
      assert.equal(res.getResponseInit().status, 302);
    });

    it("sets Location header", () => {
      const res = ApiResponse.redirect("https://example.com");
      assert.equal(res.getResponseInit().headers?.["Location"], "https://example.com");
    });

    it("respects custom status", () => {
      const res = ApiResponse.redirect("https://example.com", { status: 301 });
      assert.equal(res.getResponseInit().status, 301);
    });
  });

  describe("html", () => {
    it("creates HTML response with correct content type", () => {
      const res = ApiResponse.html("<h1>Hello</h1>");
      assert.equal(res.getResponseInit().headers?.["Content-Type"], "text/html; charset=utf-8");
      assert.equal(res.getBody(), "<h1>Hello</h1>");
    });
  });

  describe("setMetadata", () => {
    it("adds metadata to body", () => {
      const res = ApiResponse.json({ data: {} });
      res.setMetadata({ total: 100 });
      const body = res.getBody() as any;
      assert.deepEqual(body.metadata, { total: 100 });
    });

    it("merges metadata", () => {
      const res = ApiResponse.json({ data: {} });
      res.setMetadata({ total: 100 });
      res.setMetadata({ page: 1 });
      const body = res.getBody() as any;
      assert.deepEqual(body.metadata, { total: 100, page: 1 });
    });

    it("returns this for chaining", () => {
      const res = ApiResponse.json({ data: {} });
      const chained = res.setMetadata({ total: 1 });
      assert.equal(chained, res);
    });
  });
});
