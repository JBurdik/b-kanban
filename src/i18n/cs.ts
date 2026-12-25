import type { en } from "./en.ts";

type CsPlural = { one: string; few: string; other: string };

export const cs: {
  [K in keyof typeof en]: (typeof en)[K] extends string ? string : CsPlural;
} = {
  "common.cards": { one: "{count} karta", few: "{count} karty", other: "{count} karet" },
  "common.language": "Jazyk",
  "notifications.assigned": "{name}: přiřazení k úkolu „{title}“",
};
