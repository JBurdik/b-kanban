import type { Key, Vars } from "@/i18n/translate";
import { useT } from "@/i18n/LanguageContext";
import { formatTimeAgo } from "@/utils/formatting";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Avatar } from "@/components/Avatar";

interface Props {
  cardId: Id<"cards">;
}

type Event = {
  _id: string;
  action: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  createdAt: number;
  user: { name: string | null; email: string | null; image: string | null } | null;
};

// Human-readable phrase for an activity row (verb + detail).
function describe(e: Event, t: (key: Key, vars?: Vars) => string): React.ReactNode {
  const q = (s?: string) => (s ? <span className="font-medium text-dark-text">{s}</span> : null);

  switch (e.action) {
    case "created":
      return <>{t("history.created")}</>;
    case "archived":
      return <>{t("history.archived")}</>;
    case "restored":
      return <>{t("history.restored")}</>;
    case "moved":
      return (
        <>
          {t("history.movedFrom")} {q(e.oldValue) ?? "?"} {t("history.to")} {q(e.newValue) ?? "?"}
        </>
      );
    case "label_added":
      return <>{t("history.labelAdded")} {q(e.newValue)}</>;
    case "label_removed":
      return <>{t("history.labelRemoved")} {q(e.oldValue)}</>;
    case "field": {
      const f = e.field;
      if (f === "description") return <>{t("history.description")}</>;
      if (f === "title")
        return (
          <>
            {t("history.renamed")} {q(e.newValue)}
          </>
        );
      const label =
        f === "dueDate" ? t("history.field.dueDate") : f === "assignee" ? t("history.field.assignee") : f ?? t("history.field.other");
      return (
        <>
          {t("history.changed")} {label} {t("history.from")} {q(e.oldValue) ?? t("history.none")} {t("history.changedTo")} {q(e.newValue) ?? t("history.none")}
        </>
      );
    }
    default:
      return <>{e.action}</>;
  }
}

export function HistoryList({ cardId }: Props) {
  const { t, lang } = useT();
  const events = useQuery(api.cardActivity.list, { cardId }) as Event[] | undefined;

  if (events === undefined) {
    return <p className="text-dark-muted text-sm">{t("history.loading")}</p>;
  }

  if (events.length === 0) {
    return <p className="text-dark-muted text-sm italic">{t("history.empty")}</p>;
  }

  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const name = e.user?.name || e.user?.email || t("common.someone");
        return (
          <li key={e._id} className="flex items-start gap-3 text-sm">
            <Avatar
              name={name}
              imageUrl={e.user?.image ?? undefined}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <p className="text-dark-muted">
                <span className="font-medium text-dark-text">{name}{t("history.nameSuffix")}</span> {describe(e, t)}
              </p>
              <p className="text-xs text-dark-muted/70">{formatTimeAgo(e.createdAt, lang)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
