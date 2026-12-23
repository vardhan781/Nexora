import React, { useState } from "react";
import {
  Wallet,
  ClipboardList,
  Users,
  ChartNoAxesCombined,
} from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import MonthlyPayrollSummary from "./MonthlyPayrollSummary";
import EmployeePayrollRegister from "./EmployeePayrollRegister";
import SalaryDeductionAnalysis from "./SalaryDeductionAnalysis";

const PayrollReport = () => {
  const [activeTab, setActiveTab] = useState("summary");

  const tabs = [
    {
      label: "Monthly Summary",
      value: "summary",
      icon: Wallet,
    },
    {
      label: "Employee Register",
      value: "register",
      icon: ClipboardList,
    },
    {
      label: "Salary & Deductions",
      value: "analysis",
      icon: ChartNoAxesCombined,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "summary":
        return <MonthlyPayrollSummary />;

      case "register":
        return <EmployeePayrollRegister />;

      case "analysis":
        return <SalaryDeductionAnalysis />;

      default:
        return <MonthlyPayrollSummary />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Payroll Reports
        </h1>
      </div>

      <ScrollableTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div className="min-w-0">{renderActiveReport()}</div>
    </div>
  );
};

export default PayrollReport;
