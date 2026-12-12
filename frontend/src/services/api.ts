
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8000/api",
});

export const uploadDocument = async (file: File) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await api.post(
        "/documents/upload",
        formData
    );

    return response.data;
};

export const getDocuments = async () => {
    const response = await api.get("/documents/");

    return response.data.documents;
};


export interface ChatResponse {
    question: string;
    answer: string;
    sources: {
        chunk_id: string;
        metadata: {
            document_id: string;
            chunk_id: number;
            page?: number;
            paragraph?: number;
        };
        distance: number;
    }[];
}

export const askQuestion = async (
    question: string,
    documentId?: string
): Promise<ChatResponse> => {
    const response = await api.post("/chat/ask", {
        question,
        document_id: documentId || null,
        top_k: 5,
    });

    return response.data;
};

export const streamQuestion = async (
    question: string,
    documentId: string | undefined,
    onChunk: (chunk: string) => void
): Promise<ChatResponse> => {

    const response = await fetch("http://localhost:8000/api/chat/stream", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            question,
            document_id: documentId || null,
            top_k: 5,
        }),
    });

    if (!response.ok) {
        throw new Error(`Streaming request failed: ${response.status}`);
    }

    if (!response.body) {
        throw new Error("Streaming response is not supported.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let answer = "";
    let sources: ChatResponse["sources"] = [];

    try {
        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
                if (!line.trim()) continue;

                const event = JSON.parse(line);

                if (event.type === "answer") {
                    answer += event.content;
                    onChunk(event.content);
                }

                if (event.type === "sources") {
                    sources = event.content;
                }

                if (event.type === "error") {
                    throw new Error(event.content);
                }
            }
        }

        buffer += decoder.decode();

        if (buffer.trim()) {
            const event = JSON.parse(buffer);

            if (event.type === "answer") {
                answer += event.content;
                onChunk(event.content);
            }

            if (event.type === "sources") {
                sources = event.content;
            }

            if (event.type === "error") {
                throw new Error(event.content);
            }
        }

        return {
            question,
            answer,
            sources,
        };

    } finally {
        reader.releaseLock();
    }
};


export const deleteDocument = async (documentId: string) => {
    const response = await api.delete(
        `/documents/${documentId}`
    );

    return response.data;
};


export interface ConversationMessage {
    role: "user" | "assistant";
    content: string;
    sources?: {
        chunk_id: string;
        metadata: {
            page?: number;
            document_id?: string;
        };
        distance: number;
    }[];
    created_at?: string;
}

export interface Conversation {
    conversation_id: string;
    title: string;
    messages: ConversationMessage[];
    created_at: string;
    updated_at: string;
}

export const createConversation = async (
    title = "New Conversation"
): Promise<Conversation> => {
    const response = await api.post("/conversations/", { title });
    return response.data;
};

export const getConversations = async (): Promise<Conversation[]> => {
    const response = await api.get("/conversations/");
    return response.data.conversations;
};

export const getConversation = async (
    conversationId: string
): Promise<Conversation> => {
    const response = await api.get(`/conversations/${conversationId}`);
    return response.data;
};

export const saveConversationMessage = async (
    conversationId: string,
    message: ConversationMessage
) => {
    const response = await api.post(
        `/conversations/${conversationId}/messages`,
        {
            role: message.role,
            content: message.content,
            sources: message.sources || [],
        }
    );

    return response.data;
};

export const deleteConversation = async (
    conversationId: string
) => {
    const response = await api.delete(
        `/conversations/${conversationId}`
    );

    return response.data;
};


export default api;
