"use client";

import React, { useState } from "react";
import { updateEventScoreVisibility } from "../../actions/events";
import { useLoader } from "../../context/LoaderContext";
import { useNotification } from "../../context/NotificationContext";

interface EventScoreVisibilityToggleProps {
  eventId: string;
  isVisible: boolean;
  onVisibilityChanged: (eventId: string, isVisible: boolean) => void;
  disabled?: boolean;
}

/**
 * PURPOSE:
 * Shows whether judges can see the per-judge scores of an event.
 * Admins can switch it; other roles see a read-only badge.
 */
export function EventScoreVisibilityToggle({
  eventId,
  isVisible,
  onVisibilityChanged,
  disabled = false,
}: EventScoreVisibilityToggleProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async () => {
    if (disabled || isUpdating) return;
    const nextValue = !isVisible;
    setIsUpdating(true);
    setIsOpenLoader(true);

    try {
      const { data, error } = await updateEventScoreVisibility(eventId, nextValue);

      if (error || !data) {
        showNotification(error || "Fail to update score visibility");
        return;
      }

      showNotification(
        nextValue ? "Scores are now visible to judges" : "Scores are now hidden from judges"
      );
      onVisibilityChanged(eventId, nextValue);
    } catch {
      showNotification("Fail to update score visibility");
    } finally {
      setIsUpdating(false);
      setIsOpenLoader(false);
    }
  };

  const colorClass = isVisible
    ? "bg-polar-accent/10 text-polar-accent-text border-polar-accent/30"
    : "bg-polar-ink/10 text-polar-subtle border-polar-ink/25";
  const label = isVisible ? "VISIBLE" : "HIDDEN";

  if (disabled) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border font-mono select-none ${colorClass}`}
      >
        {label}
      </span>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isVisible}
      onClick={handleToggle}
      disabled={isUpdating}
      title={isVisible ? "Hide scores from judges" : "Show scores to judges"}
      className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border font-mono transition-colors cursor-pointer hover:brightness-95 ${colorClass} ${
        isUpdating ? "opacity-50 cursor-wait" : ""
      }`}
    >
      <span
        className={`relative inline-block w-6 h-3 rounded-full transition-colors ${
          isVisible ? "bg-polar-accent" : "bg-polar-ink/30"
        }`}
      >
        <span
          className={`absolute top-0.5 w-2 h-2 rounded-full bg-polar-page transition-all ${
            isVisible ? "left-3.5" : "left-0.5"
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export default EventScoreVisibilityToggle;
