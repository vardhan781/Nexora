import React, { useState } from "react";
import { ChartPie, ClipboardList } from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import LeaveSummary from "./LeaveSummary";
import LeaveRequestHistory from "./LeaveRequestHistory";

const LeaveReport = () => {
  const [activeTab, setActiveTab] = useState("summary");

  const tabs = [
    {
      label: "Leave Summary",
      value: "summary",
      icon: ChartPie,
    },
    {
      label: "Leave Request History",
      value: "history",
      icon: ClipboardList,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "summary":
        return <LeaveSummary />;

      case "history":
        return <LeaveRequestHistory />;

      default:
        return <LeaveSummary />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Leave Reports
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

export default LeaveReport;
