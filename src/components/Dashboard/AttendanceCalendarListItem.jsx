import React from "react";
import { format } from "date-fns";
import { cn } from "../../utils/utils";

const statusStyles = {
  PRESENT: "bg-success/10 border-success/20 text-success hover:bg-success/20",
  ABSENT:
    "bg-destructive/10 border-destructive/20 text-destructive hover:bg-destructive/20",
  HALF_DAY: "bg-warning/10 border-warning/20 text-warning hover:bg-warning/20",
  WEEKLY_OFF:
    "bg-weekly-off/10 border-weekly-off/20 text-weekly-off hover:bg-weekly-off/20",
  HOLIDAY: "bg-holiday/10 border-holiday/20 text-holiday hover:bg-holiday/20",
  LEAVE: "bg-leave/10 border-leave/20 text-leave hover:bg-leave/20",
  default: "bg-card border-border text-foreground",
};

const AttendanceCalendarListItem = ({ date, attendance, onClick, today }) => {
  const status = attendance?.status || "default";
  const isClickable = Boolean(attendance);

  return (
    <button
      type="button"
      disabled={!isClickable}
      onClick={() => isClickable && onClick(attendance)}
      className={cn(
        "w-full rounded-xl border px-3.5 py-3 transition-all duration-200 flex items-center justify-between gap-3 text-left",
        statusStyles[status],
        isClickable ? "cursor-pointer" : "cursor-default",
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-xs font-medium text-muted-foreground w-8 shrink-0">
          {format(date, "EEE")}
        </span>

        <span
          className={cn(
            "text-sm font-semibold text-foreground shrink-0",
            today && "font-bold",
          )}
        >
          {format(date, "d MMM")}
        </span>

        {today && (
          <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-primary/15 text-primary shrink-0">
            Today
          </span>
        )}
      </div>

      {attendance ? (
        <span className="text-xs font-semibold truncate">
          {attendance.dayLabel}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      )}
    </button>
  );
};

export default AttendanceCalendarListItem;
