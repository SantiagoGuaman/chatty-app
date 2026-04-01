import { useState } from "react";
import { conversationService } from "@features/conversation/services/conversationService";
import type { ConversationResponse } from "@features/conversation/services/types/conversation";
import { useToast } from "@/hooks";
import { parseApiError } from "@/http/utils/parseApiError";

export function useConversationList() {
    const [conversations, setConversations] = useState<ConversationResponse[]>([]);
    const [loading, setLoading] = useState(false);

    const { toast } = useToast();

    async function getConversations() {
        setLoading(true);
        try {
            const conversations = await conversationService.getConversations();
            setConversations(conversations);
        } catch (error) {
            toast({
                variant: "danger",
                title: "Error al obtener conversaciones",
                description: parseApiError(error),
            });
        } finally {
            setLoading(false);
        }
    }

    return { conversations, loading, getConversations };
}