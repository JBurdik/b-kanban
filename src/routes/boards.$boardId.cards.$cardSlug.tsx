import { useT } from "@/i18n/LanguageContext";
import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { useConvexUser } from "@/hooks/useConvexUser";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { CardDetailPage } from "@/components/kanban/CardDetailPage";

export const Route = createFileRoute("/boards/$boardId/cards/$cardSlug")({
  component: CardDetailRoute,
});

function CardDetailRoute() {
  const { t } = useT();
  const { boardId, cardSlug } = Route.useParams();
  const { isLoading: userLoading, session } = useConvexUser();

  // Get board data for context
  const board = useQuery(
    api.boards.get,
    session ? { boardId: boardId as Id<"boards"> } : "skip"
  );

  // Get card by slug
  const card = useQuery(api.cards.getBySlug, {
    slug: cardSlug,
    boardId: boardId as Id<"boards">,
  });

  const isLoading = board === undefined || card === undefined;

  if (userLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  if (!board) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)]">
        <p className="text-dark-muted mb-4">{t("ui.board_not_found")}</p>
        <Link to="/boards" className="btn-primary">
          {t("board.backToBoards")}
        </Link>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-3.5rem)]">
        <p className="text-dark-muted mb-4">{t("ui.card_not_found")}</p>
        <Link
          to="/boards/$boardId"
          params={{ boardId }}
          className="btn-primary"
        >
          {t("board.back")}
        </Link>
      </div>
    );
  }

  return (
    <CardDetailPage
      key={card._id}
      card={card}
      board={board}
    />
  );
}
