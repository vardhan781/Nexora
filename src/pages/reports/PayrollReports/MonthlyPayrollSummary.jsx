import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Wallet,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CalendarDays,
  Clock,
  CalendarCheck,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { Button } from "../../../components/Button";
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

const MonthlyPayrollSummary = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/payroll/summary", {
        params: { month, year },
      });

      if (response.data.success) {
        setSummary(response.data.data?.summary || {});
      }
    } catch (error) {
      console.error("Monthly payroll summary error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to fetch monthly payroll summary",
      );
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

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

  const attendanceItems = useMemo(
    () => [
      {
        title: "Working Days",
        value: summary.totalWorkingDays,
        icon: CalendarDays,
        iconClassName: "text-primary",
      },
      {
        title: "Payable Days",
        value: summary.totalPayableDays,
        icon: CalendarCheck,
        iconClassName: "text-weekly-off",
      },
      {
        title: "Present Days",
        value: summary.totalPresentDays,
        icon: Users,
        iconClassName: "text-success",
      },
      {
        title: "Leave Days",
        value: summary.totalLeaveDays,
        icon: Clock,
        iconClassName: "text-leave",
      },
      {
        title: "Absent Days",
        value: summary.totalAbsentDays,
        icon: CalendarDays,
        iconClassName: "text-destructive",
      },
    ],
    [
      summary.totalAbsentDays,
      summary.totalLeaveDays,
      summary.totalPayableDays,
      summary.totalPresentDays,
      summary.totalWorkingDays,
    ],
  );

  return (
    <div className="space-y-5">
      {/* Header and Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Monthly Payroll Summary
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Overall salary, earnings, deductions and attendance figures.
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

      {/* Salary Summary */}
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
          description="Total prorated gross salary"
          iconClassName="bg-accent/15 text-accent"
        />

        <StatCard
          title="Total Earnings"
          value={formatCurrency(summary.totalEarnings)}
          icon={TrendingUp}
          description="Combined employee earnings"
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Total Deductions"
          value={formatCurrency(summary.totalDeductions)}
          icon={TrendingDown}
          description="Combined employee deductions"
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Net Salary"
          value={formatCurrency(summary.totalNetSalary)}
          icon={IndianRupee}
          description="Total payable net salary"
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Average Net Salary"
          value={formatCurrency(summary.averageNetSalary)}
          icon={TrendingUp}
          description="Average per processed employee"
          iconClassName="bg-primary/10 text-primary"
        />
      </div>

      {/* Attendance Summary */}
      <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
        <div className="mb-4">
          <h3 className="font-semibold text-foreground">
            Payroll Attendance Overview
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Attendance days considered during payroll calculation.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {attendanceItems.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-border bg-background p-3"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <item.icon size={16} className={item.iconClassName} />
                <span className="text-xs">{item.title}</span>
              </div>

              <p className="mt-2 text-xl font-semibold text-foreground">
                {item.value ?? 0}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MonthlyPayrollSummary;
