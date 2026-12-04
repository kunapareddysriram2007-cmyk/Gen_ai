import { FormEvent, useState } from "react";
import type { UserAccount, UserRole } from "../types";

interface AuthViewProps {
  initialMode: "signin" | "signup";
  canReturnToWorkspace?: boolean;
  onAuthenticate: (user: UserAccount) => void;
  onCancelToWorkspace: () => void;
}

const ROLE_META: Record<
  UserRole,
  {
    label: string;
    subtitle: string;
    icon: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    submitLabel: string;
    defaultDept: string;
  }
> = {
  student: {
    label: "Student",
    subtitle: "Roll No / @klh",
    icon: "school",
    identifierLabel: "University Email or Roll Number",
    identifierPlaceholder: "e.g. 2100030045 or student@klh.edu.in",
    submitLabel: "Create Student Account",
    defaultDept: "B.Tech CSE · ERP Sync",
  },
  faculty: {
    label: "Faculty",
    subtitle: "Prof / Staff ID",
    icon: "badge",
    identifierLabel: "Faculty Email or Employee ID",
    identifierPlaceholder: "e.g. EMP1042 or faculty@klh.edu.in",
    submitLabel: "Create Faculty Account",
    defaultDept: "Faculty Portal · CSE Dept",
  },
  guest: {
    label: "Guest",
    subtitle: "Visitor / Parent",
    icon: "person",
    identifierLabel: "Personal Email Address",
    identifierPlaceholder: "e.g. parent@example.com",
    submitLabel: "Create Guest Account",
    defaultDept: "Campus Visitor Access",
  },
};

function makeInitials(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return fallback;
}

