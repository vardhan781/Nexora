import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  IndianRupee,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { Button } from "../../../components/Button";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";

const now = new Date();
const defaultMonth = String(now.getMonth() + 1);
const defaultYear = String(now.getFullYear());
const currentYear = now.getFullYear();

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const EmployeePayrollRegister = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [report, setReport] = useState({
    summary: {},
    employees: [],
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/payroll/register", {
        params: { month, year },
      });

      if (response.data.success) {
        setReport(
          response.data.data || {
            summary: {},
            employees: [],
          },
        );
      }
    } catch (error) {
      console.error("Employee payroll register error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to fetch employee payroll register",
      );
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const summary = report.summary || {};

  const monthOptions = useMemo(
    () =>
      MONTHS.map((name, index) => ({
        value: String(index + 1),
        label: name,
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

  const columns = useMemo(
    () => [
      {
        header: "Employee",
        accessor: "employeeName",
        cell: ({ row }) => (
          <div className="min-w-36">
            <p className="font-medium text-foreground">
              {row.employeeName || "N/A"}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.employeeCode || "N/A"}
            </p>
          </div>
        ),
      },
      {
        header: "Department",
        accessor: "department",
        cell: ({ row }) => (
          <span className="text-foreground">{row.department || "N/A"}</span>
        ),
      },
      {
        header: "Designation",
        accessor: "designation",
        cell: ({ row }) => (
          <span className="text-foreground">{row.designation || "N/A"}</span>
        ),
      },
      {
        header: "Working Days",
        accessor: "workingDays",
        cell: ({ row }) => (
          <span className="text-foreground">{row.workingDays ?? 0}</span>
        ),
      },
      {
        header: "Payable Days",
        accessor: "payableDays",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.payableDays ?? 0}
          </span>
        ),
      },
      {
        header: "Present",
        accessor: "presentDays",
        cell: ({ row }) => (
          <span className="font-medium text-success">
            {row.presentDays ?? 0}
          </span>
        ),
      },
      {
        header: "Leave",
        accessor: "leaveDays",
        cell: ({ row }) => (
          <span className="font-medium text-leave">{row.leaveDays ?? 0}</span>
        ),
      },
      {
        header: "Absent",
        accessor: "absentDays",
        cell: ({ row }) => (
          <span
            className={
              Number(row.absentDays) > 0
                ? "font-medium text-destructive"
                : "text-muted-foreground"
            }
          >
            {row.absentDays ?? 0}
          </span>
        ),
      },
      {
        header: "Gross Salary",
        accessor: "grossSalary",
        cell: ({ row }) => (
          <span className="text-foreground">
            {formatCurrency(row.grossSalary)}
          </span>
        ),
      },
      {
        header: "Earnings",
        accessor: "totalEarnings",
        cell: ({ row }) => (
          <span className="font-medium text-success">
            {formatCurrency(row.totalEarnings)}
          </span>
        ),
      },
      {
        header: "Deductions",
        accessor: "totalDeductions",
        cell: ({ row }) => (
          <span className="font-medium text-warning">
            {formatCurrency(row.totalDeductions)}
          </span>
        ),
      },
      {
        header: "Net Salary",
        accessor: "netSalary",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {formatCurrency(row.netSalary)}
          </span>
        ),
      },
      {
        header: "Generated At",
        accessor: "generatedAt",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {formatDate(row.generatedAt)}
          </span>
        ),
      },
      {
        header: "Salary Components",
        accessor: "salaryStructure",
        cell: ({ row }) => (
          <div className="min-w-44 space-y-1">
            {row.salaryStructure?.length ? (
              row.salaryStructure.map((component, index) => (
                <div
                  key={`${component.componentId || component.componentCode}-${index}`}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-muted-foreground">
                    {component.componentName}
                  </span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(component.value)}
                  </span>
                </div>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">N/A</span>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      {/* Header and Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Employee Payroll Register
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Detailed employee-wise salary and attendance records.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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

          <Button
            variant="outline"
            size="sm"
            onClick={fetchReport}
            isLoading={loading}
            leftIcon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Employees Processed"
          value={summary.totalEmployees ?? 0}
          icon={Users}
          description="Generated payroll records"
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Total Gross Salary"
          value={formatCurrency(summary.totalGrossSalary)}
          icon={Wallet}
          iconClassName="bg-accent/15 text-accent"
        />

        <StatCard
          title="Total Earnings"
          value={formatCurrency(summary.totalEarnings)}
          icon={TrendingUp}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Total Deductions"
          value={formatCurrency(summary.totalDeductions)}
          icon={TrendingDown}
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Total Net Salary"
          value={formatCurrency(summary.totalNetSalary)}
          icon={IndianRupee}
          iconClassName="bg-success/15 text-success"
        />
      </div>

      {/* Payroll Table */}
      <DataTable
        title="Employee Payroll Details"
        columns={columns}
        data={report.employees || []}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee name, code or department"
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

export default EmployeePayrollRegister;
