import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";

const now = new Date();
const defaultMonth = String(now.getMonth() + 1);
const defaultYear = String(now.getFullYear());
const currentYear = now.getFullYear();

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

const EmployeeTaskPerformance = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/tasks/performance", {
        params: { month, year },
      });

      if (response.data.success) {
        setRows(response.data.data?.employees || []);
        setSummary(response.data.data?.summary || {});
      }
    } catch (error) {
      console.error("Employee task performance report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch employee task performance report",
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
      Array.from({ length: 12 }, (_, index) => {
        const value = String(index + 1);
        return {
          value,
          label: new Date(2000, index, 1).toLocaleString("en-IN", {
            month: "long",
          }),
        };
      }),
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

  const columns = useMemo(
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
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.totalTasks ?? 0}
          </span>
        ),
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
        header: "In Progress",
        accessor: "inProgressTasks",
        cell: ({ row }) => (
          <span className="text-foreground">{row.inProgressTasks ?? 0}</span>
        ),
      },
      {
        header: "Pending",
        accessor: "pendingTasks",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.pendingTasks ?? 0}</span>
        ),
      },
      {
        header: "Under Review",
        accessor: "underReviewTasks",
        cell: ({ row }) => (
          <span className="text-foreground">{row.underReviewTasks ?? 0}</span>
        ),
      },
      {
        header: "On Hold",
        accessor: "onHoldTasks",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.onHoldTasks ?? 0}</span>
        ),
      },
      {
        header: "Overdue",
        accessor: "overdueTasks",
        cell: ({ row }) => (
          <span
            className={
              Number(row.overdueTasks) > 0
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }
          >
            {row.overdueTasks ?? 0}
          </span>
        ),
      },
      {
        header: "Cancelled",
        accessor: "cancelledTasks",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.cancelledTasks ?? 0}
          </span>
        ),
      },
      {
        header: "Completion",
        accessor: "completionRate",
        cell: ({ row }) => {
          const rate = Math.min(
            100,
            Math.max(0, Number(row.completionRate || 0)),
          );

          return (
            <div className="min-w-24">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {rate.toFixed(2)}%
                </span>
              </div>

              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${rate}%` }}
                />
              </div>
            </div>
          );
        },
      },
    ],
    [],
  );

  const overallCompletionRate = Math.min(
    100,
    Math.max(0, Number(summary.completionRate || 0)),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Employee Task Performance
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Employee-wise task assignment, completion and overdue analysis.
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
          value={summary.totalEmployees ?? rows.length}
          icon={Users}
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Total Tasks"
          value={summary.totalTasks ?? 0}
          icon={ClipboardList}
          iconClassName="bg-accent/15 text-accent"
        />

        <StatCard
          title="Completed"
          value={summary.completedTasks ?? 0}
          icon={CheckCircle2}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Pending"
          value={summary.pendingTasks ?? 0}
          icon={Clock3}
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Overdue"
          value={summary.overdueTasks ?? 0}
          icon={AlertTriangle}
          description="Currently overdue"
          iconClassName="bg-destructive/15 text-destructive"
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Overall Completion Rate
            </p>
            <p className="mt-1 text-2xl font-semibold text-foreground">
              {overallCompletionRate.toFixed(2)}%
            </p>
          </div>

          <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-success transition-all"
              style={{ width: `${overallCompletionRate}%` }}
            />
          </div>
        </div>
      </div>

      <DataTable
        title="Employee Task Performance"
        columns={columns}
        data={rows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code or name"
        searchFields={[
          "employeeCode",
          "employeeName",
          "department",
          "designation",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default EmployeeTaskPerformance;
