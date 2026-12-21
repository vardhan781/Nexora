import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { toast } from "sonner";

const EmployeeStatus = () => {
  const [employees, setEmployees] = useState([]);
  const [statusSummary, setStatusSummary] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);

  const statusColorMap = {
    ACTIVE: "success",
    RESIGNED: "warning",
    NOTICE_PERIOD: "warning",
    PROBATION: "default",
    ON_LEAVE: "warning",
    TERMINATED: "danger",
  };

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/hr/employee-status");

      if (response.data.success) {
        const data = response.data.data;

        setEmployees(data.employees || []);
        setStatusSummary(data.statusSummary || []);
        setSummary(data.summary || {});
      }
    } catch (error) {
      console.error("Employee status report error:", error);
      toast.error("Failed to fetch employee status report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const employeeColumns = useMemo(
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
        header: "Employee Status",
        accessor: "employeeStatus.name",
        cell: ({ row }) => {
          const code = row.employeeStatus?.code || "DEFAULT";

          return (
            <StatusBadge
              text={row.employeeStatus?.name || "N/A"}
              variant={statusColorMap[code] || "default"}
              size="sm"
            />
          );
        },
      },
      {
        header: "Record Status",
        accessor: "isActive",
        cell: ({ row }) => (
          <StatusBadge
            text={row.isActive ? "Active Record" : "Inactive Record"}
            variant={row.isActive ? "success" : "danger"}
            size="sm"
          />
        ),
      },
    ],
    [],
  );

  const statusColumns = useMemo(
    () => [
      {
        header: "Employee Status",
        accessor: "statusName",
      },
      {
        header: "Status Code",
        accessor: "statusCode",
      },
      {
        header: "Total Employees",
        accessor: "totalEmployees",
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Employees",
            value: summary.totalEmployees,
          },
          {
            label: "Active Records",
            value: summary.activeRecords,
          },
          {
            label: "Inactive Records",
            value: summary.inactiveRecords,
          },
          {
            label: "Status Groups",
            value: summary.statusGroups,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-border bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <h3 className="text-2xl font-semibold text-foreground mt-1">
              {item.value ?? 0}
            </h3>
          </div>
        ))}
      </div>

      {/* Status Summary */}
      <DataTable
        title="Employee Status Summary"
        columns={statusColumns}
        data={statusSummary}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />

      {/* Employee Details */}
      <DataTable
        title="Employee Status Details"
        columns={employeeColumns}
        data={employees}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code or name"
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
    </div>
  );
};

export default EmployeeStatus;
