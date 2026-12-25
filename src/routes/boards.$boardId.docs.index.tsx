import { useT } from "@/i18n/LanguageContext";
import { translate, type Lang } from "@/i18n/translate";
import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useConvexUser } from "@/hooks/useConvexUser";
import { useQuery, useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useState } from "react";

export const Route = createFileRoute("/boards/$boardId/docs/")({
  component: DocumentsListPage,
});

function DocumentsListPage() {
  const { t, lang } = useT();
  const { boardId } = Route.useParams();
  const { isLoading, session } = useConvexUser();
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const documents = useQuery(
    api.documents.list,
    session ? { boardId: boardId as Id<"boards"> } : "skip"
  );

  const createDocument = useMutation(api.documents.create);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  const handleCreate = async () => {
    if (!newTitle.trim()) return;

    try {
      const docId = await createDocument({
        boardId: boardId as Id<"boards">,
        title: newTitle.trim(),
      });
      setNewTitle("");
      setIsCreating(false);
      // Navigate to the new document - use window.location for simplicity
      window.location.href = `/boards/${boardId}/docs/${docId}`;
    } catch (error) {
      console.error("Failed to create document:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            to="/boards/$boardId"
            params={{ boardId }}
            className="text-dark-muted hover:text-dark-text transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold">{t("ui.documents")}</h1>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 text-white rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t("docs.new")}
        </button>
      </div>

      {/* Create document modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-dark-surface border border-dark-border rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">{t("ui.create_new_document")}</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={t("docs.titlePlaceholder")}
              className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-accent mb-4"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
                if (e.key === "Escape") setIsCreating(false);
              }}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 text-dark-muted hover:text-dark-text transition-colors"
              >
                {t("common.cancel")}
              </button>
              <button
                onClick={handleCreate}
                disabled={!newTitle.trim()}
                className="px-4 py-2 bg-accent hover:bg-accent/80 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                {t("common.create")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Documents list */}
      {documents === undefined ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-16 h-16 mx-auto text-dark-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="text-lg font-medium text-dark-muted mb-2">{t("ui.no_documents_yet")}</h2>
          <p className="text-dark-muted text-sm mb-4">{t("ui.create_your_first_document_to_get_starte")}</p>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent/80 text-white rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t("docs.create")}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <Link
              key={doc._id}
              to="/boards/$boardId/docs/$docId"
              params={{ boardId, docId: doc._id }}
              className="block p-4 bg-dark-surface border border-dark-border rounded-lg hover:border-accent/50 transition-colors group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 flex items-center justify-center bg-dark-bg rounded-lg text-accent group-hover:bg-accent/10 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate group-hover:text-accent transition-colors">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-dark-muted mt-1">
                    {t("common.updated")} {formatDate(doc.updatedAt, lang)}
                  </p>
                  {doc.creator && (
                    <p className="text-xs text-dark-muted mt-0.5">
                      {t("ui.by")} {doc.creator.name}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDate(timestamp: number, lang: Lang): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return translate(lang, "time.justNow");
      return translate(lang, "time.minutesAgo", { count: diffMins });
    }
    return translate(lang, "time.hoursAgo", { count: diffHours });
  }
  if (diffDays === 1) return translate(lang, "time.yesterday");
  if (diffDays < 7) return translate(lang, "time.daysAgo", { count: diffDays });

  return date.toLocaleDateString(lang);
}
