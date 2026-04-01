// src/features/auth/components/AuthForm.tsx
interface AuthFormProps {
    onSubmit: (e: React.SyntheticEvent<HTMLFormElement>) => void;
    children: React.ReactNode;
}

export function AuthForm({ onSubmit, children }: AuthFormProps) {
    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
            {children}
        </form>
    );
}