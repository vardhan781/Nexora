import React, { useEffect, useMemo, useState } from "react";
import { LogIn, LogOut, Users } from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { Select } from "../../../components/Select";

const currentDate = new Date();

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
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

const monthOptions = [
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
];

const yearOptions = Array.from({ length: 7 }, (_, index) => {
  const yearValue = String(currentDate.getFullYear() - 5 + index);
  return { value: yearValue, label: yearValue };
});

const LateEarlyAttendanceReport = () => {
  const [month, setMonth] = useState(String(currentDate.getMonth() + 1));
  const [year, setYear] = useState(String(currentDate.getFullYear()));

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);

        const response = await api.get("/reports/attendance/late-early", {
          params: { month, year },
        });

        if (response.data.success) {
          setReport(response.data.data);
        }
      } catch (error) {
        console.error("Late and early attendance report error:", error);
        toast.error(
          error.response?.data?.message ||
            "Failed to fetch late and early attendance report",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [month, year]);

  const rows = report?.rows || [];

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
        header: "Date",
        accessor: "attendanceDate",
        cell: ({ row }) => formatDate(row.attendanceDate),
      },
      {
        header: "Shift",
        accessor: "shiftName",
        cell: ({ row }) => row.shiftName || "N/A",
      },
      {
        header: "Check In",
        accessor: "checkInTime",
        cell: ({ row }) => formatTime(row.checkInTime),
      },
      {
        header: "Late Arrival",
        accessor: "lateMinutes",
        cell: ({ row }) =>
          row.isLate ? (
            <span className="font-medium text-warning">
              {row.lateMinutes} min
            </span>
          ) : (
            "—"
          ),
      },
      {
        header: "Check Out",
        accessor: "checkOutTime",
        cell: ({ row }) => formatTime(row.checkOutTime),
      },
      {
        header: "Early Checkout",
        accessor: "earlyCheckoutMinutes",
        cell: ({ row }) =>
          row.isEarlyCheckout ? (
            <span className="font-medium text-warning">
              {row.earlyCheckoutMinutes} min
            </span>
          ) : (
            "—"
          ),
      },
      {
        header: "Working Hours",
        accessor: "totalHours",
        cell: ({ row }) => `${Number(row.totalHours || 0).toFixed(2)} hrs`,
      },
      {
        header: "Status",
        accessor: "attendanceStatus",
        cell: ({ row }) => (
          <StatusBadge
            text={row.attendanceStatus || "N/A"}
            variant={row.statusCode === "ABSENT" ? "danger" : "default"}
            size="sm"
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Late Arrival & Early Checkout
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track employees arriving late or leaving before shift end.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40">
            <Select
              name="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              options={monthOptions}
              placeholder="Select month"
              size="md"
            />
          </div>

          <div className="w-28">
            <Select
              name="year"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              options={yearOptions}
              placeholder="Select year"
              size="md"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Records"
          value={report?.totalRecords ?? 0}
          icon={Users}
        />

        <StatCard
          title="Late Arrivals"
          value={report?.lateRecords ?? 0}
          icon={LogIn}
        />

        <StatCard
          title="Early Checkouts"
          value={report?.earlyCheckoutRecords ?? 0}
          icon={LogOut}
        />
      </div>

      <DataTable
        title="Late Arrival & Early Checkout Records"
        columns={columns}
        data={rows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code, name, or department"
        searchFields={[
          "employeeCode",
          "employeeName",
          "department",
          "shiftName",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default LateEarlyAttendanceReport;
