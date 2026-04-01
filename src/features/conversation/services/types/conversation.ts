import type { MessageRequest, MessageResponse } from "@/features/message/services/types/message";

export interface ConversationResponse {
    id: number;
    titulo: string;
    fechaCreacion: string;
    resumenIA: string;
    mensajes: MessageResponse[];
}

export interface ConversationWithMessagesResponse {
    id: number;
    titulo: string;
    fechaCreacion: string;
    resumenIA: string;
    mensajes: MessageResponse[];
}


export interface ConversationRequest {
    titulo: string;
    participanteId: number,
    mensajes: MessageRequest[];
}

export interface ConversationSuggestionsResponse {
    conversacionId: number;
    tonoDetectado: string;
    contexto: string;
    sugerencias: string[];
    generadoPorIA: boolean;
}

export interface ConversationSummaryResponse {
    conversacionId: number;
    titulo: string;
    resumen: string;
    totalMensajes: number;
    totalParticipantes: number;
    ultimoMensajeEnviadoEn: string;
    generadoPorIA: boolean;
}
