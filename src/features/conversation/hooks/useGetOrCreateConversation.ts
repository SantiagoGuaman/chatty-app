import { useState } from "react";
import { useToast } from "@/hooks";
import { parseApiError } from "@/http/utils/parseApiError";
import { conversationService } from "../services/conversationService";

export function useGetConversation() {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    async function getConversationById(conversationId: number) {
        setLoading(true);
        try {
            const conversation = await conversationService.getConversationById(conversationId);
            return conversation;
        } catch (error) {
            toast({
                variant: "danger",
                title: "Error al obtener conversación",
                description: parseApiError(error),
            });
        } finally {
            setLoading(false);
        }
    }

    return { getConversationById, loading };
}