import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { Button } from "../components/Button";
import { Select } from "../components/Select";
import { StatusBadge } from "../components/StatusBadge";
import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";

import {
  Building2,
  Calendar,
  CheckCircle2,
  FileUser,
  MessageSquare,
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
      const response = await api.get("/lead-source/lead-source");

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
                      {lead.leadCode}
                    </span>

                    <h3 className="mt-2 text-xl font-semibold text-foreground">
                      {lead.leadName}
                    </h3>

                    {lead.companyName && (
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <Building2 className="h-4 w-4" />
                        {lead.companyName}
                      </div>
                    )}
                  </div>

                  <StatusBadge
                    text={lead.leadStatus?.name || "-"}
                    variant={statusVariant}
                    className="self-start"
                  />
                </div>

                {/* Contact Information */}
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Lead Name</p>

                      <p className="font-medium text-foreground">
                        {lead.leadName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Lead Source
                      </p>

                      <p className="font-medium text-foreground">
                        {lead.leadSource?.name || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>

                      <p className="font-medium text-foreground">
                        {lead.createdAt ? formatDate(lead.createdAt) : "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email / Mobile */}
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>

                    <p className="text-sm font-medium text-foreground">
                      {lead.email || "No email available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Mobile Number
                    </p>

                    <p className="text-sm font-medium text-foreground">
                      {lead.mobileNumber || "No mobile number available"}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-border" />

                {/* Bottom Section */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      Created{" "}
                      {lead.createdAt ? formatDate(lead.createdAt) : "-"}
                    </span>

                    {lead.updatedAt && (
                      <span className="ml-3 text-xs text-muted-foreground">
                        Updated {formatDate(lead.updatedAt)}
                      </span>
                    )}
                  </div>

                  {/* Status Update */}
                  <div className="flex items-center gap-2">
                    <div className="min-w-45">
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
                    >
                      {statusUpdating === lead._id ? "Updating" : "Update"}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyLead;
