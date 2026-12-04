import { useState } from "react";
import { KLH_CREST_PATH } from "../data/campusKnowledge";

interface CrestLogoProps {
  variant?: "compact" | "hero";
  theme?: "light" | "dark";
}

export function CrestLogo({
  variant = "compact",
  theme = "light",
}: CrestLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === "hero" && theme === "dark") {
    return (
      <div className="relative flex items-center justify-center group">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-500" />
        <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-b from-[#1b2230] to-[#121620] border border-[#2d3748] shadow-2xl flex items-center justify-center ring-1 ring-white/10 group-hover:scale-105 transition-transform duration-300">
          <svg
            className="w-11 h-11 text-blue-400"
            fill="none"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="KLH AI University Crest"
          >
            <defs>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id="klhCrestGrad"
                x1="24"
                x2="24"
                y1="4"
                y2="45"
              >
                <stop stopColor="#1e3a8a" />
                <stop offset="1" stopColor="#0f172a" />
              </linearGradient>
            </defs>
            <path
              d="M24 4L4 14V22C4 32.5 12.5 42.1 24 45C35.5 42.1 44 32.5 44 22V14L24 4Z"
              fill="url(#klhCrestGrad)"
              stroke="#38bdf8"
              strokeLinejoin="round"
              strokeWidth="2"
            />
            <path
              d="M24 13L13 18.5L24 24L35 18.5L24 13Z"
              fill="#38bdf8"
              fillOpacity="0.25"
              stroke="#93c5fd"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <path
              d="M17 21.5V28C17 31.8 20.1 35 24 35C27.9 35 31 31.8 31 28V21.5"
              stroke="#60a5fa"
              strokeLinecap="round"
              strokeWidth="1.8"
            />
            <path
              d="M24 24V35"
              stroke="#93c5fd"
              strokeLinecap="round"
              strokeWidth="1.8"
            />
            <circle cx="24" cy="24" fill="#ffffff" r="2.5" />
          </svg>
        </div>
      </div>
    );
  }

  if (variant === "hero") {
    return (
      <div className="relative flex items-center justify-center group">
        <div className="absolute inset-0 rounded-full bg-[#dbe1ff]/60 blur-xl scale-125 opacity-75 group-hover:scale-150 transition-transform duration-500" />
        <div className="relative w-16 h-16 rounded-full bg-white p-1.5 shadow-sm border border-[#e3e2e4] flex items-center justify-center overflow-hidden">
          {!imgFailed ? (
            <img
              src={KLH_CREST_PATH}
              alt="KLH AI University Crest"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-12 h-12 object-contain rounded-full"
            />
          ) : (
            <span className="material-symbols-outlined text-[30px] text-[#0051d5]">
              school
            </span>
          )}
        </div>
      </div>
    );
  }

  if (theme === "dark") {
    return (
      <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-[#1d4ed8] via-[#2563eb] to-[#0ea5e9] p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-blue-400/30 shrink-0">
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-5.25 6.557c0 1.5.75 3 2.25 3h6c1.5 0 2.25-1.5 2.25-3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return !imgFailed ? (
    <img
      src={KLH_CREST_PATH}
      alt="KLH AI Crest"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="h-8 w-8 object-contain rounded-full shadow-sm bg-white border border-[#e3e2e4] shrink-0"
    />
  ) : (
    <div className="h-8 w-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center shrink-0">
      <span className="material-symbols-outlined text-[18px]">school</span>
    </div>
  );
}
