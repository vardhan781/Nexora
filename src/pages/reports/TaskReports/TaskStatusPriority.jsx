import React, { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Flag,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";
import { StatusBadge } from "../../../components/StatusBadge";

const now = new Date();
const defaultMonth = String(now.getMonth() + 1);
const defaultYear = String(now.getFullYear());
const currentYear = now.getFullYear();

const TASK_STATUS_VARIANTS = {
  COMPLETED: "success",
  IN_PROGRESS: "info",
  PENDING: "warning",
  UNDER_REVIEW: "primary",
  ON_HOLD: "default",
  CANCELLED: "danger",
};

const TASK_PRIORITY_VARIANTS = {
  HIGH: "danger",
  URGENT: "danger",
  MEDIUM: "warning",
  LOW: "info",
};

const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
  iconClassName = "bg-primary/10 text-primary",
}) => (
  <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm transition-colors">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
      >
        <Icon size={20} strokeWidth={1.85} />
      </div>
    </div>
  </div>
);

const OverdueValue = ({ count = 0 }) => (
  <span
    className={
      Number(count) > 0
        ? "font-semibold text-destructive"
        : "text-muted-foreground"
    }
  >
    {count ?? 0}
  </span>
);

const TaskStatusPriority = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [summary, setSummary] = useState({});
  const [statusRows, setStatusRows] = useState([]);
  const [priorityRows, setPriorityRows] = useState([]);
  const [workloadRows, setWorkloadRows] = useState([]);
  const [taskRows, setTaskRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/tasks/status-priority", {
        params: { month, year },
      });

      if (response.data.success) {
        const data = response.data.data || {};

        setSummary(data.summary || {});
        setStatusRows(data.statusSummary || []);
        setPriorityRows(data.prioritySummary || []);
        setWorkloadRows(data.employeeWorkload || []);
        setTaskRows(data.tasks || []);
      }
    } catch (error) {
      console.error("Task status and priority report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch task status and priority report",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        value: String(index + 1),
        label: new Date(2000, index, 1).toLocaleString("en-IN", {
          month: "long",
        }),
      })),
    [],
  );

  const yearOptions = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const value = String(currentYear - 5 + index);
        return { value, label: value };
      }),
    [],
  );

  const statusColumns = useMemo(
    () => [
      {
        header: "Task Status",
        accessor: "status",
      },
      {
        header: "Total Tasks",
        accessor: "totalTasks",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.totalTasks ?? 0}
          </span>
        ),
      },
      {
        header: "Overdue Tasks",
        accessor: "overdueTasks",
        cell: ({ row }) => <OverdueValue count={row.overdueTasks} />,
      },
    ],
    [],
  );

  const priorityColumns = useMemo(
    () => [
      {
        header: "Priority",
        accessor: "priority",
      },
      {
        header: "Total Tasks",
        accessor: "totalTasks",
      },
      {
        header: "Completed",
        accessor: "completedTasks",
        cell: ({ row }) => (
          <span className="font-medium text-success">
            {row.completedTasks ?? 0}
          </span>
        ),
      },
      {
        header: "Overdue",
        accessor: "overdueTasks",
        cell: ({ row }) => <OverdueValue count={row.overdueTasks} />,
      },
    ],
    [],
  );

  const workloadColumns = useMemo(
    () => [
      {
        header: "Employee Code",
        accessor: "employeeCode",
      },
      {
        header: "Employee Name",
        accessor: "employeeName",
      },
      {
        header: "Department",
        accessor: "department",
        cell: ({ row }) => row.department || "N/A",
      },
      {
        header: "Total Tasks",
        accessor: "totalTasks",
      },
      {
        header: "Overdue Tasks",
        accessor: "overdueTasks",
        cell: ({ row }) => <OverdueValue count={row.overdueTasks} />,
      },
    ],
    [],
  );

  const taskColumns = useMemo(
    () => [
      {
        header: "Task Code",
        accessor: "taskCode",
      },
      {
        header: "Task Title",
        accessor: "title",
      },
      {
        header: "Assigned To",
        accessor: "assignedTo",
        cell: ({ row }) => row.assignedTo?.employeeName || "N/A",
      },
      {
        header: "Assigned By",
        accessor: "assignedBy",
        cell: ({ row }) => row.assignedBy?.employeeName || "N/A",
      },
      {
        header: "Status",
        accessor: "status",
        cell: ({ row }) => {
          const normalized = (row.status || "")
            .toUpperCase()
            .replaceAll(" ", "_");
          return (
            <StatusBadge
              text={row.status || "N/A"}
              variant={TASK_STATUS_VARIANTS[normalized] || "default"}
              size="sm"
            />
          );
        },
      },
      {
        header: "Priority",
        accessor: "priority",
        cell: ({ row }) => {
          const normalized = (row.priority || "")
            .toUpperCase()
            .replaceAll(" ", "_");
          return (
            <StatusBadge
              text={row.priority || "N/A"}
              variant={TASK_PRIORITY_VARIANTS[normalized] || "default"}
              size="sm"
            />
          );
        },
      },
      {
        header: "Start Date",
        accessor: "startDate",
        cell: ({ row }) =>
          row.startDate
            ? new Date(row.startDate).toLocaleDateString("en-IN")
            : "N/A",
      },
      {
        header: "Due Date",
        accessor: "dueDate",
        cell: ({ row }) =>
          row.dueDate
            ? new Date(row.dueDate).toLocaleDateString("en-IN")
            : "N/A",
      },
      {
        header: "Overdue",
        accessor: "isOverdue",
        cell: ({ row }) =>
          row.isOverdue ? (
            <span className="font-semibold text-destructive">Yes</span>
          ) : (
            <span className="text-muted-foreground">No</span>
          ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Task Status & Priority Analysis
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyse task distribution, priority and employee workload.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            name="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            options={monthOptions}
            placeholder="Select month"
            size="sm"
            fullWidth={false}
            className="w-full bg-background sm:w-36"
          />

          <Select
            name="year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            options={yearOptions}
            placeholder="Select year"
            size="sm"
            fullWidth={false}
            className="w-full bg-background sm:w-28"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Tasks"
          value={summary.totalTasks ?? 0}
          icon={ClipboardList}
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Completed"
          value={summary.completedTasks ?? 0}
          icon={CheckCircle2}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Cancelled"
          value={summary.cancelledTasks ?? 0}
          icon={XCircle}
          iconClassName="bg-destructive/15 text-destructive"
        />

        <StatCard
          title="Overdue"
          value={summary.overdueTasks ?? 0}
          icon={AlertTriangle}
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Completion Rate"
          value={`${Number(summary.completionRate || 0).toFixed(2)}%`}
          icon={Flag}
          iconClassName="bg-accent/15 text-accent"
        />
      </div>

      <DataTable
        title="Task Status Distribution"
        columns={statusColumns}
        data={statusRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search task status"
        searchFields={["status", "statusCode"]}
        enableExport={false}
        enablePagination={false}
      />

      <DataTable
        title="Task Priority Distribution"
        columns={priorityColumns}
        data={priorityRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search task priority"
        searchFields={["priority", "priorityCode"]}
        enableExport={false}
        enablePagination={false}
      />

      <DataTable
        title="Employee Task Workload"
        columns={workloadColumns}
        data={workloadRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code or name"
        searchFields={["employeeCode", "employeeName", "department"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      <DataTable
        title="Task Details"
        columns={taskColumns}
        data={taskRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by task code, title or employee"
        searchFields={[
          "taskCode",
          "title",
          "assignedTo.employeeName",
          "assignedBy.employeeName",
          "status",
          "priority",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default TaskStatusPriority;
