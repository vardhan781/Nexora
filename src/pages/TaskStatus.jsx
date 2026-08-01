import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { UpsertTaskStatusModal } from "../components/modules/UpsertTaskStatusModal";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog } from "../components/AlertDialog";

const TaskStatus = () => {
  const [taskStatuses, setTaskStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [selectedTaskStatus, setSelectedTaskStatus] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskStatusToDelete, setTaskStatusToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTaskStatuses = async () => {
    setLoading(true);

    try {
      const response = await api.get("/task-status/task-status");

      if (response.data.success) {
        setTaskStatuses(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching task statuses:", error);
      toast.error("Failed to fetch task status data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskStatuses();
  }, []);

  const handleAddClick = () => {
    setSelectedTaskStatus(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (row) => {
    setSelectedTaskStatus(row);
    setIsModalOpen(true);
  };

  const handleUpsertSubmit = async (formData) => {
    setUpsertLoading(true);

    try {
      if (selectedTaskStatus) {
        const res = await api.put(
          `/task-status/${selectedTaskStatus._id}`,
          formData,
        );

        if (res.data.success) {
          toast.success("Task status updated successfully");
        }
      } else {
        const res = await api.post("/task-status/add", formData);

        if (res.data.success) {
          toast.success("Task status created successfully");
        }
      }

      setIsModalOpen(false);
      setSelectedTaskStatus(null);
      await fetchTaskStatuses();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  const confirmDeleteTaskStatus = async () => {
    if (!taskStatusToDelete?._id) return;

    setDeleteLoading(true);

    try {
      const res = await api.delete(`/task-status/${taskStatusToDelete._id}`);

      if (res.data.success) {
        toast.success("Task status deleted successfully");
        setDeleteModalOpen(false);
        setTaskStatusToDelete(null);
        await fetchTaskStatuses();
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete task status",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDelete = (row) => {
    setTaskStatusToDelete(row);
    setDeleteModalOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: "Task Status Name",
        accessor: "name",
        cell: ({ value }) => (
          <span className="text-foreground font-medium">{value}</span>
        ),
      },
      {
        header: "Task Status Code",
        accessor: "code",
        cell: ({ value }) => (
          <code className="px-1.5 py-0.5 bg-muted border border-border rounded text-xs text-foreground">
            {value}
          </code>
        ),
      },
      {
        header: "Description",
        accessor: "description",
      },
      {
        header: "Actions",
        accessor: "actions",
        align: "center",
        exportable: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleUpdateClick(row);
              }}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200 focus:outline-none cursor-pointer"
            >
              <Edit className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(row);
              }}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 focus:outline-none cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-foreground font-semibold text-xl">Configuration</h2>

        <Button
          rightIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={handleAddClick}
        >
          Add Task Status
        </Button>
      </div>

      <DataTable
        title="Task Status"
        columns={columns}
        data={taskStatuses}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["name", "code"]}
        placeholderSearch="Search by name or code"
        enableQuickFilter={true}
        enablePagination={true}
        defaultPageSize={10}
      />

      <UpsertTaskStatusModal
        open={isModalOpen}
        taskStatusData={selectedTaskStatus}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedTaskStatus(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Task Status"
        description={`Are you sure you want to delete "${
          taskStatusToDelete?.name || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteTaskStatus}
        onCancel={() => {
          setDeleteModalOpen(false);
          setTaskStatusToDelete(null);
        }}
      />
    </div>
  );
};

export default TaskStatus;
