import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import { Select } from "../Select";
import { DatePicker } from "../DatePicker";
import { CalendarDays, FileText, ListTodo, User } from "lucide-react";

export const UpsertTaskModal = ({
  open,
  onCancel,
  onSubmit,
  taskData,
  employees = [],
  taskPriorities = [],
  loading,
}) => {
  const isEditMode = !!taskData;

  const titleRef = useRef(null);
  const employeeRef = useRef(null);
  const priorityRef = useRef(null);
  const startDateRef = useRef(null);
  const dueDateRef = useRef(null);

  const isFormValidRef = useRef(true);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignedTo: "",
    taskPriority: "",
    startDate: null,
    dueDate: null,
    remarks: "",
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && taskData) {
      setFormData({
        title: taskData.title || "",

        description: taskData.description || "",

        assignedTo: taskData.assignedTo?._id || taskData.assignedTo || "",

        taskPriority: taskData.taskPriority?._id || taskData.taskPriority || "",

        startDate: taskData.startDate ? new Date(taskData.startDate) : null,

        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,

        remarks: taskData.remarks || "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        assignedTo: "",
        taskPriority: "",
        startDate: new Date(),
        dueDate: null,
        remarks: "",
      });
    }
  }, [open, isEditMode, taskData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,

      [name]: value,
    }));
  };

  const handleConfirmSubmit = () => {
    const isTitleValid = titleRef.current?.validate();

    const isEmployeeValid = employeeRef.current?.validate();

    const isPriorityValid = priorityRef.current?.validate();

    const isStartValid = startDateRef.current?.validate();

    const isDueValid = dueDateRef.current?.validate();

    if (
      !isTitleValid ||
      !isEmployeeValid ||
      !isPriorityValid ||
      !isStartValid ||
      !isDueValid
    ) {
      isFormValidRef.current = false;

      return;
    }

    isFormValidRef.current = true;

    onSubmit(formData);
  };

  const employeeOptions = employees.map((employee) => ({
    value: employee._id,

    label: `${employee.firstName} ${employee.lastName}`,
  }));

  const priorityOptions = taskPriorities.map((priority) => ({
    value: priority._id,

    label: priority.name,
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
      title={isEditMode ? "Edit Task" : "Create Task"}
      confirmText={isEditMode ? "Save Changes" : "Create Task"}
      size="xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            ref={titleRef}
            label="Task Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter task title"
            required
            requiredMessage="Task title is required"
            maxLength={200}
            leftIcon={<ListTodo className="w-4 h-4" />}
          />

          <Select
            ref={employeeRef}
            label="Assign Employee"
            name="assignedTo"
            value={formData.assignedTo}
            onChange={handleChange}
            options={employeeOptions}
            placeholder="Select employee"
            required
            requiredMessage="Employee is required"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            ref={priorityRef}
            label="Priority"
            name="taskPriority"
            value={formData.taskPriority}
            onChange={handleChange}
            options={priorityOptions}
            placeholder="Select priority"
            required
            requiredMessage="Task priority is required"
          />

          <DatePicker
            ref={startDateRef}
            label="Start Date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            required
            requiredMessage="Start date is required"
            placeholder="Select start date"
          />
        </div>

        <DatePicker
          ref={dueDateRef}
          label="Due Date"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          required
          requiredMessage="Due date is required"
          placeholder="Select due date"
          minDate={formData.startDate}
        />

        <Input
          isTextarea
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Task description"
          rows={4}
          maxLength={5000}
          leftIcon={<FileText className="w-4 h-4" />}
        />

        <Input
          isTextarea
          label="Remarks"
          name="remarks"
          value={formData.remarks}
          onChange={handleChange}
          placeholder="Additional remarks"
          rows={3}
          maxLength={1000}
          leftIcon={<CalendarDays className="w-4 h-4" />}
        />
      </div>
    </Modal>
  );
};
