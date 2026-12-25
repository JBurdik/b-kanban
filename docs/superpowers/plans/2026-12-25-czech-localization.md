# Czech Localization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The whole UI can be switched between Czech and English.

**Architecture:** A dependency-free dictionary in `src/i18n/`: a pure `translate()` core, a React context exposing `useT()`, and the choice persisted in `localStorage`. Components are converted area by area.

**Tech Stack:** React 19, TypeScript, `Intl.PluralRules`, Node 26 type stripping for the one check script.

**Spec:** `docs/superpowers/specs/2026-12-24-czech-localization-design.md`

## Global Constraints

- No new dependencies. Languages are exactly `en` and `cs`.
- `en.ts` is the source of keys; a missing Czech key must fail `pnpm build`.
- Keys are flat and dotted by area: `"kanban.addCard"`.
- Not translated: server error messages, MCP tools, user data (board, column, label names), AI prompts in `src/lib/codex*.ts`.
- Backend (`convex/`) is not modified.
- Do not translate strings used as identifiers (comparisons, object keys, stored values, CSS classes). Translate only what is displayed.
- English output stays worded as it is today.
- Work on branch `feat/czech-localization`. Do not push: `main` auto-deploys.
- Commits end with `Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>`.

## Review Focus

- Plural counts 0, 1, 2, 4, 5, 22: Czech form is `karet, karta, karty, karty, karet, karet` (Task 1 check).
- `localStorage` holds garbage or nothing: falls back to browser language (Task 1 check).
- A column named "Done"/"To Do" keeps its name and status colour in Czech (Task 4, manual).
- A name or title containing `{count}` or `$&` is shown literally (Task 1 check).
- Longer Czech labels on a 375 px screen: no overflow in `MobileBoardBar`, `BulkActionBar`, buttons (Task 8, manual).

---

### Task 1: Core, provider, switcher

**Files:**
- Create: `src/i18n/en.ts`, `src/i18n/cs.ts`, `src/i18n/translate.ts`, `src/i18n/LanguageContext.tsx`, `src/i18n/i18n.check.ts`
- Modify: `src/main.tsx` (wrap inside `ThemeProvider`), `src/components/UserDropdown.tsx` (CZ / EN toggle next to `ThemePicker`)

**Interfaces (produces):**
- `translate.ts`: `type Lang = "en" | "cs"`; `type Key = keyof typeof en`; `type Vars = Record<string, string | number>`; `translate(lang: Lang, key: Key, vars?: Vars): string`; `resolveLang(stored: string | null, browser: string): Lang`
- `LanguageContext.tsx`: `LanguageProvider`; `useT(): { t: (key: Key, vars?: Vars) => string; lang: Lang; setLang: (l: Lang) => void }`
- A dictionary value is a string or a plural object. `en` plural: `{ one, other }`. `cs` plural: `{ one, few, other }`. `vars.count` picks the form.
- Relative imports inside `translate.ts` and the check use the `.ts` extension so Node can run them.
- Storage key: `"language"`.

- [ ] **Step 1: Write `src/i18n/i18n.check.ts`**

```ts
import assert from "node:assert/strict";
import { resolveLang, translate } from "./translate.ts";

const forms = [0, 1, 2, 4, 5, 22].map((count) => translate("cs", "common.cards", { count }));
assert.deepEqual(forms, ["0 karet", "1 karta", "2 karty", "4 karty", "5 karet", "22 karet"]);
assert.equal(translate("en", "common.cards", { count: 1 }), "1 card");
assert.equal(translate("en", "common.cards", { count: 0 }), "0 cards");
assert.equal(resolveLang("cs", "en-US"), "cs");
assert.equal(resolveLang("xx", "cs-CZ"), "cs");
assert.equal(resolveLang(null, "de-DE"), "en");
assert.match(translate("en", "notifications.assigned", { name: "{count} $&", title: "T" }), /\{count\} \$&/);
console.log("i18n ok");
```

