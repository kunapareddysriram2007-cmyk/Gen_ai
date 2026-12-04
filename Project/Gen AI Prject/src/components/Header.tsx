import { useState } from "react";
import type { AppView, ThemeMode, UserAccount } from "../types";
import { CrestLogo } from "./CrestLogo";

interface HeaderProps {
  activeView: AppView;
  isSidebarOpenDesktop: boolean;
  theme: ThemeMode;
  user: UserAccount;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onNavigate: (view: AppView) => void;
  onShare: () => void;
  onClearSession: () => void;
  onToggleTheme: () => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
  onSignOut: () => void;
}

export function Header({
  activeView,
  isSidebarOpenDesktop,
  theme,
  user,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onNavigate,
  onShare,
  onClearSession,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
}: HeaderProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: "chat", label: "Chat Stream" },
    { id: "resources", label: "Campus Resources" },
    { id: "preferences", label: "Preferences" },
  ];

  return (
    <header
      className={`fixed top-0 right-0 left-0 ${
        isSidebarOpenDesktop ? "lg:left-64" : "lg:left-0"
      } h-16 bg-white/85 dark:bg-[#0d1117]/85 backdrop-blur-xl z-40 flex items-center justify-between px-4 sm:px-6 border-b border-transparent dark:border-[#212631] shadow-[0_1px_8px_rgba(0,0,0,0.04)] dark:shadow-none transition-all duration-200`}
    >
      {/* Left Zone: Mobile/Collapsed Menu + Crest */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#161b26] cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        {!isSidebarOpenDesktop && (
          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            title="Expand Sidebar"
            aria-label="Expand Sidebar"
            className="hidden lg:flex w-9 h-9 rounded-lg items-center justify-center text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#161b26] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">
              dock_to_right
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate("chat")}
          className="flex items-center gap-2 cursor-pointer"
        >
          <CrestLogo variant="compact" theme={theme} />
          <span
            className={`font-display text-sm font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] whitespace-nowrap ${
              isSidebarOpenDesktop ? "lg:hidden" : ""
            }`}
          >
            KLH AI
          </span>
        </button>
      </div>

      {/* Center Zone: Clean Navigation Tabs */}
      <nav
        aria-label="Primary Workspace Views"
        className="flex items-center gap-1 sm:gap-2 dark:bg-[#161b26] dark:p-1 dark:rounded-xl dark:border dark:border-[#283142]"
      >
        {navItems.map((item) => {
          const isCurrent = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isCurrent ? "page" : undefined}
              className={`px-3 py-1.5 rounded-lg text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCurrent
                  ? "text-[#1b1c1e] font-semibold dark:text-[#f0f6fc] dark:bg-[#222b3d] dark:shadow-sm"
                  : "text-[#45464d] font-medium hover:text-[#1b1c1e] dark:text-[#94a3b8] dark:hover:text-[#f0f6fc] dark:hover:bg-[#1c2230]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right Zone: Share, Clear Session, Account Profile */}
      <div className="flex items-center gap-2 shrink-0 relative">
        <button
          type="button"
          onClick={onShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full dark:rounded-lg bg-[#f4f3f5] dark:bg-[#161b26] hover:bg-[#efedf0] dark:hover:bg-[#202736] border border-transparent dark:border-[#283142] text-[#45464d] dark:text-[#94a3b8] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">
            ios_share
          </span>
          <span className="hidden sm:inline">Share</span>
        </button>

        <button
          type="button"
          onClick={onClearSession}
          title="Clear Session"
          aria-label="Clear Session"
          className="w-8 h-8 rounded-full dark:rounded-lg flex items-center justify-center text-[#45464d] dark:text-[#8b949e] hover:bg-[#efedf0] dark:bg-[#161b26] dark:hover:bg-[#202736] border border-transparent dark:border-[#283142] hover:text-[#1b1c1e] dark:hover:text-red-400 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            delete_sweep
          </span>
        </button>

        <button
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          aria-label="Account menu"
          className="w-8 h-8 rounded-full bg-black dark:bg-gradient-to-tr dark:from-blue-600 dark:to-indigo-500 dark:ring-2 dark:ring-[#283142] flex items-center justify-center text-white text-xs font-semibold shadow-sm cursor-pointer"
        >
          {theme === "dark" ? (
            <span>{user.initials}</span>
          ) : (
            <span className="material-symbols-outlined text-[18px]">person</span>
          )}
        </button>

        {profileMenuOpen && (
          <div
            className="absolute right-0 top-11 w-60 rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] shadow-xl py-2 z-50"
            onMouseLeave={() => setProfileMenuOpen(false)}
          >
            <div className="px-4 py-2 border-b border-[#e3e2e4] dark:border-[#222a38]">
              <div className="text-[13px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] truncate">
                {user.name}
              </div>
              <div className="text-[11.5px] text-[#45464d] dark:text-[#94a3b8] truncate">
                {user.identifier}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onToggleTheme();
              }}
              className="w-full px-4 py-2 text-left text-[13px] text-[#1b1c1e] dark:text-[#f0f6fc] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] flex items-center justify-between cursor-pointer"
            >
              <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
              <span className="material-symbols-outlined text-[16px]">
                {theme === "dark" ? "light_mode" : "dark_mode"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onNavigate("preferences");
              }}
              className="w-full px-4 py-2 text-left text-[13px] text-[#1b1c1e] dark:text-[#f0f6fc] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] flex items-center justify-between cursor-pointer"
            >
              <span>Preferences</span>
              <span className="material-symbols-outlined text-[16px]">
                settings
              </span>
            </button>

            <div className="my-1 border-t border-[#e3e2e4] dark:border-[#222a38]" />

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onOpenAuth("signin");
              }}
              className="w-full px-4 py-2 text-left text-[13px] text-[#1b1c1e] dark:text-[#f0f6fc] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] flex items-center justify-between cursor-pointer"
            >
              <span>Sign In / Switch Account</span>
              <span className="material-symbols-outlined text-[16px]">
                login
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onOpenAuth("signup");
              }}
              className="w-full px-4 py-2 text-left text-[13px] text-[#0051d5] dark:text-blue-400 font-medium hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] flex items-center justify-between cursor-pointer"
            >
              <span>Role-Based Sign Up</span>
              <span className="material-symbols-outlined text-[16px]">
                person_add
              </span>
            </button>

            <div className="my-1 border-t border-[#e3e2e4] dark:border-[#222a38]" />

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onSignOut();
              }}
              className="w-full px-4 py-2 text-left text-[13px] text-[#ba1a1a] dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-between cursor-pointer"
            >
              <span>Sign Out</span>
              <span className="material-symbols-outlined text-[16px]">
                logout
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
