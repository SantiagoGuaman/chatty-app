import { useCallback, useEffect, useState } from "react";
import type { AxiosError } from "axios";
import type { UserResponse } from "@/features/users/services/types/user";
import type { MessageRequest, MessageResponse } from "@/features/message/services/types/message";
import type { ConversationSummaryResponse } from "../services/types/conversation";
import { conversationService } from "../services/conversationService";
import { ayudaService } from "../services/ayudaService";
import { messageService } from "@/features/message/services/messageService";
import { conversationSocketService } from "../services/conversationSocketService";
import type { SocketConnectionStatus } from "../services/conversationSocketService";
import type { ConversationEventPayload } from "../services/conversationSocketService";

const MAX_MESSAGE_LENGTH = 4000;

function sanitizeMessageContent(value: string) {
    return value.trim();
}

function sanitizeConversationTitle(value: string) {
    return value.trim().replace(/\s+/g, " ");
}

export function useConversation(user: UserResponse) {
    const [messages, setMessages] = useState<MessageResponse[]>([]);
    const [conversationId, setConversationId] = useState<number | null>(null);
    const [message, setMessage] = useState<MessageRequest>({
        contenido: "",
        enviadoEn: new Date(),
    });
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);
    const [aiSummary, setAiSummary] = useState<ConversationSummaryResponse | null>(null);
    const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
    const [aiSummaryError, setAiSummaryError] = useState<string | null>(null);
    const [socketStatus, setSocketStatus] = useState<SocketConnectionStatus>(conversationSocketService.getStatus());

    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;

    const aiSuggestionHint = !conversationId
        ? "Envia un mensaje y espera la respuesta para habilitar sugerencias IA."
        : !lastMessage
            ? "Espera mensajes en esta conversación para usar sugerencias IA."
            : lastMessage.esMio
                ? "Las sugerencias IA se habilitan cuando recibes un nuevo mensaje."
                : null;

    const canRequestAiSuggestions = aiSuggestionHint === null;

    const normalizeMessage = useCallback((msg: MessageResponse): MessageResponse => {
        return msg;
    }, []);

    const normalizeMessages = useCallback((list: MessageResponse[]) => list.map(normalizeMessage), [normalizeMessage]);

    const resetConversationState = useCallback(() => {
        setMessages([]);
        setConversationId(null);
        setMessage({
            contenido: "",
            enviadoEn: new Date(),
        });
        setAiSuggestions([]);
        setAiError(null);
        setAiSummary(null);
        setAiSummaryError(null);
    }, []);

    useEffect(() => {
        return conversationSocketService.subscribeStatus(setSocketStatus);
    }, []);

    // Cargar conversación existente o dejar panel vacío
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            resetConversationState();
            setError(null);

            try {
                const conv = await conversationService.getConversationByParticipantId(user.id);
                if (conv) {
                    setConversationId(conv.id);
                    setMessages(normalizeMessages(conv.mensajes ?? []));
                }
            } catch (err) {
                const status = (err as AxiosError).response?.status;
                if (status === 404) {
                    // No hay conversación aún — panel vacío, sin error
                } else {
                    console.error("Error al cargar:", err);
                    setError("No se pudo cargar la conversación.");
                }
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [user.id, resetConversationState]);

    const syncConversationExistence = useCallback(async () => {
        if (!conversationId) return;

        try {
            await conversationService.getConversationByParticipantId(user.id);
        } catch (err) {
            const status = (err as AxiosError).response?.status;
            if (status === 404) {
                resetConversationState();
                setError("La conversación fue eliminada por el otro usuario.");
            }
        }
    }, [conversationId, user.id, resetConversationState]);

    useEffect(() => {
        if (!conversationId) return;

        const handleFocus = () => {
            void syncConversationExistence();
        };

        const intervalId = window.setInterval(() => {
            void syncConversationExistence();
        }, 30000);

        window.addEventListener("focus", handleFocus);

        return () => {
            window.removeEventListener("focus", handleFocus);
            window.clearInterval(intervalId);
        };
    }, [conversationId, syncConversationExistence]);

    useEffect(() => {
        if (!conversationId) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        let isDisposed = false;
        let unsubscribe: (() => void) | null = null;
        let unsubscribeEvents: (() => void) | null = null;

        const handleConversationEvent = (event: ConversationEventPayload) => {
            if (event.conversationId !== conversationId) {
                return;
            }

            switch (event.eventType) {
                case "CONVERSATION_DELETED": {
                    resetConversationState();
                    setError("La conversación fue eliminada por el otro usuario.");
                    break;
                }
                case "MESSAGE_UPDATED": {
                    const nextContent = event.content;
                    if (!event.messageId || typeof nextContent !== "string") break;
                    setMessages((prev) => prev.map((msg) => (
                        msg.id === event.messageId
                            ? { ...msg, contenido: nextContent }
                            : msg
                    )));
                    break;
                }
                case "MESSAGE_DELETED": {
                    if (!event.messageId) break;
                    setMessages((prev) => prev.filter((msg) => msg.id !== event.messageId));
                    break;
                }
                case "MESSAGE_CREATED":
                case "CONVERSATION_UPDATED": {
                    void conversationService.getConversationByParticipantId(user.id)
                        .then((conv) => {
                            if (!conv || conv.id !== conversationId) return;
                            setMessages(normalizeMessages(conv.mensajes ?? []));
                        })
                        .catch(() => undefined);
                    break;
                }
                default:
                    break;
            }
        };

        const subscribeIfConnected = () => {
            if (isDisposed || !conversationSocketService.isConnected()) {
                return;
            }

            try {
                if (!unsubscribe) {
                    unsubscribe = conversationSocketService.subscribeToConversation(conversationId, (incomingMessage) => {
                        setMessages((prev) => {
                            if (prev.some((msg) => msg.id === incomingMessage.id)) {
                                return prev;
                            }
                            return [...prev, normalizeMessage(incomingMessage)];
                        });
                    });
                }

                if (!unsubscribeEvents) {
                    unsubscribeEvents = conversationSocketService.subscribeToConversationEvents(conversationId, handleConversationEvent);
                }
            } catch (err) {
                console.error("Error al suscribirse a la conversación:", err);
            }
        };

        const unsubscribeStatus = conversationSocketService.subscribeStatus((status) => {
            if (status === "connected") {
                subscribeIfConnected();
            }
        });

        const connectAndSubscribe = async () => {
            try {
                void conversationSocketService.connect(token);
                subscribeIfConnected();
            } catch (err) {
                console.error("Error al conectar WebSocket:", err);
            }
        };

        connectAndSubscribe();

        return () => {
            isDisposed = true;
            unsubscribeStatus();
            unsubscribe?.();
            unsubscribeEvents?.();
        };
    }, [conversationId, normalizeMessages, resetConversationState, user.id]);

    const handleSend = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        const contenido = sanitizeMessageContent(message.contenido);
        if (sending) return;
        if (!contenido) {
            setError("El mensaje no puede estar vacio.");
            return;
        }
        if (contenido.length > MAX_MESSAGE_LENGTH) {
            setError("El mensaje no puede superar 4000 caracteres.");
            return;
        }

        setSending(true);
        setError(null);

        try {
            if (!conversationId) {
                // No existe → crear con el primer mensaje
                const conv = await conversationService.createConversation({
                    titulo: sanitizeConversationTitle(`Chat con ${user.nombre}`),
                    participanteId: user.id,
                    mensajes: [{ contenido, enviadoEn: new Date() }],
                });
                setConversationId(conv.id);
                setMessages(normalizeMessages(conv.mensajes ?? []));
            } else {
                if (conversationSocketService.isConnected()) {
                    conversationSocketService.sendMessage(conversationId, { contenido });
                } else {
                    // Fallback REST si el socket todavia no esta conectado
                    const newMsg = await messageService.sendMessage(conversationId, {
                        contenido,
                        enviadoEn: new Date(),
                    });
                    setMessages((prev) => [...prev, normalizeMessage(newMsg)]);
                }
            }
            setMessage({ contenido: "", enviadoEn: new Date() });
            setAiSuggestions([]);
            setAiSummary(null);
            setAiSummaryError(null);
        } catch (err) {
            console.error("Error al enviar:", err);
            setError("No se pudo enviar el mensaje.");
        } finally {
            setSending(false);
        }
    };

    const handleLoadSuggestions = async () => {
        if (aiLoading || sending) return;

        const targetConversationId = conversationId;
        if (targetConversationId === null) {
            setAiError("Envia un mensaje y espera la respuesta para habilitar sugerencias IA.");
            setAiSuggestions([]);
            return;
        }

        if (!canRequestAiSuggestions) {
            setAiError(aiSuggestionHint);
            setAiSuggestions([]);
            return;
        }

        setAiLoading(true);
        setAiError(null);

        try {
            const response = await ayudaService.getSugerencias(targetConversationId);
            setAiSuggestions(response.sugerencias ?? []);
        } catch (err) {
            console.error("Error al generar sugerencias IA:", err);
            setAiError("No se pudieron generar sugerencias IA.");
            setAiSuggestions([]);
        } finally {
            setAiLoading(false);
        }
    };

    const handleSelectSuggestion = (suggestion: string) => {
        setMessage({ contenido: sanitizeMessageContent(suggestion), enviadoEn: new Date() });
        setAiError(null);
    };

    const handleLoadSummary = async () => {
        if (aiSummaryLoading || sending) return;

        if (!conversationId) {
            setAiSummaryError("Envia el primer mensaje para habilitar resumen IA.");
            setAiSummary(null);
            return;
        }

        setAiSummaryLoading(true);
        setAiSummaryError(null);

        try {
            const response = await ayudaService.getResumen(conversationId);
            setAiSummary(response);
        } catch (err) {
            console.error("Error al generar resumen IA:", err);
            setAiSummaryError("No se pudo generar el resumen IA.");
            setAiSummary(null);
        } finally {
            setAiSummaryLoading(false);
        }
    };

    const handleDeleteConversation = async () => {
        if (!conversationId) return;
        try {
            await conversationService.deleteConversation(conversationId);
            resetConversationState();
        } catch (err) {
            setError("No se pudo eliminar la conversación.");
        }
    };

    const handleDeleteMessage = async (messageId: number) => {
        try {
            await messageService.deleteMessage(messageId);
            setMessages((prev) => prev.filter((m) => m.id !== messageId));
        } catch (err) {
            setError("No se pudo eliminar el mensaje.");
        }
    };

    const handleEditMessage = async (messageId: number, newContenido: string) => {
        try {
            const updated = await messageService.editMessage(messageId, { contenido: newContenido });
            const normalizedUpdated = normalizeMessage(updated);
            setMessages((prev) => prev.map((m) => (m.id === messageId ? normalizedUpdated : m)));
        } catch (err) {
            setError("No se pudo editar el mensaje.");
        }
    };

    return {
        messages,
        message,
        setMessage,
        loading,
        sending,
        error,
        aiSuggestions,
        aiLoading,
        aiError,
        canRequestAiSuggestions,
        aiSuggestionHint,
        aiSummary,
        aiSummaryLoading,
        aiSummaryError,
        socketStatus,
        handleSend,
        handleLoadSuggestions,
        handleSelectSuggestion,
        handleLoadSummary,
        handleDeleteConversation,
        handleDeleteMessage,
        handleEditMessage,
    };
}