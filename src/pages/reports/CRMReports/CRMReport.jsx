import React, { useState } from "react";
import { GitBranch, TrendingUp, Users } from "lucide-react";

import { ScrollableTabs } from "../../../components/ScrollableTabs";

import LeadPipeline from "./LeadPipeline";
import LeadConversion from "./LeadConversion";
import ClientAssignment from "./ClientAssignment";

const CRMReport = () => {
  const [activeTab, setActiveTab] = useState("pipeline");

  const tabs = [
    {
      label: "Lead Pipeline",
      value: "pipeline",
      icon: GitBranch,
    },
    {
      label: "Lead Conversion",
      value: "conversion",
      icon: TrendingUp,
    },
    {
      label: "Client Assignment",
      value: "clients",
      icon: Users,
    },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "pipeline":
        return <LeadPipeline />;

      case "conversion":
        return <LeadConversion />;

      case "clients":
        return <ClientAssignment />;

      default:
        return <LeadPipeline />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">CRM Reports</h1>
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

export default CRMReport;
