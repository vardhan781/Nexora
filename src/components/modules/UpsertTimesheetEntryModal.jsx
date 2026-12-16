import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import { Select } from "../Select";
import { DatePicker } from "../DatePicker";
import { CalendarDays, Clock, FileText, ListTodo } from "lucide-react";

export const UpsertTimesheetEntryModal = ({
  open,
  onCancel,
  onSubmit,
  entryData,
  tasks = [],
  selectedDate,
  loading,
}) => {
  const isEditMode = !!entryData;

  const taskRef = useRef(null);
  const dateRef = useRef(null);
  const durationRef = useRef(null);

  const isFormValidRef = useRef(true);

  const [formData, setFormData] = useState({
    task: "",
    date: null,
    hours: "",
    description: "",
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && entryData) {
      setFormData({
        task: entryData.task?._id || entryData.task || "",
        date: entryData.date ? new Date(entryData.date) : null,
        hours: entryData.durationMinutes
          ? (entryData.durationMinutes / 60).toString()
          : "",
        description: entryData.description || "",
      });
    } else {
      setFormData({
        task: "",
        date: selectedDate ? new Date(selectedDate) : new Date(),
        hours: "",
        description: "",
      });
    }

    isFormValidRef.current = true;
  }, [open, isEditMode, entryData, selectedDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConfirmSubmit = () => {
    const isTaskValid = taskRef.current?.validate();
    const isDateValid = dateRef.current?.validate();
    const isDurationValid = durationRef.current?.validate();

    const hours = Number(formData.hours);
    const durationMinutes = Math.round(hours * 60);

    if (
      !isTaskValid ||
      !isDateValid ||
      !isDurationValid ||
      !Number.isFinite(hours) ||
      hours <= 0 ||
      durationMinutes <= 0 ||
      durationMinutes !== hours * 60
    ) {
      isFormValidRef.current = false;
      return;
    }

    isFormValidRef.current = true;

    onSubmit({
      task: formData.task,
      date: formData.date,
      durationMinutes,
      description: formData.description.trim(),
    });
  };

  const taskOptions = [
    ...tasks.map((task) => ({
      value: task._id,
      label: `${task.taskCode} - ${task.title}`,
    })),
  ];

  // Keep the existing task selectable while editing,
  // even if it is no longer IN_PROGRESS.
  if (
    isEditMode &&
    entryData?.task &&
    !taskOptions.some(
      (option) => option.value === (entryData.task?._id || entryData.task),
    )
  ) {
    taskOptions.unshift({
      value: entryData.task._id || entryData.task,
      label: entryData.task.title
        ? `${entryData.task.taskCode || ""} - ${entryData.task.title}`
        : "Previously assigned task",
    });
  }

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
      title={isEditMode ? "Edit Timesheet Entry" : "Add Timesheet Entry"}
      confirmText={isEditMode ? "Save Changes" : "Add Entry"}
      size="lg"
    >
      <div className="space-y-5">
        <Select
          ref={taskRef}
          label="Task"
          name="task"
          value={formData.task}
          onChange={handleChange}
          options={taskOptions}
          placeholder="Select a task"
          required
          requiredMessage="Task is required"
        />

        <DatePicker
          ref={dateRef}
          label="Work Date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
          requiredMessage="Work date is required"
          placeholder="Select work date"
        />

        <Input
          ref={durationRef}
          label="Hours Worked"
          name="hours"
          value={formData.hours}
          onChange={handleChange}
          placeholder="Example: 4 or 2.5"
          required
          requiredMessage="Hours worked is required"
          leftIcon={<Clock className="w-4 h-4" />}
        />

        <p className="text-xs text-muted-foreground -mt-3">
          Enter hours in decimal format. For example, 1.5 means 1 hour 30
          minutes.
        </p>

        <Input
          isTextarea
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the work completed"
          rows={4}
          maxLength={2000}
          leftIcon={<FileText className="w-4 h-4" />}
        />
      </div>
    </Modal>
  );
};
