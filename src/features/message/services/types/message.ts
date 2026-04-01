export interface MessageRequest {
    contenido: string;
    enviadoEn?: Date;
}

export interface UpdateMessageRequest {
    contenido: string;
}

export interface MessageResponse {
    id: number;
    contenido: string;
    emisor?: string;
    emisorId?: number;
    remitenteId?: number;
    conversacionId?: number;
    clasificacionIA?: string | null;
    fechaEnvio: Date | string;
    esMio: boolean;
}
