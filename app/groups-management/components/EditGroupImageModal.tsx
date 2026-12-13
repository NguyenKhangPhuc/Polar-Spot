"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { GroupWithMembersAndEvent } from "../../types/groups";
import { updateGroupImage } from "../../actions/groups";
import { createClient } from "../../utils/supabase/client";
import { handleGetUrl } from "../../helpers/file_url";
import { useLoader } from "../../context/LoaderContext";
import { useNotification } from "../../context/NotificationContext";

interface EditGroupImageModalProps {
  group: GroupWithMembersAndEvent | null;
  onClose: () => void;
  onGroupUpdated: (updatedGroup: GroupWithMembersAndEvent) => void;
}

/**
 * Rendered with key={group.id} by the parent, so the selection state starts fresh
 * for each group. The preview shows the chosen local file first, otherwise the
 * saved image from storage.
 */
export function EditGroupImageModal({ group, onClose, onGroupUpdated }: EditGroupImageModalProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isRemoved, setIsRemoved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Free the local object URL when it is replaced or the modal unmounts.
  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const savedImageUrl =
    group?.avatar_url && !isRemoved ? handleGetUrl(supabase, group.avatar_url) : null;
  const previewUrl = localPreviewUrl ?? savedImageUrl;
  const hasChanges = Boolean(selectedFile) || isRemoved;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSubmitError("Only image files are allowed");
      return;
    }
    setSubmitError(null);
    setSelectedFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    // Removing only matters when a saved image exists.
    setIsRemoved(Boolean(group?.avatar_url));
  };

  const handleSave = async () => {
    if (!group || !hasChanges) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setIsOpenLoader(true);

    try {
      const { data, error } = await updateGroupImage({
        groupId: group.id,
        imageFile: selectedFile,
        originalPath: group.avatar_url,
      });

      if (error || !data) {
        const errorMsg = error || "Failed to update group image";
        setSubmitError(errorMsg);
        showNotification(errorMsg);
        return;
      }

      showNotification(selectedFile ? "Group image updated successfully" : "Group image removed successfully");
      onGroupUpdated({ ...group, avatar_url: data.avatar_url });
      onClose();
    } catch {
      const errorMsg = "Failed to update group image";
      setSubmitError(errorMsg);
      showNotification(errorMsg);
    } finally {
      setIsSubmitting(false);
      setIsOpenLoader(false);
    }
  };

  return (
    <AnimatePresence>
      {group && (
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
                  GROUP IMAGE
                </h2>
                <p className="text-xs text-polar-accent-text mt-0.5 truncate font-mono">
                  {group.group_name || "Unnamed Group"}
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

            {/* Preview */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-40 h-40 rounded-sm overflow-hidden bg-polar-page border border-polar-ink/25 flex items-center justify-center">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt={group.group_name || "Group image"}
                    fill
                    sizes="160px"
                    unoptimized={Boolean(localPreviewUrl)}
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-polar-sunken text-polar-accent-text font-black text-5xl flex items-center justify-center font-mono">
                    {(group.group_name || "G").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <p className="text-[10px] text-polar-subtle uppercase tracking-wider text-center">
                {selectedFile
                  ? `NEW: ${selectedFile.name}`
                  : isRemoved
                    ? "IMAGE WILL BE REMOVED"
                    : previewUrl
                      ? "CURRENT IMAGE"
                      : "NO IMAGE"}
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex w-full gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-sm text-xs font-bold text-polar-ink bg-polar-page hover:bg-polar-surface-hover border border-polar-ink/25 hover:border-polar-accent/40 uppercase transition-colors cursor-pointer"
                >
                  CHOOSE IMAGE
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={!previewUrl}
                  className="flex-1 min-h-11 px-4 py-2.5 rounded-sm text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-500/30 uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  REMOVE
                </button>
              </div>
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
                type="button"
                onClick={handleSave}
                disabled={isSubmitting || !hasChanges}
                className="min-h-11 px-6 py-2.5 rounded-sm text-xs font-bold text-polar-on-accent bg-polar-accent hover:bg-polar-accent-hover uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md"
              >
                {isSubmitting ? "SAVING..." : "SAVE IMAGE"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default EditGroupImageModal;
