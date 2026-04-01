import { useNavigate } from "react-router-dom";
import { useToast } from "@hooks/useToast";
import { useState } from "react";
import type { RegisterRequest } from "@features/auth/services/types/auth";
import { authService } from "@features/auth/services/authService";
import { parseApiError, parseApiFieldErrors } from "@http/utils/parseApiError";
import { useAuthContext } from "@/context/auth/hooks/useAuthContext";
import { sanitizeRegisterRequest } from "@/features/auth/utils/validation";

export function useSignUp( ) {
    const navigate = useNavigate();
    const { setSession } = useAuthContext();
    const { toast } = useToast();

    const [loading, setLoading] = useState(false);

    async function signUp(credentials: RegisterRequest) {
        setLoading(true);
        try {
            const response = await authService.register(sanitizeRegisterRequest(credentials));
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
                title: "Error al registrarse",
                description: parseApiError(error),
            });
            return { success: false as const, fieldErrors };
        } finally {
            setLoading(false);
        }
    }

    return { signUp, loading };


}