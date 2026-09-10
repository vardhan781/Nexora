import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/Button";
import { AlertDialog } from "../components/AlertDialog";
import { UpsertClientModal } from "../components/modules/UpsertClientModal";
import { Edit, Plus, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";

const ManageClients = () => {
  const [clients, setClients] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  const fetchClients = async () => {
    setLoading(true);

    try {
      const response = await api.get("/client");

      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error(error.response?.data?.message || "Failed to fetch clients");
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
      console.error("Error fetching employees:", error);
      toast.error("Failed to fetch employees");
    }
  };

  useEffect(() => {
    fetchClients();
    fetchEmployees();
  }, []);

  const employeeOptions = useMemo(() => {
    return employees.map((employee) => ({
      value: employee._id,
      label: `${employee.employeeCode} - ${employee.firstName} ${employee.lastName}`,
    }));
  }, [employees]);

  const handleAddClick = () => {
    setSelectedClient(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (row) => {
    setSelectedClient(row);
    setIsModalOpen(true);
  };

  const handleUpsertSubmit = async (formData) => {
    setUpsertLoading(true);

    try {
      if (selectedClient) {
        const response = await api.put(
          `/client/${selectedClient._id}`,
          formData,
        );

        if (response.data.success) {
          toast.success("Client updated successfully");
        }
      } else {
        const response = await api.post("/client/add", formData);

        if (response.data.success) {
          toast.success("Client created successfully");
        }
      }

      setIsModalOpen(false);
      setSelectedClient(null);

      await fetchClients();
    } catch (error) {
      console.error("Client upsert error:", error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setUpsertLoading(false);
    }
  };

  const handleDelete = (row) => {
    setClientToDelete(row);
    setDeleteModalOpen(true);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete?._id) return;

    setDeleteLoading(true);

    try {
      const response = await api.delete(`/client/${clientToDelete._id}`);

      if (response.data.success) {
        toast.success("Client deleted successfully");

        setDeleteModalOpen(false);
        setClientToDelete(null);

        await fetchClients();
      }
    } catch (error) {
      console.error("Delete client error:", error);
      toast.error(error.response?.data?.message || "Failed to delete client");
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        header: "Client Code",
        accessor: "clientCode",
        cell: ({ value }) => (
          <span className="text-foreground font-medium">{value || "N/A"}</span>
        ),
      },
      {
        header: "Company",
        accessor: "companyName",
        cell: ({ value }) => (
          <span className="text-foreground">{value || "N/A"}</span>
        ),
      },
      {
        header: "Contact Person",
        accessor: "contactPerson",
        cell: ({ value }) => (
          <span className="text-foreground">{value || "-"}</span>
        ),
      },
      {
        header: "Email",
        accessor: "email",
        cell: ({ value }) => (
          <span className="text-foreground">{value || "-"}</span>
        ),
      },
      {
        header: "Mobile",
        accessor: "mobileNumber",
        cell: ({ value }) => (
          <span className="text-foreground">{value || "-"}</span>
        ),
      },
      {
        header: "Assigned To",
        accessor: "assignedTo",
        cell: ({ value }) => {
          if (!value) {
            return <span className="text-muted-foreground">Unassigned</span>;
          }

          return (
            <span className="text-foreground">
              {value.employeeCode ? `${value.employeeCode} - ` : ""}
              {value.firstName || ""} {value.lastName || ""}
            </span>
          );
        },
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
        <h2 className="text-foreground font-semibold text-xl">
          Manage Clients
        </h2>

        <Button
          rightIcon={<Plus className="w-3.5 h-3.5" />}
          onClick={handleAddClick}
        >
          Add Client
        </Button>
      </div>

      <DataTable
        title="Clients"
        columns={columns}
        data={clients}
        loading={loading}
        enableSerialNumber={true}
        enableSearch={true}
        searchFields={[
          "clientCode",
          "companyName",
          "contactPerson",
          "email",
          "mobileNumber",
        ]}
        placeholderSearch="Search clients"
        enablePagination={true}
        defaultPageSize={10}
      />

      <UpsertClientModal
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedClient(null);
        }}
        onSubmit={handleUpsertSubmit}
        clientData={selectedClient}
        loading={upsertLoading}
        employeeOptions={employeeOptions}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Client"
        description={`Are you sure you want to delete ${
          clientToDelete?.companyName || "this client"
        }? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteClient}
        onCancel={() => {
          setDeleteModalOpen(false);
          setClientToDelete(null);
        }}
      />
    </div>
  );
};

export default ManageClients;
