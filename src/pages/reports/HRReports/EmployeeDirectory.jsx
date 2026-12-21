import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { toast } from "sonner";

const EmployeeDirectory = () => {
  const [employees, setEmployees] = useState([]);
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

      const response = await api.get("/reports/hr/employee-directory");

      if (response.data.success) {
        setEmployees(response.data.data.employees || []);
      }
    } catch (error) {
      console.error("Employee directory report error:", error);
      toast.error("Failed to fetch employee directory report");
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
        header: "Official Email",
        accessor: "officialEmail",
      },
      {
        header: "Mobile",
        accessor: "mobileNumber",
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
        header: "Employee Type",
        accessor: "employeeType.name",
        cell: ({ row }) => row.employeeType?.name || "N/A",
      },
      {
        header: "Reporting Manager",
        accessor: "reportingManager.firstName",
        cell: ({ row }) =>
          row.reportingManager
            ? `${row.reportingManager.firstName} ${row.reportingManager.lastName || ""}`
            : "N/A",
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
        header: "Status",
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
    ],
    [],
  );

  return (
    <div>
      <DataTable
        title="Employee Directory"
        columns={columns}
        data={employees}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee code, name, or email"
        searchFields={[
          "employeeCode",
          "firstName",
          "lastName",
          "officialEmail",
          "mobileNumber",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default EmployeeDirectory;
