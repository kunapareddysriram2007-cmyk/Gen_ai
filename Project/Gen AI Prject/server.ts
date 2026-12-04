import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 12000;
const MAX_TOTAL_CHARS = 100000;

function describeGeminiFailure(error: unknown): {
  code: string;
  message: string;
  logMessage: string;
} {
  const logMessage = error instanceof Error ? error.message : String(error);
  const normalized = logMessage.toLowerCase();

  if (
    normalized.includes("fetch failed") ||
    normalized.includes("econn") ||
    normalized.includes("enotfound") ||
    normalized.includes("timeout")
  ) {
    return {
      code: "GEMINI_UNREACHABLE",
      message:
        "KLH AI is temporarily unavailable. Please check your connection and try again shortly.",
      logMessage,
    };
  }

  if (normalized.includes("429") || normalized.includes("resource exhausted")) {
    return {
      code: "GEMINI_RATE_LIMITED",
      message: "KLH AI is receiving many requests. Please wait a moment and try again.",
      logMessage,
    };
  }

  if (normalized.includes("401") || normalized.includes("403") || normalized.includes("api key")) {
    return {
      code: "GEMINI_AUTH_FAILED",
      message: "KLH AI is temporarily unavailable. Please contact the administrator.",
      logMessage,
    };
  }

  return {
    code: "GEMINI_REQUEST_FAILED",
    message: "KLH AI is temporarily unavailable. Please try again shortly.",
    logMessage,
  };
}

