export type UserRole = "student" | "faculty" | "guest";

export type ThemeMode = "light" | "dark";

export type AppView =
  | "chat"
  | "resources"
  | "preferences"
  | "signin"
  | "signup";

export type ResponseStyle = "balanced" | "concise" | "step-by-step";

export type RegulationScope =
  | "Academic Regulations 2024-25"
  | "Exams & Hall Tickets"
  | "Hostel & Campus Life"
  | "Placement & Career Cell";

export interface UserAccount {
  id: string;
  name: string;
  identifier: string;
  role: UserRole;
  department: string;
  initials: string;
  isAuthenticated?: boolean;
}

export interface Attachment {
  name: string;
  size: number;
  mimeType: string;
  textContent?: string;
  base64Data?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  scope?: RegulationScope;
  attachmentName?: string;
  rating?: "up" | "down" | null;
  error?: boolean;
  status?: "complete" | "streaming" | "cancelled" | "failed";
  errorCode?: string;
  errorRequestId?: string;
}

export type HistoryGroup = "Today" | "Previous 7 Days" | "Earlier";

export interface ChatThread {
  id: string;
  title: string;
  group: HistoryGroup;
  scope: RegulationScope;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface CampusResource {
  id: string;
  title: string;
  category:
    | "Academic"
    | "Examinations"
    | "Hostel & Transport"
    | "Library & Research"
    | "Placements";
  summary: string;
  officeOrPortal: string;
  updated: string;
  suggestedPrompt: string;
}
