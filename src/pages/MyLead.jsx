import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { Button } from "../components/Button";
import { Select } from "../components/Select";
import { StatusBadge } from "../components/StatusBadge";
import { AlertDialog } from "../components/AlertDialog";
import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";

import {
  Building2,
  Calendar,
  CheckCircle2,
  FileUser,
  Mail,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";

import { toast } from "sonner";
import { formatDate } from "../utils/dateUtils";

const MyLead = () => {
  const [leads, setLeads] = useState([]);

  const [leadStatuses, setLeadStatuses] = useState([]);
  const [leadSources, setLeadSources] = useState([]);

  const [loading, setLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});

  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [leadToConvert, setLeadToConvert] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    leadStatus: "",
    leadSource: "",
  });

  const fetchMyLeads = async () => {
    setLoading(true);

    try {
      const response = await api.get("/lead/my", {
        params: {
          search: filters.search,
          leadStatus: filters.leadStatus,
          leadSource: filters.leadSource,
        },
      });

      if (response.data.success) {
        setLeads(response.data.data?.leads || []);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch your leads",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchLeadStatuses = async () => {
    try {
      const response = await api.get("/lead-status/lead-status");

      if (response.data.success) {
        setLeadStatuses(response.data.data || []);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch lead statuses",
      );
    }
  };

  const fetchLeadSources = async () => {
    try {
      const response = await api.get("/lead-source");

      if (response.data.success) {
        setLeadSources(response.data.data || []);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch lead sources",
      );
    }
  };

  useEffect(() => {
    fetchLeadStatuses();
    fetchLeadSources();
  }, []);

  useEffect(() => {
    fetchMyLeads();
  }, [filters]);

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

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: "",
      leadStatus: "",
      leadSource: "",
    });
  };

  const handleStatusSelect = (leadId, statusId) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [leadId]: statusId,
    }));
  };

  const handleStatusChange = async (lead) => {
    const statusId = selectedStatuses[lead._id];

    if (!statusId || statusId === lead.leadStatus?._id) {
      return;
    }

    const selectedStatus = leadStatuses.find(
      (status) => status._id === statusId,
    );

    // If user selected CONVERTED, show confirmation first.
    if (selectedStatus?.code === "CONVERTED") {
      setLeadToConvert(lead);
      setConvertModalOpen(true);
      return;
    }

    setStatusUpdating(lead._id);

    try {
      const response = await api.patch(`/lead/my/${lead._id}/status`, {
        leadStatus: statusId,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Lead status updated successfully",
        );

        setSelectedStatuses((prev) => {
          const updated = { ...prev };
          delete updated[lead._id];
          return updated;
        });

        await fetchMyLeads();
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to update lead status",
      );
    } finally {
      setStatusUpdating(null);
    }
  };

  const confirmConvertLead = async () => {
    if (!leadToConvert) return;

    setStatusUpdating(leadToConvert._id);

    try {
      const response = await api.post(`/lead/${leadToConvert._id}/convert`);

      if (response.data.success) {
        toast.success(
          response.data.message || "Lead converted to client successfully",
        );

        setSelectedStatuses((prev) => {
          const updated = { ...prev };
          delete updated[leadToConvert._id];
          return updated;
        });

        setConvertModalOpen(false);
        setLeadToConvert(null);

        await fetchMyLeads();
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to convert lead to client",
      );
    } finally {
      setStatusUpdating(null);
    }
  };

  const getStatusVariant = (code) => {
    switch (code) {
      case "NEW":
        return "info";

      case "CONTACTED":
        return "primary";

      case "QUALIFIED":
        return "success";

      case "CONVERTED":
        return "success";

      case "LOST":
        return "danger";

      default:
        return "default";
    }
  };

  const convertedLeads = leads.filter(
    (lead) => lead.leadStatus?.code === "CONVERTED",
  ).length;

  const activeLeads = leads.filter(
    (lead) =>
      lead.leadStatus?.code !== "CONVERTED" && lead.leadStatus?.code !== "LOST",
  ).length;

  const lostLeads = leads.filter(
    (lead) => lead.leadStatus?.code === "LOST",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3">
              <FileUser className="h-6 w-6 text-primary" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                My Leads
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                View and manage the leads assigned to you.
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
              <p className="text-sm text-muted-foreground">Total Leads</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {leads.length}
              </p>
            </div>

            <div className="rounded-lg bg-primary/10 p-3">
              <FileUser className="h-5 w-5 text-primary" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Leads</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {activeLeads}
              </p>
            </div>

            <div className="rounded-lg bg-warning/10 p-3">
              <FileUser className="h-5 w-5 text-warning" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Converted</p>

              <p className="mt-2 text-2xl font-bold text-foreground">
                {convertedLeads}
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
              placeholder="Search lead code, name, company..."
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
              name="leadStatus"
              value={filters.leadStatus}
              onChange={handleFilterChange}
              options={statusOptions}
              placeholder="Status"
            />
          </div>

          <div className="lg:col-span-3">
            <Select
              name="leadSource"
              value={filters.leadSource}
              onChange={handleFilterChange}
              options={sourceOptions}
              placeholder="Source"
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

      {/* Lead Count */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Showing
          <span className="mx-1 font-semibold text-foreground">
            {leads.length}
          </span>
          {leads.length === 1 ? "lead" : "leads"}
        </span>
      </div>

      {/* Loading / Empty / Leads */}
      {loading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <Loader />
        </div>
      ) : leads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex flex-col items-center justify-center">
            <FileUser className="mb-4 h-16 w-16 text-muted-foreground" />

            <h3 className="text-lg font-semibold text-foreground">
              No Leads Found
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              You currently have no leads matching your selected filters. Try
              changing your search or filter criteria.
            </p>

            {(filters.search || filters.leadStatus || filters.leadSource) && (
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
        <div className="grid gap-5">
          {leads.map((lead) => {
            const statusCode = lead.leadStatus?.code;
            const statusVariant = getStatusVariant(statusCode);

            return (
              <div
                key={lead._id}
                className="
        group overflow-hidden rounded-2xl
        border border-border
        bg-card
        shadow-sm
        transition-all duration-300
        hover:border-primary/30
        hover:shadow-lg
      "
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-semibold tracking-wide text-muted-foreground">
                          {lead.leadCode}
                        </span>

                        {lead.leadSource?.name && (
                          <span className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            {lead.leadSource.name}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 wrap-break-word text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                        {lead.leadName}
                      </h3>

                      {lead.companyName && (
                        <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted">
                            <Building2 className="h-4 w-4" />
                          </div>

                          <span className="truncate">{lead.companyName}</span>
                        </div>
                      )}
                    </div>

                    <StatusBadge
                      text={lead.leadStatus?.name || "-"}
                      variant={statusVariant}
                      className="self-start shrink-0"
                    />
                  </div>

                  <div className="mt-7">
                    <div className="mb-3">
                      <p className="text-sm font-semibold text-foreground">
                        Contact Information
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Lead contact details
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div
                        className="
                group/contact flex min-w-0 items-center gap-3
                rounded-xl border border-border
                bg-muted/30 p-3.5
                transition-colors
                hover:border-primary/20
                hover:bg-muted/50
              "
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <Mail className="h-4 w-4 text-primary" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                            Email
                          </p>

                          <p
                            className="mt-0.5 truncate text-sm font-medium text-foreground"
                            title={lead.email || undefined}
                          >
                            {lead.email || "No email available"}
                          </p>
                        </div>
                      </div>

                      {/* Mobile */}
                      <div
                        className="
                group/contact flex min-w-0 items-center gap-3
                rounded-xl border border-border
                bg-muted/30 p-3.5
                transition-colors
                hover:border-primary/20
                hover:bg-muted/50
              "
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
                          <Phone className="h-4 w-4 text-emerald-600" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                            Mobile Number
                          </p>

                          <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                            {lead.mobileNumber || "No mobile number available"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Lead Name */}
                    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Lead Name
                        </p>

                        <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                          {lead.leadName || "-"}
                        </p>
                      </div>
                    </div>

                    {/* Created Date */}
                    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-background p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Created
                        </p>

                        <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                          {lead.createdAt ? formatDate(lead.createdAt) : "-"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {lead.remarks && (
                    <div className="mt-5 rounded-xl border border-border bg-muted/20 p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                          <MessageSquare className="h-4 w-4 text-amber-600" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Remarks
                          </p>

                          <p className="mt-1.5 text-sm leading-6 text-foreground">
                            {lead.remarks}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-border bg-muted/20 px-5 py-4 sm:px-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    {/* Metadata */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />

                      <span>
                        Created date{" "}
                        <span className="font-medium text-foreground">
                          {lead.createdAt ? formatDate(lead.createdAt) : "-"}
                        </span>
                      </span>
                    </div>

                    {/* Status Update */}
                    <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                      <div className="w-full sm:min-w-45 lg:w-auto">
                        <Select
                          name={`leadStatus-${lead._id}`}
                          value={
                            selectedStatuses[lead._id] ||
                            lead.leadStatus?._id ||
                            ""
                          }
                          onChange={(e) =>
                            handleStatusSelect(lead._id, e.target.value)
                          }
                          options={statusOptions}
                          placeholder="Change Status"
                          disabled={statusUpdating === lead._id}
                        />
                      </div>

                      <Button
                        onClick={() => handleStatusChange(lead)}
                        disabled={
                          statusUpdating === lead._id ||
                          !selectedStatuses[lead._id] ||
                          selectedStatuses[lead._id] === lead.leadStatus?._id
                        }
                        className="w-full sm:w-auto"
                      >
                        {statusUpdating === lead._id ? "Updating..." : "Update"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Convert Confirmation */}
      <AlertDialog
        open={convertModalOpen}
        onOpenChange={setConvertModalOpen}
        title="Convert Lead to Client"
        description={`Are you sure you want to convert "${
          leadToConvert?.leadName || ""
        }" to a client? Please double-check before continuing. This will create a new client record and mark this lead as converted.`}
        confirmText="Convert"
        cancelText="Cancel"
        loading={statusUpdating === leadToConvert?._id}
        onConfirm={confirmConvertLead}
        onCancel={() => {
          setConvertModalOpen(false);
          setLeadToConvert(null);
        }}
      />
    </div>
  );
};

export default MyLead;
