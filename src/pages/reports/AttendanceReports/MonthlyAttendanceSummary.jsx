import React, { useEffect, useMemo, useState } from "react";
import { Users, CalendarCheck, CalendarX, Clock } from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";

const currentDate = new Date();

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

const MonthlyAttendanceSummary = () => {
  const [month, setMonth] = useState(String(currentDate.getMonth() + 1));
  const [year, setYear] = useState(String(currentDate.getFullYear()));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);

        const response = await api.get("/reports/attendance/monthly", {
          params: { month, year },
        });

        if (response.data.success) {
          setRows(response.data.data.rows || []);
        }
      } catch (error) {
        console.error("Monthly attendance report error:", error);
        toast.error(
          error.response?.data?.message ||
            "Failed to fetch monthly attendance report",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [month, year]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (result, row) => {
          result.present += row.presentDays || 0;
          result.absent += row.absentDays || 0;
          result.late += row.lateDays || 0;
          result.hours += row.totalHours || 0;

          return result;
        },
        { present: 0, absent: 0, late: 0, hours: 0 },
      ),
    [rows],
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
        header: "Present",
        accessor: "presentDays",
      },
      {
        header: "Half Days",
        accessor: "halfDays",
      },
      {
        header: "Absent",
        accessor: "absentDays",
      },
      {
        header: "Leave",
        accessor: "leaveDays",
      },
      {
        header: "WFH",
        accessor: "workFromHomeDays",
      },
      {
        header: "Holidays",
        accessor: "holidayDays",
      },
      {
        header: "Weekly Off",
        accessor: "weeklyOffDays",
      },
      {
        header: "Late Days",
        accessor: "lateDays",
      },
      {
        header: "Early Checkout",
        accessor: "earlyCheckoutDays",
      },
      {
        header: "Total Hours",
        accessor: "totalHours",
        cell: ({ row }) => `${Number(row.totalHours || 0).toFixed(2)} hrs`,
      },
      {
        header: "Overtime",
        accessor: "overtimeHours",
        cell: ({ row }) => `${Number(row.overtimeHours || 0).toFixed(2)} hrs`,
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">
            Monthly Attendance Summary
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Employee-wise attendance breakdown for the selected month.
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Employees" value={rows.length} icon={Users} />
        <StatCard
          title="Total Present Days"
          value={totals.present}
          icon={CalendarCheck}
        />
        <StatCard
          title="Total Absent Days"
          value={totals.absent}
          icon={CalendarX}
        />
        <StatCard
          title="Total Working Hours"
          value={`${totals.hours.toFixed(2)} hrs`}
          icon={Clock}
        />
      </div>

      <DataTable
        title="Monthly Employee Attendance"
        columns={columns}
        data={rows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code, name, or department"
        searchFields={["employeeCode", "employeeName", "department"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default MonthlyAttendanceSummary;
