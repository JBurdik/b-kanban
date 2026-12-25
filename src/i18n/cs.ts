import type { en } from "./en.ts";

type CsPlural = { one: string; few: string; other: string };

export const cs: {
  [K in keyof typeof en]: (typeof en)[K] extends string ? string : CsPlural;
} = {
  "common.cards": { one: "{count} karta", few: "{count} karty", other: "{count} karet" },
  "common.language": "Jazyk",
  "notifications.assigned": "{name}: přiřazení k úkolu „{title}“",
  "time.justNow": "právě teď",
  "time.minutesAgo": "před {count} min",
  "time.hoursAgo": "před {count} h",
  "time.daysAgo": "před {count} d",
  "time.yesterday": "včera",
};
