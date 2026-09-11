import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import { SearchBar } from "../components/SearchBar";
import Loader from "../components/Loader";
import { Button } from "../components/Button";

import { ViewClientModal } from "../components/modules/ViewClientModal";

import { Building2, Eye, Mail, Phone, User, MapPin, Users } from "lucide-react";

import { toast } from "sonner";

const MyClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedClient, setSelectedClient] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchMyClients = async () => {
    setLoading(true);

    try {
      const response = await api.get("/client/my");

      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to fetch your clients",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyClients();
  }, []);

  const filteredClients = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return clients;
    }

    return clients.filter((client) => {
      const searchableValues = [
        client.clientCode,
        client.companyName,
        client.contactPerson,
        client.email,
        client.mobileNumber,
        client.website,
        client.address?.city,
        client.address?.state,
        client.address?.country,
        client.address?.pincode,
      ];

      return searchableValues.some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      );
    });
  }, [clients, search]);

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedClient(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">My Clients</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            View and manage the clients assigned to you.
          </p>
        </div>

        <div
          className="
            flex
            items-center
            gap-3
            rounded-xl
            border
            border-border
            bg-card
            px-4
            py-3
          "
        >
          <div className="rounded-lg bg-primary/10 p-2">
            <Users className="h-4 w-4 text-primary" />
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Assigned Clients</p>

            <p className="text-lg font-semibold text-foreground">
              {clients.length}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-md">
            <SearchBar
              placeholder="Search client code, company, contact..."
              fullWidth={true}
              onSearch={(value) => setSearch(value)}
            />
          </div>

          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Showing
          <span className="mx-1 font-semibold text-foreground">
            {filteredClients.length}
          </span>
          of
          <span className="mx-1 font-semibold text-foreground">
            {clients.length}
          </span>
          clients
        </span>
      </div>

      {loading ? (
        <div className="flex h-screen items-center justify-center">
          <Loader />
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card py-20">
          <div className="flex flex-col items-center justify-center px-5">
            <Building2 className="mb-4 h-16 w-16 text-muted-foreground" />

            <h3 className="text-lg font-semibold text-foreground">
              {clients.length === 0
                ? "No Clients Assigned"
                : "No Clients Found"}
            </h3>

            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              {clients.length === 0
                ? "There are currently no clients assigned to you."
                : "No clients match your current search. Try searching with a different keyword."}
            </p>

            {search && (
              <Button
                className="mt-6"
                variant="outline"
                onClick={() => setSearch("")}
              >
                Clear Search
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-5">
          {filteredClients.map((client) => (
            <div
              key={client._id}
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
                    {client.clientCode}
                  </span>

                  <h3 className="mt-2 text-xl font-semibold text-foreground">
                    {client.companyName}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleViewClient(client)}
                  className="
                    flex
                    w-fit
                    items-center
                    justify-center
                    gap-2
                    rounded-lg
                    border
                    border-border
                    px-3
                    py-2
                    text-sm
                    font-medium
                    text-foreground
                    transition-all
                    hover:bg-muted
                    cursor-pointer
                  "
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Contact Person
                    </p>

                    <p className="truncate font-medium text-foreground">
                      {client.contactPerson || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Email</p>

                    <p className="truncate font-medium text-foreground">
                      {client.email || "-"}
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
                      {client.mobileNumber || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Location</p>

                    <p className="truncate font-medium text-foreground">
                      {[client.address?.city, client.address?.state]
                        .filter(Boolean)
                        .join(", ") || "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ViewClientModal
        open={isViewModalOpen}
        clientData={selectedClient}
        onCancel={closeViewModal}
      />
    </div>
  );
};

export default MyClients;
