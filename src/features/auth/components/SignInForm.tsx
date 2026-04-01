import { useState } from "react";
import { useSignIn } from "@features/auth/hooks";
import { Button, Input, LinkRef } from "@components/ui";
import { AuthCard, AuthForm, PasswordInput } from "@features/auth/components/ui";
import { validateSignIn, type LoginErrors } from "@/features/auth/utils/validation";

export default function SignInForm() {
    const { signIn, loading } = useSignIn();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<LoginErrors>({});

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();

        const nextErrors = validateSignIn({ username, password });
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        const result = await signIn({ username, password });
        if (!result.success && Object.keys(result.fieldErrors).length > 0) {
            setErrors(result.fieldErrors as LoginErrors);
        }
    }

    return (
        <AuthCard title="Bienvenido de nuevo" subtitle="Inicia sesion para continuar en Chatty">
            <AuthForm onSubmit={handleSubmit}>
                <Input
                    label="Usuario"
                    placeholder="Ingresa tu usuario"
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
                    }}
                    error={errors.username}
                    required
                />
                <PasswordInput
                    label="Contraseña"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                    }}
                    error={errors.password}
                    required
                />

                <Button type="submit" loading={loading} className="mt-2 h-10 text-sm font-semibold bg-blue-600 hover:bg-blue-700">
                    Entrar
                </Button>

                <LinkRef
                    label="¿No tienes cuenta?"
                    linkText="Registrarse"
                    to="/register"
                />
            </AuthForm>
        </AuthCard>
    );
}