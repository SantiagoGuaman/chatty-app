/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthService } from "@features/auth/services/authService";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@features/auth/services/types/auth";

const mockAuthResponse: AuthResponse = {
    username: "juanperez",
    name: "Juan",
    lastname: "Pérez",
    email: "juan@example.com",
    accessJwt: "access-token",
    refreshJwt: "refresh-token",
};

function makeMockClient(): IApiClient {
    return {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    };
}

describe("AuthService", () => {
    let client: IApiClient;
    let service: AuthService;

    beforeEach(() => {
        client = makeMockClient();
        service = new AuthService(client);
    });

    describe("login", () => {
        it("calls POST /auth/login with the provided credentials", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockAuthResponse);
            const credentials: LoginRequest = { username: "juanperez", password: "secret" };

            await service.login(credentials);

            expect(client.post).toHaveBeenCalledOnce();
            expect(client.post).toHaveBeenCalledWith("/auth/login", credentials);
        });

        it("returns the AuthResponse from the API", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockAuthResponse);

            const result = await service.login({ username: "user", password: "pass" });

            expect(result).toEqual(mockAuthResponse);
        });

        it("propagates errors from the API client", async () => {
            vi.mocked(client.post).mockRejectedValueOnce(new Error("Network error"));

            await expect(service.login({ username: "user", password: "pass" })).rejects.toThrow("Network error");
        });
    });

    describe("register", () => {
        it("calls POST /auth/register with the provided data", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockAuthResponse);
            const payload: RegisterRequest = {
                nombre: "Juan",
                apellido: "Pérez",
                username: "juanperez",
                email: "juan@example.com",
                password: "pass",
                confirmPassword: "pass",
            };

            await service.register(payload);

            expect(client.post).toHaveBeenCalledWith("/auth/register", payload);
        });

        it("returns the AuthResponse from the API", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockAuthResponse);

            const result = await service.register({
                nombre: "Juan",
                apellido: "Pérez",
                username: "juanperez",
                password: "pass",
                confirmPassword: "pass",
            });

            expect(result).toEqual(mockAuthResponse);
        });
    });

    describe("logout", () => {
        it("removes the token from localStorage", () => {
            const mockStorage = { removeItem: vi.fn(), setItem: vi.fn(), getItem: vi.fn(), clear: vi.fn() };
            vi.stubGlobal("localStorage", mockStorage);

            service.logout();

            expect(mockStorage.removeItem).toHaveBeenCalledWith("token");
            vi.unstubAllGlobals();
        });
    });});
