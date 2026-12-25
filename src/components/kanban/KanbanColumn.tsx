import { useT } from "@/i18n/LanguageContext";
import type { Key } from "@/i18n/translate";
import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { KanbanCard } from "./KanbanCard";
import { Button } from "@/components/ui/Button";
import type { Card, Column } from "@/lib/types";

interface KanbanColumnWithCards extends Column {
  cards: Card[];
}

// ponytail: columns have no real status field. Guess a stage from the column
// name (prod/beta/progress/todo keywords) and fall back to a neutral accent
// when nothing matches, rather than rotating through colors by position —
// on boards with many custom-named columns, rotation produced arbitrary,
// misleading colors. Upgrade to a stored column.color/status field if this
// ever needs to be exact.
const NEUTRAL_ACCENT = { border: "border-dark-border", dot: "bg-dark-muted" };
const STATUS_ACCENTS: { match: RegExp; border: string; dot: string }[] = [
  { match: /prod|live|done/i, border: "border-status-prod", dot: "bg-status-prod" },
  { match: /test|qa|beta/i, border: "border-status-testing", dot: "bg-status-testing" },
  { match: /progress|doing|review/i, border: "border-status-progress", dot: "bg-status-progress" },
  { match: /todo|backlog|to do|new|open/i, border: "border-status-todo", dot: "bg-status-todo" },
];

const COLUMN_COLOR_OPTIONS: { key: string; label: Key; border: string; dot: string }[] = [
  { key: "todo", label: "color.slate" as const, border: "border-status-todo", dot: "bg-status-todo" },
  { key: "progress", label: "color.blue" as const, border: "border-status-progress", dot: "bg-status-progress" },
  { key: "testing", label: "color.purple" as const, border: "border-status-testing", dot: "bg-status-testing" },
  { key: "prod", label: "color.green" as const, border: "border-status-prod", dot: "bg-status-prod" },
  { key: "high", label: "color.red" as const, border: "border-priority-high", dot: "bg-priority-high" },
  { key: "brand", label: "color.indigo" as const, border: "border-accent", dot: "bg-accent" },
  { key: "amber", label: "color.amber" as const, border: "border-amber-500", dot: "bg-amber-500" },
  { key: "orange", label: "color.orange" as const, border: "border-orange-500", dot: "bg-orange-500" },
  { key: "pink", label: "color.pink" as const, border: "border-pink-500", dot: "bg-pink-500" },
  { key: "teal", label: "color.teal" as const, border: "border-teal-500", dot: "bg-teal-500" },
  { key: "cyan", label: "color.cyan" as const, border: "border-cyan-500", dot: "bg-cyan-500" },
  { key: "violet", label: "color.violet" as const, border: "border-violet-500", dot: "bg-violet-500" },
];

function getColumnAccent(column: { name: string; color?: string }) {
  if (column.color) {
    const explicit = COLUMN_COLOR_OPTIONS.find((o) => o.key === column.color);
    if (explicit) return explicit;
  }
  return STATUS_ACCENTS.find((a) => a.match.test(column.name)) ?? NEUTRAL_ACCENT;
}

interface CardViewer {
  userId: Id<"users">;
  userName: string;
  userImage?: string;
}

interface Props {
  column: KanbanColumnWithCards;
  boardId: Id<"boards">;
  canEdit?: boolean;
  canManageColumns?: boolean;
  isDraggingColumn?: boolean;
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
  focusedCardId?: Id<"cards"> | null;
  isSelected?: (cardId: Id<"cards">) => boolean;
  onSelectionToggle?: (cardId: Id<"cards">) => void;
  viewersByCard?: Map<string, CardViewer[]>;
  registerScrollEl?: (columnId: Id<"columns">, el: HTMLDivElement | null) => void;
  onCardsScroll?: (columnId: Id<"columns">) => void;
}

