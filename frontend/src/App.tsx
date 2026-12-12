
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DocumentList from "./components/DocumentList";
import ChatPanel from "./components/ChatPanel";

type Page = "chat" | "documents";

function App() {
  const [activePage, setActivePage] = useState<Page>("chat");
  const [chatResetKey, setChatResetKey] = useState(0);

  const handleNewChat = () => {
    setActivePage("chat");
    setChatResetKey((previous) => previous + 1);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">

      <Sidebar
        activePage={activePage}
        onNewChat={handleNewChat}
        onNavigate={setActivePage}
      />

      <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-white dark:bg-slate-950">

        <Header />

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {activePage === "chat" && (
            <ChatPanel key={chatResetKey} />
          )}

          {activePage === "documents" && (
            <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-8">
              <DocumentList />
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default App;
