import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Users,
  RefreshCw,
  IndianRupee,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { Button } from "../../../components/Button";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";
import { StatusBadge } from "../../../components/StatusBadge";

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

const SalaryDeductionAnalysis = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [report, setReport] = useState({
    summary: {},
    componentSummary: [],
    earnings: [],
    deductions: [],
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/payroll/salary-analysis", {
        params: { month, year },
      });

      if (response.data.success) {
        setReport(
          response.data.data || {
            summary: {},
            componentSummary: [],
            earnings: [],
            deductions: [],
          },
        );
      }
    } catch (error) {
      console.error("Salary deduction analysis error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to fetch salary and deduction analysis",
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

  const componentColumns = useMemo(
    () => [
      {
        header: "Component Code",
        accessor: "componentCode",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.componentCode || "N/A"}
          </span>
        ),
      },
      {
        header: "Component Name",
        accessor: "componentName",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.componentName || "N/A"}
          </span>
        ),
      },
      {
        header: "Component Type",
        accessor: "componentType",
        cell: ({ row }) => {
          const type = row.componentType;
          const variant =
            type === "Earning"
              ? "success"
              : type === "Deduction"
                ? "warning"
                : "default";

          return (
            <StatusBadge text={type || "N/A"} variant={variant} size="sm" />
          );
        },
      },
      {
        header: "Employees",
        accessor: "employeeCount",
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {row.employeeCount ?? 0}
          </span>
        ),
      },
      {
        header: "Total Amount",
        accessor: "totalAmount",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {formatCurrency(row.totalAmount)}
          </span>
        ),
      },
    ],
    [],
  );

  const yearMonthFilter = (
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
  );

  return (
    <div className="space-y-5">
      {/* Header and Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Salary & Deduction Analysis
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Component-wise breakdown of employee earnings and deductions.
          </p>
        </div>

        {yearMonthFilter}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Employees Processed"
          value={summary.totalEmployees ?? 0}
          icon={Users}
          description="Employees with generated payroll"
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Gross Salary"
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
          title="Net Salary"
          value={formatCurrency(summary.totalNetSalary)}
          icon={IndianRupee}
          iconClassName="bg-success/15 text-success"
        />
      </div>

      {/* Earnings */}
      <DataTable
        title="Earning Components"
        columns={componentColumns}
        data={report.earnings || []}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search earning components"
        searchFields={["componentCode", "componentName", "componentType"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      {/* Deductions */}
      <DataTable
        title="Deduction Components"
        columns={componentColumns}
        data={report.deductions || []}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search deduction components"
        searchFields={["componentCode", "componentName", "componentType"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      {/* Complete Component Breakdown */}
      <DataTable
        title="Complete Salary Component Breakdown"
        columns={componentColumns}
        data={report.componentSummary || []}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search all salary components"
        searchFields={["componentCode", "componentName", "componentType"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default SalaryDeductionAnalysis;
