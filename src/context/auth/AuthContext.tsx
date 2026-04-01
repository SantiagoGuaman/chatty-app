import { createContext, useState, type ReactNode } from "react";
import { session, type SessionUser } from "@/utils/session";

interface AuthContextType {
    user: SessionUser | null;
    initials: string;
    setSession: (user: SessionUser, token: string) => void;
    clearSession: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(() => session.getUser());

    const initials = user
        ? `${user.name.charAt(0)}${user.lastname.charAt(0)}`.toUpperCase()
        : "??";

    const setSession = (userData: SessionUser, token: string) => {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    const clearSession = () => {
        session.clear();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, initials, setSession, clearSession }}>
            {children}
        </AuthContext.Provider>
    );
}