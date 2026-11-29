"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { Event } from "../../types/event";
import { GroupWithMembersAndEvent } from "../../types/groups";
import { updateGroup } from "../../actions/groups";
import { useLoader } from "../../context/LoaderContext";
import { useNotification } from "../../context/NotificationContext";

interface EditGroupFormValues {
  group_name: string;
  event_id: string;
  short_description: string;
  youtube_link?: string;
  order: number;
}

interface EditGroupModalProps {
  group: GroupWithMembersAndEvent | null;
  isOpen: boolean;
  onClose: () => void;
  eventsList: Event[];
  onGroupUpdated: (updatedGroup: GroupWithMembersAndEvent) => void;
}

export function EditGroupModal({
  group,
  isOpen,
  onClose,
  eventsList,
  onGroupUpdated,
}: EditGroupModalProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditGroupFormValues>();

  useEffect(() => {
    if (group) {
      reset({
        group_name: group.group_name || "",
        event_id: group.event_id || eventsList[0]?.id || "",
        short_description: group.short_description || "",
        youtube_link: group.youtube_link || "",
        order: group.order ?? 0,
      });
    }
  }, [group, reset, eventsList]);

  const onFormSubmit = async (formData: EditGroupFormValues) => {
    if (!group) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    try {
      const { data: updatedData, error } = await updateGroup({
        id: group.id,
        group_name: formData.group_name,
        event_id: formData.event_id,
        short_description: formData.short_description,
        youtube_link: formData.youtube_link?.trim() || null,
        order: formData.order,
      });

      if (error || !updatedData) {
        const errorMsg = error || "Fail to update group";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      const matchedEvent = eventsList.find((e) => e.id === formData.event_id);
      const enrichedGroup: GroupWithMembersAndEvent = {
        ...group,
        group_name: formData.group_name,
        event_id: formData.event_id,
        short_description: formData.short_description,
        youtube_link: formData.youtube_link?.trim() || null,
        order: formData.order,
        events: matchedEvent
          ? {
              id: matchedEvent.id,
              short_description: matchedEvent.short_description,
              location: matchedEvent.location,
            }
          : group.events,
      };

      showNotification("Group updated successfully");
      onGroupUpdated(enrichedGroup);
      onClose();
    } catch {
      const errorMsg = "Fail to update group";
      setSubmitError(errorMsg);
      showNotification(errorMsg);
    } finally {
      setIsSubmitting(false);
      setIsOpenLoader(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && group && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-polar-navy/70 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative my-auto w-full max-w-xl bg-polar-surface border border-polar-ink/25 rounded-sm p-6 sm:p-8 space-y-6 shadow-2xl text-polar-ink font-mono text-xs"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-polar-ink/25 pb-4">
              <div className="flex flex-col">
                <h2 className="text-xl sm:text-2xl font-black text-polar-ink uppercase tracking-tight font-sans">
                  EDIT GROUP DETAILS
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
              <div className="p-4 rounded-sm bg-red-50 border border-red-500/30 text-red-700 text-xs font-semibold">
                [ERROR]: {submitError}
              </div>
            )}

            {/* Form using react-hook-form */}
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
              {/* Field 1: Group Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  GROUP NAME <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  {...register("group_name", {
                    required: "Group name is required",
                  })}
                  type="text"
                  placeholder="e.g. Arctic Ice Pitchers"
                  className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                    errors.group_name
                      ? "border-red-500/70 focus:border-red-500"
                      : "border-polar-ink/25 focus:border-polar-accent/60"
                  }`}
                />
                {errors.group_name && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.group_name.message}
                  </span>
                )}
              </div>

              {/* Field 2: Target Event Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  TARGET EVENT <span className="text-polar-accent-text">*</span>
                </label>
                <select
                  {...register("event_id", {
                    required: "Please select an event for this group",
                  })}
                  className={`bg-polar-page text-polar-ink border text-xs p-3.5 rounded-sm w-full outline-none transition-colors uppercase cursor-pointer ${
                    errors.event_id
                      ? "border-red-500/70 focus:border-red-500"
                      : "border-polar-ink/25 focus:border-polar-accent/60"
                  }`}
                >
                  <option value="" className="bg-polar-page text-polar-subtle">-- SELECT TARGET EVENT --</option>
                  {eventsList.map((evt) => (
                    <option key={evt.id} value={evt.id} className="bg-polar-page text-polar-ink">
                      {(evt as any).title || evt.short_description || evt.location || evt.id}
                    </option>
                  ))}
                </select>
                {errors.event_id && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.event_id.message}
                  </span>
                )}
              </div>

              {/* Field 3: YouTube Link */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  YOUTUBE LINK
                </label>
                <input
                  {...register("youtube_link")}
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=..."
                  className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                    errors.youtube_link
                      ? "border-red-500/70 focus:border-red-500"
                      : "border-polar-ink/25 focus:border-polar-accent/60"
                  }`}
                />
                {errors.youtube_link && (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.youtube_link.message}
                  </span>
                )}
              </div>

              {/* Field: Display Order */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  ORDER <span className="text-polar-accent-text">*</span>
                </label>
                <input
                  {...register("order", {
                    valueAsNumber: true,
                    required: "Order is required",
                    validate: (value) =>
                      (Number.isInteger(value) && value >= 0) ||
                      "Order must be a whole number of 0 or more",
                  })}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="e.g. 1"
                  className={`bg-polar-page text-polar-ink placeholder-polar-subtle/50 border text-xs p-3.5 rounded-sm w-full outline-none transition-colors ${
                    errors.order
                      ? "border-red-500/70 focus:border-red-500"
                      : "border-polar-ink/25 focus:border-polar-accent/60"
                  }`}
                />
                {errors.order ? (
                  <span className="text-xs text-red-600 font-medium mt-0.5">
                    {errors.order.message}
                  </span>
                ) : (
                  <span className="text-[10px] text-polar-subtle mt-0.5">
                    Groups are listed by this number, lowest first.
                  </span>
                )}
              </div>

              {/* Field 4: Short Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-polar-subtle uppercase tracking-wider">
                  SHORT DESCRIPTION <span className="text-polar-accent-text">*</span>
                </label>
                <textarea
                  {...register("short_description", {
                    required: "Group short description is required",
                  })}
                  rows={3}
                  placeholder="Describe the group's startup project, goals, or pitching category..."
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

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-polar-ink/25">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-sm text-xs font-bold text-polar-subtle hover:text-polar-ink border border-polar-ink/25 hover:border-polar-ink/20 uppercase transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-sm text-xs font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors disabled:opacity-50 cursor-pointer shadow-md"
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

export default EditGroupModal;
