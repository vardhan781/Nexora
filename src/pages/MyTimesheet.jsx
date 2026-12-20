import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import api from "../api/axios";
import { Button } from "../components/Button";
import { Modal } from "../components/Modal";
import { Input } from "../components/Input";
import { AlertDialog } from "../components/AlertDialog";
import Loader from "../components/Loader";
import { StatusBadge } from "../components/StatusBadge";

const APP_TIMEZONE = "Asia/Kolkata";
const ALLOWED_TIMESHEET_STATUSES = ["PRESENT", "HALF_DAY", "W_F_H", "LATE"];

const getDateKey = (date) => {
  if (!date) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(date));
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${v.year}-${v.month}-${v.day}`;
};

const dateFromKey = (dateKey) => new Date(`${dateKey}T00:00:00+05:30`);

const addDays = (dateKey, days) => {
  const d = new Date(`${dateKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const getWeekStart = (dateKey) => {
  const d = new Date(`${dateKey}T12:00:00Z`);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
};

const formatDate = (dateKey, options = {}) => {
  if (!dateKey) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...options,
  }).format(dateFromKey(dateKey));
};

const getMonthLabel = (dateKey) =>
  new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(dateFromKey(dateKey));

const minutesToDecimal = (minutes = 0) =>
  Number((Number(minutes || 0) / 60).toFixed(2));

const formatDecimalHrs = (minutes = 0) => minutesToDecimal(minutes).toFixed(2);

const toInputHours = (minutes = 0) => {
  if (!minutes) return "";
  const dec = minutesToDecimal(minutes);
  return Number.isInteger(dec) ? String(dec) : String(dec);
};

const decimalToMinutes = (rawValue) => {
  if (rawValue === "" || rawValue === null || rawValue === undefined) {
    return 0;
  }
  const num = Number(rawValue);
  if (Number.isNaN(num) || num < 0) return null;
  return Math.round(num * 60);
};

const canAddEntryOnDate = (task, dateKey, todayKey) => {
  if (!task || !dateKey || dateKey > todayKey) return false;

  const statusCode = (task?.taskStatus?.code || "").toUpperCase();
  if (statusCode && statusCode !== "IN_PROGRESS") return false;

  if (task.startDate) {
    const startKey = getDateKey(task.startDate);
    if (startKey && dateKey < startKey) return false;
  }

  if (task.dueDate) {
    const dueKey = getDateKey(task.dueDate);
    if (dueKey && dateKey > dueKey) return false;
  }

  return true;
};

