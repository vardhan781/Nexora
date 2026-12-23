import React, { useEffect, useMemo, useState } from "react";
import { Users, UserCheck, TrendingUp, XCircle } from "lucide-react";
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

const LeadConversion = () => {
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);

  const [report, setReport] = useState({
    summary: {},
    employeeSummary: [],
    convertedLeads: [],
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/crm/lead-conversion", {
        params: { month, year },
      });

      if (response.data.success) {
        setReport(
          response.data.data || {
            summary: {},
            employeeSummary: [],
            convertedLeads: [],
          },
        );
      }
    } catch (error) {
      console.error("Lead conversion report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch lead conversion report",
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
      {
        header: "Conversion Rate",
        accessor: "conversionRate",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {Number(row.conversionRate || 0).toFixed(2)}%
          </span>
        ),
      },
    ],
    [],
  );

  const convertedLeadColumns = useMemo(
    () => [
      {
        header: "Lead Code",
        accessor: "leadCode",
      },
      {
        header: "Lead Name",
        accessor: "leadName",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">
              {row.leadName || "N/A"}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.companyName || ""}
            </p>
          </div>
        ),
      },
      {
        header: "Converted Client",
        accessor: "convertedClient",
        cell: ({ row }) =>
          row.convertedClient ? (
            <div>
              <p className="font-medium text-foreground">
                {row.convertedClient.companyName}
              </p>
              <p className="text-xs text-muted-foreground">
                {row.convertedClient.clientCode}
              </p>
            </div>
          ) : (
            <span className="text-muted-foreground">N/A</span>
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
        header: "Source",
        accessor: "source",
        cell: ({ row }) => (
          <span className="text-foreground">{row.source || "N/A"}</span>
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

  const conversionRate = Math.min(
    100,
    Math.max(0, Number(summary.conversionRate || 0)),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Lead Conversion</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyze lead conversion performance and successful client
            acquisition.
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={summary.totalLeads ?? 0}
          icon={Users}
          description="Leads created in selected period"
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Converted Leads"
          value={summary.convertedLeads ?? 0}
          icon={UserCheck}
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Lost Leads"
          value={summary.lostLeads ?? 0}
          icon={XCircle}
          iconClassName="bg-destructive/15 text-destructive"
        />

        <StatCard
          title="Conversion Rate"
          value={`${conversionRate.toFixed(2)}%`}
          icon={TrendingUp}
          description="Converted leads / total leads"
          iconClassName="bg-accent/15 text-accent"
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-foreground">
                Overall Conversion Performance
              </h3>
              <p className="text-xs text-muted-foreground">
                Conversion rate for the selected period
              </p>
            </div>
          </div>

          <p className="text-2xl font-bold text-foreground">
            {conversionRate.toFixed(2)}%
          </p>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${conversionRate}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{summary.convertedLeads ?? 0} converted</span>
          <span>{summary.totalLeads ?? 0} total leads</span>
        </div>
      </div>

      <DataTable
        title="Employee-wise Conversion Performance"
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
        title="Converted Lead Details"
        columns={convertedLeadColumns}
        data={report.convertedLeads}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by lead, client or employee"
        searchFields={["leadCode", "leadName", "companyName", "source"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default LeadConversion;
