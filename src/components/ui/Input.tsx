import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    className = "",
    id,
    ...props
}, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && (
                <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
                    {label}
                    {props.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}

            <div className="relative flex items-center">
                {leftIcon && (
                    <span className="absolute left-3 text-gray-400 w-4 h-4 flex items-center">
                        {leftIcon}
                    </span>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={`
            w-full h-9 rounded-xs border bg-white text-sm text-gray-900
            placeholder:text-gray-400 outline-none transition-colors
            ${error
                            ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                            : "border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
                        }
            ${leftIcon ? "pl-9" : "pl-3"}
            ${rightIcon ? "pr-16" : "pr-3"}
            disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
            ${className}
          `}
                    {...props}
                />
                {rightIcon && (
                    <span className="absolute right-3 text-gray-400 flex items-center">
                        {rightIcon}
                    </span>
                )}
            </div>

            {error && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}

            {hint && !error && (
                <p className="text-xs text-gray-400">{hint}</p>
            )}
        </div>
    );
});

Input.displayName = "Input";

export default Input;