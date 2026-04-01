import { apiClient } from "@http/client/apiClient";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type {
    ConversationRequest,
    ConversationResponse,
    ConversationWithMessagesResponse,
} from "@features/conversation/services/types/conversation";

const API_BASE_URL = '/conversacion';

export class ConversationService {
    private apiClient: IApiClient;

    constructor(apiClient: IApiClient) {
        this.apiClient = apiClient
    }

    async getConversations() {
        return this.apiClient.get<ConversationResponse[]>(`${API_BASE_URL}/all`);
    }

    async createConversation(conversation: ConversationRequest) {
        return this.apiClient.post<ConversationResponse>(`${API_BASE_URL}/create`, conversation);
    }

    async getConversationById(id: number) {
        return this.apiClient.get<ConversationWithMessagesResponse>(`${API_BASE_URL}/get-conversation/${id}`);
    }

    async deleteConversation(id: number) {
        return this.apiClient.delete<void>(`${API_BASE_URL}/delete/${id}`);
    }

    async getConversationByParticipantId(participantId: number) {
        return this.apiClient.get<ConversationWithMessagesResponse>(`${API_BASE_URL}/get-conversation/with/${participantId}`);
    }

}

export const conversationService = new ConversationService(apiClient);