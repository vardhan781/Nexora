import React, { useState } from "react";
import { CalendarDays, CalendarRange, ClockAlert } from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import DailyAttendanceReport from "./DailyAttendanceReport";
import MonthlyAttendanceSummary from "./MonthlyAttendanceSummary";
import LateEarlyAttendanceReport from "./LateEarlyAttendanceReport";

const AttendanceReport = () => {
  const [activeTab, setActiveTab] = useState("daily");

  const tabs = [
    {
      label: "Daily Attendance",
      value: "daily",
      icon: CalendarDays,
    },
    {
      label: "Monthly Summary",
      value: "monthly",
      icon: CalendarRange,
    },
    {
      label: "Late & Early Checkout",
      value: "late-early",
      icon: ClockAlert,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "daily":
        return <DailyAttendanceReport />;

      case "monthly":
        return <MonthlyAttendanceSummary />;

      case "late-early":
        return <LateEarlyAttendanceReport />;

      default:
        return <DailyAttendanceReport />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Attendance Reports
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

export default AttendanceReport;
