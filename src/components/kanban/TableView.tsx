import { useT } from "@/i18n/LanguageContext";
import { useMemo } from "react";
import type { Id } from "convex/_generated/dataModel";
import type { Card, Column, BoardMember, BoardRole } from "@/lib/types";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Avatar } from "@/components/Avatar";
import type { FilterOption } from "./FilterBar";

interface ColumnWithCards extends Column {
  cards: Card[];
}

interface Board {
  _id: Id<"boards">;
  name: string;
  columns: ColumnWithCards[];
  members?: BoardMember[];
  userRole?: BoardRole;
}

interface Props {
  board: Board;
  filter?: FilterOption;
  searchQuery?: string;
  currentUserId?: string;
  versionFilter?: Id<"versions"> | null;
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
}

// Helper to strip HTML tags from TipTap content
function stripHtml(html: string | undefined): string {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

interface TableCard extends Card {
  columnName: string;
}

export function TableView({
  board,
  filter = "all",
  searchQuery = "",
  currentUserId,
  versionFilter,
  onCardClick,
  onCardDoubleClick,
}: Props) {
  const { t } = useT();
  // Flatten all cards with their column info and apply filter
  const cards = useMemo(() => {
    const allCards: TableCard[] = [];
    const searchLower = searchQuery.toLowerCase().trim();

    board.columns.forEach((column) => {
      column.cards.forEach((card) => {
        // Apply assignee filter
        if (filter === "my-tasks" && card.assignee?.id !== currentUserId) {
          return;
        }
        if (filter === "unassigned" && card.assignee) {
          return;
        }

        // Apply version filter
        if (versionFilter && card.versionId !== versionFilter) {
          return;
        }

        // Apply search filter
        if (searchLower) {
          const titleMatch = card.title.toLowerCase().includes(searchLower);
          const slugMatch = card.slug.toLowerCase().includes(searchLower);
          const contentMatch = stripHtml(card.content).toLowerCase().includes(searchLower);
          if (!titleMatch && !slugMatch && !contentMatch) {
            return;
          }
        }

        allCards.push({
          ...card,
          columnName: column.name,
        });
      });
    });

    return allCards;
  }, [board.columns, filter, searchQuery, currentUserId, versionFilter]);

  // Sort by column position, then card position
  const sortedCards = useMemo(() => {
    return [...cards].sort((a, b) => {
      const colA = board.columns.findIndex((c) => c.name === a.columnName);
      const colB = board.columns.findIndex((c) => c.name === b.columnName);
      if (colA !== colB) return colA - colB;
      return a.position - b.position;
    });
  }, [cards, board.columns]);

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="bg-dark-surface rounded-lg border border-dark-border overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead>
            <tr className="border-b border-dark-border bg-dark-bg/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide w-16">
                ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide">
                {t("table.title")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide w-32">
                {t("status.title")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide w-28">
                {t("priority.label")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide w-48">
                {t("assignee.title")}
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-muted uppercase tracking-wide w-24">
                {t("card.effort")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border">
            {sortedCards.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-dark-muted">
                  {t("table.empty")}
                </td>
              </tr>
            ) : (
              sortedCards.map((card) => (
                <tr
                  key={card._id}
                  onClick={() => onCardClick?.(card)}
                  onDoubleClick={() => onCardDoubleClick?.(card)}
                  className="hover:bg-dark-hover cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono text-dark-muted">
                      {card.slug}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-dark-text font-medium">
                      {card.title}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-accent" />
                      <span className="text-sm text-dark-text">
                        {card.columnName}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={card.priority} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    {card.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar
                          name={card.assignee.name}
                          id={card.assignee.id}
                          imageUrl={card.assignee.image}
                          size="sm"
                        />
                        <span className="text-sm text-dark-text truncate">
                          {card.assignee.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-dark-muted">{t("ui.unassigned")}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {card.effort ? (
                      <span className="text-sm text-dark-text">
                        {card.effort}h
                      </span>
                    ) : (
                      <span className="text-sm text-dark-muted">-</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary footer */}
      <div className="mt-4 flex items-center justify-between text-sm text-dark-muted">
        <span>{t("common.tasks", { count: sortedCards.length })}</span>
        <span>
          {t("ui.total_effort")}{" "}
          {sortedCards.reduce((acc, card) => acc + (card.effort || 0), 0)}h
        </span>
      </div>
    </div>
  );
}
