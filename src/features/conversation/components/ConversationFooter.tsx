import { useLayoutEffect, useRef } from "react";
import type { MessageRequest } from "@/features/message/services/types/message";
import { Button, TextArea } from "@/components/ui";

interface Props {
    message: MessageRequest;
    sending: boolean;
    error: string | null;
    aiSuggestions: string[];
    aiLoading: boolean;
    aiError: string | null;
    canRequestSuggestions: boolean;
    aiSuggestionHint: string | null;
    onChange: (value: string) => void;
    onSubmit: (e: React.SyntheticEvent<HTMLFormElement>) => void;
    onRequestSuggestions: () => void;
    onSuggestionSelect: (suggestion: string) => void;
}

export function ConversationFooter({
    message,
    sending,
    error,
    aiSuggestions,
    aiLoading,
    aiError,
    canRequestSuggestions,
    aiSuggestionHint,
    onChange,
    onSubmit,
    onRequestSuggestions,
    onSuggestionSelect,
}: Props) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useLayoutEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        textarea.style.height = "auto";
        const maxHeight = 160;
        textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
        textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "scroll" : "hidden";
    }, [message.contenido]);

    return (
        <footer className="p-4 bg-white border-t border-gray-200">
            {error && (
                <p className="text-xs text-red-500 mb-2 text-center">{error}</p>
            )}

            <div className="mb-3">
                <button
                    type="button"
                    onClick={onRequestSuggestions}
                    disabled={sending || aiLoading || !canRequestSuggestions}
                    className="inline-flex items-center gap-2 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:text-gray-400"
                >
                    <svg className={`w-4 h-4 ${aiLoading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                    {aiLoading ? "Generando sugerencias..." : "Sugerir respuesta con IA"}
                </button>

                {aiError && (
                    <p className="text-xs text-amber-600 mt-2">{aiError}</p>
                )}

                {!aiError && aiSuggestionHint && (
                    <p className="text-xs text-gray-500 mt-2">{aiSuggestionHint}</p>
                )}

                {aiSuggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                        {aiSuggestions.map((suggestion) => (
                            <button
                                key={suggestion}
                                type="button"
                                onClick={() => onSuggestionSelect(suggestion)}
                                className="text-xs px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors text-left"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <form onSubmit={onSubmit} className="flex items-end gap-2">
                <TextArea
                    ref={textareaRef}
                    value={message.contenido}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            e.currentTarget.form?.requestSubmit();
                        }
                    }}
                    placeholder="Escribe un mensaje..."
                    disabled={sending}
                    maxLength={4000}
                    rows={1}
                    className="flex-1 resize-none max-h-40 min-h-9 bg-gray-100 border border-transparent rounded-3xl px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 [scrollbar-gutter:stable]"
                />
                <Button
                    type="submit"
                    disabled={sending || !message.contenido.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {sending ? (
                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    )}
                </Button>
            </form>
        </footer>
    );
}