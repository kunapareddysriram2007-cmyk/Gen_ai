import { useState } from "react";
import type { ChatThread, HistoryGroup, ThemeMode, UserAccount } from "../types";
import { CrestLogo } from "./CrestLogo";

interface SidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  isOpenDesktop: boolean;
  isOpenMobile: boolean;
  theme: ThemeMode;
  user: UserAccount;
  onToggleDesktop: () => void;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onToggleTheme: () => void;
  onOpenPreferences: () => void;
}

const GROUPS: HistoryGroup[] = ["Today", "Previous 7 Days", "Earlier"];

export function Sidebar({
  threads,
  activeThreadId,
  isOpenDesktop,
  isOpenMobile,
  theme,
  user,
  onToggleDesktop,
  onCloseMobile,
  onNewChat,
  onSelectThread,
  onDeleteThread,
  onRenameThread,
  onToggleTheme,
  onOpenPreferences,
}: SidebarProps) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  function startRename(thread: ChatThread) {
    setMenuOpenId(null);
    setEditingId(thread.id);
    setEditingTitle(thread.title);
  }

  function commitRename(id: string) {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onRenameThread(id, trimmed);
    }
    setEditingId(null);
  }

  const sidebarContent = (
    <div className="flex flex-col h-full overflow-hidden justify-between bg-[#f4f3f5] dark:bg-[#0a0e14] border-r border-transparent dark:border-[#212631] shadow-[0_1px_8px_rgba(0,0,0,0.04)] dark:shadow-none">
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* LOGO BRANDING */}
        <div className="h-16 px-4 flex items-center justify-between dark:border-b dark:border-[#1c2230]/70 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CrestLogo variant="compact" theme={theme} />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-[16px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] leading-none tracking-tight truncate">
                KLH AI
              </span>
              <span className="text-[11px] text-[#45464d] dark:text-[#8b949e] leading-tight mt-0.5 truncate">
                KLH University
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                onCloseMobile();
              } else {
                onToggleDesktop();
              }
            }}
            title="Toggle Sidebar"
            aria-label="Toggle Sidebar"
            className="w-8 h-8 rounded-full dark:rounded-lg flex items-center justify-center text-[#45464d] dark:text-[#8b949e] hover:bg-[#efedf0] dark:hover:bg-[#161b26] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc] transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              dock_to_right
            </span>
          </button>
        </div>

        {/* NEW CHAT BUTTON */}
        <div className="px-4 py-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-white dark:bg-[#161b26] hover:bg-[#e9e8ea] dark:hover:bg-[#1f2637] border border-transparent dark:border-[#283142] dark:hover:border-blue-500/40 rounded-full dark:rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.03)] transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="material-symbols-outlined text-[18px] text-[#45464d] dark:text-blue-400">
                edit_square
              </span>
              <span className="text-[14px] font-medium text-[#1b1c1e] dark:text-[#f0f6fc]">
                New Chat
              </span>
            </div>
            <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#efedf0] dark:bg-[#0d1117] text-[#45464d] dark:text-[#8b949e] border border-transparent dark:border-[#283142] whitespace-nowrap">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* CHAT HISTORY NAVIGATION */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-2 flex flex-col gap-3">
          <nav className="flex flex-col gap-1" aria-label="Chat History">
            {GROUPS.map((group) => {
              const items = threads.filter((t) => t.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="flex flex-col gap-0.5 mb-2">
                  <div className="px-2 py-1.5">
                    <span className="text-[11px] text-[#45464d] dark:text-[#64748b] uppercase tracking-wider font-semibold">
                      {group}
                    </span>
                  </div>
                  {items.map((thread) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <div key={thread.id} className="relative">
                        {editingId === thread.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              commitRename(thread.id);
                            }}
                            className="px-1 py-0.5"
                          >
                            <input
                              autoFocus
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={() => commitRename(thread.id)}
                              className="w-full px-2.5 py-1.5 text-[13px] rounded-lg bg-white dark:bg-[#161b26] border border-[#0051d5] dark:border-blue-500 text-[#1b1c1e] dark:text-[#f0f6fc] focus:outline-none"
                            />
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectThread(thread.id);
                              onCloseMobile();
                            }}
                            className={`w-full group flex items-center justify-between px-2.5 py-1.5 rounded-xl dark:rounded-lg text-left transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#e9e8ea] dark:bg-[#161b26] text-[#1b1c1e] dark:text-[#f0f6fc] font-medium border border-transparent dark:border-[#283142]/60"
                                : "text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#161b26] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc]"
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                              <span
                                className={`hidden dark:inline-block material-symbols-outlined text-[15px] shrink-0 ${
                                  isActive
                                    ? "text-blue-400"
                                    : "text-[#64748b] group-hover:text-blue-400"
                                }`}
                              >
                                chat_bubble
                              </span>
                              <span className="text-[13px] truncate">
                                {thread.title}
                              </span>
                            </div>
                            <span
                              role="button"
                              tabIndex={0}
                              aria-label="Conversation options"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuOpenId((prev) =>
                                  prev === thread.id ? null : thread.id
                                );
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.stopPropagation();
                                  setMenuOpenId((prev) =>
                                    prev === thread.id ? null : thread.id
                                  );
                                }
                              }}
                              className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100 focus:opacity-100 text-[#45464d] dark:text-[#8b949e] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc] shrink-0 ml-1"
                            >
                              more_horiz
                            </span>
                          </button>
                        )}

                        {menuOpenId === thread.id && (
                          <div
                            className="absolute right-2 top-8 z-30 w-36 rounded-xl bg-white dark:bg-[#1c2230] border border-[#e3e2e4] dark:border-[#283142] shadow-lg py-1"
                            onMouseLeave={() => setMenuOpenId(null)}
                          >
                            <button
                              type="button"
                              onClick={() => startRename(thread)}
                              className="w-full px-3 py-1.5 text-left text-[12.5px] text-[#1b1c1e] dark:text-[#f0f6fc] hover:bg-[#efedf0] dark:hover:bg-[#242c3d] cursor-pointer"
                            >
                              Rename chat
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                onDeleteThread(thread.id);
                              }}
                              className="w-full px-3 py-1.5 text-left text-[12.5px] text-[#ba1a1a] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              Delete chat
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* USER FOOTER WITH THEME TOGGLE */}
      <div className="p-3 bg-[#f4f3f5] dark:bg-[#0a0e14] border-t border-transparent dark:border-[#1c2230] shrink-0">
        <div className="flex items-center justify-between px-2 py-1.5 rounded-xl dark:rounded-lg hover:bg-[#efedf0]/80 dark:hover:bg-[#161b26] transition-colors">
          <button
            type="button"
            onClick={onOpenPreferences}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-black dark:bg-gradient-to-tr dark:from-blue-600 dark:to-indigo-500 flex items-center justify-center text-white text-xs font-medium shrink-0 dark:ring-1 dark:ring-blue-400/40">
              {theme === "dark" ? (
                <span>{user.initials}</span>
              ) : (
                <span className="material-symbols-outlined text-[18px]">
                  person
                </span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[12.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] truncate">
                {user.name}
              </span>
              <span className="text-[11px] text-[#45464d] dark:text-[#8b949e] truncate">
                {user.department}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenPreferences}
              title="Settings"
              aria-label="Preferences"
              className="w-7 h-7 rounded-full dark:rounded-md flex items-center justify-center text-[#45464d] dark:text-[#8b949e] hover:bg-[#efedf0] dark:hover:bg-[#202736] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">
                settings
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={
                theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
              }
              aria-label={
                theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
              }
              className={`w-7 h-7 rounded-full dark:rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                theme === "dark"
                  ? "text-blue-400 bg-blue-500/10 hover:bg-blue-500/20"
                  : "text-[#45464d] hover:bg-[#efedf0] hover:text-[#1b1c1e]"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">
                {theme === "dark" ? "dark_mode" : "light_mode"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 h-screen w-64 z-50 transition-transform duration-200 ${
          isOpenDesktop ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