function buildSystemInstruction(
  scope: string,
  userRole: string,
  responseStyle: string
): string {
  const roleGuidance =
    userRole === "faculty"
      ? "The user is a Faculty member or academic staff at KLH University. Tailor answers toward academic governance, faculty advising workflows, grading policies, research leave, and LMS/ERP administration."
      : userRole === "guest"
        ? "The user is a Guest, prospective student, or parent visiting KLH University. Keep explanations welcoming, clear, and focused on admissions, campus facilities, hostel safety, fees, and visitor guidance."
        : "The user is a Student at KLH University (e.g., B.Tech CSE / Engineering / Management). Tailor answers toward course registration, attendance condonation, exam hall tickets, hostel protocols, library access, and placements.";

  const styleGuidance =
    responseStyle === "concise"
      ? "Keep responses crisp and concise with bullet points and key dates/numbers upfront."
      : responseStyle === "step-by-step"
        ? "Structure procedural answers as numbered step-by-step action checklists with exact portals and offices."
        : "Provide clear, well-structured answers using headings, concise tables where helpful, and actionable next steps.";

  return `You are KLH AI, the official campus assistant for KLH University (Koneru Lakshmaiah Education Foundation, Hyderabad & Vijayawada Campuses).
Active Knowledge Scope: ${scope}
${roleGuidance}
${styleGuidance}

Core Campus Knowledge Reference (use as baseline context and advise verifying live deadlines on the KLH University ERP portal):
1. Academic Regulations & Attendance (R22 / R24):
   - Minimum attendance requirement to appear in End-Semester Examinations: 75% aggregate across registered courses.
   - Medical / Co-curricular Condonation Bracket: 65% to 74.99% with valid medical certificate from authorized hospital + HOD & Dean Academics approval + applicable condonation fee via ERP. Below 65% results in detention (must re-register for the course).
   - Grading & CGPA: 10-point absolute/relative scale (O: 10, A+: 9, A: 8, B+: 7, B: 6, C: 5, P: 4, F: 0). Dean's List eligibility requires SGPA >= 9.00 in the semester with zero active backlogs and >= 85% attendance.
   - Promotion & Credits: Minimum 160 credits for B.Tech Honors/Regular track (160 core + 20 honors/minor credits if opted).
2. Examinations & Transcripts:
   - Mid-Term Evaluations (Mid-1 & Mid-2) contribute 40% internal weightage (best/weighted as per R24); End-Semester Exam contributes 60%.
   - Hall tickets are released on the KLH ERP Student Portal 5 days prior to exam commencement after no-dues clearance.
   - Revaluation / Recounting window opens within 5 working days of result publication via Examination Branch ERP tab.
   - Official Transcripts & Bonafide Certificates: Apply online through ERP -> Examination -> Transcript Request, pay processing fee, and collect from Controller of Examinations (CoE) Counter or opt for sealed courier dispatch (5–7 working days).
3. Hostel, Transport & Digital Library:
   - Hostel Curfew: 8:30 PM on weekdays, 9:00 PM on weekends for in-campus hostels. Outing & home-leave passes require parent-approved digital request via Hostel ERP before 4:00 PM and Warden sign-off.
   - Hostel Fee Payment: Paid semester-wise or annually via KLH Fee Portal before the notified deadline; late payments incur weekly fine brackets.
   - Digital Library Portal: Access IEEE Xplore, Springer, ACM Digital Library, and DELNET on campus Wi-Fi (KLH-Campus-5G) or remotely via KLH EZProxy using university @klh.edu.in credentials.
   - University Bus Routes: Covers major Hyderabad & Vijayawada corridors; bus pass registration and route tracking available in Transport ERP module.
4. Career & Placements (CRP / Placement Cell):
   - Placement Cell registration opens in 3rd Year (Semester VI) via the KLH Career & Placement Portal (Superset / ERP Placement module).
   - Minimum eligibility: Active student status, >= 6.5 CGPA for standard drives (>= 7.5 CGPA for dream/super-dream tiers), zero active backlogs for Tier-1 drives, and mandatory Career Readiness Program (CRP) attendance.
   - Semester Internship NOC: Submit offer letter & company verification to Department Placement Coordinator -> HOD -> Dean Placements at least 10 days before joining.

Guidelines:
- Always format responses in clean Markdown (tables for brackets/schedules, numbered steps for procedures).
- Never invent fake personal student grades or claim live database access to a student's private ERP record; clearly state general university rules and guide them to the KLH ERP portal for live personalized figures.
- If the user attaches a document or image, analyze it thoroughly in context of their question.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "klh-ai-campus-assistant" });
  });

  app.get("/api/readiness", (_req, res) => {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    res.status(configured ? 200 : 503).json({
      ok: configured,
      service: "klh-ai-campus-assistant",
      geminiConfigured: configured,
      model: GEMINI_MODEL,
    });
  });

  app.post("/api/chat", async (req, res) => {
    const requestId = crypto.randomUUID();
    res.setHeader("X-Request-Id", requestId);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        code: "GEMINI_NOT_CONFIGURED",
        requestId,
        error:
          "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.",
      });
      return;
    }

    const {
      messages = [],
      scope = "Academic Regulations 2024-25",
      userRole = "student",
      responseStyle = "balanced",
      attachment = null,
    } = req.body ?? {};

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > MAX_MESSAGES ||
      messages.some(
        (message: unknown) =>
          !message ||
          typeof message !== "object" ||
          typeof (message as { role?: unknown }).role !== "string" ||
          typeof (message as { content?: unknown }).content !== "string" ||
          (message as { content: string }).content.length > MAX_MESSAGE_CHARS
      )
    ) {
      res.status(400).json({
        code: "INVALID_MESSAGES",
        requestId,
        error: `Messages must contain 1-${MAX_MESSAGES} valid entries, each under ${MAX_MESSAGE_CHARS} characters.`,
      });
      return;
    }

    const totalChars = messages.reduce(
      (total: number, message: { content: string }) => total + message.content.length,
      0
    );
    if (totalChars > MAX_TOTAL_CHARS) {
      res.status(413).json({
        code: "MESSAGE_CONTEXT_TOO_LARGE",
        requestId,
        error: "This conversation is too large. Start a new chat or shorten the request.",
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      // System/developer instructions are currently served by the beta API.
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const formattedContents = messages.map(
      (
        msg: { role: string; content: string },
        index: number
      ) => {
        const role = msg.role === "assistant" ? "model" : "user";
        const parts: Array<
          | { text: string }
          | { inlineData: { mimeType: string; data: string } }
        > = [{ text: msg.content }];

        const isLastMessage = index === messages.length - 1;
        if (isLastMessage && attachment && role === "user") {
          if (attachment.textContent) {
            parts.push({
              text: `\n\n[Attached Document: ${attachment.name}]\n${attachment.textContent}`,
            });
          } else if (attachment.base64Data && attachment.mimeType) {
            parts.push({
              inlineData: {
                mimeType: attachment.mimeType,
                data: attachment.base64Data,
              },
            });
          }
        }

        return { role, parts };
      }
    );

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      const stream = await ai.models.generateContentStream({
        model: GEMINI_MODEL,
        contents: formattedContents,
        config: {
          systemInstruction: buildSystemInstruction(
            scope,
            userRole,
            responseStyle
          ),
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text, requestId })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true, requestId })}\n\n`);
      res.end();
    } catch (error) {
      const failure = describeGeminiFailure(error);
      console.error(`Gemini API error [${requestId}] (${failure.code}):`, failure.logMessage);
      res.write(
        `data: ${JSON.stringify({
          error: failure.message,
          code: failure.code,
          requestId,
        })}\n\n`
      );
      res.end();
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KLH AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
