import React, { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { UpsertLeadSourceModal } from "../components/modules/UpsertLeadSourceModal";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog } from "../components/AlertDialog";

const LeadSource = () => {
  const [leadSources, setLeadSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [selectedLeadSource, setSelectedLeadSource] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadSourceToDelete, setLeadSourceToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchLeadSources = async () => {
    setLoading(true);

    try {
      const response = await api.get("/lead-source");

      if (response.data.success) {
        setLeadSources(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching lead sources:", error);
      toast.error("Failed to fetch lead source data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadSources();
  }, []);

  const handleAddClick = () => {
    setSelectedLeadSource(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (row) => {
    setSelectedLeadSource(row);
    setIsModalOpen(true);
  };

  const handleUpsertSubmit = async (formData) => {
    setUpsertLoading(true);

    try {
      if (selectedLeadSource) {
        const res = await api.put(
          `/lead-source/${selectedLeadSource._id}`,
          formData,
        );

        if (res.data.success) {
          toast.success("Lead source updated successfully");
        }
      } else {
        const res = await api.post("/lead-source/add", formData);

        if (res.data.success) {
          toast.success("Lead source created successfully");
        }
      }

      setIsModalOpen(false);
      setSelectedLeadSource(null);

      await fetchLeadSources();
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  const confirmDeleteLeadSource = async () => {
    if (!leadSourceToDelete?._id) return;

    setDeleteLoading(true);

    try {
      const res = await api.delete(`/lead-source/${leadSourceToDelete._id}`);

      if (res.data.success) {
        toast.success("Lead source deleted successfully");

        setDeleteModalOpen(false);
        setLeadSourceToDelete(null);

        await fetchLeadSources();
      }
    } catch (error) {
      console.error("Delete error:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete lead source",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDelete = (row) => {
    setLeadSourceToDelete(row);
    setDeleteModalOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: "Lead Source Name",
        accessor: "name",
        cell: ({ value }) => (
          <span className="text-foreground font-medium">{value}</span>
        ),
      },

      {
        header: "Lead Source Code",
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
          Add Lead Source
        </Button>
      </div>

      <DataTable
        title="Lead Source"
        columns={columns}
        data={leadSources}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={["name", "code"]}
        placeholderSearch="Search by name or code"
        enableQuickFilter={true}
        enablePagination={true}
        defaultPageSize={10}
      />

      <UpsertLeadSourceModal
        open={isModalOpen}
        leadSourceData={selectedLeadSource}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedLeadSource(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Lead Source"
        description={`Are you sure you want to delete "${
          leadSourceToDelete?.name || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteLeadSource}
        onCancel={() => {
          setDeleteModalOpen(false);
          setLeadSourceToDelete(null);
        }}
      />
    </div>
  );
};

export default LeadSource;
