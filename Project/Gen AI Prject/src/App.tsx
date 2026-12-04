import { useCallback, useEffect, useRef, useState } from "react";
import { AuthView } from "./components/AuthView";
import { ChatWorkspace } from "./components/ChatWorkspace";
import { Header } from "./components/Header";
import { PreferencesView } from "./components/PreferencesView";
import { ResourcesView } from "./components/ResourcesView";
import { Sidebar } from "./components/Sidebar";
import { INITIAL_CHAT_THREADS } from "./data/campusKnowledge";
import type {
  AppView,
  Attachment,
  ChatMessage,
  ChatThread,
  RegulationScope,
  ResponseStyle,
  ThemeMode,
  UserAccount,
} from "./types";

const LEGACY_USER_KEY = "klh_ai_user";

const STORAGE_KEYS = {
  theme: "klh_ai_theme",
  user: "klh_ai_auth_session_v2",
  threads: "klh_ai_threads",
  activeThread: "klh_ai_active_thread",
  scope: "klh_ai_scope",
  style: "klh_ai_style",
};

function loadExplicitSession(): UserAccount | null {
  try {
    localStorage.removeItem(LEGACY_USER_KEY);
    const saved = localStorage.getItem(STORAGE_KEYS.user);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as UserAccount;
    if (!parsed || parsed.isAuthenticated !== true || parsed.id === "user-default") {
      localStorage.removeItem(STORAGE_KEYS.user);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function summarizeTitle(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 42 ? `${clean.slice(0, 40)}...` : clean;
}

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(() => loadExplicitSession());

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === "dark" ? "dark" : "light";
  });

  const [threads, setThreads] = useState<ChatThread[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.threads);
      return saved ? (JSON.parse(saved) as ChatThread[]) : INITIAL_CHAT_THREADS;
    } catch {
      return INITIAL_CHAT_THREADS;
    }
  });

  const [activeThreadId, setActiveThreadId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.activeThread)
  );
  const [activeView, setActiveView] = useState<AppView>(() =>
    loadExplicitSession() ? "chat" : "signin"
  );
  const [scope, setScope] = useState<RegulationScope>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.scope);
    return (saved as RegulationScope) || "Academic Regulations 2024-25";
  });
  const [responseStyle, setResponseStyle] = useState<ResponseStyle>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.style);
    return (saved as ResponseStyle) || "balanced";
  });

  const [isSidebarOpenDesktop, setIsSidebarOpenDesktop] = useState(true);
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const generationAbortRef = useRef<AbortController | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  // Sync `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    if (activeThreadId) {
      localStorage.setItem(STORAGE_KEYS.activeThread, activeThreadId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.activeThread);
    }
  }, [activeThreadId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.scope, scope);
  }, [scope]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.style, responseStyle);
  }, [responseStyle]);

  const handleNewChat = useCallback(() => {
    setActiveThreadId(null);
    setActiveView("chat");
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K for New Chat
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleNewChat();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNewChat]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? null;

  async function streamAssistantReply(
    threadId: string,
    conversationHistory: ChatMessage[],
    assistantMessageId: string,
    activeScope: RegulationScope,
    attachment?: Attachment | null
  ) {
    generationAbortRef.current?.abort();
    const abortController = new AbortController();
    generationAbortRef.current = abortController;
    setIsStreaming(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortController.signal,
        body: JSON.stringify({
          messages: conversationHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          scope: activeScope,
          userRole: user?.role ?? "student",
          responseStyle,
          attachment: attachment ?? null,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(
          errBody.error || `Server responded with status ${response.status}`
        );
      }

      if (!response.body) {
        throw new Error("Empty response stream from server.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const block of lines) {
          const dataLine = block
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          const jsonText = dataLine.slice(6).trim();
          if (!jsonText) continue;

          const parsed = JSON.parse(jsonText) as {
            text?: string;
            done?: boolean;
            error?: string;
            code?: string;
            requestId?: string;
          };

          if (parsed.error) {
            const streamError = Object.assign(new Error(parsed.error), {
              code: parsed.code,
              requestId: parsed.requestId,
            });
            throw streamError;
          }

          if (parsed.text) {
            accumulatedText += parsed.text;
            setThreads((prev) =>
              prev.map((t) =>
                t.id === threadId
                  ? {
                      ...t,
                      messages: t.messages.map((m) =>
                        m.id === assistantMessageId
                          ? { ...m, content: accumulatedText }
                          : m
                      ),
                    }
                  : t
              )
            );
          }
        }
      }
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, status: "complete", error: false }
                    : m
                ),
              }
            : t
        )
      );
    } catch (err) {
      if (abortController.signal.aborted) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          status: "cancelled",
                          content: m.content || "Generation stopped.",
                        }
                      : m
                  ),
                }
              : t
          )
        );
        return;
      }
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Unable to connect to KLH AI assistant.";
      const errorDetails = err as Error & { code?: string; requestId?: string };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === assistantMessageId
                    ? {
                        ...m,
                        content: errorMessage,
                        error: true,
                        status: "failed",
                        errorCode: errorDetails.code,
                        errorRequestId: errorDetails.requestId,
                      }
                    : m
                ),
              }
            : t
        )
      );
    } finally {
      if (generationAbortRef.current === abortController) {
        generationAbortRef.current = null;
      }
      setIsStreaming(false);
    }
  }

  function handleStopGeneration() {
    generationAbortRef.current?.abort();
  }

  function handleSendMessage(
    prompt: string,
    overrideScope?: RegulationScope,
    attachment?: Attachment | null
  ) {
    const usedScope = overrideScope ?? scope;
    if (overrideScope) {
      setScope(overrideScope);
    }

    const now = formatNowTime();
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      content: prompt,
      timestamp: now,
      scope: usedScope,
      attachmentName: attachment?.name,
    };
    const assistantMsgId = `msg-a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: now,
      scope: usedScope,
      rating: null,
      status: "streaming",
    };

    let targetThreadId = activeThreadId;
    let historyForApi: ChatMessage[] = [];

    if (!targetThreadId || !threads.some((t) => t.id === targetThreadId)) {
      targetThreadId = `thread-${Date.now()}`;
      const newThread: ChatThread = {
        id: targetThreadId,
        title: summarizeTitle(prompt),
        group: "Today",
        scope: usedScope,
        updatedAt: `Today, ${now}`,
        messages: [userMsg, placeholderAssistant],
      };
      historyForApi = [userMsg];
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(targetThreadId);
    } else {
      const existing = threads.find((t) => t.id === targetThreadId);
      historyForApi = [...(existing?.messages ?? []), userMsg];
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                scope: usedScope,
                updatedAt: `Today, ${now}`,
                messages: [...t.messages, userMsg, placeholderAssistant],
              }
            : t
        )
      );
    }

    setActiveView("chat");
    void streamAssistantReply(
      targetThreadId,
      historyForApi,
      assistantMsgId,
      usedScope,
      attachment
    );
  }

  function handleRegenerate(assistantMessageId: string) {
    if (!activeThread || isStreaming) return;
    const msgIdx = activeThread.messages.findIndex(
      (m) => m.id === assistantMessageId
    );
    if (msgIdx <= 0) return;

    const historyUpToUser = activeThread.messages.slice(0, msgIdx);
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === assistantMessageId
                  ? { ...m, content: "", error: false, timestamp: formatNowTime() }
                  : m
              ),
            }
          : t
      )
    );

    void streamAssistantReply(
      activeThread.id,
      historyUpToUser,
      assistantMessageId,
      activeThread.scope
    );
  }

  function handleRateMessage(messageId: string, rating: "up" | "down") {
    if (!activeThreadId) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThreadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId
                  ? { ...m, rating: m.rating === rating ? null : rating }
                  : m
              ),
            }
          : t
      )
    );
  }

  async function handleShare() {
    if (!activeThread || activeThread.messages.length === 0) {
      await navigator.clipboard
        .writeText(window.location.href)
        .catch(() => undefined);
      showToast("Copied KLH AI workspace link to clipboard.");
      return;
    }

    const transcript = activeThread.messages
      .map((m) => `${m.role === "user" ? "You" : "KLH AI"}: ${m.content}`)
      .join("\n\n");
    await navigator.clipboard.writeText(transcript).catch(() => undefined);
    showToast("Copied conversation transcript to clipboard.");
  }

  function handleClearSession() {
    if (activeThreadId) {
      setActiveThreadId(null);
      setActiveView("chat");
      showToast("Started a fresh session.");
    } else {
      showToast("Session is already clear.");
    }
  }

  function handleSignOut() {
    localStorage.removeItem(LEGACY_USER_KEY);
    localStorage.removeItem(STORAGE_KEYS.user);
    setUser(null);
    setActiveThreadId(null);
    setActiveView("signin");
    showToast("Signed out of KLH AI.");
  }

  if (!user || activeView === "signin" || activeView === "signup") {
    return (
      <AuthView
        initialMode={activeView === "signup" ? "signup" : "signin"}
        canReturnToWorkspace={Boolean(user)}
        onAuthenticate={(authenticatedUser) => {
          setUser({ ...authenticatedUser, isAuthenticated: true });
          setTheme("light");
          setActiveThreadId(null);
          setActiveView("chat");
          showToast(`Signed in as ${authenticatedUser.name}`);
        }}
        onCancelToWorkspace={() => {
          if (user) setActiveView("chat");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9fb] dark:bg-[#0d1117] text-[#1b1c1e] dark:text-[#f0f6fc] antialiased">
      <Sidebar
        threads={threads}
        activeThreadId={activeThreadId}
        isOpenDesktop={isSidebarOpenDesktop}
        isOpenMobile={isSidebarOpenMobile}
        theme={theme}
        user={user}
        onToggleDesktop={() => setIsSidebarOpenDesktop((prev) => !prev)}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
        onNewChat={handleNewChat}
        onSelectThread={(id) => {
          setActiveThreadId(id);
          setActiveView("chat");
        }}
        onDeleteThread={(id) => {
          setThreads((prev) => prev.filter((t) => t.id !== id));
          if (activeThreadId === id) {
            setActiveThreadId(null);
          }
          showToast("Conversation removed.");
        }}
        onRenameThread={(id, title) => {
          setThreads((prev) =>
            prev.map((t) => (t.id === id ? { ...t, title } : t))
          );
        }}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
        onOpenPreferences={() => {
          setActiveView("preferences");
          setIsSidebarOpenMobile(false);
        }}
      />

      <div
        className={`${
          isSidebarOpenDesktop ? "lg:pl-64" : "lg:pl-0"
        } min-h-screen flex flex-col transition-all duration-200`}
      >
        <Header
          activeView={activeView}
          isSidebarOpenDesktop={isSidebarOpenDesktop}
          theme={theme}
          user={user}
          onOpenMobileSidebar={() => setIsSidebarOpenMobile(true)}
          onToggleDesktopSidebar={() =>
            setIsSidebarOpenDesktop((prev) => !prev)
          }
          onNavigate={(view) => setActiveView(view)}
          onShare={() => void handleShare()}
          onClearSession={handleClearSession}
          onToggleTheme={() =>
            setTheme((prev) => (prev === "dark" ? "light" : "dark"))
          }
          onOpenAuth={(mode) => setActiveView(mode)}
          onSignOut={handleSignOut}
        />

        <main className="w-full pt-16 flex-1 flex flex-col bg-white dark:bg-[#0d1117]">
          {activeView === "chat" && (
            <ChatWorkspace
              thread={activeThread}
              scope={scope}
              theme={theme}
              isStreaming={isStreaming}
              isSidebarOpenDesktop={isSidebarOpenDesktop}
              onScopeChange={setScope}
              onSendMessage={handleSendMessage}
              onRegenerate={handleRegenerate}
              onRetry={handleRegenerate}
              onStopGeneration={handleStopGeneration}
              onRateMessage={handleRateMessage}
              onToast={showToast}
            />
          )}

          {activeView === "resources" && (
            <ResourcesView
              onAskAboutResource={(prompt, resourceScope) => {
                setActiveThreadId(null);
                handleSendMessage(prompt, resourceScope);
              }}
            />
          )}

          {activeView === "preferences" && (
            <PreferencesView
              theme={theme}
              defaultScope={scope}
              responseStyle={responseStyle}
              user={user}
              onToggleTheme={(mode) => setTheme(mode)}
              onChangeDefaultScope={(nextScope) => {
                setScope(nextScope);
                showToast(`Default scope updated to ${nextScope}`);
              }}
              onChangeResponseStyle={(nextStyle) => {
                setResponseStyle(nextStyle);
                showToast("Response format updated.");
              }}
              onOpenAuth={(mode) => setActiveView(mode)}
              onSignOut={handleSignOut}
              onResetAllHistory={() => {
                setThreads(INITIAL_CHAT_THREADS);
                setActiveThreadId(null);
                showToast("Restored default campus conversations.");
              }}
            />
          )}
        </main>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#1b1c1e] dark:bg-[#1c2230] text-white text-[13px] font-medium shadow-lg border border-transparent dark:border-[#283142]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
