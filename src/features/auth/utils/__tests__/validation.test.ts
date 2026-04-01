import { describe, it, expect } from "vitest";
import {
    validateSignIn,
    validateSignUp,
    sanitizeLoginRequest,
    sanitizeRegisterRequest,
} from "@features/auth/utils/validation";
import type { LoginRequest, RegisterRequest } from "@features/auth/services/types/auth";

// ─── Helpers ────────────────────────────────────────────────────────────────

function validLogin(): LoginRequest {
    return { username: "usuario1", password: "secret" };
}

function validRegister(): RegisterRequest {
    return {
        nombre: "Juan",
        apellido: "Pérez",
        username: "juanperez",
        email: "juan@example.com",
        password: "password123",
        confirmPassword: "password123",
    };
}

// ─── validateSignIn ──────────────────────────────────────────────────────────

describe("validateSignIn", () => {
    it("returns no errors for valid credentials", () => {
        expect(validateSignIn(validLogin())).toEqual({});
    });

    it("requires username", () => {
        const errors = validateSignIn({ ...validLogin(), username: "" });
        expect(errors.username).toBeTruthy();
    });

    it("requires username not blank (whitespace only)", () => {
        const errors = validateSignIn({ ...validLogin(), username: "   " });
        expect(errors.username).toBeTruthy();
    });

    it("rejects username longer than 30 characters", () => {
        const errors = validateSignIn({ ...validLogin(), username: "a".repeat(31) });
        expect(errors.username).toBeTruthy();
    });

    it("accepts username of exactly 30 characters", () => {
        const errors = validateSignIn({ ...validLogin(), username: "a".repeat(30) });
        expect(errors.username).toBeUndefined();
    });

    it("requires password", () => {
        const errors = validateSignIn({ ...validLogin(), password: "" });
        expect(errors.password).toBeTruthy();
    });

    it("does NOT enforce minimum length on password", () => {
        const errors = validateSignIn({ ...validLogin(), password: "x" });
        expect(errors.password).toBeUndefined();
    });
});

// ─── validateSignUp ──────────────────────────────────────────────────────────

describe("validateSignUp", () => {
    it("returns no errors for valid data", () => {
        expect(validateSignUp(validRegister())).toEqual({});
    });

    it("requires nombre", () => {
        const errors = validateSignUp({ ...validRegister(), nombre: "" });
        expect(errors.nombre).toBeTruthy();
    });

    it("rejects nombre shorter than 2 characters", () => {
        const errors = validateSignUp({ ...validRegister(), nombre: "A" });
        expect(errors.nombre).toBeTruthy();
    });

    it("rejects nombre longer than 60 characters", () => {
        const errors = validateSignUp({ ...validRegister(), nombre: "A".repeat(61) });
        expect(errors.nombre).toBeTruthy();
    });

    it("requires apellido", () => {
        const errors = validateSignUp({ ...validRegister(), apellido: "" });
        expect(errors.apellido).toBeTruthy();
    });

    it("accepts email when valid format", () => {
        const errors = validateSignUp({ ...validRegister(), email: "test@domain.org" });
        expect(errors.email).toBeUndefined();
    });

    it("accepts when email is absent (optional)", () => {
        const { email: _email, ...noEmail } = validRegister();
        const errors = validateSignUp(noEmail as RegisterRequest);
        expect(errors.email).toBeUndefined();
    });

    it("accepts empty string as email (treated as absent)", () => {
        const errors = validateSignUp({ ...validRegister(), email: "" });
        expect(errors.email).toBeUndefined();
    });

    it("rejects malformed email", () => {
        const errors = validateSignUp({ ...validRegister(), email: "not-an-email" });
        expect(errors.email).toBeTruthy();
    });

    it("rejects email longer than 254 characters", () => {
        const long = "a".repeat(244) + "@b.com"; // 251 > 254? let's make it 255
        const errors = validateSignUp({ ...validRegister(), email: "a".repeat(250) + "@b.com" });
        expect(errors.email).toBeTruthy();
    });

    it("requires username of at least 3 characters", () => {
        const errors = validateSignUp({ ...validRegister(), username: "ab" });
        expect(errors.username).toBeTruthy();
    });

    it("rejects username longer than 30 characters", () => {
        const errors = validateSignUp({ ...validRegister(), username: "a".repeat(31) });
        expect(errors.username).toBeTruthy();
    });

    it("requires password", () => {
        const errors = validateSignUp({ ...validRegister(), password: "", confirmPassword: "" });
        expect(errors.password).toBeTruthy();
    });

    it("rejects password longer than 72 characters", () => {
        const long = "x".repeat(73);
        const errors = validateSignUp({ ...validRegister(), password: long, confirmPassword: long });
        expect(errors.password).toBeTruthy();
    });

    it("requires confirmPassword", () => {
        const errors = validateSignUp({ ...validRegister(), confirmPassword: "" });
        expect(errors.confirmPassword).toBeTruthy();
    });

    it("rejects mismatched passwords", () => {
        const errors = validateSignUp({ ...validRegister(), confirmPassword: "other" });
        expect(errors.confirmPassword).toBeTruthy();
    });

    it("rejects confirmPassword longer than 72 characters", () => {
        const base = "x".repeat(73);
        const errors = validateSignUp({ ...validRegister(), password: "valid", confirmPassword: base });
        expect(errors.confirmPassword).toBeTruthy();
    });
});

// ─── sanitizeLoginRequest ────────────────────────────────────────────────────

describe("sanitizeLoginRequest", () => {
    it("trims and lowercases the username", () => {
        const result = sanitizeLoginRequest({ username: "  ADMIN  ", password: "pass" });
        expect(result.username).toBe("admin");
    });

    it("does not modify the password", () => {
        const result = sanitizeLoginRequest({ username: "user", password: "  MyPass  " });
        expect(result.password).toBe("  MyPass  ");
    });
});

// ─── sanitizeRegisterRequest ─────────────────────────────────────────────────

describe("sanitizeRegisterRequest", () => {
    it("collapses inner spaces in nombre and apellido", () => {
        const result = sanitizeRegisterRequest({
            ...validRegister(),
            nombre: "  Juan   Carlos  ",
            apellido: "  Pérez   García  ",
        });
        expect(result.nombre).toBe("Juan Carlos");
        expect(result.apellido).toBe("Pérez García");
    });

    it("trims and lowercases username", () => {
        const result = sanitizeRegisterRequest({ ...validRegister(), username: "  JuanPerez  " });
        expect(result.username).toBe("juanperez");
    });

    it("trims and lowercases email when provided", () => {
        const result = sanitizeRegisterRequest({ ...validRegister(), email: "  JUAN@Example.COM  " });
        expect(result.email).toBe("juan@example.com");
    });

    it("omits email field when value is empty string", () => {
        const result = sanitizeRegisterRequest({ ...validRegister(), email: "" });
        expect(result.email).toBeUndefined();
    });

    it("omits email field when value is whitespace only", () => {
        const result = sanitizeRegisterRequest({ ...validRegister(), email: "   " });
        expect(result.email).toBeUndefined();
    });

    it("does not modify password or confirmPassword", () => {
        const result = sanitizeRegisterRequest({ ...validRegister(), password: "  MyPass  " });
        expect(result.password).toBe("  MyPass  ");
    });
});
