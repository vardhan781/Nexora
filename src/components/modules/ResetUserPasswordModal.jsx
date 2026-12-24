import React, { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import { Lock, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const ResetUserPasswordModal = ({
  open,
  onCancel,
  onSubmit,
  userData,
  loading,
}) => {
  const newPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const isFormValidRef = useRef(true);

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (open) {
      setFormData({
        newPassword: "",
        confirmPassword: "",
      });

      isFormValidRef.current = true;
    }
  }, [open, userData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConfirmSubmit = () => {
    const isNewPasswordValid = newPasswordRef.current?.validate();
    const isConfirmPasswordValid = confirmPasswordRef.current?.validate();

    if (!isNewPasswordValid || !isConfirmPasswordValid) {
      isFormValidRef.current = false;
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      isFormValidRef.current = false;
      toast.error("Passwords do not match");
      return;
    }

    isFormValidRef.current = true;

    onSubmit({
      newPassword: formData.newPassword,
    });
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

          onCancel?.();
        }
      }}
      onConfirm={handleConfirmSubmit}
      loading={loading}
      title="Reset User Password"
      confirmText="Reset Password"
      size="md"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-primary" />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {userData
                ? `${userData.firstName} ${userData.lastName || ""}`.trim()
                : ""}
            </p>

            <p className="text-xs text-muted-foreground">
              {userData?.username}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Input
            ref={newPasswordRef}
            label="New Password"
            name="newPassword"
            type="password"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Enter new password"
            required={true}
            requiredMessage="New password is required"
            maxLength={128}
            leftIcon={<Lock className="w-4 h-4" />}
          />

          <Input
            ref={confirmPasswordRef}
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm new password"
            required={true}
            requiredMessage="Please confirm the new password"
            maxLength={128}
            leftIcon={<Lock className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-primary/5 border border-primary/10">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />

          <div>
            <p className="text-sm font-medium text-foreground">
              Password Security
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              The new password will be securely encrypted before saving. The
              existing password cannot be viewed.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