export function AuthView({
  initialMode,
  canReturnToWorkspace = false,
  onAuthenticate,
  onCancelToWorkspace,
}: AuthViewProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [role, setRole] = useState<UserRole>("student");
  const [identifier, setIdentifier] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ssoDialog, setSsoDialog] = useState<"google" | "klh" | null>(null);
  const [infoModal, setInfoModal] = useState<
    "terms" | "privacy" | "help" | null
  >(null);

  const roleConfig = ROLE_META[role];

  function handleSignInSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = identifier.trim();
    if (!cleaned) {
      setErrorMsg("Please enter your KLH University email or roll number.");
      return;
    }
    setErrorMsg(null);
    const inferredRole: UserRole = cleaned.toLowerCase().includes("emp")
      ? "faculty"
      : cleaned.includes("@klh.edu.in") || /^\d{6,}$/.test(cleaned)
        ? "student"
        : "student";
    const displayName = cleaned.includes("@")
      ? cleaned
          .split("@")[0]
          .replace(/[._]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : `Student ${cleaned}`;
    onAuthenticate({
      id: `user-${Date.now()}`,
      name: displayName,
      identifier: cleaned,
      role: inferredRole,
      department:
        inferredRole === "faculty"
          ? "Faculty Portal · KLH University"
          : "CS 3rd Year · ERP Sync",
      initials: makeInitials(displayName, "KL"),
      isAuthenticated: true,
    });
  }

  function handleSignUpSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedName = fullName.trim();
    const cleanedId = identifier.trim();
    if (!cleanedName) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!cleanedId) {
      setErrorMsg(`Please enter your ${roleConfig.identifierLabel.toLowerCase()}.`);
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    setErrorMsg(null);
    onAuthenticate({
      id: `user-${Date.now()}`,
      name: cleanedName,
      identifier: cleanedId,
      role,
      department: roleConfig.defaultDept,
      initials: makeInitials(cleanedName, role.slice(0, 2).toUpperCase()),
      isAuthenticated: true,
    });
  }

  function handleSsoComplete(provider: "google" | "klh", selectedRole: UserRole) {
    const preset: Record<UserRole, UserAccount> = {
      student: {
        id: "sso-student",
        name: "Aarav Sharma",
        identifier:
          provider === "klh" ? "2210030045@klh.edu.in" : "aarav.sharma@klh.edu.in",
        role: "student",
        department: "CS 3rd Year · ERP Sync",
        initials: "AS",
        isAuthenticated: true,
      },
      faculty: {
        id: "sso-faculty",
        name: "Dr. Kavya Reddy",
        identifier: "kavya.reddy@klh.edu.in",
        role: "faculty",
        department: "Associate Professor · CSE",
        initials: "KR",
        isAuthenticated: true,
      },
      guest: {
        id: "sso-guest",
        name: "Campus Visitor",
        identifier: "visitor@example.com",
        role: "guest",
        department: "Parent / Guest Access",
        initials: "CV",
        isAuthenticated: true,
      },
    };
    setSsoDialog(null);
    onAuthenticate(preset[selectedRole]);
  }

  return (
    <div className="bg-[#faf9fb] dark:bg-[#0d1117] text-[#1b1c1e] dark:text-[#f0f6fc] antialiased min-h-screen flex flex-col justify-between selection:bg-slate-900 selection:text-white">
      {/* Subtle Top Branding Bar (Distraction-Free) */}
      <header className="w-full pt-8 pb-4 px-6 flex justify-between items-center max-w-5xl mx-auto">
        <div className="w-24 hidden sm:block" />
        <div className="flex items-center gap-2.5 mx-auto">
          <div className="w-8 h-8 rounded-full bg-[#0f172a] dark:bg-blue-600 flex items-center justify-center text-white shadow-sm ring-1 ring-black/5">
            <span className="material-symbols-outlined text-[19px]">school</span>
          </div>
          <span className="text-[17px] font-semibold tracking-tight text-[#1b1c1e] dark:text-[#f0f6fc]">
            KLH AI
          </span>
        </div>
        <div className="w-24 flex justify-end">
          {canReturnToWorkspace && (
            <button
              type="button"
              onClick={onCancelToWorkspace}
              className="text-[13px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Back to Chat
            </button>
          )}
        </div>
      </header>

      {/* Main Centered Authentication Stage */}
      <main className="w-full flex-1 flex flex-col items-center justify-center px-4 py-6">
        <div className="w-full max-w-[400px] flex flex-col items-center">
          {/* Heading */}
          <div className="text-center mb-7">
            <h1 className="text-[30px] sm:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-[#f0f6fc] leading-tight">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
              {mode === "signin"
                ? "Sign in or create your KLH University account to continue"
                : "Choose your role to get started with KLH AI"}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="w-full mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-[13px]"
            >
              {errorMsg}
            </div>
          )}

          {mode === "signin" ? (
            <>
              <form
                className="w-full flex flex-col gap-3.5"
                onSubmit={handleSignInSubmit}
              >
                <div className="w-full flex flex-col">
                  <label className="sr-only" htmlFor="auth-identifier">
                    Email address or Roll number
                  </label>
                  <input
                    id="auth-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Email address or Roll number"
                    required
                    className="w-full h-12 px-4 text-[15px] bg-white dark:bg-[#161b26] text-slate-900 dark:text-[#f0f6fc] placeholder:text-slate-400 rounded-xl border border-slate-300 dark:border-[#283142] hover:border-slate-400 focus:border-slate-900 dark:focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-blue-500 transition-colors shadow-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-12 bg-slate-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[15px] font-medium rounded-xl flex items-center justify-center transition-all duration-150 shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  Continue
                </button>
              </form>

              <div className="mt-4 text-center">
                <p className="text-[13.5px] text-slate-600 dark:text-slate-400">
                  Don&apos;t have an account?
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode("signup");
                    }}
                    className="text-slate-900 dark:text-blue-400 font-semibold hover:underline ml-1.5 cursor-pointer focus:outline-none"
                  >
                    Sign up
                  </button>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* 3-Column Role Selector (Faithful to KLH_AI_-_Role-Based_Sign_Up.html) */}
              <div className="w-full flex flex-col gap-2 mb-5">
                <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tracking-wide uppercase px-0.5">
                  Select your role
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(["student", "faculty", "guest"] as UserRole[]).map((r) => {
                    const meta = ROLE_META[r];
                    const selected = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setRole(r);
                          setErrorMsg(null);
                        }}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl bg-white dark:bg-[#161b26] shadow-sm text-center transition-all cursor-pointer ${
                          selected
                            ? "border-2 border-slate-900 dark:border-blue-500"
                            : "border border-slate-200 dark:border-[#283142] hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[22px] mb-1 ${
                            selected
                              ? "text-slate-900 dark:text-blue-400"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {meta.icon}
                        </span>
                        <span
                          className={`text-[13px] ${
                            selected
                              ? "font-semibold text-slate-900 dark:text-white"
                              : "font-medium text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                          {meta.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form
                className="w-full flex flex-col gap-3.5"
                onSubmit={handleSignUpSubmit}
              >
                <div className="w-full flex flex-col">
                  <label
                    htmlFor="user-fullname"
                    className="text-[12.5px] font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="user-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    required
                    className="w-full h-12 px-4 text-[14px] bg-white dark:bg-[#161b26] text-slate-900 dark:text-[#f0f6fc] placeholder:text-slate-400 rounded-xl border border-slate-300 dark:border-[#283142] hover:border-slate-400 focus:border-slate-900 dark:focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-blue-500 transition-colors shadow-sm"
                  />
                </div>

                <div className="w-full flex flex-col">
                  <label
                    htmlFor="user-identifier"
                    className="text-[12.5px] font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {roleConfig.identifierLabel}
                  </label>
                  <input
                    id="user-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={roleConfig.identifierPlaceholder}
                    required
                    className="w-full h-12 px-4 text-[14px] bg-white dark:bg-[#161b26] text-slate-900 dark:text-[#f0f6fc] placeholder:text-slate-400 rounded-xl border border-slate-300 dark:border-[#283142] hover:border-slate-400 focus:border-slate-900 dark:focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-blue-500 transition-colors shadow-sm"
                  />
                </div>

                <div className="w-full flex flex-col">
                  <label
                    htmlFor="user-password"
                    className="text-[12.5px] font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Create Password
                  </label>
                  <div className="relative">
                    <input
                      id="user-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      required
                      className="w-full h-12 pl-4 pr-11 text-[14px] bg-white dark:bg-[#161b26] text-slate-900 dark:text-[#f0f6fc] placeholder:text-slate-400 rounded-xl border border-slate-300 dark:border-[#283142] hover:border-slate-400 focus:border-slate-900 dark:focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-blue-500 transition-colors shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer focus:outline-none"
                    >
                      <span className="material-symbols-outlined text-[19px]">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 mt-1 bg-slate-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[15px] font-medium rounded-xl flex items-center justify-center transition-all duration-150 shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  {roleConfig.submitLabel}
                </button>
              </form>

              <div className="mt-4 text-center">
                <p className="text-[13.5px] text-slate-600 dark:text-slate-400">
                  Already have an account?
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode("signin");
                    }}
                    className="text-slate-900 dark:text-blue-400 font-semibold hover:underline ml-1.5 cursor-pointer"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </>
          )}

          {/* Clean Divider */}
          <div className="relative w-full my-6 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 dark:border-[#222a38]" />
            <span className="absolute bg-[#faf9fb] dark:bg-[#0d1117] px-3 text-[11px] font-medium tracking-wider text-slate-400 uppercase">
              OR
            </span>
          </div>

          {/* SSO / Social Alternatives */}
          <div className="w-full flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setSsoDialog("google")}
              className="w-full h-12 px-4 bg-white dark:bg-[#161b26] hover:bg-slate-50 dark:hover:bg-[#1c2230] text-slate-700 dark:text-slate-200 text-[14px] font-medium rounded-xl border border-slate-300/90 dark:border-[#283142] flex items-center justify-center gap-3 transition-colors shadow-sm active:scale-[0.99] cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={() => setSsoDialog("klh")}
              className="w-full h-12 px-4 bg-white dark:bg-[#161b26] hover:bg-slate-50 dark:hover:bg-[#1c2230] text-slate-700 dark:text-slate-200 text-[14px] font-medium rounded-xl border border-slate-300/90 dark:border-[#283142] flex items-center justify-center gap-3 transition-colors shadow-sm active:scale-[0.99] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px] text-slate-800 dark:text-blue-400">
                security
              </span>
              <span>Continue with KLH University SSO</span>
            </button>
          </div>
        </div>
      </main>

      {/* Distraction-Free Bottom Footer */}
      <footer className="w-full py-7 px-4 flex flex-col items-center gap-3 text-center">
        <p className="text-[12px] text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
          By continuing, you agree to KLH AI&apos;s{" "}
          <button
            type="button"
            onClick={() => setInfoModal("terms")}
            className="underline hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Terms of Use
          </button>{" "}
          and{" "}
          <button
            type="button"
            onClick={() => setInfoModal("privacy")}
            className="underline hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          .
        </p>
        <div className="flex items-center gap-4 text-[12px] text-slate-400">
          <button
            type="button"
            onClick={() => setInfoModal("help")}
            className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Help
          </button>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <button
            type="button"
            onClick={() => setInfoModal("terms")}
            className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Terms
          </button>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <button
            type="button"
            onClick={() => setInfoModal("privacy")}
            className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            Privacy
          </button>
        </div>
      </footer>

      {/* SSO Quick Profile Chooser Dialog */}
      {ssoDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSsoDialog(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#161b26] border border-slate-200 dark:border-[#283142] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">
                {ssoDialog === "klh"
                  ? "KLH University SSO"
                  : "Google Workspace (@klh.edu.in)"}
              </h2>
              <button
                type="button"
                onClick={() => setSsoDialog(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">
              Select an institutional profile to sign in immediately:
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSsoComplete(ssoDialog, "student")}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-[#283142] hover:bg-slate-50 dark:hover:bg-[#1c2230] flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-[14px] font-medium text-slate-900 dark:text-white">
                    Aarav Sharma · Student
                  </div>
                  <div className="text-[12px] text-slate-500 dark:text-slate-400">
                    2210030045@klh.edu.in · CS 3rd Year
                  </div>
                </div>
                <span className="material-symbols-outlined text-[18px] text-slate-400">
                  arrow_forward
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSsoComplete(ssoDialog, "faculty")}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-[#283142] hover:bg-slate-50 dark:hover:bg-[#1c2230] flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-[14px] font-medium text-slate-900 dark:text-white">
                    Dr. Kavya Reddy · Faculty
                  </div>
                  <div className="text-[12px] text-slate-500 dark:text-slate-400">
                    kavya.reddy@klh.edu.in · CSE Dept
                  </div>
                </div>
                <span className="material-symbols-outlined text-[18px] text-slate-400">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Policy / Help Dialog */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161b26] border border-slate-200 dark:border-[#283142] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">
                {infoModal === "terms"
                  ? "Terms of Use"
                  : infoModal === "privacy"
                    ? "Privacy Policy"
                    : "KLH AI Campus Help"}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              {infoModal === "terms"
                ? "KLH AI is an academic assistant designed to help students, faculty, and guests navigate KLH University regulations, exam schedules, and campus services. Official deadlines and grades must always be verified on the KLH ERP portal."
                : infoModal === "privacy"
                  ? "Your chat conversations and account preferences are stored locally in your browser session. Queries sent to KLH AI are processed strictly to answer your campus questions."
                  : "Sign in with your Roll Number (e.g. 2210030045) or @klh.edu.in email. Need ERP password reset assistance? Contact the KLH IT Helpdesk at support@klh.edu.in."}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-[13px] font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
