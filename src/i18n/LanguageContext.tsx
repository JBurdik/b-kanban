import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveLang, translate, type Key, type Lang, type Vars } from "./translate";

const STORAGE_KEY = "language";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key, vars?: Vars) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() =>
    resolveLang(localStorage.getItem(STORAGE_KEY), navigator.language),
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      // Persist only an explicit choice; otherwise keep following the browser.
      setLang: (next) => {
        localStorage.setItem(STORAGE_KEY, next);
        setLang(next);
      },
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useT() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useT must be used within LanguageProvider");
  return context;
}
