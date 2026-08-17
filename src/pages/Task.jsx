import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { StatusBadge } from "../components/StatusBadge";
import { AlertDialog } from "../components/AlertDialog";

import { UpsertTaskModal } from "../components/modules/UpsertTaskModal";
import { ViewTaskModal } from "../components/modules/ViewTaskModal";

import {
  Calendar,
  ClipboardList,
  Edit,
  Eye,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";

import { toast } from "sonner";
import { formatDate } from "../utils/dateUtils";
import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";

const Task = () => {
  const [tasks, setTasks] = useState([]);

  const [employees, setEmployees] = useState([]);

  const [taskPriorities, setTaskPriorities] = useState([]);

  const [taskStatuses, setTaskStatuses] = useState([]);

  const [loading, setLoading] = useState(false);

  const [upsertLoading, setUpsertLoading] = useState(false);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);

  const [viewTask, setViewTask] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [taskToDelete, setTaskToDelete] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    taskStatus: "",
    taskPriority: "",
    assignedTo: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalRecords: 0,
  });

  const fetchTasks = async () => {
    setLoading(true);

    try {
      const response = await api.get("/task", {
        params: {
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        },
      });

      if (response.data.success) {
        setTasks(response.data.data.tasks);

        setPagination((prev) => ({
          ...prev,
          totalPages: response.data.data.pagination.totalPages,
          totalRecords: response.data.data.pagination.totalRecords,
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees/employees");

      if (response.data.success) {
        setEmployees(response.data.data);
      }
    } catch (error) {
      toast.error("Failed to fetch employees");
    }
  };

  const fetchTaskPriorities = async () => {
    try {
      const response = await api.get("/task-priority/task-priority");

      if (response.data.success) {
        setTaskPriorities(response.data.data);
      }
    } catch (error) {
      toast.error("Failed to fetch priorities");
    }
  };

  const fetchTaskStatuses = async () => {
    try {
      const response = await api.get("/task-status/task-status");

      if (response.data.success) {
        setTaskStatuses(response.data.data);
      }
    } catch (error) {
      toast.error("Failed to fetch statuses");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchTaskPriorities();
    fetchTaskStatuses();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [pagination.page, filters]);

  const employeeOptions = useMemo(() => {
    return employees.map((emp) => ({
      value: emp._id,
      label: `${emp.employeeCode} - ${emp.firstName} ${emp.lastName}`,
    }));
  }, [employees]);

  const priorityOptions = useMemo(() => {
    return taskPriorities.map((priority) => ({
      value: priority._id,
      label: priority.name,
    }));
  }, [taskPriorities]);

  const statusOptions = useMemo(() => {
    return taskStatuses.map((status) => ({
      value: status._id,
      label: status.name,
    }));
  }, [taskStatuses]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setPagination((prev) => ({
      ...prev,
      page: 1,
    }));

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddTask = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleViewTask = (task) => {
    setViewTask(task);
    setIsViewModalOpen(true);
  };

  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setDeleteModalOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;

    setDeleteLoading(true);

    try {
      const response = await api.delete(`/task/${taskToDelete._id}`);

      if (response.data.success) {
        toast.success(response.data.message);
        setDeleteModalOpen(false);
        fetchTasks();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleUpsertSubmit = async (data) => {
    setUpsertLoading(true);

    try {
      if (selectedTask) {
        await api.put(`/task/${selectedTask._id}`, data);

        toast.success("Task updated successfully");
      } else {
        await api.post("/task/add", data);

        toast.success("Task created successfully");
      }

      setIsModalOpen(false);

      setSelectedTask(null);

      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">
            Task Management
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage, assign and monitor employee tasks efficiently.
          </p>
        </div>

        <Button
          rightIcon={<Plus className="w-4 h-4" />}
          onClick={handleAddTask}
        >
          Add Task
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="grid items-center grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SearchBar
              placeholder="Search task code or title..."
              fullWidth={true}
              onSearch={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  search: value,
                }))
              }
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              name="taskStatus"
              value={filters.taskStatus}
              onChange={handleFilterChange}
              options={statusOptions}
              placeholder="Status"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              name="taskPriority"
              value={filters.taskPriority}
              onChange={handleFilterChange}
              options={priorityOptions}
              placeholder="Priority"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              name="assignedTo"
              value={filters.assignedTo}
              onChange={handleFilterChange}
              options={employeeOptions}
              placeholder="Assigned Employee"
            />
          </div>

          <div className="lg:col-span-1">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setFilters({
                  search: "",
                  taskStatus: "",
                  taskPriority: "",
                  assignedTo: "",
                });

                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Showing
          <span className="mx-1 font-semibold text-foreground">
            {tasks.length}
          </span>
          of
          <span className="mx-1 font-semibold text-foreground">
            {pagination.totalRecords}
          </span>
          tasks
        </span>
      </div>

      {loading ? (
        <div className="flex h-screen items-center justify-center">
          <Loader />
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex flex-col items-center justify-center">
            <ClipboardList className="w-16 h-16 text-muted-foreground mb-4" />

            <h3 className="text-lg font-semibold text-foreground">
              No Tasks Found
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              There are no tasks matching your current filters. Try changing
              your search criteria or create a new task.
            </p>

            <Button
              className="mt-6"
              rightIcon={<Plus className="w-4 h-4" />}
              onClick={handleAddTask}
            >
              Create Task
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5">
          {tasks.map((task) => {
            const priorityCode = task.taskPriority?.code;

            let priorityVariant = "default";

            if (priorityCode === "LOW") priorityVariant = "success";
            else if (priorityCode === "MEDIUM") priorityVariant = "warning";
            else if (priorityCode === "HIGH") priorityVariant = "danger";
            else if (priorityCode === "CRITICAL") priorityVariant = "primary";

            const statusCode = task.taskStatus?.code;

            let statusVariant = "default";

            if (statusCode === "PENDING") statusVariant = "warning";
            else if (statusCode === "IN_PROGRESS") statusVariant = "primary";
            else if (statusCode === "COMPLETED") statusVariant = "success";
            else if (statusCode === "CANCELLED") statusVariant = "danger";

            return (
              <div
                key={task._id}
                className="
          group
          rounded-xl
          border
          border-border
          bg-card
          p-5
          transition-all
          duration-300
          hover:border-primary/30
          hover:shadow-lg
        "
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                      {task.taskCode}
                    </span>

                    <h3 className="mt-2 text-xl font-semibold text-foreground">
                      {task.title}
                    </h3>
                  </div>

                  <StatusBadge
                    text={task.taskPriority?.name}
                    variant={priorityVariant}
                    className="self-start"
                  />
                </div>

                <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {task.description || "No description available."}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Assigned To
                      </p>

                      <p className="font-medium text-foreground">
                        {task.assignedTo?.firstName} {task.assignedTo?.lastName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Due Date</p>

                      <p className="font-medium text-foreground">
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">
                        Status
                      </p>

                      <StatusBadge
                        text={task.taskStatus?.name}
                        variant={statusVariant}
                      />
                    </div>
                  </div>
                </div>

                <div className="my-5 border-t border-border" />

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <span className="text-xs text-muted-foreground">
                    Created {formatDate(task.createdAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewTask(task)}
                      className="
                flex
                items-center
                justify-center
                rounded-lg
                border
                border-border
                p-2
                transition-all
                hover:bg-muted
                cursor-pointer
              "
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditTask(task)}
                      className="
                flex
                items-center
                justify-center
                rounded-lg
                border
                border-border
                p-2
                transition-all
                hover:bg-primary/10
                hover:text-primary
                cursor-pointer
              "
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(task)}
                      className="
                flex
                items-center
                justify-center
                rounded-lg
                border
                border-border
                p-2
                transition-all
                hover:bg-destructive/10
                hover:text-destructive
                cursor-pointer
              "
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Page{" "}
          <span className="font-semibold text-foreground">
            {pagination.page}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">
            {pagination.totalPages}
          </span>
        </p>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={pagination.page === 1}
            onClick={() =>
              setPagination((prev) => ({
                ...prev,
                page: prev.page - 1,
              }))
            }
            className="
                rounded-lg
                border
                border-border
                px-3
                py-2
                text-sm
                text-foreground
                transition-all
                hover:bg-muted
                disabled:pointer-events-none
                disabled:opacity-40
                cursor-pointer
              "
          >
            Previous
          </button>

          {Array.from(
            {
              length: pagination.totalPages,
            },
            (_, index) => index + 1,
          ).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  page,
                }))
              }
              className={`
                  rounded-lg
                  px-3
                  py-2
                  text-sm
                  transition-all
                  cursor-pointer
                  ${
                    pagination.page === page
                      ? "bg-primary text-primary-foreground"
                      : "border border-border hover:bg-muted"
                  }
                `}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={pagination.page === pagination.totalPages}
            onClick={() =>
              setPagination((prev) => ({
                ...prev,
                page: prev.page + 1,
              }))
            }
            className="
                rounded-lg
                border
                border-border
                px-3
                py-2
                text-sm
                text-foreground
                transition-all
                hover:bg-muted
                disabled:pointer-events-none
                disabled:opacity-40
                cursor-pointer
              "
          >
            Next
          </button>
        </div>
      </div>

      <UpsertTaskModal
        open={isModalOpen}
        taskData={selectedTask}
        employees={employees}
        taskPriorities={taskPriorities}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <ViewTaskModal
        open={isViewModalOpen}
        taskData={viewTask}
        onCancel={() => {
          setIsViewModalOpen(false);
          setViewTask(null);
        }}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Task"
        description={`Are you sure you want to delete "${
          taskToDelete?.title || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteTask}
        onCancel={() => {
          setDeleteModalOpen(false);
          setTaskToDelete(null);
        }}
      />
    </div>
  );
};

export default Task;
