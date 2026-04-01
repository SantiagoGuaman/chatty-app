import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSignUp } from "@features/auth/hooks/useSignUp";
import type { AuthResponse, RegisterRequest } from "@features/auth/services/types/auth";

// ─── Module mocks ─────────────────────────────────────────────────────────────

const mockNavigate = vi.hoisted(() => vi.fn());
const mockSetSession = vi.hoisted(() => vi.fn());
const mockToast = vi.hoisted(() => vi.fn());
const mockRegister = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", () => ({ useNavigate: () => mockNavigate }));

vi.mock("@/context/auth/hooks/useAuthContext", () => ({
    useAuthContext: () => ({ setSession: mockSetSession }),
}));

vi.mock("@hooks/useToast", () => ({
    useToast: () => ({ toast: mockToast }),
}));

vi.mock("@features/auth/services/authService", () => ({
    authService: { register: mockRegister },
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

function validPayload(): RegisterRequest {
    return {
        nombre: "Juan",
        apellido: "Pérez",
        username: "juanperez",
        email: "juan@example.com",
        password: "secret",
        confirmPassword: "secret",
    };
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe("useSignUp", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("starts with loading = false", () => {
        const { result } = renderHook(() => useSignUp());
        expect(result.current.loading).toBe(false);
    });

    it("calls authService.register with sanitized payload", async () => {
        mockRegister.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignUp());
        const payload = validPayload();

        await act(async () => {
            await result.current.signUp({ ...payload, username: "  JuanPerez  ", nombre: "  Juan  Carlos  " });
        });

        expect(mockRegister).toHaveBeenCalledOnce();
        const called = vi.mocked(mockRegister).mock.calls[0][0] as RegisterRequest;
        expect(called.username).toBe("juanperez");
        expect(called.nombre).toBe("Juan Carlos");
    });

    it("omits email when the field is empty", async () => {
        mockRegister.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp({ ...validPayload(), email: "" });
        });

        const called = vi.mocked(mockRegister).mock.calls[0][0] as RegisterRequest;
        expect(called.email).toBeUndefined();
    });

    it("calls setSession and navigates to /conversations on success", async () => {
        mockRegister.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp(validPayload());
        });

        expect(mockSetSession).toHaveBeenCalledWith(
            { username: "juanperez", name: "Juan", lastname: "Pérez", email: "juan@example.com" },
            "refresh"
        );
        expect(mockNavigate).toHaveBeenCalledWith("/conversations");
    });

    it("returns success:true and empty fieldErrors on success", async () => {
        mockRegister.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignUp());

        let returnValue: Awaited<ReturnType<typeof result.current.signUp>>;
        await act(async () => {
            returnValue = await result.current.signUp(validPayload());
        });

        expect(returnValue!.success).toBe(true);
        expect(returnValue!.fieldErrors).toEqual({});
    });

    it("shows a danger toast on register failure", async () => {
        mockRegister.mockRejectedValueOnce({ response: { data: { message: "Error" } } });
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp(validPayload());
        });

        expect(mockToast).toHaveBeenCalledOnce();
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ variant: "danger" })
        );
    });

    it("returns success:false and fieldErrors from subErrors on failure", async () => {
        mockRegister.mockRejectedValueOnce({
            response: {
                data: {
                    message: "Error de validación",
                    subErrors: [{ field: "username", message: "Ya existe" }],
                },
            },
        });
        const { result } = renderHook(() => useSignUp());

        let returnValue: Awaited<ReturnType<typeof result.current.signUp>>;
        await act(async () => {
            returnValue = await result.current.signUp(validPayload());
        });

        expect(returnValue!.success).toBe(false);
        expect(returnValue!.fieldErrors).toEqual({ username: "Ya existe" });
    });

    it("does not navigate on failure", async () => {
        mockRegister.mockRejectedValueOnce(new Error("Network"));
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp(validPayload());
        });

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("resets loading to false after success", async () => {
        mockRegister.mockResolvedValueOnce(authResponse);
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp(validPayload());
        });

        expect(result.current.loading).toBe(false);
    });

    it("resets loading to false after failure", async () => {
        mockRegister.mockRejectedValueOnce(new Error("Network"));
        const { result } = renderHook(() => useSignUp());

        await act(async () => {
            await result.current.signUp(validPayload());
        });

        expect(result.current.loading).toBe(false);
    });
});
