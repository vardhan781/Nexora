import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { UpsertLeadStatusModal } from "../components/modules/UpsertLeadStatusModal";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog } from "../components/AlertDialog";

const LeadStatus = () => {
  const [leadStatuses, setLeadStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [selectedLeadStatus, setSelectedLeadStatus] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadStatusToDelete, setLeadStatusToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchLeadStatuses = async () => {
    setLoading(true);

    try {
      const response = await api.get("/lead-status/lead-status");

      if (response.data.success) {
        setLeadStatuses(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching lead statuses:", error);
      toast.error("Failed to fetch lead status data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadStatuses();
  }, []);

  const handleAddClick = () => {
    setSelectedLeadStatus(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (row) => {
    setSelectedLeadStatus(row);
    setIsModalOpen(true);
  };

  const handleUpsertSubmit = async (formData) => {
    setUpsertLoading(true);

    try {
      if (selectedLeadStatus) {
        const res = await api.put(
          `/lead-status/${selectedLeadStatus._id}`,
          formData,
        );

        if (res.data.success) {
          toast.success("Lead status updated successfully");
        }
      } else {
        const res = await api.post("/lead-status/add", formData);

        if (res.data.success) {
          toast.success("Lead status created successfully");
        }
      }

      setIsModalOpen(false);
      setSelectedLeadStatus(null);

      await fetchLeadStatuses();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  const confirmDeleteLeadStatus = async () => {
    if (!leadStatusToDelete?._id) return;

    setDeleteLoading(true);

    try {
      const res = await api.delete(`/lead-status/${leadStatusToDelete._id}`);

      if (res.data.success) {
        toast.success("Lead status deleted successfully");

        setDeleteModalOpen(false);
        setLeadStatusToDelete(null);

        await fetchLeadStatuses();
      }
    } catch (error) {
      console.error("Delete error:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete lead status",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDelete = (row) => {
    setLeadStatusToDelete(row);
    setDeleteModalOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: "Lead Status Name",
        accessor: "name",
        cell: ({ value }) => (
          <span className="text-foreground font-medium">{value}</span>
        ),
      },

      {
        header: "Lead Status Code",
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
          Add Lead Status
        </Button>
      </div>

      <DataTable
        title="Lead Status"
        columns={columns}
        data={leadStatuses}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["name", "code"]}
        placeholderSearch="Search by name or code"
        enableQuickFilter={true}
        enablePagination={true}
        defaultPageSize={10}
      />

      <UpsertLeadStatusModal
        open={isModalOpen}
        leadStatusData={selectedLeadStatus}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedLeadStatus(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Lead Status"
        description={`Are you sure you want to delete "${
          leadStatusToDelete?.name || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteLeadStatus}
        onCancel={() => {
          setDeleteModalOpen(false);
          setLeadStatusToDelete(null);
        }}
      />
    </div>
  );
};

export default LeadStatus;