const MyTimesheet = () => {
  const todayKey = getDateKey(new Date());

  const [viewDate, setViewDate] = useState(todayKey);
  const [timesheet, setTimesheet] = useState(null);
  const [entries, setEntries] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [hoursMap, setHoursMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [savingKey, setSavingKey] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reload, setReload] = useState(0);
  const [mismatches, setMismatches] = useState([]);

  const [modalState, setModalState] = useState({
    open: false,
    dateKey: "",
    task: null,
    hours: "",
    description: "",
  });

  const [submitAlertOpen, setSubmitAlertOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const month = Number(viewDate.slice(5, 7));
  const year = Number(viewDate.slice(0, 4));

  const isDraft = timesheet?.status === "DRAFT";
  const isSubmitted = timesheet?.status === "SUBMITTED";
  const isPastMonth =
    `${year}-${String(month).padStart(2, "0")}` < todayKey.slice(0, 7);

  const weekDates = useMemo(() => {
    const start = getWeekStart(viewDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [viewDate]);

  const weekStartKey = weekDates[0];
  const weekEndKey = weekDates[6];

  useEffect(() => {
    const fetchTimesheet = async () => {
      try {
        setLoading(true);
        setMismatches([]);

        const res = await api.get("/timesheet/my-timesheet", {
          params: { month, year },
        });

        const tsData = res.data.data;
        setTimesheet(tsData.timesheet);
        setEntries(tsData.entries || []);
        setAttendance(tsData.attendance || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load timesheet");
      } finally {
        setLoading(false);
      }
    };

    fetchTimesheet();
  }, [month, year, reload]);

  useEffect(() => {
    const fetchWeekTasks = async () => {
      try {
        setTasksLoading(true);
        const res = await api.get("/timesheet/my-tasks", {
          params: {
            startDate: weekStartKey,
            endDate: weekEndKey,
          },
        });
        setTasks(res.data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load tasks");
      } finally {
        setTasksLoading(false);
      }
    };

    fetchWeekTasks();
  }, [weekStartKey, weekEndKey, reload]);

  const tableTasks = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => map.set(t._id, t));

    entries.forEach((entry) => {
      const t = entry.task;
      const id = t?._id || entry.task;
      if (!id) return;
      if (!map.has(id)) {
        map.set(id, {
          _id: id,
          title: t?.title || "Task unavailable",
          taskStatus: t?.taskStatus || null,
          startDate: t?.startDate || null,
          dueDate: t?.dueDate || null,
        });
      }
    });

    return Array.from(map.values());
  }, [tasks, entries]);

  const attendanceMinutesMap = useMemo(() => {
    const map = {};
    attendance.forEach((record) => {
      const key = getDateKey(record.attendanceDate);
      map[key] = Math.round(Number(record?.totalHours || 0) * 60);
    });
    return map;
  }, [attendance]);

  const attendanceLookup = useMemo(() => {
    const map = {};

    attendance.forEach((record) => {
      const key = getDateKey(record.attendanceDate);

      if (!key) return;

      map[key] = record;
    });

    return map;
  }, [attendance]);

  const isAttendanceAllowedOnDate = (dateKey) => {
    const record = attendanceLookup[dateKey];

    if (!record) return false;

    const statusCode = (record.attendanceStatus?.code || "").toUpperCase();

    return ALLOWED_TIMESHEET_STATUSES.includes(statusCode);
  };

  const entryLookup = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      const taskId = entry.task?._id || entry.task;
      const dateKey = getDateKey(entry.date);
      if (!taskId || !dateKey) return;
      const key = `${dateKey}__${taskId}`;
      if (!map[key]) {
        map[key] = {
          ...entry,
          durationMinutes: Number(entry.durationMinutes || 0),
        };
      } else {
        map[key].durationMinutes += Number(entry.durationMinutes || 0);
      }
    });
    return map;
  }, [entries]);

  useEffect(() => {
    const next = {};
    weekDates.forEach((dateKey) => {
      tableTasks.forEach((task) => {
        const key = `${dateKey}__${task._id}`;
        const existing = entryLookup[key];
        next[key] = existing ? toInputHours(existing.durationMinutes) : "";
      });
    });
    setHoursMap(next);
  }, [weekDates, tableTasks, entryLookup]);

  const handleHoursChange = (key, value) => {
    setHoursMap((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const openEntryModal = (dateKey, task) => {
    const key = `${dateKey}__${task._id}`;
    const existing = entryLookup[key];

    if (!isDraft) return;
    if (!isAttendanceAllowedOnDate(dateKey)) return;
    if (!existing && !canAddEntryOnDate(task, dateKey, todayKey)) return;

    const currentHours = hoursMap[key] ?? "";
    setModalState({
      open: true,
      dateKey,
      task,
      hours:
        currentHours ||
        (existing ? toInputHours(existing.durationMinutes) : ""),
      description: existing?.description || "",
    });
  };

  const handleHoursKeyDown = (e, dateKey, task) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const key = `${dateKey}__${task._id}`;
      const mins = decimalToMinutes(hoursMap[key]);
      if (mins === null) {
        toast.error("Enter valid decimal hours (e.g. 2 or 1.5)");
        return;
      }
      if (mins <= 0) {
        toast.error("Enter hours first, then press Enter");
        return;
      }
      openEntryModal(dateKey, task);
    }
  };

  const handleModalConfirm = async () => {
    const { dateKey, task, hours, description } = modalState;
    if (!task || !dateKey) return;

    const nextMins = decimalToMinutes(hours);
    if (nextMins === null || nextMins <= 0) {
      toast.error("Please enter valid hours greater than 0");
      return;
    }

    const key = `${dateKey}__${task._id}`;
    const existing = entryLookup[key];
    const nextDesc = description.trim();

    if (!isAttendanceAllowedOnDate(dateKey)) {
      toast.error("Timesheet entries are not allowed on this attendance day.");
      return;
    }

    if (!existing && !canAddEntryOnDate(task, dateKey, todayKey)) {
      toast.error("Entry is not allowed for this task on the selected date.");
      return;
    }

    try {
      setSavingKey(key);

      if (existing?._id) {
        await api.put(`/timesheet/${existing._id}`, {
          task: task._id,
          date: dateKey,
          durationMinutes: nextMins,
          description: nextDesc,
        });
        toast.success("Timesheet updated");
      } else {
        await api.post("/timesheet/add", {
          task: task._id,
          date: dateKey,
          durationMinutes: nextMins,
          description: nextDesc,
          month: Number(dateKey.slice(5, 7)),
          year: Number(dateKey.slice(0, 4)),
        });
        toast.success("Timesheet saved");
      }

      setHoursMap((prev) => ({
        ...prev,
        [key]: toInputHours(nextMins),
      }));
      setModalState({
        open: false,
        dateKey: "",
        task: null,
        hours: "",
        description: "",
      });
      setReload((n) => n + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save entry");
    } finally {
      setSavingKey(null);
    }
  };

  const handleConfirmDeleteCell = async () => {
    if (!isDraft || !deleteTarget) return;
    const { dateKey, taskId } = deleteTarget;
    const key = `${dateKey}__${taskId}`;
    const existing = entryLookup[key];

    handleHoursChange(key, "");

    if (!existing?._id) {
      setDeleteTarget(null);
      return;
    }

    try {
      setSavingKey(key);
      await api.delete(`/timesheet/${existing._id}`);
      toast.success("Entry deleted");
      setReload((n) => n + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete entry");
    } finally {
      setSavingKey(null);
      setDeleteTarget(null);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!isDraft || !isPastMonth) return;

    try {
      setSubmitting(true);
      setMismatches([]);
      const res = await api.post("/timesheet/submit", { month, year });
      toast.success(res.data.message || "Timesheet submitted");
      setSubmitAlertOpen(false);
      setReload((n) => n + 1);
    } catch (err) {
      const data = err.response?.data;
      setMismatches(data?.data?.mismatches || []);
      toast.error(data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const getDayLoggedMinutes = (dateKey) =>
    tableTasks.reduce((sum, t) => {
      const m = decimalToMinutes(hoursMap[`${dateKey}__${t._id}`]);
      return sum + (m && m > 0 ? m : 0);
    }, 0);

  const monthTotalMinutes = entries.reduce(
    (sum, e) => sum + Number(e.durationMinutes || 0),
    0,
  );

  if (loading && !timesheet) return <Loader />;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My Timesheet</h1>
          <p className="text-sm text-muted-foreground">
            Month Total:{" "}
            <strong>
              {minutesToDecimal(monthTotalMinutes).toFixed(2)} hrs
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSubmitted ? (
            <StatusBadge text="Submitted" variant="success" size="md" />
          ) : (
            <StatusBadge text="Draft" variant="warning" size="md" />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="p-2!"
            aria-label="Previous week"
            onClick={() => setViewDate((d) => addDays(d, -7))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewDate(todayKey)}
          >
            Today
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="p-2!"
            aria-label="Next week"
            onClick={() => setViewDate((d) => addDays(d, 7))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="text-sm font-semibold">
          {formatDate(weekStartKey)} -{" "}
          {formatDate(weekEndKey, { year: "numeric" })} (
          {getMonthLabel(viewDate)})
        </div>
      </div>

      {mismatches.length > 0 && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
            <AlertCircle className="w-4 h-4" />
            Please fix these mismatches before submitting:
          </div>
          {mismatches.map((m, idx) => (
            <p key={idx} className="text-xs text-muted-foreground">
              {m.date ? `${formatDate(m.date)}: ` : ""}
              {m.reason ||
                `Expected ${formatDecimalHrs(m.attendanceMinutes)}h, Logged ${formatDecimalHrs(m.loggedMinutes)}h`}
            </p>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="p-3 text-left font-semibold min-w-48">Task</th>

              {weekDates.map((dateKey) => {
                const attMin = attendanceMinutesMap[dateKey] || 0;
                const loggedMin = getDayLoggedMinutes(dateKey);
                const attendanceRecord = attendanceLookup[dateKey];
                const attendanceStatus =
                  attendanceRecord?.attendanceStatus?.name || "No Attendance";
                const attendanceAllowed = isAttendanceAllowedOnDate(dateKey);
                const remMin = attMin - loggedMin;
                const isMatched = remMin === 0;
                const isOver = remMin < 0;

                const remFormatted =
                  remMin < 0
                    ? `-${formatDecimalHrs(Math.abs(remMin))}`
                    : formatDecimalHrs(remMin);

                return (
                  <th
                    key={dateKey}
                    className="p-3 text-left font-medium min-w-36 border-l border-border align-top"
                  >
                    <div className="font-semibold text-foreground">
                      {formatDate(dateKey, { weekday: "short" })}
                    </div>

                    <div
                      className={`mt-1 text-[10px] font-medium ${
                        attendanceAllowed
                          ? "text-success"
                          : "text-muted-foreground"
                      }`}
                    >
                      {attendanceStatus}
                    </div>

                    <div
                      className={`mt-1 text-xs font-semibold tabular-nums ${
                        isOver
                          ? "text-destructive"
                          : isMatched
                            ? "text-success"
                            : loggedMin > 0
                              ? "text-warning"
                              : "text-muted-foreground"
                      }`}
                    >
                      {formatDecimalHrs(loggedMin)} / {remFormatted}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {tasksLoading && tableTasks.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-6 text-center text-muted-foreground"
                >
                  Loading tasks
                </td>
              </tr>
            ) : tableTasks.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="p-6 text-center text-muted-foreground"
                >
                  No tasks found for this week.
                </td>
              </tr>
            ) : (
              tableTasks.map((task) => {
                const statusCode = (task?.taskStatus?.code || "").toUpperCase();
                const startKey = task?.startDate
                  ? getDateKey(task.startDate)
                  : "";
                const dueKey = task?.dueDate ? getDateKey(task.dueDate) : "";

                return (
                  <tr key={task._id} className="align-top hover:bg-muted/20">
                    <td className="p-3 font-medium text-foreground">
                      <div className="line-clamp-2">{task.title}</div>
                      {(startKey || dueKey) && (
                        <p className="text-[11px] font-normal text-muted-foreground mt-0.5">
                          {startKey ? formatDate(startKey) : ""}
                          {startKey && dueKey ? " – " : ""}
                          {dueKey ? formatDate(dueKey) : ""}
                        </p>
                      )}
                    </td>

                    {weekDates.map((dateKey) => {
                      const key = `${dateKey}__${task._id}`;
                      const existing = entryLookup[key];
                      const isSaving = savingKey === key;
                      const attendanceAllowed =
                        isAttendanceAllowedOnDate(dateKey);

                      const allowNew =
                        attendanceAllowed &&
                        canAddEntryOnDate(task, dateKey, todayKey);

                      const canEditExisting =
                        isDraft &&
                        attendanceAllowed &&
                        dateKey <= todayKey &&
                        (!statusCode || statusCode === "IN_PROGRESS");

                      const cellDisabled =
                        isSaving ||
                        !isDraft ||
                        !attendanceAllowed ||
                        (existing ? !canEditExisting : !allowNew);

                      return (
                        <td
                          key={dateKey}
                          className="p-2.5 border-l border-border"
                        >
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              size="sm"
                              step="0.01"
                              min="0"
                              disabled={cellDisabled}
                              placeholder=""
                              value={hoursMap[key] ?? ""}
                              onChange={(e) =>
                                handleHoursChange(key, e.target.value)
                              }
                              onKeyDown={(e) =>
                                handleHoursKeyDown(e, dateKey, task)
                              }
                            />

                            {existing && canEditExisting && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-1.5! text-muted-foreground hover:text-destructive shrink-0"
                                disabled={isSaving}
                                onClick={() =>
                                  setDeleteTarget({
                                    dateKey,
                                    taskId: task._id,
                                  })
                                }
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {isDraft && (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            {isPastMonth
              ? `Ready to submit ${getMonthLabel(viewDate)}.`
              : "Submission unlocks once the month ends."}
          </p>
          <Button
            variant="default"
            size="md"
            disabled={!isPastMonth}
            isLoading={submitting}
            leftIcon={<Send className="w-4 h-4" />}
            onClick={() => setSubmitAlertOpen(true)}
          >
            Submit Timesheet
          </Button>
        </div>
      )}

      <Modal
        open={modalState.open}
        onOpenChange={(open) => setModalState((prev) => ({ ...prev, open }))}
        title={modalState.task?.title || "Log Timesheet Entry"}
        size="sm"
        confirmText="Save Entry"
        cancelText="Cancel"
        onConfirm={handleModalConfirm}
        loading={Boolean(savingKey)}
      >
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Date:{" "}
            <strong className="text-foreground">
              {modalState.dateKey
                ? formatDate(modalState.dateKey, {
                    weekday: "long",
                    year: "numeric",
                  })
                : ""}
            </strong>
          </p>

          <Input
            label="Logged Hours (Decimal)"
            name="hours"
            type="number"
            size="sm"
            step="0.01"
            min="0"
            required
            placeholder=""
            value={modalState.hours}
            onChange={(e) =>
              setModalState((prev) => ({ ...prev, hours: e.target.value }))
            }
          />

          <Input
            label="Work Description"
            name="description"
            size="sm"
            isTextarea
            rows={3}
            placeholder=""
            value={modalState.description}
            onChange={(e) =>
              setModalState((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
          />
        </div>
      </Modal>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Timesheet Entry?"
        description="This will remove the logged hours and work description for this day."
        variant="destructive"
        size="sm"
        confirmText="Delete"
        cancelText="Cancel"
        loading={Boolean(savingKey)}
        onConfirm={handleConfirmDeleteCell}
      />

      <AlertDialog
        open={submitAlertOpen}
        onOpenChange={setSubmitAlertOpen}
        title={`Submit ${getMonthLabel(viewDate)} Timesheet?`}
        description="Once submitted, your entries for this month will be locked and cannot be edited or deleted."
        variant="default"
        size="sm"
        confirmText="Submit"
        cancelText="Cancel"
        loading={submitting}
        onConfirm={handleConfirmSubmit}
      />
    </div>
  );
};

export default MyTimesheet;
