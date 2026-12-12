
import { useState } from "react";

import {
    MessageSquare,
    Files,
    Brain,
    Plus,
    PanelLeftClose,
    PanelLeftOpen,
    Moon,
    Sun,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

interface SidebarProps {
    activePage: "chat" | "documents";
    onNewChat: () => void;
    onNavigate: (page: "chat" | "documents") => void;
}

function Sidebar({
    activePage,
    onNewChat,
    onNavigate,
}: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false);
    const { theme, toggleTheme } = useTheme();

    return (
        <aside
            className={`shrink-0 min-h-screen p-3 flex flex-col transition-all duration-300 bg-slate-50 text-slate-900 border-r border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 ${collapsed ? "w-20" : "w-64"
                }`}
        >
            {/* Logo and collapse button */}
            <div className="flex items-center justify-between p-3 mb-5">
                {!collapsed && (
                    <div className="flex items-center gap-2">
                        <Brain size={25} className="text-blue-600" />
                        <span className="font-bold text-lg">
                            DocuMind
                        </span>
                    </div>
                )}

                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? (
                        <PanelLeftOpen size={20} />
                    ) : (
                        <PanelLeftClose size={20} />
                    )}
                </button>
            </div>

            {/* New Chat */}
            <button
                onClick={onNewChat}
                title="New chat"
                className={`flex items-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-sm font-medium ${collapsed
                        ? "justify-center p-3"
                        : "gap-3 p-3"
                    }`}
            >
                <Plus size={19} />
                {!collapsed && "New chat"}
            </button>

            {/* Navigation */}
            <nav className="mt-7 space-y-1">
                {!collapsed && (
                    <p className="text-xs font-semibold text-slate-400 px-3 mb-2">
                        WORKSPACE
                    </p>
                )}

                <button
                    onClick={() => onNavigate("chat")}
                    title="Chat"
                    className={`flex items-center w-full rounded-lg text-sm transition ${collapsed
                            ? "justify-center p-3"
                            : "gap-3 p-3"
                        } ${activePage === "chat"
                            ? "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                >
                    <MessageSquare size={18} />
                    {!collapsed && "Chat"}
                </button>

                <button
                    onClick={() => onNavigate("documents")}
                    title="Documents"
                    className={`flex items-center w-full rounded-lg text-sm transition ${collapsed
                            ? "justify-center p-3"
                            : "gap-3 p-3"
                        } ${activePage === "documents"
                            ? "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                >
                    <Files size={18} />
                    {!collapsed && "Documents"}
                </button>
            </nav>

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                title={theme === "light" ? "Dark mode" : "Light mode"}
                className={`flex items-center w-full rounded-lg p-3 mt-5 text-sm transition hover:bg-slate-200 dark:hover:bg-slate-800 ${collapsed ? "justify-center" : "gap-3"
                    }`}
            >
                {theme === "light" ? (
                    <Moon size={19} />
                ) : (
                    <Sun size={19} />
                )}

                {!collapsed && (
                    <span>
                        {theme === "light" ? "Dark mode" : "Light mode"}
                    </span>
                )}
            </button>

            {/* Bottom section */}
            {!collapsed && (
                <div className="mt-auto border-t border-slate-200 dark:border-slate-800 p-3">
                    <p className="text-xs text-slate-400">
                        DocuMind · Local AI Workspace
                    </p>
                </div>
            )}
        </aside>
    );
}

export default Sidebar;
