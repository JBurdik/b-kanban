import { useT } from "@/i18n/LanguageContext";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { CardModal } from "./CardModal";
import { AttachmentList } from "./AttachmentList";
import { CommentList } from "./CommentList";
import { HistoryList } from "./HistoryList";
import { Avatar } from "@/components/Avatar";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { canEdit as checkCanEdit } from "@/lib/permissions";
import { formatDateLong, formatEffort } from "@/utils/formatting";
import type { Card, Column, BoardMember, BoardRole } from "@/lib/types";
import clsx from "clsx";

interface KanbanColumnWithCards extends Column {
  cards: Card[];
}

interface Props {
  card: Card;
  boardId: Id<"boards">;
  columns: KanbanColumnWithCards[];
  members?: BoardMember[];
  userRole?: BoardRole;
  onClose: () => void;
}

export function CardViewModal({ card, boardId, columns, members = [], userRole, onClose }: Props) {
  const { t, lang } = useT();
  const [isEditing, setIsEditing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentColumnId, setCurrentColumnId] = useState(card.columnId);
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<"comments" | "history">("comments");

  // Sync local state when card prop changes (from real-time updates by other users)
  useEffect(() => {
    if (!isUpdating) {
      setCurrentColumnId(card.columnId);
    }
  }, [card.columnId, isUpdating]);

  const canEdit = checkCanEdit(userRole);
  const currentColumn = columns.find((c) => c._id === currentColumnId);

  const updateCard = useMutation(api.cards.update);

  const handleStatusChange = async (newColumnId: Id<"columns">) => {
    setCurrentColumnId(newColumnId);
    setIsUpdating(true);
    try {
      await updateCard({ cardId: card._id, columnId: newColumnId });
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle escape key
  useEscapeKey(() => {
    if (isFullscreen) {
      setIsFullscreen(false);
    } else if (isEditing) {
      setIsEditing(false);
    } else {
      onClose();
    }
  }, true);

  // If editing, show edit modal
  if (isEditing) {
    return (
      <CardModal
        card={card}
        boardId={boardId}
        columns={columns}
        members={members}
        onClose={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className={clsx(
          "bg-dark-surface border border-dark-border rounded-lg flex flex-col",
          isFullscreen ? "w-full h-full max-w-none max-h-none m-0 rounded-none" : "w-full max-w-2xl max-h-[90vh]"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-dark-border sticky top-0 bg-dark-surface z-10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-dark-muted font-mono bg-dark-bg px-2 py-0.5 rounded">{card.slug}</span>
              <PriorityBadge priority={card.priority} />
            </div>
            <h2 className="text-xl font-heading font-semibold text-dark-text leading-tight">{card.title}</h2>
          </div>
          <div className="flex items-center gap-1 ml-4 flex-shrink-0">
            <Link
              to="/boards/$boardId/cards/$cardSlug"
              params={{ boardId, cardSlug: card.slug }}
              className="p-2 text-dark-muted hover:text-dark-text hover:bg-dark-hover rounded-lg transition-colors"
              title={t("card.fullPage")}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </Link>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-dark-muted hover:text-dark-text hover:bg-dark-hover rounded-lg transition-colors"
              title={t(isFullscreen ? "common.exitFullscreen" : "profile.fullscreen")}
            >
              {isFullscreen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 9L4 4m0 0l5 0m-5 0l0 5m11-5l5 0m0 0l0 5m0-5l-5 5m-6 6l-5 5m0 0l5 0m-5 0l0-5m16 5l-5-5m5 5l0-5m0 5l-5 0"
                  />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                  />
                </svg>
              )}
            </button>
            {canEdit && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-dark-text bg-dark-hover hover:bg-dark-border rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                {t("common.edit")}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-dark-muted hover:text-dark-text hover:bg-dark-hover rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Metadata bar */}
          <div className="flex flex-wrap items-center gap-4 px-5 py-4 bg-dark-bg/50 border-b border-dark-border">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              {canEdit ? (
                <select
                  value={currentColumnId}
                  onChange={(e) => handleStatusChange(e.target.value as Id<"columns">)}
                  disabled={isUpdating}
                  className="bg-transparent text-sm font-medium text-dark-text border-none focus:ring-0 cursor-pointer hover:text-accent transition-colors p-0 pr-6"
                >
                  {columns.map((col) => (
                    <option key={col._id} value={col._id} className="bg-dark-surface">
                      {col.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-sm font-medium">{currentColumn?.name || t("ui.unknown")}</span>
              )}
            </div>

            {card.dueDate && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-dark-text">{formatDateLong(card.dueDate, lang)}</span>
              </div>
            )}

            {/* Assignee */}
            <div className="flex items-center gap-2 text-sm">
              {card.assignee ? (
                <>
                  <Avatar name={card.assignee.name} id={card.assignee.id} size="sm" />
                  <span className="text-dark-text">{card.assignee.name}</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <span className="text-dark-muted">{t("common.unassigned")}</span>
                </>
              )}
            </div>

            {/* Reporter */}
            {card.reporter && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                <span className="text-dark-muted">{t("ui.by")}</span>
                <Avatar name={card.reporter.name} id={card.reporter.id} size="sm" />
                <span className="text-dark-text">{card.reporter.name}</span>
              </div>
            )}

            {/* Time Effort */}
            {card.effort !== undefined && card.effort > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-dark-text">{formatEffort(card.effort)}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div
            className={clsx("p-5", canEdit && "cursor-pointer hover:bg-dark-hover/30 rounded-lg transition-colors")}
            onDoubleClick={() => canEdit && setIsEditing(true)}
            title={canEdit ? t("card.dblEdit") : undefined}
          >
            {card.content ? (
              <div className="rich-content" dangerouslySetInnerHTML={{ __html: card.content }} />
            ) : (
              <p className="text-dark-muted text-sm italic py-4 text-center">
                {t(canEdit ? "card.dblAddDesc" : "card.noDesc")}
              </p>
            )}
          </div>

          {/* Attachments */}
          <div className="px-5 pb-5">
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-dark-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                />
              </svg>
              <span className="text-sm font-medium text-dark-muted uppercase tracking-wide">{t("card.attachments")}</span>
            </div>
            <AttachmentList cardId={card._id} readOnly={!canEdit} />
          </div>

          {/* Comments / History tabs */}
          <div className="px-5 pb-5">
            <div className="flex items-center gap-1 border-b border-dark-border mb-4">
              <button
                type="button"
                onClick={() => setActiveTab("comments")}
                className={
                  "px-3 py-2 text-sm font-medium -mb-px border-b-2 transition-colors " +
                  (activeTab === "comments"
                    ? "border-accent text-dark-text"
                    : "border-transparent text-dark-muted hover:text-dark-text")
                }
              >
                {t("card.comments")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={
                  "px-3 py-2 text-sm font-medium -mb-px border-b-2 transition-colors " +
                  (activeTab === "history"
                    ? "border-accent text-dark-text"
                    : "border-transparent text-dark-muted hover:text-dark-text")
                }
              >
                {t("card.history")}
              </button>
            </div>
            {activeTab === "comments" ? (
              <CommentList cardId={card._id} boardId={boardId} readOnly={!canEdit} />
            ) : (
              <HistoryList cardId={card._id} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
