import React, { useEffect, useMemo, useState } from "react";
import { ClipboardList, CheckCircle2, XCircle, Clock3 } from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { Select } from "../../../components/Select";

const currentYear = new Date().getFullYear();

const formatDate = (value) => {
  if (!value) return "N/A";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusColorMap = {
  APPROVED: "success",
  REJECTED: "danger",
  PENDING: "warning",
};

const StatCard = ({ title, value, icon: Icon }) => (
  <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const LeaveRequestHistory = () => {
  const [year, setYear] = useState(String(currentYear));
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/leave/history", {
        params: { year },
      });

      if (response.data.success) {
        setRequests(response.data.data?.requests || []);
      }
    } catch (error) {
      console.error("Leave request history report error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch leave request history",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [year]);

  const approvedCount = requests.filter(
    (request) => request.statusCode === "APPROVED",
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.statusCode === "REJECTED",
  ).length;

  const pendingCount = requests.filter(
    (request) => request.statusCode === "PENDING",
  ).length;

  const yearOptions = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const y = String(currentYear - 5 + index);
        return { value: y, label: y };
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
        cell: ({ row }) => row.employeeName || "N/A",
      },
      {
        header: "Department",
        accessor: "department",
        cell: ({ row }) => row.department || "N/A",
      },
      {
        header: "Leave Type",
        accessor: "leaveType",
        cell: ({ row }) => row.leaveType || "N/A",
      },
      {
        header: "From Date",
        accessor: "fromDate",
        cell: ({ row }) => formatDate(row.fromDate),
      },
      {
        header: "To Date",
        accessor: "toDate",
        cell: ({ row }) => formatDate(row.toDate),
      },
      {
        header: "Days",
        accessor: "totalDays",
      },
      {
        header: "Reason",
        accessor: "reason",
        cell: ({ row }) => (
          <span className="block max-w-56 truncate" title={row.reason}>
            {row.reason || "N/A"}
          </span>
        ),
      },
      {
        header: "Approved By",
        accessor: "approvedBy",
        cell: ({ row }) => row.approvedBy || "N/A",
      },
      {
        header: "Status",
        accessor: "status",
        cell: ({ row }) => (
          <StatusBadge
            text={row.status || "Unknown"}
            variant={statusColorMap[row.statusCode] || "default"}
            size="sm"
          />
        ),
      },
      {
        header: "Applied On",
        accessor: "requestedAt",
        cell: ({ row }) => formatDate(row.requestedAt),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Leave Request History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review employee leave applications and their approval status.
          </p>
        </div>

        <Select
          name="year"
          value={year}
          onChange={(event) => setYear(event.target.value)}
          options={yearOptions}
          placeholder="Select year"
          size="sm"
          fullWidth={false}
          className="w-32 bg-background"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Requests"
          value={requests.length}
          icon={ClipboardList}
        />

        <StatCard title="Approved" value={approvedCount} icon={CheckCircle2} />

        <StatCard title="Rejected" value={rejectedCount} icon={XCircle} />

        <StatCard title="Pending" value={pendingCount} icon={Clock3} />
      </div>

      <DataTable
        title="Employee Leave Requests"
        columns={columns}
        data={requests}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee, leave type, or status"
        searchFields={[
          "employeeCode",
          "employeeName",
          "department",
          "leaveType",
          "status",
          "reason",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default LeaveRequestHistory;
