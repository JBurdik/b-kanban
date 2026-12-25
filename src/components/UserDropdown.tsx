import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Avatar } from "@/components/Avatar";
import { useAuthActions } from "@convex-dev/auth/react";
import { ThemePicker } from "@/components/ThemePicker";
import { useT } from "@/i18n/LanguageContext";

interface Props {
  userName?: string;
  userEmail?: string;
  userImage?: string;
  userId?: string;
}

export function UserDropdown({ userName, userEmail, userImage, userId }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { signOut } = useAuthActions();
  const { t, lang, setLang } = useT();

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on escape
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-dark-hover transition-colors"
      >
        <Avatar
          name={userName ?? t("ui.user")}
          id={userId}
          imageUrl={userImage}
          size="sm"
        />
        <svg
          className={`w-4 h-4 text-dark-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-dark-surface border border-dark-border rounded-lg shadow-xl z-50">
          {/* User info header */}
          <div className="px-4 py-3 border-b border-dark-border">
            <p className="text-sm font-medium text-dark-text truncate">{userName}</p>
            <p className="text-xs text-dark-muted truncate">{userEmail}</p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-dark-text hover:bg-dark-hover transition-colors"
            >
              <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {t("nav.profile")}
            </Link>
            <ThemePicker onClose={() => setIsOpen(false)} />
            <div className="flex items-center justify-between px-4 py-2 text-sm text-dark-text">
              <span>{t("common.language")}</span>
              <div className="flex gap-1">
                {(["cs", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    aria-pressed={lang === l}
                    className={`px-2 py-1 rounded text-xs uppercase transition-colors ${
                      lang === l ? "bg-accent text-white" : "text-dark-muted hover:bg-dark-hover"
                    }`}
                  >
                    {l === "cs" ? "cz" : "en"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sign out */}
          <div className="border-t border-dark-border py-1">
            <button
              onClick={() => {
                setIsOpen(false);
                void signOut();
              }}
              className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-400 hover:bg-dark-hover transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {t("auth.signOut")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
