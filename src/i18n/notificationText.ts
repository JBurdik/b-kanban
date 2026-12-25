import type { Key, Vars } from "./translate";

interface Source {
  type: string;
  message?: string;
  fromUser: { name: string } | null;
  card?: { title: string } | null;
}

const KEYS = {
  assigned: ["notifications.assigned", "notifications.assignedGeneric"],
  mentioned: ["notifications.mentioned", "notifications.mentionedGeneric"],
  commented: ["notifications.commented", "notifications.commentedGeneric"],
} as const;

/**
 * The server stores English sentences, so build them here instead.
 * card_updated keeps the stored message: it carries the change diff.
 */
export function notificationText(n: Source, t: (key: Key, vars?: Vars) => string): string {
  if (n.type === "card_updated") return n.message || t("notifications.cardUpdatedGeneric");
  const keys = KEYS[n.type as keyof typeof KEYS];
  if (!keys) return t("notifications.fallback");
  const name = n.fromUser?.name;
  const title = n.card?.title;
  return name && title ? t(keys[0], { name, title }) : t(keys[1]);
}
