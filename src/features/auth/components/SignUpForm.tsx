import { useState } from "react";
import { Button, Input, LinkRef } from "@components/ui";
import { useSignUp } from "@features/auth/hooks";
import type { RegisterRequest } from "@features/auth/services/types/auth";
import { AuthCard, AuthForm, PasswordInput } from "@features/auth/components/ui";
import { validateSignUp, type RegisterErrors } from "@/features/auth/utils/validation";

type RegisterFormValues = Omit<RegisterRequest, "email"> & { email: string };

export default function SignUpForm() {
    const { signUp, loading } = useSignUp();

    const [form, setForm] = useState<RegisterFormValues>({
        nombre: "",
        apellido: "",
        email: "",
        username: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState<RegisterErrors>({});

    function handleChange(field: keyof typeof form) {
        return (e: React.ChangeEvent<HTMLInputElement>) => {
            setForm((prev) => ({ ...prev, [field]: e.target.value }));
            if (errors[field]) {
                setErrors((prev) => ({ ...prev, [field]: undefined }));
            }
        };
    }

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();

        const nextErrors = validateSignUp(form);
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        const result = await signUp(form);
        if (!result.success && Object.keys(result.fieldErrors).length > 0) {
            setErrors(result.fieldErrors as RegisterErrors);
        }
    }

    return (
        <AuthCard title="Crea tu cuenta" subtitle="Completa el formulario para unirte a Chatty">
            <AuthForm onSubmit={handleSubmit}>
                <Input label="Nombre" placeholder="John" required
                    value={form.nombre} onChange={handleChange("nombre")} error={errors.nombre} />
                <Input label="Apellido" placeholder="Doe" required
                    value={form.apellido} onChange={handleChange("apellido")} error={errors.apellido} />
                <Input label="Email" placeholder="example@domain.com"
                    value={form.email} onChange={handleChange("email")} error={errors.email} />
                <Input label="Usuario" placeholder="abc12345"
                    value={form.username} onChange={handleChange("username")} error={errors.username} required />
                <PasswordInput label="Contraseña" placeholder="••••••••"
                    value={form.password} onChange={handleChange("password")} error={errors.password} required />
                <PasswordInput label="Confirmar contraseña" placeholder="••••••••"
                    value={form.confirmPassword} onChange={handleChange("confirmPassword")} error={errors.confirmPassword} required />

                <Button type="submit" loading={loading} className="mt-2 h-10 text-sm font-semibold bg-blue-600 hover:bg-blue-700">
                    Registrarse
                </Button>

                <LinkRef
                    label="¿Ya tienes cuenta?"
                    linkText="Volver"
                    to="/login"
                />
            </AuthForm>
        </AuthCard>
    );
}