import React, { useEffect, useMemo, useState } from "react";
import { Users, ClipboardCheck, ClipboardX, Clock } from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { DatePicker } from "../../../components/DatePicker";

const getTodayDate = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

const toApiDateString = (dateObj) => {
  if (!dateObj) return "";
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  if (Number.isNaN(d.getTime())) return "";

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatTime = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatHours = (value) => `${Number(value || 0).toFixed(2)} hrs`;

const statusVariantMap = {
  PRESENT: "success",
  LATE: "warning",
  HALF_DAY: "warning",
  ABSENT: "danger",
  LEAVE: "info",
  HOLIDAY: "default",
  WEEKLY_OFF: "default",
  W_F_H: "success",
  NOT_MARKED: "warning",
};

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const DailyAttendanceReport = () => {
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const maxDate = useMemo(() => getTodayDate(), []);

  useEffect(() => {
    const formattedDate = toApiDateString(selectedDate);
    if (!formattedDate) return;

    const fetchReport = async () => {
      try {
        setLoading(true);

        const response = await api.get("/reports/attendance/daily", {
          params: { date: formattedDate },
        });

        if (response.data.success) {
          setReport(response.data.data);
        }
      } catch (error) {
        console.error("Daily attendance report error:", error);
        toast.error(
          error.response?.data?.message ||
            "Failed to fetch daily attendance report",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [selectedDate]);

  const handleDateChange = (event) => {
    const nextValue = event?.target?.value;

    setSelectedDate(nextValue || getTodayDate());
  };

  const rows = report?.rows || [];

  const presentCount = rows.filter((row) =>
    ["PRESENT", "LATE", "W_F_H"].includes(row.statusCode),
  ).length;

  const absentCount = rows.filter((row) => row.statusCode === "ABSENT").length;

  const lateCount = rows.filter((row) => row.isLate).length;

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
        header: "Designation",
        accessor: "designation",
        cell: ({ row }) => row.designation || "N/A",
      },
      {
        header: "Check In",
        accessor: "checkInTime",
        cell: ({ row }) => formatTime(row.checkInTime),
      },
      {
        header: "Check Out",
        accessor: "checkOutTime",
        cell: ({ row }) => formatTime(row.checkOutTime),
      },
      {
        header: "Working Hours",
        accessor: "totalHours",
        cell: ({ row }) => formatHours(row.totalHours),
      },
      {
        header: "Late",
        accessor: "lateMinutes",
        cell: ({ row }) =>
          row.lateMinutes > 0 ? (
            <span className="font-medium text-warning">
              {row.lateMinutes} min
            </span>
          ) : (
            "—"
          ),
      },
      {
        header: "Overtime",
        accessor: "overtimeHours",
        cell: ({ row }) => formatHours(row.overtimeHours),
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
        header: "Status",
        accessor: "attendanceStatus",
        cell: ({ row }) => (
          <StatusBadge
            text={row.attendanceStatus || "N/A"}
            variant={statusVariantMap[row.statusCode] || "default"}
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
        <div className="w-full sm:w-56">
          <DatePicker
            name="attendanceDate"
            value={selectedDate}
            onChange={handleDateChange}
            maxDate={maxDate}
            dateFormat="DD-MM-YYYY"
            placeholder="Select date"
            clearable={false}
            size="md"
          />
        </div>

        <div className="sm:text-right">
          <h2 className="font-semibold text-foreground">Daily Attendance</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View employee attendance for a selected date.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={report?.totalEmployees ?? 0}
          icon={Users}
        />
        <StatCard
          title="Present / WFH"
          value={presentCount}
          icon={ClipboardCheck}
        />
        <StatCard title="Absent" value={absentCount} icon={ClipboardX} />
        <StatCard title="Late Arrivals" value={lateCount} icon={Clock} />
      </div>

      <DataTable
        title="Daily Employee Attendance"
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

export default DailyAttendanceReport;
