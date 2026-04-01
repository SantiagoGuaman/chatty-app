import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/context/auth/hooks/useAuthContext";

export function useHeader() {
    const navigate = useNavigate();


    const { user, initials, clearSession } = useAuthContext();

    const handleLogout = () => {
        clearSession();
        navigate("/login");
    };

    return { user, initials, handleLogout };
}