import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  Clock3,
  FileCheck2,
  FileEdit,
  ClipboardList,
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

const TIMESHEET_STATUS_MAP = {
  SUBMITTED: { label: "SUBMITTED", variant: "success" },
  DRAFT: { label: "DRAFT", variant: "warning" },
  NOT_STARTED: { label: "Not Started", variant: "default" },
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

const formatHours = (minutes = 0) => {
  const numericMinutes = Number(minutes) || 0;
  return `${(numericMinutes / 60).toFixed(2)} hrs`;
};

const TimesheetWorkHours = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [summary, setSummary] = useState({});
  const [employeeRows, setEmployeeRows] = useState([]);
  const [taskRows, setTaskRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/tasks/timesheet-hours", {
        params: { month, year },
      });

      if (response.data.success) {
        const data = response.data.data || {};

        setSummary(data.summary || {});
        setEmployeeRows(data.employees || []);
        setTaskRows(data.taskHours || []);
      }
    } catch (error) {
      console.error("Timesheet work hours report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch timesheet work hours report",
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

  const employeeColumns = useMemo(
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
        header: "Timesheet Status",
        accessor: "status",
        cell: ({ row }) => {
          const status = row.status;
          const config = TIMESHEET_STATUS_MAP[status] || {
            label: status || "Not Started",
            variant: "default",
          };

          return (
            <StatusBadge
              text={config.label}
              variant={config.variant}
              size="sm"
            />
          );
        },
      },
      {
        header: "Total Entries",
        accessor: "totalEntries",
      },
      {
        header: "Total Hours",
        accessor: "totalHours",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {formatHours(row.totalMinutes)}
          </span>
        ),
      },
      {
        header: "Submitted At",
        accessor: "submittedAt",
        cell: ({ row }) =>
          row.submittedAt
            ? new Date(row.submittedAt).toLocaleString("en-IN")
            : "N/A",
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
        accessor: "taskTitle",
      },
      {
        header: "Total Entries",
        accessor: "totalEntries",
      },
      {
        header: "Logged Hours",
        accessor: "totalHours",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {formatHours(row.totalMinutes)}
          </span>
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
            Timesheet & Work Hours
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monthly employee timesheet submissions and task-wise logged hours.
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
          title="Employees"
          value={summary.totalEmployees ?? employeeRows.length}
          icon={Users}
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Total Logged Hours"
          value={formatHours(summary.totalMinutes)}
          icon={Clock3}
          iconClassName="bg-accent/15 text-accent"
        />

        <StatCard
          title="Submitted"
          value={summary.submitted ?? 0}
          icon={FileCheck2}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Draft"
          value={summary.draft ?? 0}
          icon={FileEdit}
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Total Entries"
          value={summary.totalEntries ?? 0}
          icon={ClipboardList}
          iconClassName="bg-secondary text-secondary-foreground"
        />
      </div>

      <DataTable
        title="Employee Timesheet Summary"
        columns={employeeColumns}
        data={employeeRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code or name"
        searchFields={["employeeCode", "employeeName", "department", "status"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      <DataTable
        title="Task-wise Logged Hours"
        columns={taskColumns}
        data={taskRows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by task code or title"
        searchFields={["taskCode", "taskTitle"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default TimesheetWorkHours;
