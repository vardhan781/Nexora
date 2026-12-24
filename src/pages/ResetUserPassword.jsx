import React, { useEffect, useMemo, useState } from "react";
import { KeyRound, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { ResetUserPasswordModal } from "../components/modules/ResetUserPasswordModal";

const ResetUserPassword = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);

    try {
      const response = await api.get("/users/password-reset");

      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error(error.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleResetClick = (row) => {
    setSelectedUser(row);
    setIsModalOpen(true);
  };

  const handleResetPassword = async (formData) => {
    if (!selectedUser?._id) return;

    setResetLoading(true);

    try {
      const response = await api.patch(
        `/users/${selectedUser._id}/reset-password`,
        {
          newPassword: formData.newPassword,
        },
      );

      if (response.data.success) {
        toast.success("User password reset successfully");

        setIsModalOpen(false);
        setSelectedUser(null);
      }
    } catch (error) {
      console.error("Password reset error:", error);

      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setResetLoading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        header: "Name",
        accessor: "firstName",
        cell: ({ row }) => (
          <span className="text-foreground font-medium">
            {`${row.firstName} ${row.lastName || ""}`.trim()}
          </span>
        ),
      },
      {
        header: "Username",
        accessor: "username",
        cell: ({ value }) => (
          <span className="text-muted-foreground">{value}</span>
        ),
      },
      {
        header: "Email",
        accessor: "email",
        cell: ({ value }) => <span className="text-foreground">{value}</span>,
      },
      {
        header: "Role",
        accessor: "role",
        type: "select",
        cell: ({ value }) => (
          <code className="px-1.5 py-0.5 bg-muted border border-border rounded text-xs text-foreground">
            {value?.roleName || "No Role"}
          </code>
        ),
      },
      {
        header: "Employee",
        accessor: "employee",
        cell: ({ value }) => (
          <span className="text-muted-foreground text-sm">
            {value
              ? `${value.employeeCode} - ${value.firstName} ${value.lastName || ""}`
              : "Not Linked"}
          </span>
        ),
      },
      {
        header: "Actions",
        accessor: "actions",
        align: "center",
        exportable: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleResetClick(row);
            }}
            title="Reset Password"
            className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200 focus:outline-none cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-foreground font-semibold text-xl">
            Reset User Password
          </h2>

          <p className="text-sm text-muted-foreground mt-1">
            Manage and reset passwords for user accounts.
          </p>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground">
          <LockKeyhole className="w-5 h-5" />
          <span className="text-sm font-medium">
            {users.length} Active Accounts
          </span>
        </div>
      </div>

      <DataTable
        title="User Accounts"
        columns={columns}
        data={users}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["firstName", "lastName", "username", "email"]}
        placeholderSearch="Search by name, username, or email"
        enableQuickFilter={true}
        predefinedFilter={"role"}
        enablePagination={true}
        defaultPageSize={10}
      />

      <ResetUserPasswordModal
        open={isModalOpen}
        userData={selectedUser}
        loading={resetLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedUser(null);
        }}
        onSubmit={handleResetPassword}
      />
    </div>
  );
};

export default ResetUserPassword;
