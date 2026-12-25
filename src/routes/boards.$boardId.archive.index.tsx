import { useT } from "@/i18n/LanguageContext";
import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useConvexUser } from "@/hooks/useConvexUser";
import { ArchivedCardList } from "@/components/kanban/ArchivedCardList";
import { NotificationBell } from "@/components/NotificationBell";
import { UserDropdown } from "@/components/UserDropdown";

export const Route = createFileRoute("/boards/$boardId/archive/")({
  component: ArchivePage,
});

function ArchivePage() {
  const { t } = useT();
  const { boardId } = Route.useParams();
  const { userEmail, isLoading: userLoading, session } = useConvexUser();

  const board = useQuery(
    api.boards.get,
    session ? { boardId: boardId as Id<"boards"> } : "skip"
  );

  const currentUser = useQuery(
    api.users.getByEmail,
    userEmail ? { email: userEmail } : "skip"
  );

  const userName = currentUser?.name ?? session?.user?.name;
  const userImage = currentUser?.image ?? session?.user?.image;
  const userId = currentUser?.id ?? session?.user?.id;

  const isLoading = board === undefined || userLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  if (!board) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-dark-muted mb-4">{t("ui.board_not_found")}</p>
        <Link to="/boards" className="btn-primary">
          {t("board.backToBoards")}
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col -mt-topbar">
      {/* Top bar */}
      <div className="h-topbar pt-safe flex items-center justify-between px-4 border-b border-dark-border bg-dark-bg sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            to="/boards/$boardId"
            params={{ boardId }}
            className="p-1.5 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-hover transition-colors"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">{board.name}</h1>
            <span className="text-dark-muted">/</span>
            <span className="text-lg text-dark-muted">{t("ui.archive")}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NotificationBell />
          <UserDropdown
            userName={userName}
            userEmail={userEmail}
            userImage={userImage ?? undefined}
            userId={userId}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-dark-text mb-2">{t("ui.archived_cards")}</h2>
            <p className="text-dark-muted">
              {t("archive.pageHint")}
            </p>
          </div>
          <ArchivedCardList boardId={boardId as Id<"boards">} />
        </div>
      </div>
    </div>
  );
}
