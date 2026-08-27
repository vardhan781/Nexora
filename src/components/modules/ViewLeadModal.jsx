import React from "react";
import { Modal } from "../Modal";
import { StatusBadge } from "../StatusBadge";
import {
  Building2,
  CalendarDays,
  FileText,
  Hash,
  Mail,
  Phone,
  User,
  Globe,
} from "lucide-react";
import { formatDate } from "../../utils/dateUtils";

export const ViewLeadModal = ({ open, onCancel, leadData }) => {
  if (!leadData) {
    return null;
  }

  const getStatusVariant = (code) => {
    switch (code) {
      case "NEW":
        return "info";

      case "CONTACTED":
        return "primary";

      case "QUALIFIED":
        return "success";

      case "PROPOSAL":
        return "warning";

      case "NEGOTIATION":
        return "warning";

      case "CONVERTED":
        return "success";

      case "LOST":
        return "danger";

      default:
        return "default";
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(value) => {
        if (!value) onCancel();
      }}
      title="Lead Details"
      showFooter={false}
      size="xl"
    >
      <div className="space-y-5">
        <div
          className="
            rounded-xl
            border
            border-border
            bg-muted/30
            p-4
          "
        >
          <div
            className="
              flex
              flex-col
              gap-3
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <p className="text-xs text-muted-foreground">Lead Code</p>

              <div
                className="
                  mt-1
                  flex
                  items-center
                  gap-2
                  font-semibold
                  text-foreground
                "
              >
                <Hash className="w-4 h-4" />

                {leadData.leadCode || "-"}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <StatusBadge
                text={leadData.leadStatus?.name || "-"}
                variant={getStatusVariant(leadData.leadStatus?.code)}
              />

              <StatusBadge
                text={leadData.leadSource?.name || "-"}
                variant="default"
              />
            </div>
          </div>
        </div>

        <div
          className="
            grid
            grid-cols-1
            gap-4
            md:grid-cols-2
          "
        >
          <InfoItem
            icon={<User />}
            label="Lead Name"
            value={leadData.leadName || "-"}
          />

          <InfoItem
            icon={<Building2 />}
            label="Company Name"
            value={leadData.companyName || "-"}
          />

          <InfoItem
            icon={<Mail />}
            label="Email"
            value={leadData.email || "-"}
          />

          <InfoItem
            icon={<Phone />}
            label="Mobile Number"
            value={leadData.mobileNumber || "-"}
          />

          <InfoItem
            icon={<Globe />}
            label="Lead Source"
            value={leadData.leadSource?.name || "-"}
          />

          <InfoItem
            icon={<User />}
            label="Assigned To"
            value={
              leadData.assignedTo
                ? `${leadData.assignedTo.firstName || ""} ${
                    leadData.assignedTo.lastName || ""
                  }`.trim()
                : "-"
            }
          />

          <InfoItem
            icon={<CalendarDays />}
            label="Created At"
            value={leadData.createdAt ? formatDate(leadData.createdAt) : "-"}
          />
        </div>

        {leadData.convertedClient && (
          <div
            className="
              rounded-xl
              border
              border-border
              bg-muted/30
              p-4
            "
          >
            <p className="mb-2 text-sm font-medium text-foreground">
              Converted Client
            </p>

            <p className="text-sm text-muted-foreground">
              Client conversion details will be available here.
            </p>
          </div>
        )}

        <div
          className="
            rounded-xl
            border
            border-border
            bg-card
            p-4
          "
        >
          <p
            className="
              mb-2
              text-sm
              font-medium
              text-foreground
            "
          >
            Remarks
          </p>

          <p
            className="
              whitespace-pre-wrap
              text-sm
              text-muted-foreground
            "
          >
            {leadData.remarks || "No remarks available"}
          </p>
        </div>
      </div>
    </Modal>
  );
};

const InfoItem = ({ icon, label, value }) => {
  return (
    <div
      className="
        rounded-xl
        border
        border-border
        bg-card
        p-4
      "
    >
      <div
        className="
          mb-2
          flex
          items-center
          gap-2
          text-xs
          text-muted-foreground
        "
      >
        {React.cloneElement(icon, {
          className: "w-4 h-4",
        })}

        {label}
      </div>

      <p
        className="
          text-sm
          font-medium
          text-foreground
        "
      >
        {value}
      </p>
    </div>
  );
};
