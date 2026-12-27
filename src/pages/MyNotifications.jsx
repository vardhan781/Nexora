import React, { useEffect, useState } from "react";
import api from "../api/axios";

import {
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  Trash2,
  Wallet,
  ClipboardList,
  Users,
  Clock,
  LoaderCircle,
} from "lucide-react";

import { Button } from "../components/Button";
import Loader from "../components/Loader";
import { toast } from "sonner";

const MyNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);

    try {
      const response = await api.get("/notification/my");

      if (response.data.success) {
        setNotifications(response.data.data || []);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch notifications",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "LEAVE_REQUESTED":
      case "LEAVE_APPROVED":
      case "LEAVE_REJECTED":
        return CalendarDays;

      case "PAYROLL_GENERATED":
        return Wallet;

      case "TASK_ASSIGNED":
        return ClipboardList;

      case "CLIENT_ASSIGNED":
        return Users;

      case "TIMESHEET_SUBMITTED":
        return Clock;

      default:
        return Bell;
    }
  };

  const handleMarkAsRead = async (id) => {
    setUpdatingId(id);

    try {
      const response = await api.patch(`/notification/${id}/read`);

      if (response.data.success) {
        setNotifications((prev) =>
          prev.map((notification) =>
            notification._id === id
              ? {
                  ...notification,
                  isRead: true,
                  readAt: new Date().toISOString(),
                }
              : notification,
          ),
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to mark notification as read",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    const hasUnread = notifications.some(
      (notification) => !notification.isRead,
    );

    if (!hasUnread) return;

    setMarkingAll(true);

    try {
      const response = await api.patch("/notification/read-all");

      if (response.data.success) {
        setNotifications((prev) =>
          prev.map((notification) => ({
            ...notification,
            isRead: true,
            readAt: notification.readAt || new Date().toISOString(),
          })),
        );

        toast.success(
          response.data.message || "All notifications marked as read",
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
          "Failed to mark all notifications as read",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async (id) => {
    setUpdatingId(id);

    try {
      const response = await api.delete(`/notification/${id}`);

      if (response.data.success) {
        setNotifications((prev) =>
          prev.filter((notification) => notification._id !== id),
        );

        toast.success("Notification deleted successfully");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to delete notification",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatNotificationDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  return (
    <div className="space-y-3">
      {/* Compact Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Notifications
          </h1>

          {unreadCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              {unreadCount} unread
            </span>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0}
          isLoading={markingAll}
          leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
        >
          Mark all read
        </Button>
      </div>

      {/* Sleek Feed Container */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 rounded-full bg-muted p-3">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </div>

            <p className="text-sm font-medium text-foreground">
              No notifications yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Activity updates will show up here when something happens.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const isUpdating = updatingId === notification._id;

              return (
                <div
                  key={notification._id}
                  className={`group flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-muted/40 ${
                    !notification.isRead ? "bg-primary/3" : ""
                  }`}
                >
                  {/* Compact Icon */}
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      notification.isRead
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <h2
                          className={`truncate text-sm ${
                            notification.isRead
                              ? "font-medium text-foreground/90"
                              : "font-semibold text-foreground"
                          }`}
                        >
                          {notification.title}
                        </h2>

                        {!notification.isRead && (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                            title="Unread"
                          />
                        )}
                      </div>

                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatNotificationDate(notification.createdAt)}
                      </span>
                    </div>

                    <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {notification.message}
                    </p>

                    {/* Actions */}
                    <div className="mt-1.5 flex items-center gap-3">
                      {!notification.isRead && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleMarkAsRead(notification._id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          Mark read
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleDelete(notification._id)}
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>

                      {isUpdating && (
                        <LoaderCircle className="h-3 w-3 animate-spin text-primary" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyNotifications;
