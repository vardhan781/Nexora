import React from "react";
import { Modal } from "../Modal";
import { StatusBadge } from "../StatusBadge";
import { CalendarDays, FileText, User, Flag, Hash } from "lucide-react";
import { formatDate } from "../../utils/dateUtils";

export const ViewTaskModal = ({ open, onCancel, taskData }) => {
  if (!taskData) {
    return null;
  }

  const getStatusVariant = (code) => {
    switch (code) {
      case "COMPLETED":
        return "success";

      case "PENDING":
        return "warning";

      case "IN_PROGRESS":
        return "info";

      case "CANCELLED":
        return "danger";

      default:
        return "default";
    }
  };

  const getPriorityVariant = (code) => {
    switch (code) {
      case "HIGH":
      case "CRITICAL":
        return "danger";

      case "MEDIUM":
        return "warning";

      case "LOW":
        return "success";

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
      title="Task Details"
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
              <p
                className="
                text-xs
                text-muted-foreground
              "
              >
                Task Code
              </p>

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

                {taskData.taskCode}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <StatusBadge
                text={taskData.taskStatus?.name || "-"}
                variant={getStatusVariant(taskData.taskStatus?.code)}
              />

              <StatusBadge
                text={taskData.taskPriority?.name || "-"}
                variant={getPriorityVariant(taskData.taskPriority?.code)}
              />
            </div>
          </div>
        </div>

        <div
          className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-4
        "
        >
          <InfoItem icon={<FileText />} label="Title" value={taskData.title} />

          <InfoItem
            icon={<User />}
            label="Assigned To"
            value={
              taskData.assignedTo
                ? `${taskData.assignedTo.firstName}
              ${taskData.assignedTo.lastName}`
                : "-"
            }
          />

          <InfoItem
            icon={<User />}
            label="Assigned By"
            value={
              taskData.assignedBy
                ? `${taskData.assignedBy.firstName}
              ${taskData.assignedBy.lastName}`
                : "-"
            }
          />

          <InfoItem
            icon={<CalendarDays />}
            label="Start Date"
            value={taskData.startDate ? formatDate(taskData.startDate) : "-"}
          />

          <InfoItem
            icon={<CalendarDays />}
            label="Due Date"
            value={taskData.dueDate ? formatDate(taskData.dueDate) : "-"}
          />

          <InfoItem
            icon={<CalendarDays />}
            label="Completed At"
            value={
              taskData.completedAt ? formatDate(taskData.completedAt) : "-"
            }
          />
        </div>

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
            Description
          </p>

          <p
            className="
            text-sm
            text-muted-foreground
            whitespace-pre-wrap
          "
          >
            {taskData.description || "No description available"}
          </p>
        </div>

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
            text-sm
            text-muted-foreground
            whitespace-pre-wrap
          "
          >
            {taskData.remarks || "No remarks available"}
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
        flex
        items-center
        gap-2
        text-xs
        text-muted-foreground
        mb-2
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