- [ ] **Step 2:** Run `node src/i18n/i18n.check.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement the files. Seed keys: `common.cards` (`{count} card(s)`), `notifications.assigned` (`{name} assigned you to "{title}"`), the switcher label. Interpolate in one pass with a replacer function. The provider sets `document.documentElement.lang`.
- [ ] **Step 4:** Run the check, then `pnpm build`. Expected: `i18n ok`, build passes.
- [ ] **Step 5:** Commit `feat(i18n): add dictionary core and language switcher`.

### Task 2: Dates and relative times

**Files:**
- Modify: `src/utils/formatting.ts`, `src/lib/timeUtils.ts`, and every caller and `toLocale*` site listed by `grep -rnE 'toLocale|en-US' src`

**Interfaces:**
- Consumes: `Lang`, `translate`, `useT`
- Produces: every exported date formatter takes a trailing `lang: Lang` (required, so the compiler finds all callers). Pass `lang` straight to `toLocale*`.
- Local copies of date helpers in components are replaced by the shared formatter where output is identical.
- `formatTimeAgo` keys: `time.justNow`, `time.minutesAgo`, `time.hoursAgo`, `time.daysAgo`. Czech: `právě teď`, `před {count} min`, `před {count} h`, `před {count} d`.

- [ ] **Step 1:** Change signatures and call sites.
- [ ] **Step 2:** `grep -rnE 'toLocale[A-Za-z]*\((\)|undefined|"en-US")' src` returns nothing; `pnpm build` passes.
- [ ] **Step 3:** Commit `feat(i18n): localize dates`.

### Tasks 3–6: Translate UI text by area

Same steps for each. Consumes `useT`. Covers JSX text, `placeholder`, `title`, `aria-label`, `alt`, toasts, confirm dialogs, empty states, and label constants (constants hold a `Key`, translated at render). Every `x !== 1 ? "s" : ""` becomes a plural key.

| Task | Files | Commit |
|---|---|---|
| 3 Shell | `routes/{__root,index,login,register,profile,invite.$token,boards*index,time,notifications}.tsx` except those in Task 6, `components/layout/*`, `components/{UserDropdown,ThemePicker,BoardBadge,BoardIconPicker,BoardMembers,InviteLinkManager,KeyboardShortcutsModal,VersionManager}.tsx`, `components/ui/*` | `feat(i18n): translate shell and boards` |
| 4 Kanban | `components/kanban/*`, `routes/{boards.$boardId.index,boards.$boardId.cards.$cardSlug,boards.$boardId.archive.index}.tsx`, `hooks/use{KanbanDnd,BoardFilters,CardFormState,AutoSave}.ts`, `lib/{constants,types,permissions}.ts` | `feat(i18n): translate kanban` |
| 5 Tools | `components/{secrets,timetracking,labels,settings}/*`, `routes/boards.$boardId.secrets.index.tsx`, `lib/crypto.ts` | `feat(i18n): translate secrets, time tracking, settings` |
| 6 Content | `components/{editor,canvas,assistant}/*`, `components/{RichTextEditor,ImageLightbox}.tsx`, `contexts/AssistantContext.tsx`, `routes/boards.$boardId.{docs,htmldocs,canvas,webhooks}*.tsx`, remaining `hooks/*` | `feat(i18n): translate editor, docs, canvas, webhooks` |

For each task:
- [ ] **Step 1:** Move the area's strings into `en.ts` and `cs.ts`.
- [ ] **Step 2:** Run `node src/i18n/i18n.check.ts && pnpm build`. Expected: both pass.
- [ ] **Step 3:** Commit with the message from the table.

Task 4 extra check: in Czech, columns keep their stored names and colours.

### Task 7: Notifications

**Files:**
- Modify: `src/components/NotificationItem.tsx`, `src/components/NotificationToast.tsx`

**Interfaces:** consumes `useT`; keys `notifications.{assigned,mentioned,commented,cardUpdated,fallback}` with `{name}` and `{title}`.

- [ ] **Step 1:** Build the sentence from `type`, `fromUser.name`, `card.title`; ignore the stored English `message` for display. When name or title is missing, use the generic sentence for that type. Czech wording must be gender-neutral: `{name}: přiřazení k úkolu „{title}“`, not `{name} vás přiřadil(a)`.
- [ ] **Step 2:** `pnpm build` passes.
- [ ] **Step 3:** Commit `feat(i18n): localize notifications`.

### Task 8: Sweep and verify

- [ ] **Step 1:** `grep -rnE '>[[:space:]]*[A-Z][a-z]+( [A-Za-z]+)*[[:space:]]*<|(placeholder|title|aria-label|alt)="[A-Z]' src --include=*.tsx`. Translate what is UI text; brand names may stay.
- [ ] **Step 2:** `node src/i18n/i18n.check.ts && pnpm build`.
- [ ] **Step 3:** Run `pnpm dev:app`, walk login, boards, a board, a card, secrets, time, docs, profile in both languages, at desktop width and 375 px. Report any screen that could not be reached without a backend.
- [ ] **Step 4:** Commit fixes `fix(i18n): sweep remaining strings`.
