"use client";

import React, { useState } from "react";
import { EVENT_STATUS } from "../../types/enum";
import { updateEventStatus } from "../../actions/events";
import { useLoader } from "../../context/LoaderContext";
import { useNotification } from "../../context/NotificationContext";

interface EventStatusSelectProps {
  eventId: string;
  currentStatus: string | null;
  onStatusChanged: (eventId: string, newStatus: EVENT_STATUS) => void;
  disabled?: boolean;
}

export function EventStatusSelect({
  eventId,
  currentStatus,
  onStatusChanged,
  disabled = false,
}: EventStatusSelectProps) {
  const { setIsOpenLoader } = useLoader();
  const { showNotification } = useNotification();

  const [selectedStatus, setSelectedStatus] = useState<string>(
    currentStatus || EVENT_STATUS.ONGOING
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const handleChangeStatus = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    if (disabled) return;
    const newStatus = e.target.value as EVENT_STATUS;
    setSelectedStatus(newStatus);
    setIsUpdating(true);
    setIsOpenLoader(true);

    try {
      const { data, error } = await updateEventStatus(eventId, newStatus);

      if (error || !data) {
        setSelectedStatus(currentStatus || EVENT_STATUS.ONGOING);
        showNotification(error || "Fail to update event status");
        return;
      }

      showNotification("Event status updated successfully");
      onStatusChanged(eventId, newStatus);
    } catch {
      setSelectedStatus(currentStatus || EVENT_STATUS.ONGOING);
      showNotification("Fail to update event status");
    } finally {
      setIsUpdating(false);
      setIsOpenLoader(false);
    }
  };

  const isOngoing = selectedStatus === EVENT_STATUS.ONGOING;

  if (disabled) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border font-mono select-none ${
          isOngoing
            ? "bg-polar-accent/10 text-polar-accent-text border-polar-accent/30"
            : "bg-polar-ink/10 text-polar-subtle border-polar-ink/25"
        }`}
      >
        {selectedStatus.toUpperCase()}
      </span>
    );
  }

  return (
    <div className="relative inline-flex items-center font-mono">
      <select
        value={selectedStatus}
        onChange={handleChangeStatus}
        disabled={isUpdating || disabled}
        className={`px-2.5 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider outline-none cursor-pointer transition-colors border appearance-none pr-6 ${
          isOngoing
            ? "bg-polar-accent/10 text-polar-accent-text border-polar-accent/30"
            : "bg-polar-ink/10 text-polar-subtle border-polar-ink/25 hover:bg-polar-ink/15"
        } ${isUpdating ? "opacity-50 cursor-wait" : ""}`}
      >
        {Object.entries(EVENT_STATUS).map(([key, val]) => (
          <option key={key} value={val} className="bg-polar-page text-polar-ink">
            {key.toUpperCase()}
          </option>
        ))}
      </select>
      <svg
        className="w-3.5 h-3.5 absolute right-1.5 pointer-events-none text-polar-subtle"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </div>
  );
}

export default EventStatusSelect;
