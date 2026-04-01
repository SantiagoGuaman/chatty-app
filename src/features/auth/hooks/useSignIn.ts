import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@features/auth/services/authService";
import type { LoginRequest } from "@features/auth/services/types/auth";
import { useToast } from "@hooks/useToast";
import { parseApiError, parseApiFieldErrors } from "@http/utils/parseApiError";
import { useAuthContext } from "@/context/auth/hooks/useAuthContext";
import { sanitizeLoginRequest } from "@/features/auth/utils/validation";

export function useSignIn() {
    const navigate = useNavigate();
    const { setSession } = useAuthContext();
    const { toast } = useToast();

    const [loading, setLoading] = useState(false);

    async function signIn(credentials: LoginRequest) {
        setLoading(true);
        try {
            const response = await authService.login(sanitizeLoginRequest(credentials));
            setSession({
                username: response.username,
                name: response.name,
                lastname: response.lastname,
                email: response.email,
            }, response.refreshJwt);
            navigate("/conversations");
            return { success: true as const, fieldErrors: {} };
        } catch (error) {
            const fieldErrors = parseApiFieldErrors(error);
            toast({
                variant: "danger",
                title: "Error al iniciar sesión",
                description: parseApiError(error),
            });
            return { success: false as const, fieldErrors };
        } finally {
            setLoading(false);
        }
    }

    return { signIn, loading };
}