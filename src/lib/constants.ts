import type { Priority, BoardRole } from "./types";

// ============================================================================
// App Branding
// ============================================================================

export const APP_NAME = "bProductive";
export const APP_DESCRIPTION = "Modern Kanban Board for Teams";

// ============================================================================
// Priority Configuration
// ============================================================================

export const PRIORITY_CONFIG: Record<Priority, {
  bg: string;
  text: string;
  border: string;
  dot: string;
  ring: string;
}> = {
  low: {
    bg: "bg-priority-low/10",
    text: "text-priority-low",
    border: "border-priority-low/20",
    dot: "bg-priority-low",
    ring: "ring-priority-low",
  },
  medium: {
    bg: "bg-priority-medium/10",
    text: "text-priority-medium",
    border: "border-priority-medium/20",
    dot: "bg-priority-medium",
    ring: "ring-priority-medium",
  },
  high: {
    bg: "bg-priority-high/10",
    text: "text-priority-high",
    border: "border-priority-high/20",
    dot: "bg-priority-high",
    ring: "ring-priority-high",
  },
};

// ============================================================================
// Role Configuration
// ============================================================================

export const ROLE_LABELS: Record<BoardRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

export const ROLE_DESCRIPTIONS: Record<BoardRole, string> = {
  owner: "Full control over the board",
  admin: "Can manage columns and members",
  member: "Can create and edit cards",
};

// ============================================================================
// Timing Constants
// ============================================================================

export const AUTO_SAVE_DELAY = 500; // ms
export const DEBOUNCE_DELAY = 300; // ms
export const TOAST_DURATION = 5000; // ms

// ============================================================================
// UI Constants
// ============================================================================

export const PRIORITIES: Priority[] = ["low", "medium", "high"];

export const MODAL_SIZES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  full: "max-w-none w-full h-full m-0 rounded-none",
} as const;

// ============================================================================
// Label Colors
// ============================================================================

export const LABEL_COLORS = [
  { bg: "bg-red-500", text: "text-white", name: "Red" },
  { bg: "bg-orange-500", text: "text-white", name: "Orange" },
  { bg: "bg-amber-500", text: "text-black", name: "Yellow" },
  { bg: "bg-emerald-500", text: "text-white", name: "Green" },
  { bg: "bg-cyan-500", text: "text-white", name: "Cyan" },
  { bg: "bg-blue-500", text: "text-white", name: "Blue" },
  { bg: "bg-violet-500", text: "text-white", name: "Purple" },
  { bg: "bg-pink-500", text: "text-white", name: "Pink" },
] as const;
