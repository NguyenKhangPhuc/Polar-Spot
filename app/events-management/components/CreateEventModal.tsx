"use client";

import React, { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useForm, Controller } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { Event, EventInsert } from "../../types/event";
import { EVENT_STATUS } from "../../types/enum";
import { createEvent } from "../../actions/events";
import RichTextEditor from "../../components/LazyRichTextEditor";
import { useLoader } from "../../context/LoaderContext";
import { useNotification } from "../../context/NotificationContext";

interface CreateEventFormValues {
  title: string;
  short_description: string;
  status: EVENT_STATUS;
  member_per_groups: number;
  max_score?: number | null;
  location: string;
  start_date: string;
  end_date: string;
  organized_date: string;
  content: string;
}

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEventCreated: (newEvent: Event) => void;
}

export function CreateEventModal({
  isOpen,
  onClose,
  onEventCreated,
}: CreateEventModalProps) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateEventFormValues>({
    defaultValues: {
      title: "",
      short_description: "",
      status: EVENT_STATUS.ONGOING,
      member_per_groups: 5,
      max_score: 100,
      location: "",
      start_date: "",
      end_date: "",
      organized_date: "",
      content: "",
    },
  });

  const onFormSubmit = async (formData: CreateEventFormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    const payload: EventInsert = {
      title: formData.title,
      short_description: formData.short_description,
      status: formData.status || EVENT_STATUS.ONGOING,
      member_per_groups: Number(formData.member_per_groups) || 5,
      max_score: formData.max_score ? Number(formData.max_score) : null,
      location: formData.location,
      start_date: formData.start_date,
      end_date: formData.end_date,
      organized_date: formData.organized_date,
      content: formData.content,
    };

    try {
      const { data: createdEvent, error } = await createEvent(payload);

      if (error || !createdEvent) {
        const errorMsg = error || "Failed to create event. Please try again.";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      showNotification("Event created successfully");
      reset();
      onEventCreated(createdEvent as Event);
      onClose();
    } catch {
      const errorMsg = "Failed to create event. Please try again.";
      setSubmitError(errorMsg);
      showNotification(errorMsg);
    } finally {
      setIsSubmitting(false);
      setIsOpenLoader(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative my-auto w-full max-w-7xl bg-polar-surface border border-polar-ink/25 rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl max-h-[85vh] overflow-y-auto text-polar-ink"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div className="flex flex-col">
                <h2 className="text-xl sm:text-2xl font-black text-polar-ink uppercase tracking-tight font-sans">
                  CREATE NEW EVENT
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-polar-subtle hover:text-polar-ink p-1 cursor-pointer transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Submission Error Banner */}
            {submitError && (
              <div className="p-4 rounded-sm bg-red-50 border border-red-500/30 text-red-700 text-xs font-mono font-semibold">
                [ERROR]: {submitError}
              </div>
            )}

            {/* Form using react-hook-form */}
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6 font-mono text-xs">
              {/* Event Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Field 1: Event Title */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    EVENT TITLE <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("title", {
                      required: "Event title is required",
                    })}
                    type="text"
                    placeholder="e.g. Polar Bear Pitching Main Stage 2026"
                    className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                      errors.title
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.title && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.title.message}
                    </span>
                  )}
                </div>

                {/* Field 2: Short Description Textarea */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    SHORT DESCRIPTION SUMMARY <span className="text-polar-accent-text">*</span>
                  </label>
                  <textarea
                    {...register("short_description", {
                      required: "Short description is required",
                    })}
                    rows={3}
                    placeholder="Brief overview summary displayed on cards..."
                    className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors resize-none ${
                      errors.short_description
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.short_description && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.short_description.message}
                    </span>
                  )}
                </div>

                {/* Logistics: Status Select */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    INITIAL STATUS <span className="text-polar-accent-text">*</span>
                  </label>
                  <select
                    {...register("status")}
                    className="bg-polar-page text-polar-ink border border-polar-ink/25 text-xs p-3.5 rounded-sm w-full outline-none focus:border-polar-accent/60 transition-colors uppercase cursor-pointer"
                  >
                    {Object.entries(EVENT_STATUS).map(([key, val]) => (
                      <option key={key} value={val} className="bg-polar-page text-polar-ink">
                        {key.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Logistics: Member Limit */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    MEMBERS / GROUP <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("member_per_groups", {
                      required: "Capacity is required",
                      min: { value: 1, message: "Minimum 1 member" },
                    })}
                    type="number"
                    placeholder="5"
                    className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                      errors.member_per_groups
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.member_per_groups && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.member_per_groups.message}
                    </span>
                  )}
                </div>

                {/* Logistics: Location Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    LOCATION / STAGE NODE <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("location", {
                      required: "Location is required",
                    })}
                    type="text"
                    placeholder="e.g. Oulu Market Square Ice Hole, Finland"
                    className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                      errors.location
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.location && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.location.message}
                    </span>
                  )}
                </div>

                {/* Logistics: Max Score Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    MAX SCORE <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("max_score", {
                      required: "Max score is required",
                      valueAsNumber: true,
                      min: { value: 1, message: "Minimum 1" },
                    })}
                    type="number"
                    placeholder="100"
                    className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                      errors.max_score
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.max_score && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.max_score.message}
                    </span>
                  )}
                </div>

                {/* Schedule: Start Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    START DATE <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("start_date", {
                      required: "Start date is required",
                    })}
                    type="date"
                    className={`bg-polar-page text-polar-ink border text-xs p-3 rounded-sm w-full outline-none transition-colors ${
                      errors.start_date
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.start_date && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.start_date.message}
                    </span>
                  )}
                </div>

                {/* Schedule: End Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    END DATE <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("end_date", {
                      required: "End date is required",
                    })}
                    type="date"
                    className={`bg-polar-page text-polar-ink border text-xs p-3 rounded-sm w-full outline-none transition-colors ${
                      errors.end_date
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.end_date && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.end_date.message}
                    </span>
                  )}
                </div>

                {/* Schedule: Organized Date & Time */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                    ORGANIZED DATE &amp; TIME <span className="text-polar-accent-text">*</span>
                  </label>
                  <input
                    {...register("organized_date", {
                      required: "Organized date & time is required",
                    })}
                    type="datetime-local"
                    className={`bg-polar-page text-polar-ink border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                      errors.organized_date
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-polar-ink/25 focus:border-polar-accent/60"
                    }`}
                  />
                  {errors.organized_date && (
                    <span className="text-xs text-red-600 font-medium mt-0.5">
                      {errors.organized_date.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Full-Width Section: Plate Rich Text Editor for Content */}
              <div className="flex flex-col gap-2 pt-2 border-t border-polar-ink/20">
                <div className="flex items-center justify-between pb-1 select-none">
                  <span className="text-xs font-bold text-polar-ink uppercase tracking-wider flex items-center gap-2 font-mono">
                    <span className="w-[3px] h-3 bg-polar-accent" />
                    FULL SPECIFICATION (RICH TEXT DETAILS) <span className="text-polar-accent-text">*</span>
                  </span>
                </div>
                <Controller
                  name="content"
                  control={control}
                  rules={{
                    required: "Event content is required",
                    validate: (val) =>
                      (val && val.trim().length > 0) || "Event content cannot be empty",
                  }}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      placeholder="Write detailed event specification, rules, schedule..."
                      className={`min-h-[320px] ${
                        errors.content ? "border-red-500/70" : ""
                      }`}
                    />
                  )}
                />
                {errors.content && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.content.message}
                  </span>
                )}
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-polar-ink/25">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-sm text-xs font-mono font-bold text-polar-subtle hover:text-polar-ink border border-polar-ink/25 hover:border-polar-ink/20 uppercase transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-sm text-xs font-mono font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSubmitting ? "CREATING..." : "CONFIRM & CREATE"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default CreateEventModal;
