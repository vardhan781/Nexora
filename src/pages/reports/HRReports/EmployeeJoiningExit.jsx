import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { toast } from "sonner";

const EmployeeJoiningExit = () => {
  const [report, setReport] = useState({
    summary: {},
    joiners: [],
    exits: [],
    note: "",
  });

  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/hr/joining-exit");

      if (response.data.success) {
        setReport(response.data.data);
      }
    } catch (error) {
      console.error("Joining and exit report error:", error);
      toast.error("Failed to fetch joining and exit report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const columns = useMemo(
    () => [
      {
        header: "Employee Code",
        accessor: "employeeCode",
      },
      {
        header: "Employee Name",
        accessor: "firstName",
        cell: ({ row }) =>
          `${row.firstName || ""} ${row.middleName ? `${row.middleName} ` : ""}${row.lastName || ""}`,
      },
      {
        header: "Department",
        accessor: "department.name",
        cell: ({ row }) => row.department?.name || "N/A",
      },
      {
        header: "Designation",
        accessor: "designation.name",
        cell: ({ row }) => row.designation?.name || "N/A",
      },
      {
        header: "Joining Date",
        accessor: "joiningDate",
        cell: ({ row }) =>
          row.joiningDate
            ? new Date(row.joiningDate).toLocaleDateString("en-IN")
            : "N/A",
      },
      {
        header: "Employee Status",
        accessor: "employeeStatus.name",
        cell: ({ row }) => {
          const code = row.employeeStatus?.code || "DEFAULT";

          const colorMap = {
            ACTIVE: "success",
            RESIGNED: "warning",
            TERMINATED: "danger",
            NOTICE_PERIOD: "warning",
            PROBATION: "default",
            ON_LEAVE: "warning",
          };

          return (
            <StatusBadge
              text={row.employeeStatus?.name || "N/A"}
              variant={colorMap[code] || "default"}
              size="sm"
            />
          );
        },
      },
    ],
    [],
  );

  const joiners = report.joiners || [];
  const exits = report.exits || [];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Employees",
            value: report.summary?.totalEmployees,
          },
          {
            label: "Total Joiners",
            value: report.summary?.totalJoiners,
          },
          {
            label: "Total Exits",
            value: report.summary?.totalExits,
          },
          {
            label: "Resigned / Terminated",
            value:
              (report.summary?.resignedEmployees || 0) +
              (report.summary?.terminatedEmployees || 0),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <h3 className="text-2xl font-semibold text-foreground mt-1">
              {item.value || 0}
            </h3>
          </div>
        ))}
      </div>

      {/* Joining Records */}
      <DataTable
        title="Employee Joining Records"
        columns={columns}
        data={joiners}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search joining employees"
        searchFields={[
          "employeeCode",
          "firstName",
          "lastName",
          "officialEmail",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      {/* Exit Records */}
      <DataTable
        title="Employee Exit Records"
        columns={columns}
        data={exits}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search exited employees"
        searchFields={[
          "employeeCode",
          "firstName",
          "lastName",
          "officialEmail",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      {report.note && (
        <p className="text-xs text-muted-foreground">{report.note}</p>
      )}
    </div>
  );
};

export default EmployeeJoiningExit;
