import { useEffect, useRef, useState } from "react";
import api from "../../api/axios";
import { Modal } from "../Modal";
import { Select } from "../Select";
import { toast } from "sonner";
import {
  AttendanceSummaryGrid,
  EmployeeHeaderCard,
  NetPayableBanner,
  SalaryBreakdownCard,
} from "./PayrollSummarySections";

const attendanceItems = [
  { key: "workingDays", label: "Working Days" },
  { key: "presentDays", label: "Present Days" },
  { key: "leaveDays", label: "Leave Days" },
  { key: "absentDays", label: "Absent Days" },
  { key: "payableDays", label: "Payable Days" },
];

const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export const UpsertPayrollModal = ({
  open,
  onCancel,
  onSubmit,
  loading,
  employees,
  employeeLoading,
}) => {
  const employeeRef = useRef(null);
  const monthRef = useRef(null);
  const yearRef = useRef(null);
  const isFormValidRef = useRef(true);

  const [formData, setFormData] = useState({
    employee: "",
    payrollMonth: "",
    payrollYear: new Date().getFullYear(),
  });

  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    if (!open) return;

    setFormData({
      employee: "",
      payrollMonth: "",
      payrollYear: new Date().getFullYear(),
    });

    setPreview(null);
    setPreviewError("");
  }, [open]);

  useEffect(() => {
    if (
      !open ||
      !formData.employee ||
      !formData.payrollMonth ||
      !formData.payrollYear
    ) {
      setPreview(null);
      setPreviewError("");
      setPreviewLoading(false);
      return;
    }

    let isCancelled = false;

    const fetchPayrollPreview = async () => {
      try {
        setPreview(null);
        setPreviewError("");
        setPreviewLoading(true);

        const response = await api.post("/payroll/preview", {
          employee: formData.employee,
          payrollMonth: formData.payrollMonth,
          payrollYear: formData.payrollYear,
        });

        if (!isCancelled) {
          setPreview(response.data.data);
        }
      } catch (error) {
        if (!isCancelled) {
          setPreview(null);
          setPreviewError(
            error.response?.data?.message ||
              "Unable to generate payroll preview.",
          );
        }
      } finally {
        if (!isCancelled) {
          setPreviewLoading(false);
        }
      }
    };

    fetchPayrollPreview();

    return () => {
      isCancelled = true;
    };
  }, [open, formData.employee, formData.payrollMonth, formData.payrollYear]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const currentYear = new Date().getFullYear();

  const yearOptions = Array.from({ length: 5 }, (_, index) => ({
    value: currentYear - 2 + index,
    label: String(currentYear - 2 + index),
  }));

  const selectedMonth = monthOptions.find(
    (month) => Number(month.value) === Number(formData.payrollMonth),
  );

  const handleConfirmSubmit = () => {
    const isEmployeeValid = employeeRef.current?.validate();
    const isMonthValid = monthRef.current?.validate();
    const isYearValid = yearRef.current?.validate();

    if (!isEmployeeValid || !isMonthValid || !isYearValid) {
      isFormValidRef.current = false;
      return;
    }

    isFormValidRef.current = true;

    if (previewLoading || !preview || previewError) {
      toast.error("Please wait for a valid payroll preview.");
      return;
    }

    onSubmit(formData);
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          if (!isFormValidRef.current) {
            isFormValidRef.current = true;
            return;
          }

          if (onCancel) {
            onCancel();
          }
        }
      }}
      onConfirm={handleConfirmSubmit}
      loading={loading || employeeLoading}
      title="Generate Payroll"
      confirmText="Generate Payroll"
      cancelText="Cancel"
      size="3xl"
    >
      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            <Select
              ref={employeeRef}
              label="Employee"
              name="employee"
              placeholder="Select Employee"
              value={formData.employee}
              options={employees}
              onChange={handleChange}
              required
              requiredMessage="Employee is required"
            />

            <Select
              ref={monthRef}
              label="Payroll Month"
              name="payrollMonth"
              placeholder="Select Month"
              value={formData.payrollMonth}
              options={monthOptions}
              onChange={handleChange}
              required
              requiredMessage="Payroll month is required"
            />

            <Select
              ref={yearRef}
              label="Payroll Year"
              name="payrollYear"
              placeholder="Select Year"
              value={formData.payrollYear}
              options={yearOptions}
              onChange={handleChange}
              required
              requiredMessage="Payroll year is required"
            />
          </div>
        </section>

        {previewLoading && (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-muted-foreground">
            <div className="h-5 w-5 rounded-full border-2 border-border border-t-primary animate-spin" />
            Calculating payroll preview
          </div>
        )}

        {!previewLoading && previewError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-4">
            <p className="text-sm font-medium text-destructive">
              Payroll Preview Unavailable
            </p>
            <p className="text-sm text-destructive/90 mt-1">{previewError}</p>
          </div>
        )}

        {!previewLoading && preview && (
          <div className="space-y-6 pt-1">
            <EmployeeHeaderCard
              employee={preview.employee}
              periodLabel={`${selectedMonth?.label} ${preview.payrollYear}`}
            />

            <AttendanceSummaryGrid items={attendanceItems} data={preview} />

            <SalaryBreakdownCard
              grossSalary={preview.grossSalary}
              totalEarnings={preview.totalEarnings}
              totalDeductions={preview.totalDeductions}
            />

            <NetPayableBanner netSalary={preview.netSalary} />
          </div>
        )}

        {!preview &&
          !previewLoading &&
          !previewError &&
          (!formData.employee ||
            !formData.payrollMonth ||
            !formData.payrollYear) && (
            <div className="rounded-xl border border-dashed border-border bg-card/50 py-10 px-4 text-center">
              <p className="text-sm font-medium text-foreground">
                Payroll Preview
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Select an employee, month, and year above to calculate the
                payroll breakdown.
              </p>
            </div>
          )}
      </div>
    </Modal>
  );
};
