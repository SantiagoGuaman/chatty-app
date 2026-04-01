import { describe, it, expect, vi, beforeEach } from "vitest";
import { AyudaService } from "@features/conversation/services/ayudaService";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type {
    ConversationSuggestionsResponse,
    ConversationSummaryResponse,
} from "@features/conversation/services/types/conversation";

const mockSugerencias: ConversationSuggestionsResponse = {
    conversacionId: 1,
    tonoDetectado: "formal",
    contexto: "Contexto de ejemplo",
    sugerencias: ["Hola, ¿cómo puedo ayudarte?", "Entendido, seguimos."],
    generadoPorIA: true,
};

const mockResumen: ConversationSummaryResponse = {
    conversacionId: 1,
    titulo: "Conversación de soporte",
    resumen: "El usuario preguntó sobre el estado de su pedido.",
    totalMensajes: 10,
    totalParticipantes: 2,
    ultimoMensajeEnviadoEn: "2024-06-01T14:30:00Z",
    generadoPorIA: true,
};

function makeMockClient(): IApiClient {
    return {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
    };
}

describe("AyudaService", () => {
    let client: IApiClient;
    let service: AyudaService;

    beforeEach(() => {
        client = makeMockClient();
        service = new AyudaService(client);
    });

    describe("getSugerencias", () => {
        it("calls POST /ayuda/conversacion/{id}/sugerencias", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockSugerencias);

            await service.getSugerencias(42);

            expect(client.post).toHaveBeenCalledOnce();
            expect(client.post).toHaveBeenCalledWith("/ayuda/conversacion/42/sugerencias");
        });

        it("returns the suggestions response", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockSugerencias);

            const result = await service.getSugerencias(1);

            expect(result).toEqual(mockSugerencias);
        });

        it("propagates API errors", async () => {
            vi.mocked(client.post).mockRejectedValueOnce(new Error("Timeout"));

            await expect(service.getSugerencias(1)).rejects.toThrow("Timeout");
        });
    });

    describe("getResumen", () => {
        it("calls POST /ayuda/conversacion/{id}/resumen", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockResumen);

            await service.getResumen(7);

            expect(client.post).toHaveBeenCalledOnce();
            expect(client.post).toHaveBeenCalledWith("/ayuda/conversacion/7/resumen");
        });

        it("returns the summary response", async () => {
            vi.mocked(client.post).mockResolvedValueOnce(mockResumen);

            const result = await service.getResumen(1);

            expect(result).toEqual(mockResumen);
        });

        it("propagates API errors", async () => {
            vi.mocked(client.post).mockRejectedValueOnce(new Error("Circuit breaker open"));

            await expect(service.getResumen(1)).rejects.toThrow("Circuit breaker open");
        });
    });
});
