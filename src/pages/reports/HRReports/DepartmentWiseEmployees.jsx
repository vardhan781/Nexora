import React, { useEffect, useMemo, useState } from "react";
import api from "../../../api/axios";
import { DataTable } from "../../../components/DataTable";
import { StatusBadge } from "../../../components/StatusBadge";
import { toast } from "sonner";

const DepartmentWiseEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/hr/department-wise");

      if (response.data.success) {
        const data = response.data.data;

        const employeeList = (data.departments || []).flatMap((department) =>
          (department.employees || []).map((employee) => ({
            ...employee,
            departmentName:
              department.departmentName || employee.department?.name || "N/A",
            departmentCode:
              department.departmentCode || employee.department?.code || "N/A",
          })),
        );

        setEmployees(employeeList);
        setSummary(data.summary || {});
      }
    } catch (error) {
      console.error("Department report error:", error);
      toast.error("Failed to fetch department-wise report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const statusColorMap = {
    ACTIVE: "success",
    RESIGNED: "warning",
    NOTICE_PERIOD: "warning",
    PROBATION: "default",
    ON_LEAVE: "warning",
    TERMINATED: "danger",
  };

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
        accessor: "departmentName",
      },
      {
        header: "Department Code",
        accessor: "departmentCode",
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
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Employees</p>
          <h3 className="text-2xl font-semibold text-foreground mt-1">
            {summary.totalEmployees || 0}
          </h3>
        </div>

        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Departments</p>
          <h3 className="text-2xl font-semibold text-foreground mt-1">
            {summary.totalDepartments || 0}
          </h3>
        </div>
      </div>

      <DataTable
        title="Department-wise Employee Details"
        columns={columns}
        data={employees}
        loading={loading}
        enableSerialNumber
        enableSearch
        enableQuickFilter
        placeholderSearch="Search by employee, department, or designation"
        searchFields={[
          "employeeCode",
          "firstName",
          "lastName",
          "departmentName",
          "departmentCode",
        ]}
        enableExport={false}
        enablePagination
        defaultPageSize={10}
      />
    </div>
  );
};

export default DepartmentWiseEmployees;
