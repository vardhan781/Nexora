import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { Button } from "../components/Button";
import { Select } from "../components/Select";
import { StatusBadge } from "../components/StatusBadge";
import { AlertDialog } from "../components/AlertDialog";

import { UpsertLeadModal } from "../components/modules/UpsertLeadModal";
import { ViewLeadModal } from "../components/modules/ViewLeadModal";

import {
  Building2,
  Edit,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";

import { toast } from "sonner";
import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";
import { formatDate } from "../utils/dateUtils";
import { LeadStats } from "./LeadStats";

const Lead = () => {
  const [leads, setLeads] = useState([]);

  const [employees, setEmployees] = useState([]);
  const [leadStatuses, setLeadStatuses] = useState([]);
  const [leadSources, setLeadSources] = useState([]);

  const [loading, setLoading] = useState(false);
  const [upsertLoading, setUpsertLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedLead, setSelectedLead] = useState(null);
  const [viewLead, setViewLead] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);

  const [leadStats, setLeadStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    leadStatus: "",
    leadSource: "",
    assignedTo: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalRecords: 0,
  });

  const fetchLeads = async () => {
    setLoading(true);

    try {
      const response = await api.get("/lead", {
        params: {
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        },
      });

      if (response.data.success) {
        setLeads(response.data.data.leads);

        setPagination((prev) => ({
          ...prev,
          totalPages: response.data.data.pagination.totalPages,
          totalRecords: response.data.data.pagination.totalRecords,
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch leads");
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
      console.error(error);
      toast.error("Failed to fetch employees");
    }
  };

  const fetchLeadStatuses = async () => {
    try {
      const response = await api.get("/lead-status/lead-status");

      if (response.data.success) {
        setLeadStatuses(response.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch lead statuses");
    }
  };

  const fetchLeadSources = async () => {
    try {
      const response = await api.get("/lead-source");

      if (response.data.success) {
        setLeadSources(response.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch lead sources");
    }
  };

  const fetchLeadStats = async () => {
    setStatsLoading(true);

    try {
      const response = await api.get("/lead/stats");

      if (response.data.success) {
        setLeadStats(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch lead statistics",
      );
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchLeadStatuses();
    fetchLeadSources();
    fetchLeadStats();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [pagination.page, filters]);

  const employeeOptions = useMemo(() => {
    return employees.map((employee) => ({
      value: employee._id,
      label: `${employee.employeeCode} - ${employee.firstName} ${employee.lastName}`,
    }));
  }, [employees]);

  const statusOptions = useMemo(() => {
    return leadStatuses.map((status) => ({
      value: status._id,
      label: status.name,
    }));
  }, [leadStatuses]);

  const sourceOptions = useMemo(() => {
    return leadSources.map((source) => ({
      value: source._id,
      label: source.name,
    }));
  }, [leadSources]);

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

  const handleAddLead = () => {
    setSelectedLead(null);
    setIsModalOpen(true);
  };

  const handleEditLead = (lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const handleViewLead = (lead) => {
    setViewLead(lead);
    setIsViewModalOpen(true);
  };

  const handleDeleteClick = (lead) => {
    setLeadToDelete(lead);
    setDeleteModalOpen(true);
  };

  const confirmDeleteLead = async () => {
    if (!leadToDelete) return;

    setDeleteLoading(true);

    try {
      const response = await api.delete(`/lead/${leadToDelete._id}`);

      if (response.data.success) {
        toast.success(response.data.message);

        setDeleteModalOpen(false);
        setLeadToDelete(null);

        fetchLeads();
        fetchLeadStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete lead");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleUpsertSubmit = async (data) => {
    setUpsertLoading(true);

    try {
      if (selectedLead) {
        await api.put(`/lead/${selectedLead._id}`, data);

        toast.success("Lead updated successfully");
      } else {
        await api.post("/lead/add", data);

        toast.success("Lead created successfully");
      }

      setIsModalOpen(false);
      setSelectedLead(null);

      fetchLeads();
      fetchLeadStats();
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
            Lead Management
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage, assign and monitor leads efficiently.
          </p>
        </div>

        <Button
          rightIcon={<Plus className="w-4 h-4" />}
          onClick={handleAddLead}
        >
          Add Lead
        </Button>
      </div>

      <LeadStats stats={leadStats} loading={statsLoading} />

      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="grid items-center grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SearchBar
              placeholder="Search lead code, name or company..."
              fullWidth={true}
              onSearch={(value) => {
                setPagination((prev) => ({
                  ...prev,
                  page: 1,
                }));

                setFilters((prev) => ({
                  ...prev,
                  search: value,
                }));
              }}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              name="leadStatus"
              value={filters.leadStatus}
              onChange={handleFilterChange}
              options={statusOptions}
              placeholder="Status"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              name="leadSource"
              value={filters.leadSource}
              onChange={handleFilterChange}
              options={sourceOptions}
              placeholder="Source"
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
                  leadStatus: "",
                  leadSource: "",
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
            {leads.length}
          </span>
          of
          <span className="mx-1 font-semibold text-foreground">
            {pagination.totalRecords}
          </span>
          leads
        </span>
      </div>

      {loading ? (
        <div className="flex h-screen items-center justify-center">
          <Loader />
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex flex-col items-center justify-center">
            <User className="mb-4 h-16 w-16 text-muted-foreground" />

            <h3 className="text-lg font-semibold text-foreground">
              No Leads Found
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              There are no leads matching your current filters. Try changing
              your search criteria or create a new lead.
            </p>

            <Button
              className="mt-6"
              rightIcon={<Plus className="w-4 h-4" />}
              onClick={handleAddLead}
            >
              Create Lead
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5">
          {leads.map((lead) => {
            const statusCode = lead.leadStatus?.code;

            let statusVariant = "default";

            if (statusCode === "NEW") statusVariant = "primary";
            else if (statusCode === "CONTACTED") statusVariant = "warning";
            else if (statusCode === "QUALIFIED") statusVariant = "success";
            else if (statusCode === "LOST") statusVariant = "danger";
            else if (statusCode === "CONVERTED") statusVariant = "success";

            return (
              <div
                key={lead._id}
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
                      {lead.leadCode}
                    </span>

                    <h3 className="mt-2 text-xl font-semibold text-foreground">
                      {lead.leadName}
                    </h3>

                    {lead.companyName && (
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <Building2 className="h-4 w-4" />

                        <span>{lead.companyName}</span>
                      </div>
                    )}
                  </div>

                  <StatusBadge
                    text={lead.leadStatus?.name}
                    variant={statusVariant}
                    className="self-start"
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Assigned To
                      </p>

                      <p className="font-medium text-foreground">
                        {lead.assignedTo?.firstName} {lead.assignedTo?.lastName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>

                      <p className="max-w-xs truncate font-medium text-foreground">
                        {lead.email || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Mobile</p>

                      <p className="font-medium text-foreground">
                        {lead.mobileNumber || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="text-xs text-muted-foreground">Source:</span>

                  <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                    {lead.leadSource?.name || "N/A"}
                  </span>
                </div>

                {lead.remarks && (
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {lead.remarks}
                  </p>
                )}

                <div className="my-5 border-t border-border" />

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <span className="text-xs text-muted-foreground">
                    Created{" "}
                    {lead.createdAt ? formatDate(lead.createdAt) : "N/A"}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewLead(lead)}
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
                      <Eye className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditLead(lead)}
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
                      <Edit className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(lead)}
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
                      <Trash2 className="h-4 w-4" />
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

      <UpsertLeadModal
        open={isModalOpen}
        leadData={selectedLead}
        employees={employees}
        leadStatuses={leadStatuses}
        leadSources={leadSources}
        loading={upsertLoading}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedLead(null);
        }}
        onSubmit={handleUpsertSubmit}
      />

      <ViewLeadModal
        open={isViewModalOpen}
        leadData={viewLead}
        onCancel={() => {
          setIsViewModalOpen(false);
          setViewLead(null);
        }}
      />

      <AlertDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        title="Delete Lead"
        description={`Are you sure you want to delete "${
          leadToDelete?.leadName || ""
        }"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        loading={deleteLoading}
        onConfirm={confirmDeleteLead}
        onCancel={() => {
          setDeleteModalOpen(false);
          setLeadToDelete(null);
        }}
      />
    </div>
  );
};

export default Lead;
