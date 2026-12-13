"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { createUserAccount } from "@/app/actions/authentication";
import { CreateUserForm } from "@/app/types/authentication";
import { Profile } from "@/app/types/profile";
import { PROFILE_ROLE } from "@/app/types/enum";
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH } from "@/app/constants/auth";
import { useLoader } from "@/app/context/LoaderContext";
import { useNotification } from "@/app/context/NotificationContext";

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserCreated: (profile: Profile) => void;
}

export function CreateUserModal({
  isOpen,
  onClose,
  onUserCreated,
}: CreateUserModalProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserForm>({
    defaultValues: {
      fullName: "",
      email: "",
      role: PROFILE_ROLE.STUDENT,
      password: "",
    },
  });

  const handleClose = () => {
    setSubmitError(null);
    setShowPassword(false);
    reset();
    onClose();
  };

  const onFormSubmit = async (formData: CreateUserForm) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    try {
      const { data: profile, error } = await createUserAccount(formData);

      if (error || !profile) {
        const errorMsg = error || "Failed to create user";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      showNotification("User created successfully");
      onUserCreated(profile);
      handleClose();
    } catch {
      const errorMsg = "Failed to create user";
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
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative my-auto w-full max-w-md bg-polar-surface border border-polar-ink/25 rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl text-polar-ink font-mono text-xs"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-polar-ink uppercase tracking-tight font-sans">
                  CREATE USER
                </h2>
                <p className="text-xs text-polar-subtle mt-0.5 font-mono">
                  Set a password, or leave it empty and share a login link.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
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
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  FULL NAME <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  {...register("fullName", {
                    required: "Full name is required",
                    validate: (value) => value.trim().length > 0 || "Full name is required",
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
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  EMAIL ADDRESS <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  {...register("email", {
                    required: "Email address is required",
                    pattern: {
                      value: EMAIL_PATTERN,
                      message: "Invalid email address format",
                    },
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

              {/* Password (optional) */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="create-user-password" className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  PASSWORD <span className="normal-case font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    id="create-user-password"
                    {...register("password", {
                      validate: (value) =>
                        !value ||
                        value.length >= MIN_PASSWORD_LENGTH ||
                        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
                    })}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Leave empty for login-link only"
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

              {/* Role */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  SYSTEM ROLE <span className="text-polar-accent-text">*</span>
                </label>
                <select
                  {...register("role", { required: true })}
                  className="bg-polar-page text-polar-ink border border-polar-ink/25 focus:border-polar-accent/60 text-xs p-3.5 rounded-sm w-full outline-none transition-colors cursor-pointer uppercase font-bold"
                >
                  <option value={PROFILE_ROLE.STUDENT}>STUDENT</option>
                  <option value={PROFILE_ROLE.JUDGES}>JUDGE</option>
                  <option value={PROFILE_ROLE.ADMIN}>ADMIN</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-polar-ink/25">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-sm text-xs font-bold text-polar-subtle hover:text-polar-ink border border-polar-ink/25 hover:border-polar-ink/20 uppercase transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-sm text-xs font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSubmitting ? "CREATING..." : "CREATE USER"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CreateUserModal;