export function KanbanColumn({
  column,
  boardId,
  canEdit = true,
  canManageColumns = false,
  isDraggingColumn = false,
  onCardClick,
  onCardDoubleClick,
  focusedCardId,
  isSelected,
  onSelectionToggle,
  viewersByCard,
  registerScrollEl,
  onCardsScroll,
}: Props) {
  const { t } = useT();
  const isMobileDevice =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(column.name);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [isCreatingCard, setIsCreatingCard] = useState(false);

  // Sortable for column reordering (admins only)
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column._id,
    disabled: !canManageColumns,
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({ id: column._id });

  // Combine refs for both sortable and droppable
  const setNodeRef = (node: HTMLDivElement | null) => {
    setSortableRef(node);
    setDroppableRef(node);
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const updateColumn = useMutation(api.columns.update);
  const deleteColumn = useMutation(api.columns.remove);
  const createCard = useMutation(api.cards.create);

  const handleUpdateName = async () => {
    if (name.trim() && name !== column.name) {
      await updateColumn({ columnId: column._id, name: name.trim() });
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (confirm(t("column.deleteConfirm"))) {
      await deleteColumn({ columnId: column._id });
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;

    setIsCreatingCard(true);
    try {
      await createCard({
        columnId: column._id,
        title: newCardTitle.trim(),
        position: column.cards?.length || 0,
      });
      setShowAddCard(false);
      setNewCardTitle("");
    } finally {
      setIsCreatingCard(false);
    }
  };

  const cards = column.cards || [];
  const accent = getColumnAccent(column);

  const [showColorPicker, setShowColorPicker] = useState(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showColorPicker) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target as Node)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showColorPicker]);

  const handleColorChange = async (color: string | null) => {
    await updateColumn({ columnId: column._id, color });
    setShowColorPicker(false);
  };

  // Don't render content while dragging (show placeholder)
  if (isDragging && !isDraggingColumn) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex-shrink-0 snap-start w-[calc(100vw-1.5rem)] sm:w-80 lg:w-72 xl:w-80 bg-dark-surface/50 rounded-lg border-2 border-dashed border-dark-border min-h-[200px]"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex-shrink-0 snap-start w-[calc(100vw-1.5rem)] sm:w-80 lg:w-72 xl:w-80 rounded-xl flex flex-col max-h-full ${
        isOver && !isDragging ? "ring-2 ring-accent bg-dark-surface/40" : ""
      } ${isDragging ? "opacity-90 shadow-2xl ring-2 ring-accent bg-dark-surface/40" : ""}`}
    >
      {/* Column header */}
      <div className={`group flex items-center justify-between gap-2 px-3 pt-3 pb-2.5 border-b-[3px] ${accent.border}`}>
        {/* Drag handle for admins */}
        {canManageColumns && !isMobileDevice && (
          <button
            {...attributes}
            {...listeners}
            className="p-1 -ml-1 mr-1 text-dark-muted hover:text-dark-text cursor-grab active:cursor-grabbing"
            title={t("column.drag")}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
            </svg>
          </button>
        )}
        {isEditing && canManageColumns ? (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleUpdateName}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
              if (e.key === "Escape") {
                setName(column.name);
                setIsEditing(false);
              }
            }}
            className="w-full px-2 py-1 bg-dark-bg border border-dark-border rounded text-sm text-dark-text focus:outline-none focus:ring-2 focus:ring-accent"
            autoFocus
          />
        ) : (
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {canManageColumns ? (
              <div className="relative flex-shrink-0" ref={colorPickerRef}>
                <button
                  onClick={() => setShowColorPicker((v) => !v)}
                  className={`w-2.5 h-2.5 rounded-full ring-2 ring-transparent hover:ring-dark-border transition-all ${accent.dot}`}
                  title={t("column.color")}
                />
                {showColorPicker && (
                  <div className="absolute top-full left-0 mt-2 z-20 flex flex-wrap items-center gap-1.5 p-2 w-40 bg-dark-surface border border-dark-border rounded-lg shadow-xl">
                    {COLUMN_COLOR_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => handleColorChange(opt.key)}
                        title={t(opt.label)}
                        className={`w-5 h-5 rounded-full ${opt.dot} ${
                          column.color === opt.key ? "ring-2 ring-offset-2 ring-offset-dark-surface ring-dark-text" : ""
                        }`}
                      />
                    ))}
                    <button
                      onClick={() => handleColorChange(null)}
                      title={t("column.auto")}
                      className={`w-5 h-5 rounded-full border-2 border-dashed border-dark-border ${
                        !column.color ? "ring-2 ring-offset-2 ring-offset-dark-surface ring-dark-text" : ""
                      }`}
                    />
                  </div>
                )}
              </div>
            ) : (
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${accent.dot}`} />
            )}
            <div
              onClick={() => canManageColumns && setIsEditing(true)}
              className={`flex items-center gap-2 min-w-0 flex-1 ${
                canManageColumns ? "cursor-pointer" : ""
              }`}
            >
              <h3 className="font-heading font-semibold text-sm truncate">
                {column.name}
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-dark-bg text-dark-muted flex-shrink-0">
                {cards.length}
              </span>
            </div>
          </div>
        )}
        {canManageColumns && (
          <button
            onClick={handleDelete}
            className="text-dark-muted hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
          >
            <svg
              className="w-4 h-4"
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
        )}
      </div>

      {/* Cards */}
      <div
        data-column-id={column._id}
        ref={(el) => registerScrollEl?.(column._id, el)}
        onScroll={() => onCardsScroll?.(column._id)}
        className="flex-1 overflow-y-auto p-2 pb-14 sm:pb-2 space-y-2"
      >
        <SortableContext
          items={cards.map((c) => c._id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <KanbanCard
              key={card._id}
              card={card}
              boardId={boardId}
              onCardClick={onCardClick}
              onCardDoubleClick={onCardDoubleClick}
              isFocused={focusedCardId === card._id}
              isSelected={isSelected?.(card._id)}
              onSelectionToggle={onSelectionToggle}
              viewers={viewersByCard?.get(card._id)}
            />
          ))}
        </SortableContext>

        {/* Add card form */}
        {canEdit &&
          (showAddCard ? (
            <form onSubmit={handleCreateCard} className="space-y-2">
              <input
                type="text"
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                placeholder={t("card.titlePlaceholder")}
                className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-dark-text placeholder:text-dark-muted focus:outline-none focus:ring-2 focus:ring-accent"
                autoFocus
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm" loading={isCreatingCard}>
                  {t("common.add")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setShowAddCard(false);
                    setNewCardTitle("");
                  }}
                >
                  {t("common.cancel")}
                </Button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowAddCard(true)}
              className="w-full p-2 text-sm text-dark-muted hover:text-dark-text hover:bg-dark-hover rounded transition-colors text-left"
            >
              {t("card.addPlus")}
            </button>
          ))}
      </div>
    </div>
  );
}
