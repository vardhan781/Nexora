import React from "react";
import {
  BarChart3,
  CheckCircle2,
  CircleUserRound,
  Globe2,
  TrendingUp,
  UserRound,
  XCircle,
} from "lucide-react";

export const LeadStats = ({ stats, loading = false }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-xl border border-border bg-card"
          />
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const getStatusColor = (code) => {
    switch (code) {
      case "NEW":
        return "bg-primary/10 text-primary";
      case "CONTACTED":
        return "bg-warning/10 text-warning";
      case "QUALIFIED":
        return "bg-success/10 text-success";
      case "CONVERTED":
        return "bg-success/10 text-success";
      case "LOST":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Leads */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Leads</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {stats.totalLeads ?? 0}
              </p>
            </div>

            <div className="rounded-lg bg-primary/10 p-3">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>

        {/* Converted */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Converted Leads</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {stats.convertedLeads ?? 0}
              </p>
            </div>

            <div className="rounded-lg bg-success/10 p-3">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
          </div>
        </div>

        {/* Lost */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Lost Leads</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {stats.lostLeads ?? 0}
              </p>
            </div>

            <div className="rounded-lg bg-destructive/10 p-3">
              <XCircle className="h-5 w-5 text-destructive" />
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Leads By Status */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>

            <div>
              <h3 className="font-semibold text-foreground">Leads by Status</h3>

              <p className="text-xs text-muted-foreground">
                Current distribution of active leads
              </p>
            </div>
          </div>

          {stats.statusStats?.length > 0 ? (
            <div className="space-y-4">
              {stats.statusStats.map((item) => {
                const name = item._id?.name || "Unknown";
                const code = item._id?.code;
                const count = item.count || 0;

                const percentage =
                  stats.totalLeads > 0
                    ? Math.round((count / stats.totalLeads) * 100)
                    : 0;

                return (
                  <div key={code || name}>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md px-2.5 py-1 text-xs font-medium ${getStatusColor(
                            code,
                          )}`}
                        >
                          {name}
                        </span>
                      </div>

                      <span className="text-sm font-semibold text-foreground">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <p className="mt-1 text-right text-xs text-muted-foreground">
                      {percentage}%
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyBreakdown text="No status data available" />
          )}
        </div>

        {/* Leads By Source */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Globe2 className="h-5 w-5 text-primary" />
            </div>

            <div>
              <h3 className="font-semibold text-foreground">Leads by Source</h3>

              <p className="text-xs text-muted-foreground">
                Where your leads are coming from
              </p>
            </div>
          </div>

          {stats.sourceStats?.length > 0 ? (
            <div className="space-y-4">
              {stats.sourceStats.map((item) => {
                const name = item._id?.name || "Unknown";
                const code = item._id?.code;
                const count = item.count || 0;

                const percentage =
                  stats.totalLeads > 0
                    ? Math.round((count / stats.totalLeads) * 100)
                    : 0;

                return (
                  <div key={code || name}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">
                        {name}
                      </span>

                      <span className="text-sm font-semibold text-foreground">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <p className="mt-1 text-right text-xs text-muted-foreground">
                      {percentage}%
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyBreakdown text="No source data available" />
          )}
        </div>
      </div>

      {/* Leads By Employee */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <CircleUserRound className="h-5 w-5 text-primary" />
          </div>

          <div>
            <h3 className="font-semibold text-foreground">Leads by Employee</h3>

            <p className="text-xs text-muted-foreground">
              Distribution of leads across assigned employees
            </p>
          </div>
        </div>

        {stats.assignedStats?.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {stats.assignedStats.map((employee) => (
              <div
                key={employee._id}
                className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    <UserRound className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {employee.firstName || ""} {employee.lastName || ""}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {employee.employeeCode || "No employee code"}
                    </p>
                  </div>
                </div>

                <div className="ml-3 flex-shrink-0 text-right">
                  <p className="text-lg font-bold text-foreground">
                    {employee.count ?? 0}
                  </p>

                  <p className="text-xs text-muted-foreground">Leads</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyBreakdown text="No employee assignment data available" />
        )}
      </div>
    </div>
  );
};

const EmptyBreakdown = ({ text }) => {
  return (
    <div className="rounded-xl border border-dashed border-border py-10 text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
};
