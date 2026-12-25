import { useT } from "@/i18n/LanguageContext";
import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";

export interface CanvasSearchResult {
  id: string;
  name: string;
  url: string;
}

interface Props {
  editor: Editor;
  onSearch: (query: string) => Promise<CanvasSearchResult[]>;
  onClose: () => void;
}

// Content-only component - insert a link to the selected canvas at the cursor
export function CanvasPickerContent({ editor, onSearch, onClose }: Props) {
  const { t } = useT();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CanvasSearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    let cancelled = false;
    onSearch(query).then((r) => {
      if (!cancelled) setResults(r);
    });
    return () => {
      cancelled = true;
    };
  }, [query, onSearch]);

  const handleSelect = (canvas: CanvasSearchResult) => {
    editor
      .chain()
      .focus()
      .insertContent(`<a href="${canvas.url}">📐 ${canvas.name}</a>`)
      .run();
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div onKeyDown={handleKeyDown} className="space-y-2 w-72">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("canvas.search")}
        className="w-full px-2.5 py-1.5 text-sm bg-dark-bg border border-dark-border rounded focus:outline-none focus:ring-1 focus:ring-accent"
      />
      <div className="max-h-56 overflow-y-auto">
        {results.length === 0 ? (
          <p className="text-xs text-dark-muted px-1 py-2">{t("canvas.none")}</p>
        ) : (
          results.map((canvas) => (
            <button
              key={canvas.id}
              type="button"
              onClick={() => handleSelect(canvas)}
              className="w-full text-left px-2 py-1.5 text-sm rounded hover:bg-dark-hover text-dark-text truncate"
            >
              📐 {canvas.name}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
