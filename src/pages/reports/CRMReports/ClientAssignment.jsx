import React, { useEffect, useMemo, useState } from "react";
import { UserCheck, UserX, Building2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { Button } from "../../../components/Button";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";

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

const ClientAssignment = () => {
  const [report, setReport] = useState({
    summary: {},
    employeeSummary: [],
    unassignedClients: [],
    clients: [],
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/crm/client-assignment");

      if (response.data.success) {
        setReport(
          response.data.data || {
            summary: {},
            employeeSummary: [],
            unassignedClients: [],
            clients: [],
          },
        );
      }
    } catch (error) {
      console.error("Client assignment report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch client assignment report",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const summary = report.summary || {};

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
        header: "Designation",
        accessor: "designation",
        cell: ({ row }) => row.designation || "N/A",
      },
      {
        header: "Total Clients",
        accessor: "totalClients",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.totalClients ?? 0}
          </span>
        ),
      },
    ],
    [],
  );

  const clientColumns = useMemo(
    () => [
      {
        header: "Client Code",
        accessor: "clientCode",
      },
      {
        header: "Company Name",
        accessor: "companyName",
        cell: ({ row }) => (
          <div className="min-w-32">
            <p className="font-medium text-foreground">
              {row.companyName || "N/A"}
            </p>
            {row.contactPerson && (
              <p className="text-xs text-muted-foreground">
                {row.contactPerson}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Email",
        accessor: "email",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.email || "N/A"}
          </span>
        ),
      },
      {
        header: "Mobile",
        accessor: "mobileNumber",
        cell: ({ row }) => (
          <span className="text-foreground">{row.mobileNumber || "N/A"}</span>
        ),
      },
      {
        header: "Assigned To",
        accessor: "assignedTo",
        cell: ({ row }) =>
          row.assignedTo ? (
            <div>
              <p className="text-sm font-medium text-foreground">
                {row.assignedTo.employeeName}
              </p>
              <p className="text-xs text-muted-foreground">
                {row.assignedTo.employeeCode}
              </p>
            </div>
          ) : (
            <StatusBadge text="Unassigned" variant="warning" size="sm" />
          ),
      },
    ],
    [],
  );

  const unassignedColumns = useMemo(
    () => [
      {
        header: "Client Code",
        accessor: "clientCode",
      },
      {
        header: "Company Name",
        accessor: "companyName",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">
              {row.companyName || "N/A"}
            </p>
            {row.contactPerson && (
              <p className="text-xs text-muted-foreground">
                {row.contactPerson}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Email",
        accessor: "email",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.email || "N/A"}</span>
        ),
      },
      {
        header: "Mobile",
        accessor: "mobileNumber",
        cell: ({ row }) => (
          <span className="text-foreground">{row.mobileNumber || "N/A"}</span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Client Assignment</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Current client allocation across employees and unassigned clients.
          </p>
        </div>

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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Clients"
          value={summary.totalClients ?? 0}
          icon={Building2}
          description="Active clients in your accessible scope"
          iconClassName="bg-primary/10 text-primary"
        />

        <StatCard
          title="Assigned Clients"
          value={summary.assignedClients ?? 0}
          icon={UserCheck}
          description="Clients assigned to employees"
          iconClassName="bg-success/15 text-success"
        />

        <StatCard
          title="Unassigned Clients"
          value={summary.unassignedClients ?? 0}
          icon={UserX}
          description="Clients awaiting assignment"
          iconClassName="bg-warning/20 text-warning"
        />
      </div>

      <DataTable
        title="Employee-wise Client Distribution"
        columns={employeeColumns}
        data={report.employeeSummary}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee name or code"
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

      <DataTable
        title="All Client Assignments"
        columns={clientColumns}
        data={report.clients}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by client code, company or employee"
        searchFields={[
          "clientCode",
          "companyName",
          "contactPerson",
          "email",
          "mobileNumber",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      <DataTable
        title="Unassigned Clients"
        columns={unassignedColumns}
        data={report.unassignedClients}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search unassigned clients"
        searchFields={[
          "clientCode",
          "companyName",
          "contactPerson",
          "email",
          "mobileNumber",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default ClientAssignment;
