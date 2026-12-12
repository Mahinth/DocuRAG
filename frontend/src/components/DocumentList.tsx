
import { useEffect, useRef, useState } from "react";

import {
    FileText,
    FilePlus2,
    Loader2,
    Trash2,
    RefreshCw,
} from "lucide-react";

import {
    uploadDocument,
    getDocuments,
    deleteDocument,
} from "../services/api";

interface Document {
    document_id: string;
    filename: string;
    file_type: string;
    total_pages: number;
    total_chunks: number;
    status: string;
}

function DocumentList() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [message, setMessage] = useState("");

    const loadDocuments = async () => {
        try {
            const data = await getDocuments();
            setDocuments(data);
        } catch (error) {
            console.error(error);
            setMessage("Could not load documents.");
        }
    };

    useEffect(() => {
        loadDocuments();
    }, []);

    const handleUpload = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedExtensions = [".pdf", ".docx", ".txt"];

        const extension = file.name
            .substring(file.name.lastIndexOf("."))
            .toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            setMessage("Only PDF, DOCX and TXT files are supported.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setMessage("Maximum file size is 10 MB.");
            event.target.value = "";
            return;
        }

        setLoading(true);
        setMessage("Uploading and processing document...");

        try {
            await uploadDocument(file);
            setMessage("Document uploaded successfully!");
            await loadDocuments();
        } catch (error) {
            console.error(error);
            setMessage("Upload failed. Check your backend.");
        } finally {
            setLoading(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleDelete = async (documentId: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this document?"
        );

        if (!confirmed) return;

        setDeletingId(documentId);
        setMessage("");

        try {
            await deleteDocument(documentId);

            setMessage("Document deleted successfully!");

            await loadDocuments();
        } catch (error) {
            console.error(error);
            setMessage("Failed to delete document.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors duration-300">

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-100">
                        Your Documents
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Manage your uploaded documents
                    </p>
                </div>

                <button
                    onClick={loadDocuments}
                    className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 transition"
                    title="Refresh documents"
                >
                    <RefreshCw size={19} />
                </button>
            </div>

            {/* Hidden File Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={handleUpload}
            />

            {/* Upload Area */}
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

                <div className="bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <FilePlus2 size={32} />
                </div>

                <p className="font-semibold text-slate-800 dark:text-slate-100">
                    Upload your documents
                </p>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                    PDF, DOCX and TXT files · Maximum 10 MB
                </p>

                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="mt-5 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition font-medium text-sm"
                >
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <Loader2 size={16} className="animate-spin" />
                            Processing...
                        </span>
                    ) : (
                        "Browse Files"
                    )}
                </button>

                {message && (
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                        {message}
                    </p>
                )}

            </div>

            {/* Document List */}
            <div className="mt-7">

                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Uploaded Files
                    </h4>

                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        {documents.length} documents
                    </span>
                </div>

                <div className="space-y-3">

                    {documents.map((document) => (
                        <div
                            key={document.document_id}
                            className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-slate-300 dark:hover:border-slate-600 transition"
                        >
                            <div className="bg-blue-100 dark:bg-blue-950/60 p-2.5 rounded-lg">
                                <FileText className="text-blue-600 dark:text-blue-400 shrink-0" size={21} />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                    {document.filename}
                                </p>

                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                    {document.total_pages} pages · {document.total_chunks} chunks
                                </p>
                            </div>

                            <button
                                onClick={() => handleDelete(document.document_id)}
                                disabled={deletingId === document.document_id}
                                className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 p-2.5 rounded-lg disabled:opacity-50 transition"
                                title="Delete document"
                            >
                                {deletingId === document.document_id ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <Trash2 size={18} />
                                )}
                            </button>

                        </div>
                    ))}

                    {documents.length === 0 && (
                        <div className="text-center py-10">
                            <FileText
                                size={30}
                                className="mx-auto text-slate-300 dark:text-slate-600 mb-3"
                            />

                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                No documents uploaded yet.
                            </p>
                        </div>
                    )}

                </div>
            </div>

        </section>
    );
}

export default DocumentList;
