import { useState } from "react";

export function useFormState<T extends Record<string, string>>(initial: T) {
    const [form, setForm] = useState<T>(initial);

    function handleChange(field: keyof T) {
        return (e: React.ChangeEvent<HTMLInputElement>) =>
            setForm((prev) => ({ ...prev, [field]: e.target.value }));
    }

    return { form, handleChange, setForm };
}