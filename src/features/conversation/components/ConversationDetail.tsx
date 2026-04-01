import { useConversation } from "../hooks/useConversation";
import { ConversationHeader } from "./ConversationHeader";
import { ConversationMessages } from "./ConversationMessages";
import { ConversationFooter } from "./ConversationFooter";
import type { UserResponse } from "@/features/users/services/types/user";
import type { UserPresenceStatus } from "../services/conversationSocketService";

interface Props {
    user: UserResponse;
    userPresenceStatus: UserPresenceStatus;
    onBack?: () => void;
}

export default function ConversationDetail({ user, userPresenceStatus, onBack }: Props) {
    const {
        messages,
        message,
        setMessage,
        loading,
        sending,
        error,
        aiSuggestions,
        aiLoading,
        aiError,
        canRequestAiSuggestions,
        aiSuggestionHint,
        aiSummary,
        aiSummaryLoading,
        aiSummaryError,
        socketStatus,
        handleSend,
        handleLoadSuggestions,
        handleSelectSuggestion,
        handleLoadSummary,
        handleDeleteConversation,
        handleDeleteMessage,
        handleEditMessage,
    } = useConversation(user);

    return (
        <div className="flex flex-col h-full bg-slate-50">
            <ConversationHeader
                user={user}
                userPresenceStatus={userPresenceStatus}
                onBack={onBack}
                onDeleteConversation={handleDeleteConversation}
                aiSummary={aiSummary}
                aiSummaryLoading={aiSummaryLoading}
                aiSummaryError={aiSummaryError}
                socketStatus={socketStatus}
                onLoadSummary={handleLoadSummary}
            />
            <ConversationMessages
                messages={messages}
                loading={loading}
                onDeleteMessage={handleDeleteMessage}
                onEditMessage={handleEditMessage}
            />
            <ConversationFooter
                message={message}
                sending={sending}
                error={error}
                aiSuggestions={aiSuggestions}
                aiLoading={aiLoading}
                aiError={aiError}
                canRequestSuggestions={canRequestAiSuggestions}
                aiSuggestionHint={aiSuggestionHint}
                onChange={(value) => setMessage({ ...message, contenido: value })}
                onSubmit={handleSend}
                onRequestSuggestions={handleLoadSuggestions}
                onSuggestionSelect={handleSelectSuggestion}
            />
        </div>
    );
}