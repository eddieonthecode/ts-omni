import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateObject, validateObjectSync, toSnakeCase, mapValidationErrors } from "../src/validation/index.js";
import { IsEmail, IsString, MinLength } from "class-validator";

class LoginDTO {
  email!: string;
  password!: string;
}

IsEmail()(LoginDTO.prototype, "email");
IsString()(LoginDTO.prototype, "password");
MinLength(6)(LoginDTO.prototype, "password");

describe("validateObject", () => {
  it("returns success with valid data", async () => {
    const result = await validateObject(LoginDTO, {
      email: "test@example.com",
      password: "secret123",
    });
    assert.equal(result.success, true);
    assert.equal((result as any).data.email, "test@example.com");
  });

  it("returns errors with invalid data", async () => {
    const result = await validateObject(LoginDTO, {
      email: "invalid",
      password: "123",
    });
    assert.equal(result.success, false);
    assert.ok((result as any).errors.length > 0);
  });

  it("validates and transforms data", async () => {
    const result = await validateObject(LoginDTO, {
      email: "test@example.com",
      password: "secret123",
    });
    assert.equal(result.success, true);
    const data = (result as any).data;
    assert.equal(data.email, "test@example.com");
    assert.equal(data.password, "secret123");
  });
});

describe("validateObjectSync", () => {
  it("returns success with valid data", () => {
    const result = validateObjectSync(LoginDTO, {
      email: "test@example.com",
      password: "secret123",
    });
    assert.equal(result.success, true);
    assert.equal((result as any).data.email, "test@example.com");
  });

  it("returns errors with invalid data", () => {
    const result = validateObjectSync(LoginDTO, {
      email: "invalid",
      password: "123",
    });
    assert.equal(result.success, false);
    assert.ok((result as any).errors.length > 0);
  });

  it("validates and transforms data", () => {
    const result = validateObjectSync(LoginDTO, {
      email: "test@example.com",
      password: "secret123",
    });
    assert.equal(result.success, true);
    const data = (result as any).data;
    assert.equal(data.email, "test@example.com");
    assert.equal(data.password, "secret123");
  });
});

describe("toSnakeCase", () => {
  it("converts camelCase", () => {
    assert.equal(toSnakeCase("isEmail"), "is_email");
  });

  it("converts PascalCase", () => {
    assert.equal(toSnakeCase("MinLength"), "min_length");
  });

  it("converts already snake_case", () => {
    assert.equal(toSnakeCase("is_not_empty"), "is_not_empty");
  });
});

describe("mapValidationErrors", () => {
  it("maps errors to snake_case", async () => {
    const result = await validateObject(LoginDTO, {
      email: "invalid",
      password: "123",
    });
    assert.equal(result.success, false);
    const errors = (result as any).errors;
    const emailErrors = errors.find((e: any) => e.field === "email");
    assert.ok(emailErrors);
    assert.ok(Object.keys(emailErrors.errors).some((k) => k.includes("email")));
  });
});
