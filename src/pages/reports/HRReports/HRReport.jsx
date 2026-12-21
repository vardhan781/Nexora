import React, { useState } from "react";
import { Users, Building2, UserPlus, Activity } from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import EmployeeDirectory from "./EmployeeDirectory";
import DepartmentWiseEmployees from "./DepartmentWiseEmployees";
import EmployeeJoiningExit from "./EmployeeJoiningExit";
import EmployeeStatus from "./EmployeeStatus";

const HRReport = () => {
  const [activeTab, setActiveTab] = useState("directory");

  const tabs = [
    {
      label: "Employee Directory",
      value: "directory",
      icon: Users,
    },
    {
      label: "Department Wise",
      value: "department",
      icon: Building2,
    },
    {
      label: "Joining & Exit",
      value: "joining-exit",
      icon: UserPlus,
    },
    {
      label: "Employee Status",
      value: "status",
      icon: Activity,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "directory":
        return <EmployeeDirectory />;

      case "department":
        return <DepartmentWiseEmployees />;

      case "joining-exit":
        return <EmployeeJoiningExit />;

      case "status":
        return <EmployeeStatus />;

      default:
        return <EmployeeDirectory />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">HR Reports</h1>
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

export default HRReport;
