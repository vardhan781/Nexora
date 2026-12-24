import React, { useEffect, useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { toast } from "sonner";

import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import ViewMyPayslipModal from "../components/modules/ViewMyPayslipModal";
import { formatDate } from "../utils/dateUtils";

const MyPayslips = () => {
  const [payslips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  const fetchPayslips = async () => {
    try {
      setLoading(true);

      const res = await api.get("/payroll/my-payslips");

      if (res.data.success) {
        const sanitizedData = res.data.data.map((payslip) => ({
          ...payslip,

          payrollPeriod: `${new Date(
            payslip.payrollYear,
            payslip.payrollMonth - 1,
          ).toLocaleString("en-IN", {
            month: "long",
          })} ${payslip.payrollYear}`,

          generatedDate: formatDate(payslip.generatedAt),
        }));

        setPayslips(sanitizedData);
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to fetch payslips.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayslips();
  }, []);

  const handleViewPayslip = (row) => {
    setSelectedPayslip(row);
    setIsViewModalOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: "Payroll Period",
        accessor: "payrollPeriod",
        cell: ({ value }) => <span className="font-medium">{value}</span>,
      },

      {
        header: "Working Days",
        accessor: "workingDays",
        align: "center",
      },

      {
        header: "Payable Days",
        accessor: "payableDays",
        align: "center",
      },

      {
        header: "Gross Salary",
        accessor: "grossSalary",
        align: "right",
        cell: ({ value }) => (
          <span className="font-medium">
            ₹ {Number(value).toLocaleString("en-IN")}
          </span>
        ),
      },

      {
        header: "Deductions",
        accessor: "totalDeductions",
        align: "right",
        cell: ({ value }) => (
          <span className="font-medium text-destructive">
            ₹ {Number(value).toLocaleString("en-IN")}
          </span>
        ),
      },

      {
        header: "Net Salary",
        accessor: "netSalary",
        align: "right",
        cell: ({ value }) => (
          <span className="font-semibold text-success">
            ₹ {Number(value).toLocaleString("en-IN")}
          </span>
        ),
      },

      {
        header: "Generated",
        accessor: "generatedDate",
      },

      {
        header: "Actions",
        accessor: "actions",
        exportable: false,
        align: "center",
        cell: ({ row }) => (
          <button
            type="button"
            className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-muted transition-all duration-200 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              handleViewPayslip(row);
            }}
          >
            <Eye className="w-4 h-4" />
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">My Payslips</h2>

        <p className="text-sm text-muted-foreground mt-1">
          View your monthly salary details and payslip history.
        </p>
      </div>

      <DataTable
        title="Payslip History"
        columns={columns}
        data={payslips}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["payrollPeriod"]}
        placeholderSearch="Search payroll month"
        enablePagination={true}
        defaultPageSize={10}
      />

      <ViewMyPayslipModal
        open={isViewModalOpen}
        payslipId={selectedPayslip?._id}
        onCancel={() => {
          setIsViewModalOpen(false);
          setSelectedPayslip(null);
        }}
      />
    </div>
  );
};

export default MyPayslips;
