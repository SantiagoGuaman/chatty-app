import { useState } from "react";
import { Input } from "@/components/ui";

interface PasswordInputProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    error?: string;
    required?: boolean;
}

export function PasswordInput({
    label,
    value,
    onChange,
    placeholder = "••••••••",
    error,
    required = false,
}: PasswordInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <Input
            label={label}
            type={visible ? "text" : "password"}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            error={error}
            required={required}
            rightIcon={(
                <button
                    type="button"
                    onClick={() => setVisible((prev) => !prev)}
                    className="text-xs font-medium text-gray-500 hover:text-gray-700"
                    aria-label={visible ? "Ocultar contrasena" : "Mostrar contrasena"}
                >
                    {visible ? "Ocultar" : "Mostrar"}
                </button>
            )}
        />
    );
}
