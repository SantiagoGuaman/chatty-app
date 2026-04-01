import { apiClient } from "@http/client/apiClient";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type { MessageRequest, MessageResponse, UpdateMessageRequest } from "@/features/message/services/types/message";

const API_BASE_URL = '/mensaje';

export class MessageService {
    private apiClient: IApiClient;

    constructor(apiClient: IApiClient) {
        this.apiClient = apiClient
    }

    async sendMessage(conversationId: number, message: MessageRequest) {
        return this.apiClient.post<MessageResponse>(`${API_BASE_URL}/${conversationId}/create`, message);
    }

    async editMessage(messageId: number, message: UpdateMessageRequest) {
        return this.apiClient.put<MessageResponse>(`${API_BASE_URL}/edit/${messageId}`, message);
    }

    async deleteMessage(messageId: number) {
        return this.apiClient.delete<void>(`${API_BASE_URL}/delete/${messageId}`);
    }



}

export const messageService = new MessageService(apiClient);