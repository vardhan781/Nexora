import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  ClipboardList,
  UserRound,
  CheckCircle2,
  AlertCircle,
  FileText,
  Loader2,
} from "lucide-react";
import { Modal } from "../Modal";
import { Button } from "../Button";
import { StatusBadge } from "../StatusBadge";
import api from "../../api/axios";

const formatHours = (minutes = 0) => {
  const hours = Number(minutes || 0) / 60;
  return `${hours.toFixed(2)} hrs`;
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
};

const getDateKey = (date) => {
  if (!date) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(date));

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatTime = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
};

const getStatusVariant = (status) => {
  switch (status) {
    case "SUBMITTED":
      return "success";
    case "DRAFT":
      return "warning";
    default:
      return "default";
  }
};

const TeamMemberTimesheetModal = ({
  open,
  onOpenChange,
  employee,
  month,
  year,
}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !employee?._id) return;

    const fetchTimesheet = async () => {
      try {
        setLoading(true);
        setError("");
        setData(null);

        const response = await api.get(`/timesheet/team/${employee._id}`, {
          params: { month, year },
        });

        setData(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch employee timesheet.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTimesheet();
  }, [open, employee?._id, month, year]);

  const attendanceMap = useMemo(() => {
    const map = {};

    (data?.attendance || []).forEach((record) => {
      map[getDateKey(record.attendanceDate)] = record;
    });

    return map;
  }, [data?.attendance]);

  const entriesByDate = useMemo(() => {
    const map = {};

    (data?.entries || []).forEach((entry) => {
      const key = getDateKey(entry.date);

      if (!map[key]) {
        map[key] = [];
      }

      map[key].push(entry);
    });

    return map;
  }, [data?.entries]);

  const dailyRecords = useMemo(() => {
    const keys = new Set([
      ...Object.keys(attendanceMap),
      ...Object.keys(entriesByDate),
    ]);

    return Array.from(keys)
      .sort()
      .map((dateKey) => {
        const attendance = attendanceMap[dateKey];
        const entries = entriesByDate[dateKey] || [];

        const totalMinutes = entries.reduce(
          (total, entry) => total + Number(entry.durationMinutes || 0),
          0,
        );

        return {
          dateKey,
          attendance,
          entries,
          totalMinutes,
        };
      });
  }, [attendanceMap, entriesByDate]);

  const employeeName = [
    data?.employee?.firstName || employee?.firstName,
    data?.employee?.lastName || employee?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const status = data?.summary?.status || "NOT_STARTED";

  const formatStatusLabel = (status) => {
    switch (status) {
      case "SUBMITTED":
        return "Submitted";
      case "DRAFT":
        return "Draft";
      case "NOT_STARTED":
        return "Not Started";
      default:
        return status
          ? status
              .toLowerCase()
              .replaceAll("_", " ")
              .replace(/\b\w/g, (char) => char.toUpperCase())
          : "Draft";
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Employee Timesheet"
      size="3xl"
      showFooter={false}
      contentClassName="space-y-5"
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading employee timesheet
          </p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive text-center">{error}</p>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      ) : data ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center">
                <UserRound className="h-5 w-5 text-primary" />
              </div>

              <div>
                <h3 className="font-semibold text-foreground">
                  {employeeName || "Employee"}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {data.employee?.employeeCode || ""}
                  {data.employee?.email ? ` • ${data.employee.email}` : ""}
                </p>
              </div>
            </div>

            <StatusBadge
              text={formatStatusLabel(status)}
              variant={getStatusVariant(status)}
              size="sm"
              className="w-fit"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Clock3 className="h-4 w-4" />
                <span className="text-xs">Logged Hours</span>
              </div>

              <p className="text-xl font-semibold text-foreground">
                {formatHours(data.summary?.totalMinutes)}
              </p>
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <ClipboardList className="h-4 w-4" />
                <span className="text-xs">Total Entries</span>
              </div>

              <p className="text-xl font-semibold text-foreground">
                {data.summary?.totalEntries || 0}
              </p>
            </div>

            <div className="rounded-lg border border-border p-3 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <CalendarDays className="h-4 w-4" />
                <span className="text-xs">Month</span>
              </div>

              <p className="text-xl font-semibold text-foreground">
                {new Intl.DateTimeFormat("en-IN", {
                  month: "short",
                  year: "numeric",
                }).format(new Date(year, month - 1, 1))}
              </p>
            </div>
          </div>

          {status === "NOT_STARTED" ? (
            <div className="rounded-lg border border-dashed border-border flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-9 w-9 text-muted-foreground mb-3" />
              <h4 className="font-medium text-foreground">
                Timesheet not started
              </h4>
              <p className="text-sm text-muted-foreground mt-1">
                This employee has not created a timesheet for this month.
              </p>
            </div>
          ) : (
            <>
              {data.summary?.submittedAt && (
                <div className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  Submitted on {formatDate(data.summary.submittedAt)}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-foreground">
                    Daily Activity
                  </h4>

                  <span className="text-xs text-muted-foreground">
                    {dailyRecords.length} recorded dates
                  </span>
                </div>

                {dailyRecords.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No attendance or task entries found.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dailyRecords.map((record) => {
                      const attendanceStatus =
                        record.attendance?.attendanceStatus?.name ||
                        "No Attendance";

                      return (
                        <div
                          key={record.dateKey}
                          className="rounded-lg border border-border overflow-hidden"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-muted/40 px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {formatDate(`${record.dateKey}T00:00:00+05:30`)}
                              </p>

                              <p className="text-xs text-muted-foreground mt-1">
                                {attendanceStatus}
                                {record.attendance?.checkInTime &&
                                  ` • In: ${formatTime(record.attendance.checkInTime)}`}
                                {record.attendance?.checkOutTime &&
                                  ` • Out: ${formatTime(record.attendance.checkOutTime)}`}
                              </p>
                            </div>

                            <div className="text-sm font-semibold text-foreground">
                              {formatHours(record.totalMinutes)}
                            </div>
                          </div>

                          {record.entries.length > 0 ? (
                            <div className="divide-y divide-border">
                              {record.entries.map((entry) => (
                                <div
                                  key={entry._id}
                                  className="px-4 py-3 space-y-1"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                    <p className="text-sm font-medium text-foreground">
                                      {entry.task?.title || "Task unavailable"}
                                    </p>

                                    <span className="text-xs font-medium text-primary">
                                      {formatHours(entry.durationMinutes)}
                                    </span>
                                  </div>

                                  {entry.task?.taskCode && (
                                    <p className="text-xs text-muted-foreground">
                                      {entry.task.taskCode}
                                    </p>
                                  )}

                                  {entry.description && (
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                      {entry.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="px-4 py-3 text-xs text-muted-foreground">
                              No task entries logged for this date.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      ) : null}
    </Modal>
  );
};

export default TeamMemberTimesheetModal;
