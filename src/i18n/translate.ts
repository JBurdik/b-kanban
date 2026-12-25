import { cs } from "./cs.ts";
import { en } from "./en.ts";

export type Lang = "en" | "cs";
export type Key = keyof typeof en;
export type Vars = Record<string, string | number>;

type Entry = string | { one: string; few?: string; other: string };

const dictionaries: Record<Lang, Record<Key, Entry>> = { en, cs };
const plurals = { en: new Intl.PluralRules("en"), cs: new Intl.PluralRules("cs") };

export function translate(lang: Lang, key: Key, vars: Vars = {}): string {
  const entry = dictionaries[lang][key];
  let text: string;
  if (typeof entry === "string") {
    text = entry;
  } else {
    const form = plurals[lang].select(Number(vars.count));
    text = (form === "one" ? entry.one : form === "few" ? entry.few : undefined) ?? entry.other;
  }
  // Single pass, function replacer: values are never re-interpreted.
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(vars[name] ?? match));
}

export function resolveLang(stored: string | null, browser: string): Lang {
  if (stored === "en" || stored === "cs") return stored;
  return browser.toLowerCase().startsWith("cs") ? "cs" : "en";
}
