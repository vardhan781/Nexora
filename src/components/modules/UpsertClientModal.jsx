import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import { Select } from "../Select";
import {
  Building2,
  UserRound,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileText,
} from "lucide-react";

export const UpsertClientModal = ({
  open,
  onCancel,
  onSubmit,
  clientData,
  loading,
  employeeOptions = [],
}) => {
  const isEditMode = !!clientData;

  const companyNameRef = useRef(null);
  const contactPersonRef = useRef(null);
  const emailRef = useRef(null);
  const mobileNumberRef = useRef(null);
  const websiteRef = useRef(null);
  const addressLine1Ref = useRef(null);
  const addressLine2Ref = useRef(null);
  const cityRef = useRef(null);
  const stateRef = useRef(null);
  const countryRef = useRef(null);
  const pincodeRef = useRef(null);
  const assignedToRef = useRef(null);
  const remarksRef = useRef(null);

  const isFormValidRef = useRef(true);

  const getInitialFormData = () => ({
    companyName: "",
    contactPerson: "",
    email: "",
    mobileNumber: "",
    website: "",
    address: {
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    },
    assignedTo: "",
    remarks: "",
  });

  const [formData, setFormData] = useState(getInitialFormData());

  useEffect(() => {
    if (!open) return;

    if (isEditMode && clientData) {
      setFormData({
        companyName: clientData.companyName || "",
        contactPerson: clientData.contactPerson || "",
        email: clientData.email || "",
        mobileNumber: clientData.mobileNumber || "",
        website: clientData.website || "",
        address: {
          addressLine1: clientData.address?.addressLine1 || "",
          addressLine2: clientData.address?.addressLine2 || "",
          city: clientData.address?.city || "",
          state: clientData.address?.state || "",
          country: clientData.address?.country || "",
          pincode: clientData.address?.pincode || "",
        },
        assignedTo: clientData.assignedTo?._id || clientData.assignedTo || "",
        remarks: clientData.remarks || "",
      });
    } else {
      setFormData(getInitialFormData());
    }
  }, [open, isEditMode, clientData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleConfirmSubmit = () => {
    const isCompanyNameValid = companyNameRef.current?.validate();

    if (!isCompanyNameValid) {
      isFormValidRef.current = false;
      return;
    }

    isFormValidRef.current = true;

    const payload = {
      ...formData,
      assignedTo: formData.assignedTo || null,
    };

    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          if (!isFormValidRef.current) {
            isFormValidRef.current = true;
            return;
          }

          if (onCancel) {
            onCancel();
          }
        }
      }}
      onConfirm={handleConfirmSubmit}
      loading={loading}
      title={isEditMode ? "Edit Client" : "New Client"}
      confirmText={isEditMode ? "Save Changes" : "Create Client"}
      size="xl"
    >
      <div className="space-y-5">
        {/* Basic Information */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              ref={companyNameRef}
              label="Company Name"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Enter company name"
              required={true}
              requiredMessage="Company name is required"
              maxLength={150}
              leftIcon={<Building2 className="w-4 h-4" />}
            />

            <Input
              ref={contactPersonRef}
              label="Contact Person"
              name="contactPerson"
              value={formData.contactPerson}
              onChange={handleChange}
              placeholder="Enter contact person"
              required={false}
              maxLength={100}
              leftIcon={<UserRound className="w-4 h-4" />}
            />

            <Input
              ref={emailRef}
              type="email"
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email address"
              required={false}
              maxLength={150}
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              ref={mobileNumberRef}
              label="Mobile Number"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              placeholder="Enter mobile number"
              required={false}
              maxLength={20}
              leftIcon={<Phone className="w-4 h-4" />}
            />

            <Input
              ref={websiteRef}
              label="Website"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://example.com"
              required={false}
              maxLength={200}
              leftIcon={<Globe className="w-4 h-4" />}
            />

            <Select
              ref={assignedToRef}
              label="Assigned To"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              options={employeeOptions}
              placeholder="Select employee"
              required={false}
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Address
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              ref={addressLine1Ref}
              label="Address Line 1"
              name="addressLine1"
              value={formData.address.addressLine1}
              onChange={handleAddressChange}
              placeholder="Enter address"
              required={false}
              maxLength={200}
              leftIcon={<MapPin className="w-4 h-4" />}
            />

            <Input
              ref={addressLine2Ref}
              label="Address Line 2"
              name="addressLine2"
              value={formData.address.addressLine2}
              onChange={handleAddressChange}
              placeholder="Apartment, suite, landmark"
              required={false}
              maxLength={200}
            />

            <Input
              ref={cityRef}
              label="City"
              name="city"
              value={formData.address.city}
              onChange={handleAddressChange}
              placeholder="Enter city"
              required={false}
              maxLength={100}
            />

            <Input
              ref={stateRef}
              label="State"
              name="state"
              value={formData.address.state}
              onChange={handleAddressChange}
              placeholder="Enter state"
              required={false}
              maxLength={100}
            />

            <Input
              ref={countryRef}
              label="Country"
              name="country"
              value={formData.address.country}
              onChange={handleAddressChange}
              placeholder="Enter country"
              required={false}
              maxLength={100}
            />

            <Input
              ref={pincodeRef}
              label="Pincode"
              name="pincode"
              value={formData.address.pincode}
              onChange={handleAddressChange}
              placeholder="Enter pincode"
              required={false}
              maxLength={20}
            />
          </div>
        </div>

        {/* Remarks */}
        <div>
          <Input
            ref={remarksRef}
            isTextarea={true}
            label="Remarks"
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder="Add any remarks about this client..."
            required={false}
            maxLength={1000}
            rows={4}
            leftIcon={<FileText className="w-4 h-4" />}
          />
        </div>
      </div>
    </Modal>
  );
};
