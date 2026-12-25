import { useT } from "@/i18n/LanguageContext";
import { useState } from "react";
import type { Id } from "convex/_generated/dataModel";
import { RichTextEditor } from "@/components/RichTextEditor";
import type { CanvasSearchResult } from "@/components/editor/CanvasPickerPopover";
import { AttachmentList } from "./AttachmentList";
import { CommentList } from "./CommentList";
import { HistoryList } from "./HistoryList";
import { useEditorImageUpload } from "@/hooks/useEditorImageUpload";

interface MentionUser {
  id: Id<"users">;
  name: string;
  email: string;
  image?: string;
}

interface Props {
  cardId: Id<"cards">;
  boardId: Id<"boards">;
  title: string;
  content: string;
  canEdit: boolean;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onMentionSearch: (query: string) => Promise<MentionUser[]>;
  onCanvasSearch?: (query: string) => Promise<CanvasSearchResult[]>;
  onBlur?: () => void;
  onRequestEdit?: () => void;
}

export function CardContent({
  cardId,
  boardId,
  title,
  content,
  canEdit,
  onTitleChange,
  onContentChange,
  onMentionSearch,
  onCanvasSearch,
  onBlur,
  onRequestEdit,
}: Props) {
  const { t } = useT();
  const { onImageUpload } = useEditorImageUpload();
  const [activeTab, setActiveTab] = useState<"comments" | "history">("comments");

  return (
    <div className="flex-1 overflow-y-auto p-6">
      {/* Title */}
      <div className="mb-6">
        {canEdit ? (
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="bg-transparent text-2xl font-heading font-bold focus:outline-none focus:ring-2 focus:ring-accent rounded px-2 -mx-2 w-full"
            placeholder={t("card.titlePlaceholder")}
          />
        ) : (
          <h1
            className={onRequestEdit ? "text-2xl font-heading font-bold cursor-pointer" : "text-2xl font-heading font-bold"}
            onDoubleClick={onRequestEdit}
            title={onRequestEdit ? t("card.dblEdit") : undefined}
          >
            {title}
          </h1>
        )}
      </div>

      {/* Description */}
      <div className="mb-8">
        <SectionHeader>{t("card.description")}</SectionHeader>
        {canEdit ? (
          <RichTextEditor
            content={content}
            onChange={onContentChange}
            onMentionSearch={onMentionSearch}
            onCanvasSearch={onCanvasSearch}
            onImageUpload={onImageUpload}
            onBlur={onBlur}
            placeholder={t("card.descPlaceholder")}
          />
        ) : (
          <div
            onDoubleClick={onRequestEdit}
            title={onRequestEdit ? t("card.dblEdit") : undefined}
            className={onRequestEdit ? "cursor-pointer hover:bg-dark-hover/30 rounded-lg -m-2 p-2 transition-colors" : undefined}
          >
            {content ? (
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : (
              <p className="text-dark-muted text-sm italic">
                {t(onRequestEdit ? "card.dblAddDesc" : "card.noDesc")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Attachments */}
      <div className="mb-8">
        <SectionHeader>{t("card.attachments")}</SectionHeader>
        <AttachmentList cardId={cardId} readOnly={!canEdit} />
      </div>

      <div className="border-t-2 border-dark-border mb-6" />

      {/* Comments / History tabs */}
      <div>
        <div className="flex items-center gap-1 border-b border-dark-border mb-4">
          <TabButton active={activeTab === "comments"} onClick={() => setActiveTab("comments")}>
            {t("card.comments")}
          </TabButton>
          <TabButton active={activeTab === "history"} onClick={() => setActiveTab("history")}>
            {t("card.history")}
          </TabButton>
        </div>
        {activeTab === "comments" ? (
          <CommentList cardId={cardId} boardId={boardId} readOnly={!canEdit} />
        ) : (
          <HistoryList cardId={cardId} />
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "px-3 py-2 text-sm font-medium -mb-px border-b-2 transition-colors " +
        (active
          ? "border-accent text-dark-text"
          : "border-transparent text-dark-muted hover:text-dark-text")
      }
    >
      {children}
    </button>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[11px] font-semibold text-dark-muted uppercase tracking-wider mb-3">
      {children}
    </h2>
  );
}
