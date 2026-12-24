import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Modal } from "../Modal";
import { toast } from "sonner";
import { formatDate } from "../../utils/dateUtils";
import Loader from "../Loader";

const ViewMyPayslipModal = ({ open, payslipId, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [payslip, setPayslip] = useState(null);

  const fetchPayslip = async () => {
    if (!payslipId) return;

    try {
      setLoading(true);

      const res = await api.get(`/payroll/my-payslips/${payslipId}`);

      if (res.data.success) {
        setPayslip(res.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch payslip details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) {
      setPayslip(null);
      return;
    }

    fetchPayslip();
  }, [open, payslipId]);

  const formatCurrency = (value) =>
    `₹ ${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOpenChange={(isOpen) => {
        if (!isOpen && onCancel) {
          onCancel();
        }
      }}
      title="My Payslip"
      size="2xl"
      showFooter={false}
    >
      <div className="min-h-[60vh]">
        {loading ? (
          <Loader />
        ) : !payslip ? (
          <div className="flex items-center justify-center py-16">
            <span className="text-muted-foreground">Payslip not found.</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Employee Information */}

            <div className="rounded-lg border border-border p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">
                Employee Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Employee</p>
                  <p className="font-medium">
                    {payslip.employee.employeeCode} -{" "}
                    {payslip.employee.firstName} {payslip.employee.lastName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Department</p>
                  <p className="font-medium">
                    {payslip.employee.department?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Designation</p>
                  <p className="font-medium">
                    {payslip.employee.designation?.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Payroll Period
                  </p>
                  <p className="font-medium">
                    {new Date(
                      payslip.payrollYear,
                      payslip.payrollMonth - 1,
                    ).toLocaleString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Generated On</p>
                  <p className="font-medium">
                    {formatDate(payslip.generatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Attendance Summary */}

            <div className="rounded-lg border border-border p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">
                Attendance Summary
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
                {[
                  { label: "Working", value: payslip.workingDays },
                  { label: "Present", value: payslip.presentDays },
                  { label: "Leave", value: payslip.leaveDays },
                  { label: "Absent", value: payslip.absentDays },
                  { label: "Payable", value: payslip.payableDays },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="text-lg font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Salary Components */}

            <div className="rounded-lg border border-border p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">
                Salary Components
              </h3>

              <div className="space-y-3">
                {payslip.salaryStructure.map((component, index) => (
                  <div
                    key={component.salaryComponent?._id || index}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-2"
                  >
                    <div>
                      <p className="font-medium">
                        {component.salaryComponent?.name || "N/A"}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {component.salaryComponent?.componentType || "-"}
                      </p>
                    </div>

                    <span className="font-semibold">
                      {formatCurrency(component.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Salary Summary */}

            <div className="rounded-lg border border-border p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">
                Salary Summary
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between gap-2">
                  <span>Gross Salary</span>
                  <span className="font-medium">
                    {formatCurrency(payslip.grossSalary)}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span>Total Earnings</span>
                  <span className="font-medium text-success">
                    {formatCurrency(payslip.totalEarnings)}
                  </span>
                </div>

                <div className="flex justify-between gap-2">
                  <span>Total Deductions</span>
                  <span className="font-medium text-destructive">
                    {formatCurrency(payslip.totalDeductions)}
                  </span>
                </div>

                <div className="border-t border-border pt-3 flex justify-between gap-2 text-lg font-semibold">
                  <span>Net Salary</span>
                  <span className="text-success">
                    {formatCurrency(payslip.netSalary)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ViewMyPayslipModal;
