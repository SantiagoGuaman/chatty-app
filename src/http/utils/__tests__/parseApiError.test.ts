import { describe, it, expect } from "vitest";
import { parseApiError, parseApiFieldErrors } from "@http/utils/parseApiError";
import type { ApiError } from "@http/types/ApiError";

function makeAxiosError(data: ApiError) {
    return { response: { data } };
}

const baseError: ApiError = {
    error: "Bad Request",
    message: "Credenciales inválidas",
    path: "/auth/login",
    status: 400,
    timestamp: "2024-01-01T00:00:00Z",
};

describe("parseApiError", () => {
    it("extracts the message from an axios error response", () => {
        const error = makeAxiosError(baseError);
        expect(parseApiError(error)).toBe("Credenciales inválidas");
    });

    it("returns the fallback when no response data is present", () => {
        expect(parseApiError(new Error("network error"))).toBe("Ocurrió un error inesperado");
    });

    it("returns a custom fallback when provided", () => {
        expect(parseApiError(null, "Error personalizado")).toBe("Error personalizado");
    });

    it("returns fallback when error is a plain string", () => {
        expect(parseApiError("boom")).toBe("Ocurrió un error inesperado");
    });
});

describe("parseApiFieldErrors", () => {
    it("returns empty object when there are no subErrors", () => {
        const error = makeAxiosError(baseError);
        expect(parseApiFieldErrors(error)).toEqual({});
    });

    it("returns empty object for non-axios errors", () => {
        expect(parseApiFieldErrors(new Error("network"))).toEqual({});
    });

    it("maps subErrors to a field → message record", () => {
        const error = makeAxiosError({
            ...baseError,
            subErrors: [
                { field: "username", message: "Ya está en uso" },
                { field: "email", message: "Formato inválido" },
            ],
        });
        expect(parseApiFieldErrors(error)).toEqual({
            username: "Ya está en uso",
            email: "Formato inválido",
        });
    });

    it("keeps the first message when a field appears more than once", () => {
        const error = makeAxiosError({
            ...baseError,
            subErrors: [
                { field: "username", message: "Primera" },
                { field: "username", message: "Segunda" },
            ],
        });
        expect(parseApiFieldErrors(error)["username"]).toBe("Primera");
    });

    it("ignores subErrors without a field key", () => {
        const error = makeAxiosError({
            ...baseError,
            subErrors: [{ message: "Error genérico sin campo" }],
        });
        expect(parseApiFieldErrors(error)).toEqual({});
    });
});
