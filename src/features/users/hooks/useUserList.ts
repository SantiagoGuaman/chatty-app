import { useEffect, useState } from "react";
import type { UserResponse } from "../services/types/user";
import { userService } from "../services/userService";
import { useToast } from "@/hooks";
import { parseApiError } from "@/http/utils/parseApiError";

export function useUserList() {
    const [users, setUsers] = useState<UserResponse[]>([]);
    const [loading, setLoading] = useState(false);

    const { toast } = useToast();

    useEffect(() => {
        fetchUsers();
    }, []);

    async function fetchUsers() {
        setLoading(true);

        try {
            const response = await userService.getAllUsers();
            setUsers(response);
        } catch (error) {
            toast({
                variant: "danger",
                title: "Error al obtener usuarios",
                description: parseApiError(error),
            });
        } finally {
            setLoading(false);
        }
    }

    return { users, loading };
}