"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { updateOwnFullName } from "@/app/actions/profile";
import { tw } from "@/app/constants/design-tokens";
import { MAX_FULL_NAME_LENGTH } from "@/app/constants/auth";
import { Profile } from "@/app/types/profile";
import { useLoader } from "@/app/context/LoaderContext";
import { useNotification } from "@/app/context/NotificationContext";

interface EditProfileFormValues {
  fullName: string;
}

interface EditProfileModalProps {
  isOpen: boolean;
  currentFullName: string;
  onClose: () => void;
  onProfileUpdated: (profile: Profile) => void;
}

export function EditProfileModal({
  isOpen,
  currentFullName,
  onClose,
  onProfileUpdated,
}: EditProfileModalProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<EditProfileFormValues>({
    defaultValues: { fullName: currentFullName },
  });

  // Discard unsaved edits so the modal reopens with the saved name.
  const handleClose = () => {
    reset({ fullName: currentFullName });
    setSubmitError(null);
    onClose();
  };

  const onFormSubmit = async (formData: EditProfileFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    try {
      const { data: profile, error } = await updateOwnFullName(formData.fullName);

      if (error || !profile) {
        const errorMsg = error || "Failed to update your profile";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      showNotification("Profile updated successfully");
      onProfileUpdated(profile);
      reset({ fullName: profile.full_name ?? "" });
      onClose();
    } catch {
      const errorMsg = "Failed to update your profile";
      setSubmitError(errorMsg);
      showNotification(errorMsg);
    } finally {
      setIsSubmitting(false);
      setIsOpenLoader(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`relative my-auto w-full max-w-md ${tw.bg.surfacePanel} ${tw.radius.card} p-6 sm:p-8 space-y-6 ${tw.text.primary} font-mono text-xs`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div>
                <h2 className={`text-lg sm:text-xl font-black ${tw.text.primary} uppercase tracking-tight font-sans`}>
                  EDIT PROFILE
                </h2>
                <p className={`text-xs ${tw.text.subMuted} mt-0.5 font-mono`}>
                  Update how your name appears on Polar Spot.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className={`${tw.text.subMuted} hover:text-polar-ink p-2 cursor-pointer transition-colors`}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Submission Error Banner */}
            {submitError && (
              <div className={`p-4 ${tw.radius.card} ${tw.bg.badgeAccent} text-xs font-semibold`}>
                [ERROR]: {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="profile-full-name" className={`text-[11px] font-bold ${tw.text.subMuted} uppercase tracking-wider`}>
                  FULL NAME <span className={tw.text.accent}>*</span>
                </label>
                <input
                  id="profile-full-name"
                  {...register("fullName", {
                    validate: (value) => {
                      const name = value.trim();
                      if (!name) return "Full name is required";
                      if (name.length > MAX_FULL_NAME_LENGTH) {
                        return `Full name must be at most ${MAX_FULL_NAME_LENGTH} characters`;
                      }
                      return true;
                    },
                  })}
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. John Doe"
                  className={`${tw.bg.surfaceInput} text-xs p-3.5 ${tw.radius.button} w-full outline-none transition-colors ${
                    errors.fullName ? "border-polar-accent!" : ""
                  }`}
                />
                {errors.fullName && (
                  <span className={`text-xs ${tw.text.accent} font-medium mt-0.5`}>
                    {errors.fullName.message}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-polar-ink/25">
                <button
                  type="button"
                  onClick={handleClose}
                  className={`min-h-11 px-5 py-2.5 text-xs ${tw.radius.button} ${tw.bg.buttonSecondary} cursor-pointer`}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isDirty}
                  className={`min-h-11 px-6 py-2.5 text-xs ${tw.radius.button} ${tw.bg.buttonPrimary} disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
                >
                  {isSubmitting ? "SAVING..." : "SAVE CHANGES"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default EditProfileModal;
