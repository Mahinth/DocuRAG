
import { useEffect, useRef, useState } from "react";

import {
    Send,
    Bot,
    Loader2,
    ChevronDown,
    Paperclip,
    Plus,
} from "lucide-react";

import {
    streamQuestion,
    getDocuments,
} from "../services/api";

interface Document {
    document_id: string;
    filename: string;
}

interface Message {
    role: "user" | "assistant";
    content: string;
}

function ChatPanel() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);

    const [documents, setDocuments] = useState<Document[]>([]);
    const [selectedDocument, setSelectedDocument] = useState("");

    const [documentDropdownOpen, setDocumentDropdownOpen] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const loadDocuments = async () => {
            try {
                const data = await getDocuments();
                setDocuments(data);
            } catch (error) {
                console.error("Failed to load documents:", error);
            }
        };

        loadDocuments();
    }, []);

    // Automatically scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, loading]);

    // Automatically resize the input
    const handleQuestionChange = (
        event: React.ChangeEvent<HTMLTextAreaElement>
    ) => {
        setQuestion(event.target.value);

        const textarea = textareaRef.current;

        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
        }
    };

    const handleSend = async () => {
        if (!question.trim() || loading) return;

        const currentQuestion = question.trim();

        setQuestion("");

        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        setLoading(true);

        setMessages((previous) => [
            ...previous,
            {
                role: "user",
                content: currentQuestion,
            },
            {
                role: "assistant",
                content: "",
            },
        ]);

        try {
            const response = await streamQuestion(
                currentQuestion,
                selectedDocument || undefined,
                (chunk) => {
                    setMessages((previous) => {
                        const updated = [...previous];
                        const lastIndex = updated.length - 1;

                        if (updated[lastIndex]?.role === "assistant") {
                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                content: updated[lastIndex].content + chunk,
                            };
                        }

                        return updated;
                    });
                }
            );

            setMessages((previous) => {
                const updated = [...previous];
                const lastIndex = updated.length - 1;

                if (updated[lastIndex]?.role === "assistant") {
                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        content: response.answer,
                    };
                }

                return updated;
            });

        } catch (error) {
            console.error("Streaming chat error:", error);

            setMessages((previous) => {
                const updated = [...previous];
                const lastIndex = updated.length - 1;

                if (updated[lastIndex]?.role === "assistant") {
                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        content:
                            updated[lastIndex].content ||
                            "Sorry, something went wrong. Please try again.",
                    };
                }

                return updated;
            });

        } finally {
            setLoading(false);
        }
    };

    const selectedDocumentName =
        documents.find(
            (document) => document.document_id === selectedDocument
        )?.filename || "All documents";

    return (
        <section className="flex-1 min-h-0 w-full flex flex-col bg-white dark:bg-black transition-colors duration-200">

            {/* Conversation Area */}
            <div className="flex-1 min-h-0 overflow-y-auto">

                <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 pt-8 pb-10">

                    {/* Empty State */}
                    {messages.length === 0 && (
                        <div className="min-h-[55vh] flex flex-col items-center justify-center text-center">

                            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#171717] flex items-center justify-center mb-6">
                                <Bot
                                    size={27}
                                    className="text-slate-700 dark:text-slate-200"
                                />
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                                What can I help you with?
                            </h1>

                            <p className="text-sm text-slate-500 dark:text-[#999999] mt-3">
                                Ask questions about your uploaded documents.
                            </p>

                        </div>
                    )}

                    {/* Messages */}
                    <div className="space-y-8">

                        {messages.map((message, index) => {
                            const isUser = message.role === "user";

                            return (
                                <div
                                    key={index}
                                    className={`flex w-full ${isUser ? "justify-end" : "justify-start"
                                        }`}
                                >

                                    {isUser ? (
                                        <div className="max-w-[85%] sm:max-w-[75%] rounded-3xl bg-slate-100 dark:bg-[#2f2f2f] px-5 py-3 text-sm leading-7 text-slate-800 dark:text-[#ececec] whitespace-pre-wrap break-words">
                                            {message.content}
                                        </div>
                                    ) : (
                                        <div className="w-full max-w-full">

                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-[#171717] flex items-center justify-center">
                                                    <Bot
                                                        size={17}
                                                        className="text-slate-700 dark:text-slate-200"
                                                    />
                                                </div>

                                                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                    DocuMind
                                                </span>
                                            </div>

                                            <div className="text-[15px] leading-8 text-slate-800 dark:text-[#ececec] whitespace-pre-wrap break-words">
                                                {message.content}
                                            </div>

                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>

                    <div ref={messagesEndRef} />

                </div>
            </div>

            {/* Bottom Composer */}
            <div className="shrink-0 w-full bg-white dark:bg-black px-3 sm:px-6 pt-3 pb-4">

                <div className="max-w-3xl mx-auto w-full">

                    {/* Composer */}
                    <div className="rounded-3xl border border-slate-300 dark:border-[#424242] bg-white dark:bg-[#212121] shadow-sm focus-within:border-slate-400 dark:focus-within:border-[#666666] transition-colors">

                        {/* Text Input */}
                        <div className="px-4 pt-4 pb-2">

                            <textarea
                                ref={textareaRef}
                                rows={1}
                                value={question}
                                onChange={handleQuestionChange}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" &&
                                        !event.shiftKey
                                    ) {
                                        event.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder="Ask anything about your documents..."
                                disabled={loading}
                                className="w-full resize-none bg-transparent outline-none border-none text-[15px] leading-6 text-slate-800 dark:text-[#ececec] placeholder:text-slate-400 dark:placeholder:text-[#888888] disabled:opacity-50 max-h-[180px] overflow-y-auto"
                            />

                        </div>

                        {/* Composer Actions */}
                        <div className="flex items-center justify-between px-3 pb-3">

                            <div className="flex items-center gap-2">

                                {/* Document Selector */}
                                <div className="relative">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDocumentDropdownOpen((previous) => !previous)
                                        }
                                        disabled={loading}
                                        className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-[#424242] px-3 py-2 text-xs font-medium text-slate-600 dark:text-[#cccccc] hover:bg-slate-100 dark:hover:bg-[#303030] transition max-w-[190px]"
                                    >
                                        <Paperclip size={15} />

                                        <span className="truncate max-w-[125px]">
                                            {selectedDocumentName}
                                        </span>

                                        <ChevronDown
                                            size={14}
                                            className={`shrink-0 transition-transform ${documentDropdownOpen ? "rotate-180" : ""
                                                }`}
                                        />
                                    </button>

                                    {documentDropdownOpen && (
                                        <div className="absolute bottom-full left-0 mb-2 z-50 w-64 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 dark:border-[#424242] bg-white dark:bg-[#212121] shadow-2xl p-1">

                                            <p className="px-3 py-2 text-xs font-semibold text-slate-400 dark:text-[#888888]">
                                                SEARCH IN
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDocument("");
                                                    setDocumentDropdownOpen(false);
                                                }}
                                                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition ${selectedDocument === ""
                                                        ? "bg-slate-100 dark:bg-[#303030] text-slate-900 dark:text-white"
                                                        : "text-slate-700 dark:text-[#dddddd] hover:bg-slate-100 dark:hover:bg-[#303030]"
                                                    }`}
                                            >
                                                All documents
                                            </button>

                                            {documents.map((document) => (
                                                <button
                                                    type="button"
                                                    key={document.document_id}
                                                    onClick={() => {
                                                        setSelectedDocument(document.document_id);
                                                        setDocumentDropdownOpen(false);
                                                    }}
                                                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm truncate transition ${selectedDocument === document.document_id
                                                            ? "bg-slate-100 dark:bg-[#303030] text-slate-900 dark:text-white"
                                                            : "text-slate-700 dark:text-[#dddddd] hover:bg-slate-100 dark:hover:bg-[#303030]"
                                                        }`}
                                                >
                                                    {document.filename}
                                                </button>
                                            ))}

                                            {documents.length === 0 && (
                                                <p className="px-3 py-3 text-sm text-slate-400">
                                                    No documents uploaded yet.
                                                </p>
                                            )}

                                        </div>
                                    )}

                                </div>

                            </div>

                            {/* Send Button */}
                            <button
                                onClick={handleSend}
                                disabled={loading || !question.trim()}
                                className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-900 dark:bg-white text-white dark:text-black hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                title="Send message"
                            >
                                {loading ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <Send size={17} />
                                )}
                            </button>

                        </div>

                    </div>

                    <p className="text-center text-[11px] text-slate-400 dark:text-[#777777] mt-3">
                        DocuMind can make mistakes. Verify important information.
                    </p>

                </div>

            </div>

        </section>
    );
}

export default ChatPanel;
