import { llmApiClient } from "@http/client/llmApiClient";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type {
    ConversationSuggestionsResponse,
    ConversationSummaryResponse,
} from "@features/conversation/services/types/conversation";

export class AyudaService {
    private apiClient: IApiClient;

    constructor(apiClient: IApiClient) {
        this.apiClient = apiClient;
    }

    async getSugerencias(conversacionId: number) {
        return this.apiClient.post<ConversationSuggestionsResponse>(
            `/ayuda/conversacion/${conversacionId}/sugerencias`
        );
    }

    async getResumen(conversacionId: number) {
        return this.apiClient.post<ConversationSummaryResponse>(
            `/ayuda/conversacion/${conversacionId}/resumen`
        );
    }
}

export const ayudaService = new AyudaService(llmApiClient);
