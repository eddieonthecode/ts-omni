import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolvePageSize, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../src/request/paginated-query.model.js";
import { withTiebreak } from "../src/request/sort-params.model.js";

describe("resolvePageSize", () => {
  it("returns limit when within bounds", () => {
    assert.equal(resolvePageSize({ page: 1, limit: 50 }), 50);
  });

  it("caps at MAX_PAGE_SIZE", () => {
    assert.equal(resolvePageSize({ page: 1, limit: 200 }), MAX_PAGE_SIZE);
  });

  it("uses DEFAULT_PAGE_SIZE when no limit", () => {
    assert.equal(resolvePageSize({ page: 1 }), DEFAULT_PAGE_SIZE);
  });

  it("respects custom maxPageSize", () => {
    assert.equal(resolvePageSize({ page: 1, limit: 100 }, { maxPageSize: 50 }), 50);
  });

  it("respects custom defaultPageSize", () => {
    assert.equal(resolvePageSize({ page: 1 }, { defaultPageSize: 10 }), 10);
  });
});

describe("withTiebreak", () => {
  it("appends default id tiebreak", () => {
    const sorts = [{ field: "name", order: "asc" as const }];
    const result = withTiebreak(sorts);
    assert.deepEqual(result, [
      { field: "name", order: "asc" },
      { field: "id", order: "asc" },
    ]);
  });

  it("appends custom tiebreak field", () => {
    const sorts = [{ field: "name", order: "desc" as const }];
    const result = withTiebreak(sorts, "createdAt");
    assert.deepEqual(result, [
      { field: "name", order: "desc" },
      { field: "createdAt", order: "asc" },
    ]);
  });

  it("does not mutate original array", () => {
    const sorts = [{ field: "name", order: "asc" as const }];
    withTiebreak(sorts);
    assert.equal(sorts.length, 1);
  });
});
