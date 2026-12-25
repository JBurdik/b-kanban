import { useT } from "@/i18n/LanguageContext";
import { useState, useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { RichTextEditor } from "@/components/RichTextEditor";
import { AttachmentList } from "./AttachmentList";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PrioritySelector } from "@/components/ui/PrioritySelector";
import { LabelSelector } from "@/components/labels/LabelSelector";
import { LabelManager } from "@/components/labels/LabelManager";
import { useCardFormState } from "@/hooks/useCardFormState";
import { useEditorImageUpload } from "@/hooks/useEditorImageUpload";
import { AUTO_SAVE_DELAY } from "@/lib/constants";
import type { Card, Column, BoardMember } from "@/lib/types";

interface KanbanColumnWithCards extends Column {
  cards: Card[];
}

interface Props {
  card: Card;
  boardId: Id<"boards">;
  columns: KanbanColumnWithCards[];
  members?: BoardMember[];
  userRole?: "owner" | "admin" | "member";
  onClose: () => void;
}

export function CardModal({ card, boardId, columns, members = [], userRole, onClose }: Props) {
  const { t } = useT();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLabelManager, setShowLabelManager] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const updateCard = useMutation(api.cards.update);
  const deleteCard = useMutation(api.cards.remove);
  const { onImageUpload } = useEditorImageUpload();

  // Use the new form state hook that tracks dirty fields and syncs with real-time updates
  const { values, setField, getDirtyFields, hasChanges, markSaved } = useCardFormState({
    serverData: {
      title: card.title,
      content: card.content || "",
      priority: card.priority,
      columnId: card.columnId,
      assigneeId: card.assignee?.id,
      effort: card.effort,
    },
  });

  // Auto-save with debounce - only save dirty fields
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!hasChanges) {
      return;
    }

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      const dirtyFields = getDirtyFields();

      if (Object.keys(dirtyFields).length === 0) {
        return;
      }

      setIsSaving(true);
      try {
        await updateCard({
          cardId: card._id,
          ...dirtyFields,
        });
        markSaved();
      } finally {
        setIsSaving(false);
      }
    }, AUTO_SAVE_DELAY);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [values, hasChanges, getDirtyFields, card._id, updateCard, markSaved]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteCard({ cardId: card._id });
      setShowDeleteConfirm(false);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal open={true} onClose={onClose} title={card.slug} size="lg">
      <div className="space-y-4">
        {/* Title */}
        <div>
          <input
            type="text"
            value={values.title}
            onChange={(e) => setField("title", e.target.value)}
            className="w-full bg-transparent text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-accent rounded px-2 -mx-2"
            placeholder={t("card.titlePlaceholder")}
          />
        </div>

        {/* Status (column) selector */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.status")}</label>
          <select
            value={values.columnId}
            onChange={(e) => setField("columnId", e.target.value as Id<"columns">)}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {columns.map((col) => (
              <option key={col._id} value={col._id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        {/* Priority selector */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.priority")}</label>
          <PrioritySelector value={values.priority} onChange={(p) => setField("priority", p)} />
        </div>

        {/* Labels */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.labels")}</label>
          <LabelSelector
            boardId={boardId}
            cardId={card._id}
            currentLabels={card.labels || []}
            onOpenManager={
              userRole === "owner" || userRole === "admin"
                ? () => setShowLabelManager(true)
                : undefined
            }
          />
        </div>

        {/* Assignee selector */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.assignee")}</label>
          <select
            value={values.assigneeId || ""}
            onChange={(e) => setField("assigneeId", e.target.value ? (e.target.value as Id<"users">) : undefined)}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">{t("common.unassigned")}</option>
            {members.map(
              (member) =>
                member.user && (
                  <option key={member.userId} value={member.userId}>
                    {member.user.name} ({member.user.email})
                  </option>
                )
            )}
          </select>
        </div>

        {/* Time effort */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.time_effort_hours")}</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={values.effort ?? ""}
            onChange={(e) => setField("effort", e.target.value ? parseFloat(e.target.value) : undefined)}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder={t("card.effortPlaceholder")}
          />
        </div>

        {/* Description with rich text editor */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.description")}</label>
          <RichTextEditor
            content={values.content}
            onChange={(c) => setField("content", c)}
            placeholder={t("card.descPlaceholder")}
            onImageUpload={onImageUpload}
          />
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-sm text-dark-muted mb-2">{t("ui.attachments")}</label>
          <AttachmentList cardId={card._id} />
        </div>
      </div>

      <ModalFooter className="justify-between">
        <Button variant="danger" onClick={() => setShowDeleteConfirm(true)} loading={isDeleting}>
          {t("card.archive")}
        </Button>
        <div className="flex items-center gap-2">
          {isSaving && <span className="text-dark-muted text-sm">{t("ui.saving")}</span>}
          <Button variant="secondary" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      </ModalFooter>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title={t("card.archive")}
        message={t("card.archiveConfirm", { title: card.title })}
        confirmText={t("common.archive")}
        variant="danger"
        loading={isDeleting}
      />

      {showLabelManager && (
        <LabelManager
          boardId={boardId}
          onClose={() => setShowLabelManager(false)}
        />
      )}
    </Modal>
  );
}
