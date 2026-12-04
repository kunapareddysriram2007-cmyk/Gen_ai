import {
  ChangeEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  QUICK_STARTER_PROMPTS,
  REGULATION_SCOPES,
  SUBJECT_CARDS,
} from "../data/campusKnowledge";
import type {
  Attachment,
  ChatMessage,
  ChatThread,
  RegulationScope,
  ThemeMode,
} from "../types";
import { CrestLogo } from "./CrestLogo";

interface ChatWorkspaceProps {
  thread: ChatThread | null;
  scope: RegulationScope;
  theme: ThemeMode;
  isStreaming: boolean;
  isSidebarOpenDesktop: boolean;
  onScopeChange: (scope: RegulationScope) => void;
  onSendMessage: (
    prompt: string,
    overrideScope?: RegulationScope,
    attachment?: Attachment | null
  ) => void;
  onRegenerate: (messageId: string) => void;
  onRetry: (messageId: string) => void;
  onStopGeneration: () => void;
  onRateMessage: (messageId: string, rating: "up" | "down") => void;
  onToast: (msg: string) => void;
}

export function ChatWorkspace({
  thread,
  scope,
  theme,
  isStreaming,
  isSidebarOpenDesktop,
  onScopeChange,
  onSendMessage,
  onRegenerate,
  onRetry,
  onStopGeneration,
  onRateMessage,
  onToast,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [scopeMenuOpen, setScopeMenuOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);

  const messages: ChatMessage[] = thread?.messages ?? [];
  const hasMessages = messages.length > 0;

  useEffect(() => {
    if (hasMessages) {
      bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, isStreaming, hasMessages]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleSubmit(overrideText?: string, overrideScope?: RegulationScope) {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;
    setInput("");
    const currentAttachment = attachment;
    setAttachment(null);
    onSendMessage(text, overrideScope ?? scope, currentAttachment);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      onToast("Please attach a file smaller than 6 MB.");
      return;
    }

    const isTextLike =
      file.type.startsWith("text/") ||
      /\.(txt|md|csv|json|log)$/i.test(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (isTextLike && typeof reader.result === "string") {
        setAttachment({
          name: file.name,
          size: file.size,
          mimeType: file.type || "text/plain",
          textContent: reader.result.slice(0, 30000),
        });
      } else if (typeof reader.result === "string") {
        const base64 = reader.result.split(",")[1] ?? "";
        setAttachment({
          name: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          base64Data: base64,
        });
      }
    };

    if (isTextLike) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  }

  function handleVoiceInput() {
    type SpeechRecognitionCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (ev: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      onToast("Voice dictation is not supported in this browser.");
      return;
    }

    if (isListening) return;
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        textareaRef.current?.focus();
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      onToast("Could not capture microphone input.");
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onToast("Unable to copy to clipboard.");
    }
  }

  function handleReadAloud(id: string, text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onToast("Read aloud is unavailable in this browser.");
      return;
    }
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[#*`|>_-]/g, " ");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }

  const composerCard = (
    <div className="bg-white dark:bg-[#161b26] rounded-2xl border border-[#e3e2e4] dark:border-[#283142] shadow-sm dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:shadow-md dark:hover:border-blue-500/50 focus-within:border-[#0051d5] dark:focus-within:border-blue-500/80 focus-within:ring-2 focus-within:ring-[#0051d5]/15 dark:focus-within:ring-blue-500/20 transition-all p-4 flex flex-col gap-3">
      {attachment && (
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#f4f3f5] dark:bg-[#1c2230] border border-[#e3e2e4] dark:border-[#283142] text-[12.5px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-[16px] text-[#0051d5] dark:text-blue-400">
              description
            </span>
            <span className="truncate font-medium text-[#1b1c1e] dark:text-[#f0f6fc]">
              {attachment.name}
            </span>
            <span className="text-[#76777d] dark:text-[#64748b] tabular-nums shrink-0">
              ({Math.max(1, Math.round(attachment.size / 1024))} KB)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            aria-label="Remove attachment"
            className="text-[#76777d] hover:text-[#1b1c1e] dark:hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      <textarea
        ref={textareaRef}
        id="chatInput"
        rows={hasMessages ? 2 : 3}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything about KLH University (e.g. attendance criteria, hostel rules, syllabus, exam timetable)..."
        className="w-full resize-none bg-transparent text-[#1b1c1e] dark:text-[#f0f6fc] placeholder:text-[#76777d] dark:placeholder:text-[#64748b] text-[14.5px] leading-relaxed focus:outline-none"
      />

      <div className="flex items-center justify-between pt-2 border-t border-[#e3e2e4]/60 dark:border-[#222a38] gap-2">
        <div className="flex items-center gap-1.5 flex-wrap relative">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach syllabus, handbook or document"
            aria-label="Attach document"
            className="w-8 h-8 rounded-full dark:rounded-lg flex items-center justify-center text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#202736] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              attach_file
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.json,.pdf,image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setScopeMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f4f3f5] dark:bg-[#1c2230] text-[#45464d] dark:text-[#cbd5e1] text-[12px] font-medium border border-transparent dark:border-[#2d3748] hover:bg-[#efedf0] dark:hover:border-blue-500/40 hover:text-[#1b1c1e] dark:hover:text-white transition-all whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px] text-[#0051d5] dark:text-blue-400">
                auto_awesome
              </span>
              <span>{scope}</span>
            </button>

            {scopeMenuOpen && (
              <div
                className="absolute left-0 bottom-10 w-64 rounded-xl bg-white dark:bg-[#1c2230] border border-[#e3e2e4] dark:border-[#283142] shadow-xl py-1.5 z-30"
                onMouseLeave={() => setScopeMenuOpen(false)}
              >
                {REGULATION_SCOPES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      onScopeChange(s);
                      setScopeMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-[12.5px] flex items-center justify-between hover:bg-[#f4f3f5] dark:hover:bg-[#242c3d] cursor-pointer ${
                      s === scope
                        ? "text-[#0051d5] dark:text-blue-400 font-semibold"
                        : "text-[#1b1c1e] dark:text-[#f0f6fc]"
                    }`}
                  >
                    <span>{s}</span>
                    {s === scope && (
                      <span className="material-symbols-outlined text-[15px]">
                        check
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleVoiceInput}
            title={isListening ? "Listening..." : "Voice input"}
            aria-label="Voice input"
            className={`w-8 h-8 rounded-full dark:rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isListening
                ? "bg-red-500/15 text-red-600 dark:text-red-400"
                : "text-[#45464d] dark:text-[#94a3b8] hover:bg-[#efedf0] dark:hover:bg-[#202736] hover:text-[#1b1c1e] dark:hover:text-[#f0f6fc]"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
          </button>

          <button
            type="button"
            onClick={() => (isStreaming ? onStopGeneration() : handleSubmit())}
            disabled={!isStreaming && !input.trim()}
            title={isStreaming ? "Stop generating" : "Send prompt"}
            aria-label={isStreaming ? "Stop generating" : "Send prompt"}
            className="w-8 h-8 dark:w-9 dark:h-9 rounded-full dark:rounded-xl bg-black dark:bg-gradient-to-r dark:from-blue-600 dark:to-blue-500 flex items-center justify-center text-white hover:opacity-90 disabled:opacity-40 transition-all shadow-sm dark:shadow-lg dark:shadow-blue-600/30 cursor-pointer disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[18px]">
              {isStreaming ? "stop" : "arrow_upward"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  if (!hasMessages) {
    return (
      <div className="w-full flex-1 flex flex-col justify-between px-4 sm:px-6">
        <div className="w-full max-w-3xl mx-auto flex flex-col pt-8 pb-10">
          {/* HERO GREETING */}
          <section className="flex flex-col items-center text-center mt-4 mb-8">
            <div className="mb-5">
              <CrestLogo variant="hero" theme={theme} />
            </div>
            <h1 className="font-display text-[30px] sm:text-[36px] text-[#1b1c1e] dark:text-[#f0f6fc] tracking-tight mb-2 font-semibold leading-tight text-balance">
              How can I help you today?
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#45464d] dark:text-[#94a3b8] max-w-lg">
              Your AI assistant for KLH University.{" "}
              <span className="text-[#1b1c1e] dark:text-[#e2e8f0] font-medium">
                Your University. One Conversation Away.
              </span>
            </p>
          </section>

          {/* MAIN CHAT INPUT CARD */}
          <div className="w-full mb-6">{composerCard}</div>

          {/* QUICK STARTER PROMPT CHIPS */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 px-1">
            {QUICK_STARTER_PROMPTS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleSubmit(chip.prompt, chip.scope)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4f3f5] dark:bg-[#161b26] hover:bg-[#efedf0] dark:hover:bg-[#202736] hover:text-[#0051d5] dark:hover:text-white dark:hover:border-blue-500/40 text-[#1b1c1e] dark:text-[#cbd5e1] text-[12.5px] font-medium transition-all border border-[#e3e2e4] dark:border-[#283142] shadow-xs cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-[15px] text-[#0051d5] dark:${chip.iconColorDark}`}
                >
                  {chip.icon}
                </span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>

          {/* CATEGORIZED SUBJECT CARDS (2x2 Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left">
            {SUBJECT_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSubmit(card.prompt, card.scope)}
                className="group p-4 rounded-2xl dark:rounded-xl bg-white dark:bg-[#161b26] hover:bg-[#f4f3f5] dark:hover:bg-[#1c2230] transition-all duration-200 text-left border border-[#e3e2e4] dark:border-[#283142] dark:hover:border-blue-500/50 shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:shadow-md cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full dark:rounded-lg bg-[#efedf0] dark:bg-[#202736] flex items-center justify-center text-[#0051d5] dark:text-blue-400 group-hover:bg-[#0051d5] dark:group-hover:bg-blue-600/20 group-hover:text-white dark:group-hover:text-blue-300 transition-colors border border-transparent dark:border-[#2d3748]">
                      <span className="material-symbols-outlined text-[18px]">
                        {card.icon}
                      </span>
                    </div>
                    <span className="font-display text-[14.5px] font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
                      {card.title}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-[#76777d] dark:text-[#64748b] group-hover:text-[#0051d5] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                    arrow_forward
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#45464d] dark:text-[#94a3b8] line-clamp-2">
                  {card.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* FOOTER DISCLAIMER */}
        <footer className="w-full pb-5 pt-2 text-center">
          <p className="text-[12px] text-[#76777d] dark:text-[#64748b] px-4">
            For the latest official academic and administrative updates, please
            verify through the KLH University ERP portal.
          </p>
        </footer>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col">
      {/* Message Stream */}
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-52 flex flex-col gap-6">
        {thread && (
          <div className="flex items-center justify-between pb-3 border-b border-[#e3e2e4] dark:border-[#212631] text-[12px] text-[#45464d] dark:text-[#94a3b8]">
            <span className="font-medium text-[#1b1c1e] dark:text-[#f0f6fc] truncate">
              {thread.title}
            </span>
            <span className="whitespace-nowrap shrink-0 ml-3">
              {thread.scope} · {thread.updatedAt}
            </span>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          const isLastAssistant =
            !isUser && idx === messages.length - 1;

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-[#1b1c1e] dark:bg-blue-600 text-white text-[14.5px] leading-relaxed shadow-xs">
                  {msg.attachmentName && (
                    <div className="mb-2 inline-flex items-center gap-1.5 text-[12px] opacity-90 bg-white/10 px-2.5 py-1 rounded-lg">
                      <span className="material-symbols-outlined text-[14px]">
                        attach_file
                      </span>
                      <span>{msg.attachmentName}</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                <CrestLogo variant="compact" theme={theme} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 text-[12px] text-[#76777d] dark:text-[#94a3b8]">
                  <span className="font-semibold text-[#1b1c1e] dark:text-[#f0f6fc]">
                    KLH AI
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{msg.scope ?? scope}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{msg.timestamp}</span>
                </div>

                {msg.error ? (
                  <div className="rounded-xl p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-[13.5px]">
                    <p>{msg.content}</p>
                    {msg.errorRequestId && (
                      <p className="mt-1.5 text-[11.5px] opacity-75">
                        Reference: {msg.errorRequestId}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onRetry(msg.id)}
                      disabled={isStreaming}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-600 dark:hover:bg-red-500"
                    >
                      <span className="material-symbols-outlined text-[15px]">refresh</span>
                      Retry
                    </button>
                  </div>
                ) : (
                  <div className="klh-prose">
                    {msg.content ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      <span className="text-[#76777d] dark:text-[#94a3b8] text-[13.5px]">
                        Generating response...
                      </span>
                    )}
                  </div>
                )}

                {msg.content && !isStreaming && (
                  <div className="flex items-center gap-1 mt-3 text-[#76777d] dark:text-[#94a3b8]">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      title="Copy response"
                      aria-label="Copy response"
                      className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#efedf0] dark:hover:bg-[#1c2230] hover:text-[#1b1c1e] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {copiedId === msg.id ? "check" : "content_copy"}
                      </span>
                    </button>

                    {isLastAssistant && (
                      <button
                        type="button"
                        onClick={() => onRegenerate(msg.id)}
                        title="Regenerate response"
                        aria-label="Regenerate response"
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#efedf0] dark:hover:bg-[#1c2230] hover:text-[#1b1c1e] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          refresh
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleReadAloud(msg.id, msg.content)}
                      title={
                        speakingId === msg.id ? "Stop reading" : "Read aloud"
                      }
                      aria-label="Read aloud"
                      className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#efedf0] dark:hover:bg-[#1c2230] transition-colors cursor-pointer ${
                        speakingId === msg.id
                          ? "text-[#0051d5] dark:text-blue-400"
                          : "hover:text-[#1b1c1e] dark:hover:text-white"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        volume_up
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRateMessage(msg.id, "up")}
                      title="Helpful"
                      aria-label="Thumbs up"
                      className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#efedf0] dark:hover:bg-[#1c2230] transition-colors cursor-pointer ${
                        msg.rating === "up"
                          ? "text-[#0051d5] dark:text-blue-400"
                          : "hover:text-[#1b1c1e] dark:hover:text-white"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          msg.rating === "up" ? "material-symbols-filled" : ""
                        }`}
                      >
                        thumb_up
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRateMessage(msg.id, "down")}
                      title="Needs improvement"
                      aria-label="Thumbs down"
                      className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#efedf0] dark:hover:bg-[#1c2230] transition-colors cursor-pointer ${
                        msg.rating === "down"
                          ? "text-[#ba1a1a] dark:text-red-400"
                          : "hover:text-[#1b1c1e] dark:hover:text-white"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          msg.rating === "down" ? "material-symbols-filled" : ""
                        }`}
                      >
                        thumb_down
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div ref={bottomAnchorRef} />
      </div>

      {/* FLOATING PROMPT INPUT DOCK */}
      <div
        className={`fixed bottom-0 right-0 left-0 ${
          isSidebarOpenDesktop ? "lg:left-64" : "lg:left-0"
        } z-30 pb-3 pt-4 px-4 sm:px-6 bg-gradient-to-t from-[#faf9fb] via-[#faf9fb]/95 to-transparent dark:from-[#0d1117] dark:via-[#0d1117]/95 transition-all duration-200`}
      >
        <div className="max-w-3xl mx-auto">
          {composerCard}
          <p className="text-center text-[11.5px] text-[#76777d] dark:text-[#64748b] pt-2">
            For the latest official academic and administrative updates, please
            verify through the KLH University ERP portal.
          </p>
        </div>
      </div>
    </div>
  );
}
