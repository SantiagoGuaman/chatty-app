import { type TextareaHTMLAttributes, forwardRef } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(({
    label,
    error,
    hint,
    className = "",
    id,
    ...props
}, ref) => {
    const textAreaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && (
                <label htmlFor={textAreaId} className="text-sm font-medium text-gray-700">
                    {label}
                    {props.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}

            <textarea
                ref={ref}
                id={textAreaId}
                className={
                    `
            w-full rounded-xs border bg-white text-sm text-gray-900
            placeholder:text-gray-400 outline-none transition-colors
            ${error
                        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
                    }
            [scrollbar-width:thin] [scrollbar-color:rgb(156_163_175)_transparent]
            [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2
            [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-400
            [&::-webkit-scrollbar-track]:bg-transparent
            disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
            ${className}
          `
                }
                {...props}
            />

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

TextArea.displayName = "TextArea";

export default TextArea;
