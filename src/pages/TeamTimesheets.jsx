import React, { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Users,
  CheckCircle2,
  FileText,
  AlertCircle,
  Eye,
  RefreshCw,
  Loader2,
} from "lucide-react";

import { Button } from "../components/Button";
import api from "../api/axios";
import TeamMemberTimesheetModal from "../components/modules/TeamMemberTimesheetModal";

const formatHours = (minutes = 0) =>
  `${(Number(minutes || 0) / 60).toFixed(2)} hrs`;

const getEmployeeName = (employee) =>
  [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") ||
  "Employee";

const STATUS_META = {
  SUBMITTED: {
    label: "Submitted",
    badgeClass: "bg-success/10 text-success",
  },
  DRAFT: {
    label: "Draft",
    badgeClass: "bg-warning/10 text-warning",
  },
  DEFAULT: {
    label: "Not Started",
    badgeClass: "bg-muted text-muted-foreground",
  },
};

const getStatusMeta = (status) => STATUS_META[status] || STATUS_META.DEFAULT;

const isCurrentOrFutureMonth = (
  targetMonth,
  targetYear,
  reference = new Date(),
) => {
  const currentMonth = reference.getMonth() + 1;
  const currentYear = reference.getFullYear();
  return (
    targetYear > currentYear ||
    (targetYear === currentYear && targetMonth >= currentMonth)
  );
};

const TeamTimesheets = () => {
  const [viewDate, setViewDate] = useState(() => new Date());
  const [teamData, setTeamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const month = viewDate.getMonth() + 1;
  const year = viewDate.getFullYear();

  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(viewDate);

  const isAtCurrentMonth = isCurrentOrFutureMonth(month, year);

  const fetchTeamTimesheets = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await api.get("/timesheet/team", {
          params: { month, year },
        });

        setTeamData(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch team timesheets.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [month, year],
  );

  useEffect(() => {
    fetchTeamTimesheets();
  }, [fetchTeamTimesheets]);

  const changeMonth = (direction) => {
    setViewDate((current) => {
      const next = new Date(
        current.getFullYear(),
        current.getMonth() + direction,
        1,
      );
      if (
        isCurrentOrFutureMonth(next.getMonth() + 1, next.getFullYear()) &&
        direction > 0
      ) {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
      }
      return next;
    });
  };

  const openEmployeeDetails = (item) => {
    setSelectedRecord({
      employee: item.employee,
      status: item.status,
      totalMinutes: item.totalMinutes,
    });
    setShowDetails(true);
  };

  const summary = teamData?.summary || {
    totalEmployees: 0,
    submitted: 0,
    draft: 0,
    notStarted: 0,
  };

  const employees = teamData?.employees || [];

  const summaryCards = [
    {
      title: "Total Employees",
      value: summary.totalEmployees,
      icon: Users,
      iconClass: "text-primary bg-primary/10",
    },
    {
      title: "Submitted",
      value: summary.submitted,
      icon: CheckCircle2,
      iconClass: "text-success bg-success/10",
    },
    {
      title: "Draft",
      value: summary.draft,
      icon: FileText,
      iconClass: "text-warning bg-warning/10",
    },
    {
      title: "Not Started",
      value: summary.notStarted,
      icon: AlertCircle,
      iconClass: "text-muted-foreground bg-muted",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Team Timesheets
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor your team&apos;s monthly timesheet activity.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchTeamTimesheets(true)}
          isLoading={refreshing}
          disabled={loading}
          leftIcon={<RefreshCw className="h-4 w-4" />}
          className="w-fit"
        >
          Refresh
        </Button>
      </div>

      {/* Month Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <CalendarDays className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Selected Month</p>
            <p className="font-semibold text-foreground">{monthLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => changeMonth(-1)}
            disabled={loading || refreshing}
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            aria-label="Previous month"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewDate(new Date())}
            disabled={loading || refreshing || isAtCurrentMonth}
          >
            Current Month
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => changeMonth(1)}
            disabled={loading || refreshing || isAtCurrentMonth}
            rightIcon={<ChevronRight className="h-4 w-4" />}
            aria-label="Next month"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-semibold text-foreground">
                {loading ? "—" : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Employee Timesheets Table / Mobile List */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 border-b border-border">
          <div>
            <h2 className="font-semibold text-foreground">
              Employee Timesheets
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {employees.length} employees reporting to you
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Loading team timesheets
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3 px-4 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchTeamTimesheets()}
              leftIcon={<RefreshCw className="h-4 w-4" />}
            >
              Try Again
            </Button>
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Users className="h-9 w-9 text-muted-foreground mb-3" />
            <h3 className="font-medium text-foreground">
              No team members found
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              There are no active employees reporting to you.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-left">
                    <th className="px-5 py-3 font-medium text-muted-foreground">
                      Employee
                    </th>
                    <th className="px-5 py-3 font-medium text-muted-foreground">
                      Department
                    </th>
                    <th className="px-5 py-3 font-medium text-muted-foreground">
                      Logged Hours
                    </th>
                    <th className="px-5 py-3 font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((item) => {
                    const employee = item.employee;
                    const name = getEmployeeName(employee);
                    const statusMeta = getStatusMeta(item.status);

                    return (
                      <tr
                        key={employee._id}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                {name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {employee.employeeCode || employee.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-muted-foreground">
                          {employee.department?.name || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-foreground">
                            <Clock3 className="h-4 w-4 text-muted-foreground" />
                            {formatHours(item.totalMinutes)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEmployeeDetails(item)}
                            leftIcon={<Eye className="h-4 w-4" />}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-border">
              {employees.map((item) => {
                const employee = item.employee;
                const name = getEmployeeName(employee);
                const statusMeta = getStatusMeta(item.status);

                return (
                  <div key={employee._id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {employee.employeeCode || employee.email || "—"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Logged Hours
                        </p>
                        <p className="text-sm font-semibold text-foreground mt-1">
                          {formatHours(item.totalMinutes)}
                        </p>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEmployeeDetails(item)}
                        leftIcon={<Eye className="h-4 w-4" />}
                      >
                        View
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <TeamMemberTimesheetModal
        open={showDetails}
        onOpenChange={setShowDetails}
        employee={selectedRecord?.employee || null}
        initialStatus={selectedRecord?.status}
        initialTotalMinutes={selectedRecord?.totalMinutes}
        month={month}
        year={year}
      />
    </div>
  );
};

export default TeamTimesheets;
