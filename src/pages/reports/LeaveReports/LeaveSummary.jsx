import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  CalendarCheck,
  CalendarMinus,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { Select } from "../../../components/Select";

const currentYear = new Date().getFullYear();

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

const LeaveSummary = () => {
  const [year, setYear] = useState(String(currentYear));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/leave/summary", {
        params: { year },
      });

      if (response.data.success) {
        setRows(response.data.data?.employees || []);
      }
    } catch (error) {
      console.error("Leave summary report error:", error);
      toast.error(
        error.response?.data?.message || "Failed to fetch leave summary report",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [year]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (result, employee) => {
          result.allocated += Number(employee.totalAllocatedDays || 0);
          result.used += Number(employee.totalUsedDays || 0);
          result.remaining += Number(employee.totalRemainingDays || 0);

          return result;
        },
        { allocated: 0, used: 0, remaining: 0 },
      ),
    [rows],
  );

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
        accessor: "leaveTypeBalances",
        cell: ({ row }) =>
          row.leaveTypeBalances?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {row.leaveTypeBalances.map((leave, index) => (
                <span
                  key={leave.leaveTypeId || index}
                  className="rounded-md border border-border bg-secondary px-2 py-1 text-xs text-foreground"
                  title={`${leave.leaveType || leave.leaveTypeCode} - ${leave.usedDays}/${leave.allocatedDays} days`}
                >
                  {leave.leaveTypeCode || leave.leaveType}- {leave.usedDays}/
                  {leave.allocatedDays}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">
              No leave allocation
            </span>
          ),
      },
      {
        header: "Allocated",
        accessor: "totalAllocatedDays",
        cell: ({ row }) => row.totalAllocatedDays ?? 0,
      },
      {
        header: "Used",
        accessor: "totalUsedDays",
        cell: ({ row }) => row.totalUsedDays ?? 0,
      },
      {
        header: "Remaining",
        accessor: "totalRemainingDays",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {row.totalRemainingDays ?? 0}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Leave Summary</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Employee-wise leave allocation and utilization.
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
        <StatCard title="Employees" value={rows.length} icon={Users} />

        <StatCard
          title="Allocated Days"
          value={totals.allocated}
          icon={CalendarDays}
        />

        <StatCard title="Used Days" value={totals.used} icon={CalendarCheck} />

        <StatCard
          title="Remaining Days"
          value={totals.remaining}
          icon={CalendarMinus}
        />
      </div>

      <DataTable
        title="Employee Leave Summary"
        columns={columns}
        data={rows}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code or name"
        searchFields={["employeeCode", "employeeName", "department"]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default LeaveSummary;
