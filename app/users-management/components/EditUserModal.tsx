"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { updateUserAccount } from "@/app/actions/authentication";
import { UpdateUserForm } from "@/app/types/authentication";
import { Profile } from "@/app/types/profile";
import { PROFILE_ROLE } from "@/app/types/enum";
import { EMAIL_PATTERN, MAX_FULL_NAME_LENGTH, MIN_PASSWORD_LENGTH } from "@/app/constants/auth";
import { useLoader } from "@/app/context/LoaderContext";
import { useNotification } from "@/app/context/NotificationContext";

interface EditUserModalProps {
  user: Profile | null;
  onClose: () => void;
  onUserUpdated: (profile: Profile) => void;
}

/**
 * Rendered with key={user.id} by the parent, so the form's default values are
 * taken fresh from each user when the modal opens.
 */
export function EditUserModal({ user, onClose, onUserUpdated }: EditUserModalProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateUserForm>({
    defaultValues: {
      fullName: user?.full_name ?? "",
      email: user?.email ?? "",
      role: (user?.role as PROFILE_ROLE) ?? PROFILE_ROLE.STUDENT,
      password: "",
    },
  });

  const onFormSubmit = async (formData: UpdateUserForm) => {
    if (!user) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    try {
      const { data: profile, error } = await updateUserAccount(user.id, formData);

      if (error || !profile) {
        const errorMsg = error || "Failed to update user";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      showNotification("User updated successfully");
      onUserUpdated(profile);
      onClose();
    } catch {
      const errorMsg = "Failed to update user";
      setSubmitError(errorMsg);
      showNotification(errorMsg);
    } finally {
      setIsSubmitting(false);
      setIsOpenLoader(false);
    }
  };

  const inputClassName = (hasError: boolean) =>
    `bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
      hasError
        ? "border-red-500/70 focus:border-red-500"
        : "border-polar-ink/25 focus:border-polar-accent/60"
    }`;

  return (
    <AnimatePresence>
      {user && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative my-auto w-full max-w-md bg-polar-surface border border-polar-ink/25 rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl text-polar-ink font-mono text-xs"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-polar-ink uppercase tracking-tight font-sans">
                  EDIT USER
                </h2>
                <p className="text-xs text-polar-accent-text mt-0.5 truncate font-mono">
                  {user.full_name || user.email || "Unnamed user"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="text-polar-subtle hover:text-polar-ink p-1 cursor-pointer transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Submission Error Banner */}
            {submitError && (
              <div className="p-4 rounded-sm bg-red-50 border border-red-500/30 text-red-700 text-xs font-semibold">
                [ERROR]: {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-user-full-name" className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  FULL NAME <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  id="edit-user-full-name"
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
                  placeholder="e.g. John Doe"
                  className={inputClassName(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.fullName.message}
                  </span>
                )}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-user-email" className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  EMAIL ADDRESS <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  id="edit-user-email"
                  {...register("email", {
                    required: "Email address is required",
                    pattern: { value: EMAIL_PATTERN, message: "Invalid email address format" },
                  })}
                  type="email"
                  placeholder="e.g. user@example.com"
                  className={inputClassName(Boolean(errors.email))}
                />
                {errors.email && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.email.message}
                  </span>
                )}
              </div>

              {/* Role */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-user-role" className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  SYSTEM ROLE <span className="text-polar-accent-text">*</span>
                </label>
                <select
                  id="edit-user-role"
                  {...register("role", { required: true })}
                  className="bg-polar-page text-polar-ink border border-polar-ink/25 focus:border-polar-accent/60 text-xs p-3.5 rounded-sm w-full outline-none transition-colors cursor-pointer uppercase font-bold"
                >
                  <option value={PROFILE_ROLE.STUDENT}>STUDENT</option>
                  <option value={PROFILE_ROLE.JUDGES}>JUDGE</option>
                  <option value={PROFILE_ROLE.ADMIN}>ADMIN</option>
                </select>
              </div>

              {/* New Password (optional) */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="edit-user-password" className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  NEW PASSWORD <span className="normal-case font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    id="edit-user-password"
                    {...register("password", {
                      validate: (value) =>
                        !value ||
                        value.length >= MIN_PASSWORD_LENGTH ||
                        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
                    })}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Leave empty to keep the current password"
                    className={`${inputClassName(Boolean(errors.password))} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 px-3 text-[10px] font-bold uppercase tracking-wider text-polar-subtle hover:text-polar-ink cursor-pointer"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
                {errors.password && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-polar-ink/25">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-11 px-5 py-2.5 rounded-sm text-xs font-bold text-polar-subtle hover:text-polar-ink border border-polar-ink/25 hover:border-polar-ink/20 uppercase transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isDirty}
                  className="min-h-11 px-6 py-2.5 rounded-sm text-xs font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md"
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

export default EditUserModal;
