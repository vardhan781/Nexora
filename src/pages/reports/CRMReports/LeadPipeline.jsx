import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Phone,
  BadgeCheck,
  CheckCircle,
  XCircle,
  GitBranch,
  Globe,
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

const STATUS_META = {
  NEW: {
    variant: "info",
    barColor: "var(--weekly-off)",
  },
  CONTACTED: {
    variant: "warning",
    barColor: "var(--warning)",
  },
  QUALIFIED: {
    variant: "primary",
    barColor: "var(--holiday)",
  },
  CONVERTED: {
    variant: "success",
    barColor: "var(--success)",
  },
  LOST: {
    variant: "danger",
    barColor: "var(--destructive)",
  },
};

const SOURCE_CHART_VARS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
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

const StatusChip = ({ status }) => {
  const variant = STATUS_META[status]?.variant || "default";
  const label = (status || "UNKNOWN").replaceAll("_", " ");

  return <StatusBadge text={label} variant={variant} size="sm" />;
};

const LeadPipeline = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [report, setReport] = useState({
    summary: {},
    statusSummary: [],
    sourceSummary: [],
    employeeSummary: [],
    leads: [],
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/crm/lead-pipeline", {
        params: { month, year },
      });

      if (response.data.success) {
        setReport(
          response.data.data || {
            summary: {},
            statusSummary: [],
            sourceSummary: [],
            employeeSummary: [],
            leads: [],
          },
        );
      }
    } catch (error) {
      console.error("Lead pipeline report error:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch lead pipeline report",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  const summary = report.summary || {};

  const monthOptions = useMemo(
    () => [
      { value: "1", label: "January" },
      { value: "2", label: "February" },
      { value: "3", label: "March" },
      { value: "4", label: "April" },
      { value: "5", label: "May" },
      { value: "6", label: "June" },
      { value: "7", label: "July" },
      { value: "8", label: "August" },
      { value: "9", label: "September" },
      { value: "10", label: "October" },
      { value: "11", label: "November" },
      { value: "12", label: "December" },
    ],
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

  const leadColumns = useMemo(
    () => [
      {
        header: "Lead Code",
        accessor: "leadCode",
      },
      {
        header: "Lead Name",
        accessor: "leadName",
        cell: ({ row }) => (
          <div className="min-w-32">
            <p className="font-medium text-foreground">
              {row.leadName || "N/A"}
            </p>
            {row.companyName && (
              <p className="text-xs text-muted-foreground">{row.companyName}</p>
            )}
          </div>
        ),
      },
      {
        header: "Status",
        accessor: "statusCode",
        cell: ({ row }) => <StatusChip status={row.statusCode} />,
      },
      {
        header: "Source",
        accessor: "source",
        cell: ({ row }) => (
          <span className="text-foreground">{row.source || "N/A"}</span>
        ),
      },
      {
        header: "Assigned To",
        accessor: "assignedTo",
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-foreground">
              {row.assignedTo?.employeeName || "N/A"}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.assignedTo?.employeeCode || ""}
            </p>
          </div>
        ),
      },
      {
        header: "Created At",
        accessor: "createdAt",
        cell: ({ row }) =>
          row.createdAt ? (
            <span className="text-foreground">
              {new Date(row.createdAt).toLocaleDateString("en-IN")}
            </span>
          ) : (
            <span className="text-muted-foreground">N/A</span>
          ),
      },
    ],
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
        header: "Total Leads",
        accessor: "totalLeads",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.totalLeads ?? 0}
          </span>
        ),
      },
      {
        header: "Converted",
        accessor: "convertedLeads",
        cell: ({ row }) => (
          <span className="font-semibold text-success">
            {row.convertedLeads ?? 0}
          </span>
        ),
      },
      {
        header: "Lost",
        accessor: "lostLeads",
        cell: ({ row }) => (
          <span className="font-semibold text-destructive">
            {row.lostLeads ?? 0}
          </span>
        ),
      },
    ],
    [],
  );

  const totalStatusCount = report.statusSummary.reduce(
    (total, item) => total + Number(item.totalLeads || 0),
    0,
  );

  const totalSourceCount = report.sourceSummary.reduce(
    (total, item) => total + Number(item.totalLeads || 0),
    0,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Lead Status & Pipeline
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track lead distribution, sources and employee-wise pipeline.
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Leads"
          value={summary.totalLeads ?? 0}
          icon={Users}
          description="Leads created during selected period"
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="New Leads"
          value={summary.newLeads ?? 0}
          icon={UserPlus}
          iconClassName="bg-weekly-off/15 text-weekly-off"
        />

        <StatCard
          title="Contacted"
          value={summary.contactedLeads ?? 0}
          icon={Phone}
          iconClassName="bg-warning/20 text-warning"
        />

        <StatCard
          title="Qualified"
          value={summary.qualifiedLeads ?? 0}
          icon={BadgeCheck}
          iconClassName="bg-holiday/15 text-holiday"
        />

        <StatCard
          title="Converted"
          value={summary.convertedLeads ?? 0}
          icon={CheckCircle}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Lost"
          value={summary.lostLeads ?? 0}
          icon={XCircle}
          iconClassName="bg-destructive/15 text-destructive"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <GitBranch size={19} className="text-primary" />
            <div>
              <h3 className="font-semibold text-foreground">
                Lead Status Distribution
              </h3>
              <p className="text-xs text-muted-foreground">
                Breakdown of leads by current status
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {report.statusSummary.length ? (
              report.statusSummary.map((item) => {
                const percentage = totalStatusCount
                  ? (item.totalLeads / totalStatusCount) * 100
                  : 0;
                const barColor =
                  STATUS_META[item.statusCode]?.barColor || "var(--primary)";

                return (
                  <div key={item.statusCode} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <StatusChip status={item.statusCode} />
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {item.totalLeads}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <p className="text-right text-xs text-muted-foreground">
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No lead status data available.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Globe size={19} className="text-primary" />
            <div>
              <h3 className="font-semibold text-foreground">
                Lead Source Distribution
              </h3>
              <p className="text-xs text-muted-foreground">
                Where your leads are coming from
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {report.sourceSummary.length ? (
              report.sourceSummary.map((item, index) => {
                const percentage = totalSourceCount
                  ? (item.totalLeads / totalSourceCount) * 100
                  : 0;
                const barColor =
                  SOURCE_CHART_VARS[index % SOURCE_CHART_VARS.length];

                return (
                  <div key={item.sourceCode} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-foreground">
                        {item.source}
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {item.totalLeads}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                    <p className="text-right text-xs text-muted-foreground">
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No lead source data available.
              </p>
            )}
          </div>
        </div>
      </div>

      <DataTable
        title="Employee-wise Lead Distribution"
        columns={employeeColumns}
        data={report.employeeSummary}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee name or code"
        searchFields={["employeeCode", "employeeName", "department"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      <DataTable
        title="Lead Details"
        columns={leadColumns}
        data={report.leads}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by lead code, name or company"
        searchFields={[
          "leadCode",
          "leadName",
          "companyName",
          "email",
          "mobileNumber",
          "status",
          "source",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default LeadPipeline;
