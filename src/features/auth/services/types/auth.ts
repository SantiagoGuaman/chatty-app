export interface LoginRequest {
    username: string;
    password: string;
};

export interface RegisterRequest {
    nombre: string;
    apellido: string;
    username: string;
    email?: string;
    password: string;
    confirmPassword: string;
}

export interface AuthResponse {
    username: string;

    name: string;

    lastname: string;

    email: string;

    accessJwt: string;

    refreshJwt: string;
}
