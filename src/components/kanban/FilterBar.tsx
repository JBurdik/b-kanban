import { useT } from "@/i18n/LanguageContext";
import type { Key } from "@/i18n/translate";
import clsx from "clsx";

export type FilterOption = "all" | "my-tasks" | "unassigned";

interface FilterBarProps {
  currentFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
  taskCounts?: {
    all: number;
    myTasks: number;
    unassigned: number;
  };
}

const filters: { value: FilterOption; label: Key }[] = [
  { value: "all", label: "filter.all" as const },
  { value: "my-tasks", label: "boards.myTasks" as const },
  { value: "unassigned", label: "common.unassigned" as const },
];

export function FilterBar({
  currentFilter,
  onFilterChange,
  taskCounts,
}: FilterBarProps) {
  const { t } = useT();
  return (
    <div className="flex items-center gap-2">
      {filters.map((filter) => {
        const count =
          taskCounts &&
          (filter.value === "all"
            ? taskCounts.all
            : filter.value === "my-tasks"
              ? taskCounts.myTasks
              : taskCounts.unassigned);

        return (
          <button
            key={filter.value}
            onClick={() => onFilterChange(filter.value)}
            className={clsx(
              "px-3 py-1.5 text-sm rounded-lg border transition-all flex items-center gap-2",
              currentFilter === filter.value
                ? "bg-accent border-accent text-white shadow-sm"
                : "border-dark-border text-dark-muted hover:text-dark-text hover:bg-dark-hover"
            )}
          >
            {t(filter.label)}
            {count !== undefined && count > 0 && (
              <span
                className={clsx(
                  "text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center",
                  currentFilter === filter.value
                    ? "bg-white/20"
                    : "bg-dark-bg"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
