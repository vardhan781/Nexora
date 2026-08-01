import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { UpsertTaskPriorityModal } from "../components/modules/UpsertTaskPriorityModal";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog } from "../components/AlertDialog";

const TaskPriority = () => {
  const [taskPriorities, setTaskPriorities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [selectedTaskPriority, setSelectedTaskPriority] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskPriorityToDelete, setTaskPriorityToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTaskPriorities = async () => {
    setLoading(true);

    try {
      const response = await api.get("/task-priority/task-priority");

      if (response.data.success) {
        setTaskPriorities(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching task priorities:", error);
      toast.error("Failed to fetch task priority data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskPriorities();
  }, []);

  const handleAddClick = () => {
    setSelectedTaskPriority(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (row) => {
    setSelectedTaskPriority(row);
    setIsModalOpen(true);
  };

  const handleUpsertSubmit = async (formData) => {
    setUpsertLoading(true);

    try {
      if (selectedTaskPriority) {
        const res = await api.put(
          `/task-priority/${selectedTaskPriority._id}`,
          formData,
        );

        if (res.data.success) {
          toast.success("Task priority updated successfully");
        }
      } else {
        const res = await api.post("/task-priority/add", formData);

        if (res.data.success) {
          toast.success("Task priority created successfully");
        }
      }

      setIsModalOpen(false);
      setSelectedTaskPriority(null);

      await fetchTaskPriorities();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  const confirmDeleteTaskPriority = async () => {
    if (!taskPriorityToDelete?._id) return;

    setDeleteLoading(true);

    try {
      const res = await api.delete(
        `/task-priority/${taskPriorityToDelete._id}`,
      );

      if (res.data.success) {
        toast.success("Task priority deleted successfully");

        setDeleteModalOpen(false);
        setTaskPriorityToDelete(null);

        await fetchTaskPriorities();
      }
    } catch (error) {
      console.error("Delete error:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete task priority",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDelete = (row) => {
    setTaskPriorityToDelete(row);
    setDeleteModalOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: "Task Priority Name",
        accessor: "name",
        cell: ({ value }) => (
          <span className="text-foreground font-medium">{value}</span>
        ),
      },

      {
        header: "Task Priority Code",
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
          Add Task Priority
        </Button>
      </div>

      <DataTable
        title="Task Priority"
        columns={columns}
        data={taskPriorities}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["name", "code"]}
        placeholderSearch="Search by name or code"
        enableQuickFilter={true}
        enablePagination={true}
        defaultPageSize={10}
      />

      <UpsertTaskPriorityModal
        open={isModalOpen}
        taskPriorityData={selectedTaskPriority}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedTaskPriority(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Task Priority"
        description={`Are you sure you want to delete "${
          taskPriorityToDelete?.name || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteTaskPriority}
        onCancel={() => {
          setDeleteModalOpen(false);
          setTaskPriorityToDelete(null);
        }}
      />
    </div>
  );
};

export default TaskPriority;
