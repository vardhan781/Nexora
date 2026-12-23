import React, { useState } from "react";
import { ChartNoAxesCombined, ListChecks, Clock3 } from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import EmployeeTaskPerformance from "./EmployeeTaskPerformance";
import TaskStatusPriority from "./TaskStatusPriority";
import TimesheetWorkHours from "./TimesheetWorkHours";

const TaskReport = () => {
  const [activeTab, setActiveTab] = useState("performance");

  const tabs = [
    {
      label: "Employee Task Performance",
      value: "performance",
      icon: ChartNoAxesCombined,
    },
    {
      label: "Status & Priority",
      value: "status-priority",
      icon: ListChecks,
    },
    {
      label: "Timesheet & Work Hours",
      value: "timesheet",
      icon: Clock3,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "performance":
        return <EmployeeTaskPerformance />;

      case "status-priority":
        return <TaskStatusPriority />;

      case "timesheet":
        return <TimesheetWorkHours />;

      default:
        return <EmployeeTaskPerformance />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Task & Timesheet Reports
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

export default TaskReport;
