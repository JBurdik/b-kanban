import { useT } from "@/i18n/LanguageContext";
import type { Key } from "@/i18n/translate";
import { useEffect } from "react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutEntry {
  label: Key;
  keys: string[];
}

interface ShortcutSection {
  title: Key;
  shortcuts: ShortcutEntry[];
}

const sections: ShortcutSection[] = [
  {
    title: "shortcuts.board_navigation" as const,
    shortcuts: [
      { label: "shortcuts.move_up_down_between_cards", keys: ["\u2191", "\u2193"] },
      { label: "shortcuts.move_left_right_between_columns", keys: ["\u2190", "\u2192"] },
      { label: "shortcuts.open_selected_card", keys: ["Enter"] },
      { label: "shortcuts.clear_selection", keys: ["Escape"] },
    ],
  },
  {
    title: "shortcuts.board_actions" as const,
    shortcuts: [
      { label: "shortcuts.new_card_in_current_column", keys: ["N"] },
      { label: "shortcuts.edit_selected_card", keys: ["E"] },
      { label: "shortcuts.archive_selected_card", keys: ["A"] },
    ],
  },
  {
    title: "shortcuts.card_detail" as const,
    shortcuts: [
      { label: "shortcuts.set_priority_low", keys: ["1"] },
      { label: "shortcuts.set_priority_medium", keys: ["2"] },
      { label: "shortcuts.set_priority_high", keys: ["3"] },
    ],
  },
  {
    title: "shortcuts.global" as const,
    shortcuts: [
      { label: "shortcuts.go_to_boards", keys: ["B"] },
      { label: "shortcuts.show_keyboard_shortcuts", keys: ["?"] },
      { label: "shortcuts.open_spotlight_search", keys: ["\u2318K"] },
    ],
  },
];

export function KeyboardShortcutsModal({ isOpen, onClose }: Props) {
  const { t } = useT();
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-dark-surface border border-dark-border rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <h2 className="text-lg font-semibold text-dark-text">
            {t("shortcuts.heading")}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-hover text-dark-muted hover:text-dark-text transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-medium text-dark-muted uppercase tracking-wide mb-3">
                {t(section.title)}
              </h3>
              <div className="space-y-2">
                {section.shortcuts.map((shortcut) => (
                  <div
                    key={shortcut.label}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="text-sm text-dark-text">
                      {t(shortcut.label)}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {shortcut.keys.map((key) => (
                        <kbd
                          key={key}
                          className="px-2 py-0.5 text-xs font-mono bg-dark-hover border border-dark-border rounded text-dark-text"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
