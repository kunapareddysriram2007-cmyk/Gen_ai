import { REGULATION_SCOPES } from "../data/campusKnowledge";
import type {
  RegulationScope,
  ResponseStyle,
  ThemeMode,
  UserAccount,
} from "../types";

interface PreferencesViewProps {
  theme: ThemeMode;
  defaultScope: RegulationScope;
  responseStyle: ResponseStyle;
  user: UserAccount;
  onToggleTheme: (mode: ThemeMode) => void;
  onChangeDefaultScope: (scope: RegulationScope) => void;
  onChangeResponseStyle: (style: ResponseStyle) => void;
  onOpenAuth: (mode: "signin" | "signup") => void;
  onSignOut: () => void;
  onResetAllHistory: () => void;
}

export function PreferencesView({
  theme,
  defaultScope,
  responseStyle,
  user,
  onToggleTheme,
  onChangeDefaultScope,
  onChangeResponseStyle,
  onOpenAuth,
  onSignOut,
  onResetAllHistory,
}: PreferencesViewProps) {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-display text-[26px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] tracking-tight">
          Preferences
        </h1>
        <p className="text-[14px] text-[#45464d] dark:text-[#94a3b8] mt-1">
          Configure appearance, academic context defaults, and your KLH
          University account role.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* Account & Role */}
        <section className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[15.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
                University Account
              </h2>
              <p className="text-[13.5px] text-[#45464d] dark:text-[#94a3b8] mt-1">
                Signed in as <strong className="text-[#1b1c1e] dark:text-white">{user.name}</strong> ({user.role}) · {user.identifier}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth("signin")}
                className="px-3.5 py-2 rounded-xl border border-[#e3e2e4] dark:border-[#283142] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] text-[13px] font-medium text-[#1b1c1e] dark:text-[#f0f6fc] cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="px-3.5 py-2 rounded-xl bg-[#1b1c1e] dark:bg-blue-600 text-white text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Switch / Create Role
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-2 rounded-xl border border-[#e3e2e4] dark:border-[#283142] hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#ba1a1a] dark:hover:text-red-400 text-[13px] font-medium cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </section>

        {/* Appearance Theme */}
        <section className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-5">
          <h2 className="font-display text-[15.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] mb-1">
            Appearance
          </h2>
          <p className="text-[13px] text-[#45464d] dark:text-[#94a3b8] mb-4">
            Switch between the light editorial workspace and dark midnight mode.
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            <button
              type="button"
              onClick={() => onToggleTheme("light")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                theme === "light"
                  ? "border-2 border-[#0f172a] bg-[#faf9fb]"
                  : "border-[#e3e2e4] dark:border-[#283142] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230]"
              }`}
            >
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
                <span className="material-symbols-outlined text-[18px]">
                  light_mode
                </span>
                <span>Light Mode</span>
              </div>
              <p className="text-[12px] text-[#45464d] dark:text-[#94a3b8] mt-1">
                Clean daylight canvas
              </p>
            </button>

            <button
              type="button"
              onClick={() => onToggleTheme("dark")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                theme === "dark"
                  ? "border-2 border-blue-500 bg-[#0d1117]"
                  : "border-[#e3e2e4] dark:border-[#283142] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230]"
              }`}
            >
              <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
                <span className="material-symbols-outlined text-[18px]">
                  dark_mode
                </span>
                <span>Dark Mode</span>
              </div>
              <p className="text-[12px] text-[#45464d] dark:text-[#94a3b8] mt-1">
                Midnight slate interface
              </p>
            </button>
          </div>
        </section>

        {/* Assistant Defaults */}
        <section className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-5 flex flex-col gap-5">
          <div>
            <label
              htmlFor="default-scope"
              className="block font-display text-[15px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] mb-1"
            >
              Default Campus Context Scope
            </label>
            <p className="text-[13px] text-[#45464d] dark:text-[#94a3b8] mb-2.5">
              Applied automatically whenever you open a new chat.
            </p>
            <select
              id="default-scope"
              value={defaultScope}
              onChange={(e) =>
                onChangeDefaultScope(e.target.value as RegulationScope)
              }
              className="w-full max-w-sm h-10 px-3 rounded-xl bg-[#faf9fb] dark:bg-[#0d1117] border border-[#e3e2e4] dark:border-[#283142] text-[13.5px] text-[#1b1c1e] dark:text-[#f0f6fc] focus:outline-none"
            >
              {REGULATION_SCOPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-[#e3e2e4] dark:border-[#222a38]">
            <span className="block font-display text-[15px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc] mb-1">
              Answer Format Style
            </span>
            <p className="text-[13px] text-[#45464d] dark:text-[#94a3b8] mb-3">
              Customize how KLH AI structures academic and procedural answers.
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "balanced", label: "Balanced Overview" },
                  { id: "concise", label: "Concise Bullets" },
                  { id: "step-by-step", label: "Step-by-Step Checklist" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeResponseStyle(opt.id)}
                  className={`px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                    responseStyle === opt.id
                      ? "bg-[#1b1c1e] dark:bg-blue-600 text-white"
                      : "bg-[#f4f3f5] dark:bg-[#1c2230] text-[#45464d] dark:text-[#94a3b8] border border-transparent dark:border-[#283142]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Data & Session */}
        <section className="rounded-2xl bg-white dark:bg-[#161b26] border border-[#e3e2e4] dark:border-[#283142] p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
              Reset Workspace History
            </h2>
            <p className="text-[13px] text-[#45464d] dark:text-[#94a3b8] mt-0.5">
              Restore the default sample KLH University conversations.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAllHistory}
            className="px-4 py-2 rounded-xl border border-[#e3e2e4] dark:border-[#283142] hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#ba1a1a] dark:hover:text-red-400 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Restore Defaults
          </button>
        </section>
      </div>
    </div>
  );
}
