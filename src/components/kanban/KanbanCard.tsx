import { useT } from "@/i18n/LanguageContext";
import { useState, useMemo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation } from "convex/react";
import { useNavigate } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Avatar } from "@/components/Avatar";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { LabelBadge } from "@/components/ui/LabelBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { stripHtml, formatDate } from "@/utils/formatting";
import type { Card } from "@/lib/types";
import { VersionBadge } from "@/components/ui/VersionBadge";
import clsx from "clsx";

const PRIORITY_BAR_CLASS: Record<string, string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
};

interface CardViewer {
  userId: Id<"users">;
  userName: string;
  userImage?: string;
}

interface Props {
  card: Card;
  boardId?: Id<"boards">;
  isOverlay?: boolean;
  isFocused?: boolean;
  isSelected?: boolean;
  onSelectionToggle?: (cardId: Id<"cards">) => void;
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
  viewers?: CardViewer[];
}

export function KanbanCard({
  card,
  boardId,
  isOverlay,
  isFocused,
  isSelected,
  onSelectionToggle,
  onCardClick,
  onCardDoubleClick,
  viewers,
}: Props) {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isMobileDevice =
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: coarse)").matches;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const deleteCard = useMutation(api.cards.remove);

  // Find label with applyToCardBg for background styling
  const bgLabel = useMemo(() => {
    return card.labels?.find((l) => l.applyToCardBg);
  }, [card.labels]);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteCard({ cardId: card._id });
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...(isMobileDevice ? {} : listeners)}
        tabIndex={0}
        onClick={(e) => {
          if (isDragging) return;
          // Shift+Click toggles selection
          if (e.shiftKey && onSelectionToggle) {
            onSelectionToggle(card._id);
            return;
          }
          // When card is selected, click toggles selection off
          if (isSelected && onSelectionToggle) {
            onSelectionToggle(card._id);
            return;
          }
          if (boardId) {
            if (onCardClick) {
              onCardClick(card);
            } else {
              navigate({
                to: "/boards/$boardId/cards/$cardSlug",
                params: { boardId, cardSlug: card.slug },
              });
            }
          }
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (!isDragging && onCardDoubleClick) {
            onCardDoubleClick(card);
          }
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isDragging && boardId) {
            e.preventDefault();
            if (onCardClick) {
              onCardClick(card);
            } else {
              navigate({
                to: "/boards/$boardId/cards/$cardSlug",
                params: { boardId, cardSlug: card.slug },
              });
            }
          }
        }}
        className={clsx(
          "group bg-dark-surface border rounded-xl p-3 cursor-pointer shadow-sm hover:shadow-md hover:border-dark-hover transition-all card-focusable relative overflow-hidden",
          isDragging && "opacity-50",
          isOverlay && "shadow-xl ring-2 ring-accent",
          isFocused && !isOverlay && "ring-2 ring-accent",
          isSelected ? "border-accent ring-1 ring-accent" : "border-dark-border",
        )}
      >
        {/* Selection checkbox indicator */}
        {isSelected && (
          <div className="absolute top-1.5 left-1.5 w-4 h-4 bg-accent rounded flex items-center justify-center z-10">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        {/* Colored left accent: label background takes priority, else priority color */}
        {bgLabel ? (
          <div className={clsx("absolute left-0 top-0 bottom-0 w-1", bgLabel.color)} />
        ) : card.priority ? (
          <div
            className={clsx(
              "absolute left-0 top-0 bottom-0 w-1",
              PRIORITY_BAR_CLASS[card.priority],
            )}
          />
        ) : null}

        {/* Viewer avatars — who has this card open */}
        {viewers && viewers.length > 0 && (
          <ViewerBadge viewers={viewers} />
        )}

        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1">
              {card.type === "bug" ? (
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 2l1.88 1.88M14.12 3.88L16 2M9 7.13v-1a3.003 3.003 0 116 0v1" />
                  <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 014-4h4a4 4 0 014 4v3c0 3.3-2.7 6-6 6" />
                  <path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              )}
              <span className="text-xs text-dark-muted font-mono">
                {card.slug}
              </span>
            </div>
            <h4 className="text-sm font-heading font-semibold">{card.title}</h4>
          </div>
          {!isOverlay && (
            <button
              onClick={handleDeleteClick}
              className="text-dark-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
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

        {/* Labels */}
        {card.labels && card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {card.labels.slice(0, 3).map((label) => (
              <LabelBadge key={label._id} label={label} size="sm" />
            ))}
            {card.labels.length > 3 && (
              <span className="text-xs text-dark-muted px-1.5 py-0.5">
                +{card.labels.length - 3}
              </span>
            )}
          </div>
        )}

        {card.content && (
          <p className="text-xs text-dark-muted mt-2 line-clamp-2">
            {stripHtml(card.content).slice(0, 100)}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mt-3">
          <div className="flex items-center gap-2">
            <PriorityBadge priority={card.priority} size="sm" />
            {card.dueDate && (
              <span className="text-xs text-dark-muted">
                {formatDate(card.dueDate, lang)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {card.version && (
              <VersionBadge version={card.version} size="sm" />
            )}
            {card.assignee && (
              <Avatar
                name={card.assignee.name}
                id={card.assignee.id}
                imageUrl={card.assignee.image}
                size="sm"
              />
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleConfirmDelete}
        title={t("card.archive")}
        message={t("card.archiveConfirm", { title: card.title })}
        confirmText={t("common.archive")}
        variant="danger"
        loading={isDeleting}
      />
    </>
  );
}

const MAX_VIEWER_BADGES = 3;

function ViewerBadge({ viewers }: { viewers: CardViewer[] }) {
  const { t } = useT();
  const [showTooltip, setShowTooltip] = useState(false);
  const visible = viewers.slice(0, MAX_VIEWER_BADGES);
  const overflow = viewers.length - MAX_VIEWER_BADGES;

  return (
    <div
      className="absolute top-1.5 right-1.5 z-10 flex items-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex -space-x-1">
        {visible.map((v) => (
          <div key={v.userId} className="ring-2 ring-green-500 rounded-full">
            <Avatar
              name={v.userName}
              id={v.userId}
              imageUrl={v.userImage}
              size="xs"
            />
          </div>
        ))}
        {overflow > 0 && (
          <div className="ring-2 ring-green-500 rounded-full w-4 h-4 bg-dark-surface flex items-center justify-center text-[9px] text-dark-muted">
            +{overflow}
          </div>
        )}
      </div>
      {showTooltip && (
        <div className="absolute top-full right-0 mt-1 px-2 py-1 text-xs text-dark-text bg-dark-surface border border-dark-border rounded shadow-lg whitespace-nowrap z-50">
          {t("card.viewing", { names: viewers.map((v) => v.userName).join(", ") })}
        </div>
      )}
    </div>
  );
}
