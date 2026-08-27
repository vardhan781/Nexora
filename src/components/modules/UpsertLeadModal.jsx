import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import { Select } from "../Select";
import { Building2, FileText, Globe, Mail, Phone, User } from "lucide-react";

export const UpsertLeadModal = ({
  open,
  onCancel,
  onSubmit,
  leadData,
  employees = [],
  leadStatuses = [],
  leadSources = [],
  loading,
}) => {
  const isEditMode = !!leadData;

  const leadNameRef = useRef(null);
  const employeeRef = useRef(null);
  const statusRef = useRef(null);
  const sourceRef = useRef(null);

  const isFormValidRef = useRef(true);

  const [formData, setFormData] = useState({
    leadName: "",
    companyName: "",
    email: "",
    mobileNumber: "",
    leadStatus: "",
    leadSource: "",
    assignedTo: "",
    remarks: "",
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && leadData) {
      setFormData({
        leadName: leadData.leadName || "",

        companyName: leadData.companyName || "",

        email: leadData.email || "",

        mobileNumber: leadData.mobileNumber || "",

        leadStatus: leadData.leadStatus?._id || leadData.leadStatus || "",

        leadSource: leadData.leadSource?._id || leadData.leadSource || "",

        assignedTo: leadData.assignedTo?._id || leadData.assignedTo || "",

        remarks: leadData.remarks || "",
      });
    } else {
      setFormData({
        leadName: "",
        companyName: "",
        email: "",
        mobileNumber: "",
        leadStatus: "",
        leadSource: "",
        assignedTo: "",
        remarks: "",
      });
    }
  }, [open, isEditMode, leadData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConfirmSubmit = () => {
    const isLeadNameValid = leadNameRef.current?.validate();

    const isEmployeeValid = employeeRef.current?.validate();

    const isStatusValid = statusRef.current?.validate();

    const isSourceValid = sourceRef.current?.validate();

    if (
      !isLeadNameValid ||
      !isEmployeeValid ||
      !isStatusValid ||
      !isSourceValid
    ) {
      isFormValidRef.current = false;

      return;
    }

    isFormValidRef.current = true;

    onSubmit(formData);
  };

  const employeeOptions = employees.map((employee) => ({
    value: employee._id,
    label: `${employee.employeeCode} - ${employee.firstName} ${employee.lastName}`,
  }));

  const statusOptions = leadStatuses.map((status) => ({
    value: status._id,
    label: status.name,
  }));

  const sourceOptions = leadSources.map((source) => ({
    value: source._id,
    label: source.name,
  }));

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

          onCancel();
        }
      }}
      onConfirm={handleConfirmSubmit}
      loading={loading}
      title={isEditMode ? "Edit Lead" : "Create Lead"}
      confirmText={isEditMode ? "Save Changes" : "Create Lead"}
      size="xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            ref={leadNameRef}
            label="Lead Name"
            name="leadName"
            value={formData.leadName}
            onChange={handleChange}
            placeholder="Enter lead name"
            required
            requiredMessage="Lead name is required"
            maxLength={100}
            leftIcon={<User className="w-4 h-4" />}
          />

          <Input
            label="Company Name"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="Enter company name"
            maxLength={200}
            leftIcon={<Building2 className="w-4 h-4" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Mobile Number"
            name="mobileNumber"
            value={formData.mobileNumber}
            onChange={handleChange}
            placeholder="Enter mobile number"
            leftIcon={<Phone className="w-4 h-4" />}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            ref={statusRef}
            label="Lead Status"
            name="leadStatus"
            value={formData.leadStatus}
            onChange={handleChange}
            options={statusOptions}
            placeholder="Select lead status"
            required
            requiredMessage="Lead status is required"
          />

          <Select
            ref={sourceRef}
            label="Lead Source"
            name="leadSource"
            value={formData.leadSource}
            onChange={handleChange}
            options={sourceOptions}
            placeholder="Select lead source"
            required
            requiredMessage="Lead source is required"
          />
        </div>

        <Select
          ref={employeeRef}
          label="Assign Employee"
          name="assignedTo"
          value={formData.assignedTo}
          onChange={handleChange}
          options={employeeOptions}
          placeholder="Select employee"
          required
          requiredMessage="Assigned employee is required"
        />

        <Input
          isTextarea
          label="Remarks"
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          placeholder="Additional remarks"
          rows={4}
          maxLength={1000}
          leftIcon={<FileText className="w-4 h-4" />}
        />
      </div>
    </Modal>
  );
};
