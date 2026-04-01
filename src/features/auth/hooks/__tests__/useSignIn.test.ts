import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSignIn } from "@features/auth/hooks/useSignIn";
import type { AuthResponse } from "@features/auth/services/types/auth";

// ─── Module mocks ─────────────────────────────────────────────────────────────

const mockNavigate = vi.hoisted(() => vi.fn());
const mockSetSession = vi.hoisted(() => vi.fn());
const mockToast = vi.hoisted(() => vi.fn());
const mockLogin = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", () => ({ useNavigate: () => mockNavigate }));

vi.mock("@/context/auth/hooks/useAuthContext", () => ({
    useAuthContext: () => ({ setSession: mockSetSession }),
}));

vi.mock("@hooks/useToast", () => ({
    useToast: () => ({ toast: mockToast }),
}));

vi.mock("@features/auth/services/authService", () => ({
    authService: { login: mockLogin },
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────

const authResponse: AuthResponse = {
    username: "juanperez",
    name: "Juan",
    lastname: "Pérez",
    email: "juan@example.com",
    accessJwt: "access",
    refreshJwt: "refresh",
};

// ─── Tests ────────────────────────────────────────────────────────────────

describe("useSignIn", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("starts with loading = false", () => {
        const { result } = renderHook(() => useSignIn());
        expect(result.current.loading).toBe(false);
    });

    it("calls authService.login with sanitized credentials", async () => {
        mockLogin.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "  JuanPerez  ", password: "secret" });
        });

        expect(mockLogin).toHaveBeenCalledOnce();
        expect(mockLogin).toHaveBeenCalledWith({ username: "juanperez", password: "secret" });
    });

    it("calls setSession and navigates to /conversations on success", async () => {
        mockLogin.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(mockSetSession).toHaveBeenCalledWith(
            { username: "juanperez", name: "Juan", lastname: "Pérez", email: "juan@example.com" },
            "refresh"
        );
        expect(mockNavigate).toHaveBeenCalledWith("/conversations");
    });

    it("returns success:true and empty fieldErrors on success", async () => {
        mockLogin.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignIn());

        let returnValue: Awaited<ReturnType<typeof result.current.signIn>>;
        await act(async () => {
            returnValue = await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(returnValue!.success).toBe(true);
        expect(returnValue!.fieldErrors).toEqual({});
    });

    it("shows a danger toast on login failure", async () => {
        mockLogin.mockRejectedValueOnce({ response: { data: { message: "Inválido" } } });
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "user", password: "wrong" });
        });

        expect(mockToast).toHaveBeenCalledOnce();
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ variant: "danger" })
        );
    });

    it("returns success:false and fieldErrors from subErrors on failure", async () => {
        mockLogin.mockRejectedValueOnce({
            response: {
                data: {
                    message: "Error",
                    subErrors: [{ field: "username", message: "No encontrado" }],
                },
            },
        });
        const { result } = renderHook(() => useSignIn());

        let returnValue: Awaited<ReturnType<typeof result.current.signIn>>;
        await act(async () => {
            returnValue = await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(returnValue!.success).toBe(false);
        expect(returnValue!.fieldErrors).toEqual({ username: "No encontrado" });
    });

    it("does not navigate on failure", async () => {
        mockLogin.mockRejectedValueOnce(new Error("Network"));
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("resets loading to false after success", async () => {
        mockLogin.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(result.current.loading).toBe(false);
    });

    it("resets loading to false after failure", async () => {
        mockLogin.mockRejectedValueOnce(new Error("Network"));
        const { result } = renderHook(() => useSignIn());

        await act(async () => {
            await result.current.signIn({ username: "user", password: "pass" });
        });

        expect(result.current.loading).toBe(false);
    });
});
