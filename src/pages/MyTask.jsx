import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { Button } from "../components/Button";
import { Select } from "../components/Select";
import { StatusBadge } from "../components/StatusBadge";
import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";

import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  User,
} from "lucide-react";

import { toast } from "sonner";
import { formatDate } from "../utils/dateUtils";
import { TaskCommentsModal } from "../components/modules/TaskCommentsModal";

const MyTask = () => {
  const [tasks, setTasks] = useState([]);

  const [taskPriorities, setTaskPriorities] = useState([]);
  const [taskStatuses, setTaskStatuses] = useState([]);

  const [loading, setLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [commentTask, setCommentTask] = useState(null);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    taskStatus: "",
    taskPriority: "",
  });

  const fetchMyTasks = async () => {
    setLoading(true);

    try {
      const response = await api.get("/task/my/tasks", {
        params: {
          search: filters.search,
          taskStatus: filters.taskStatus,
          taskPriority: filters.taskPriority,
        },
      });

      if (response.data.success) {
        setTasks(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch your tasks",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskPriorities = async () => {
    try {
      const response = await api.get("/task-priority/task-priority");

      if (response.data.success) {
        setTaskPriorities(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch priorities",
      );
    }
  };

  const fetchTaskStatuses = async () => {
    try {
      const response = await api.get("/task-status/task-status");

      if (response.data.success) {
        setTaskStatuses(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to fetch statuses");
    }
  };

  useEffect(() => {
    fetchTaskPriorities();
    fetchTaskStatuses();
  }, []);

  useEffect(() => {
    fetchMyTasks();
  }, [filters]);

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

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: "",
      taskStatus: "",
      taskPriority: "",
    });
  };

  const handleStatusSelect = (taskId, statusId) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [taskId]: statusId,
    }));
  };

  const handleStatusChange = async (task) => {
    const statusId = selectedStatuses[task._id];

    if (!statusId || statusId === task.taskStatus?._id) {
      return;
    }

    setStatusUpdating(task._id);

    try {
      const response = await api.patch(`/task/my/${task._id}/status`, {
        taskStatus: statusId,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Task status updated successfully",
        );

        setSelectedStatuses((prev) => {
          const updated = { ...prev };
          delete updated[task._id];
          return updated;
        });

        await fetchMyTasks();
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to update task status",
      );
    } finally {
      setStatusUpdating(null);
    }
  };

  const handleComments = (task) => {
    setCommentTask(task);
    setCommentsModalOpen(true);
  };

  const getPriorityVariant = (code) => {
    if (code === "LOW") return "success";
    if (code === "MEDIUM") return "warning";
    if (code === "HIGH") return "danger";
    if (code === "CRITICAL") return "primary";

    return "default";
  };

  const getStatusVariant = (code) => {
    if (code === "PENDING") return "warning";
    if (code === "IN_PROGRESS") return "primary";
    if (code === "COMPLETED") return "success";
    if (code === "CANCELLED") return "danger";

    return "default";
  };

  const completedTasks = tasks.filter(
    (task) => task.taskStatus?.code === "COMPLETED",
  ).length;

  const pendingTasks = tasks.filter(
    (task) =>
      task.taskStatus?.code === "PENDING" ||
      task.taskStatus?.code === "IN_PROGRESS",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <ClipboardList className="h-6 w-6 text-primary" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                My Tasks
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                View and manage the tasks assigned to you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Tasks</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {tasks.length}
              </p>
            </div>

            <div className="rounded-lg bg-primary/10 p-3">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Pending / In Progress
              </p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {pendingTasks}
              </p>
            </div>

            <div className="rounded-lg bg-warning/10 p-3">
              <ClipboardList className="h-5 w-5 text-warning" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {completedTasks}
              </p>
            </div>

            <div className="rounded-lg bg-success/10 p-3">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="grid items-center grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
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

          <div className="lg:col-span-3">
            <Select
              name="taskStatus"
              value={filters.taskStatus}
              onChange={handleFilterChange}
              options={statusOptions}
              placeholder="Status"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              name="taskPriority"
              value={filters.taskPriority}
              onChange={handleFilterChange}
              options={priorityOptions}
              placeholder="Priority"
            />
          </div>

          <div className="lg:col-span-1">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResetFilters}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Task Count */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Showing
          <span className="mx-1 font-semibold text-foreground">
            {tasks.length}
          </span>
          {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <Loader />
        </div>
      ) : tasks.length === 0 ? (
        /* Empty State */
        <div className="rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex flex-col items-center justify-center">
            <ClipboardList className="mb-4 h-16 w-16 text-muted-foreground" />

            <h3 className="text-lg font-semibold text-foreground">
              No Tasks Found
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              You currently have no tasks matching your selected filters. Try
              changing your search or filter criteria.
            </p>

            {(filters.search || filters.taskStatus || filters.taskPriority) && (
              <Button
                className="mt-6"
                variant="outline"
                onClick={handleResetFilters}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Tasks */
        <div className="grid gap-5">
          {tasks.map((task) => {
            const priorityCode = task.taskPriority?.code;

            const priorityVariant = getPriorityVariant(priorityCode);

            const statusCode = task.taskStatus?.code;

            const statusVariant = getStatusVariant(statusCode);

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
                {/* Top Section */}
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

                {/* Description */}
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {task.description || "No description available."}
                </p>

                {/* Information */}
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {/* Assigned By */}
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Assigned By
                      </p>

                      <p className="font-medium text-foreground">
                        {task.assignedBy?.firstName || ""}{" "}
                        {task.assignedBy?.lastName || ""}
                      </p>
                    </div>
                  </div>

                  {/* Due Date */}
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Due Date</p>

                      <p className="font-medium text-foreground">
                        {task.dueDate
                          ? formatDate(task.dueDate)
                          : "No due date"}
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <p className="mb-2 text-xs text-muted-foreground">
                      Current Status
                    </p>

                    <StatusBadge
                      text={task.taskStatus?.name}
                      variant={statusVariant}
                    />
                  </div>
                </div>

                <div className="my-5 border-t border-border" />

                {/* Bottom Section */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      Created {formatDate(task.createdAt)}
                    </span>

                    {task.completedAt && (
                      <span className="ml-3 text-xs text-success">
                        Completed {formatDate(task.completedAt)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    {/* Comments */}
                    <Button
                      variant="outline"
                      leftIcon={<MessageSquare className="h-4 w-4" />}
                      onClick={() => handleComments(task)}
                    >
                      Comments
                    </Button>

                    {/* Status Update */}
                    <div className="flex items-center gap-2">
                      <div className="min-w-45">
                        <Select
                          name={`taskStatus-${task._id}`}
                          value={
                            selectedStatuses[task._id] ||
                            task.taskStatus?._id ||
                            ""
                          }
                          onChange={(e) =>
                            handleStatusSelect(task._id, e.target.value)
                          }
                          options={statusOptions}
                          placeholder="Change Status"
                          disabled={statusUpdating === task._id}
                        />
                      </div>

                      <Button
                        onClick={() => handleStatusChange(task)}
                        disabled={
                          statusUpdating === task._id ||
                          !selectedStatuses[task._id] ||
                          selectedStatuses[task._id] === task.taskStatus?._id
                        }
                      >
                        {statusUpdating === task._id ? "Updating" : "Update"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <TaskCommentsModal
        open={commentsModalOpen}
        task={commentTask}
        onCancel={() => {
          setCommentsModalOpen(false);
          setCommentTask(null);
        }}
      />
    </div>
  );
};

export default MyTask;
