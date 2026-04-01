export type SessionUser = {
    username: string;
    name: string;
    lastname: string;
    email: string;
};

export const session = {
    getUser: (): SessionUser | null => {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    },
    getToken: (): string | null => {
        return localStorage.getItem("token");
    },
    clear: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    },
};