import React from "react";
import { Modal } from "../Modal";

import {
  Building2,
  CalendarDays,
  Globe,
  Hash,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";

import { formatDate } from "../../utils/dateUtils";

export const ViewClientModal = ({ open, onCancel, clientData }) => {
  if (!clientData) {
    return null;
  }

  const address = clientData.address || {};

  const fullAddress = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Modal
      open={open}
      onOpenChange={(value) => {
        if (!value) onCancel();
      }}
      title="Client Details"
      showFooter={false}
      size="xl"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Client Code</p>

              <div className="mt-1 flex items-center gap-2 font-semibold text-foreground">
                <Hash className="h-4 w-4" />

                {clientData.clientCode}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
              <Building2 className="h-4 w-4" />

              {clientData.companyName}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Contact Information
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <InfoItem
              icon={<Building2 />}
              label="Company Name"
              value={clientData.companyName}
            />

            <InfoItem
              icon={<User />}
              label="Contact Person"
              value={clientData.contactPerson}
            />

            <InfoItem icon={<Mail />} label="Email" value={clientData.email} />

            <InfoItem
              icon={<Phone />}
              label="Mobile Number"
              value={clientData.mobileNumber}
            />

            <InfoItem
              icon={<Globe />}
              label="Website"
              value={clientData.website}
            />

            <InfoItem
              icon={<CalendarDays />}
              label="Created On"
              value={
                clientData.createdAt ? formatDate(clientData.createdAt) : "-"
              }
            />
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Address
          </h3>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Full Address</p>

                <p className="mt-1 whitespace-pre-wrap text-sm font-medium leading-6 text-foreground">
                  {fullAddress || "No address available"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Assignment
          </h3>

          <InfoItem
            icon={<User />}
            label="Assigned To"
            value={
              clientData.assignedTo
                ? `${clientData.assignedTo.firstName || ""} ${
                    clientData.assignedTo.lastName || ""
                  }`.trim()
                : "-"
            }
          />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Remarks
          </h3>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-muted p-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </div>

              <div className="min-w-0">
                <p className="text-sm leading-6 text-muted-foreground whitespace-pre-wrap">
                  {clientData.remarks || "No remarks available"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

const InfoItem = ({ icon, label, value }) => {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
        {React.cloneElement(icon, {
          className: "h-4 w-4",
        })}

        {label}
      </div>

      <p className="wrap-break-word text-sm font-medium text-foreground">
        {value || "-"}
      </p>
    </div>
  );
};
