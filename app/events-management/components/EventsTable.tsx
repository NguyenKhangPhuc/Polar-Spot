"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { Event } from "../../types/event";
import { EVENT_STATUS } from "../../types/enum";
import EventStatusSelect from "./EventStatusSelect";
import EventScoreVisibilityToggle from "./EventScoreVisibilityToggle";

interface EventsTableProps {
  events: Event[];
  startIndex?: number;
  onStatusUpdated: (eventId: string, newStatus: EVENT_STATUS) => void;
  onScoreVisibilityUpdated: (eventId: string, isVisible: boolean) => void;
  isAdmin?: boolean;
}

export function EventsTable({
  events,
  startIndex = 0,
  onStatusUpdated,
  onScoreVisibilityUpdated,
  isAdmin = false,
}: EventsTableProps) {
  return (
    <div className="bg-polar-surface border border-polar-ink/20 rounded-sm overflow-x-auto shadow-xl">
      <table className="w-full border-collapse font-mono text-[10px] text-polar-muted text-left min-w-[1400px]">
        <thead>
          <tr className="border-b border-polar-ink/20 bg-polar-page text-polar-subtle select-none text-[8.5px] uppercase tracking-wider font-bold">
            <th className="p-4 text-center w-14">NO</th>
            <th className="p-4 min-w-[220px]">EVENT TITLE</th>
            <th className="p-4 text-center w-36">STATUS</th>
            <th className="p-4 text-center w-36">SCORE VISIBILITY</th>
            <th className="p-4 min-w-[110px]">START DATE</th>
            <th className="p-4 min-w-[110px]">END DATE</th>
            <th className="p-4 min-w-[140px]">ORGANIZED DATETIME</th>
            <th className="p-4 min-w-[150px]">LOCATION STAGE</th>
            <th className="p-4 text-center min-w-[320px]">ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence mode="wait">
            {events.length > 0 ? (
              events.map((event, index) => {
                const eventTitle =
                  typeof event.title === "string" && event.title.trim()
                    ? event.title
                    : typeof event.short_description === "string" && event.short_description.trim()
                    ? event.short_description
                    : "UNTITLED EVENT";

                const formatDate = (dateStr: string | null | undefined) => {
                  if (!dateStr) return "NOT SET";
                  return new Date(dateStr).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  }).toUpperCase();
                };

                const formatDateTime = (dateStr: string | null | undefined) => {
                  if (!dateStr) return "NOT SET";
                  return new Date(dateStr).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).toUpperCase();
                };

                return (
                  <tr
                    key={event.id}
                    className="border-b border-polar-ink/20 last:border-0 hover:bg-polar-ink/[0.04] transition-colors group"
                  >
                    {/* Index */}
                    <td className="p-4 text-center font-bold text-polar-subtle">
                      {String(startIndex + index + 1).padStart(3, "0")}
                    </td>

                    {/* Event Title */}
                    <td className="p-4 text-polar-ink font-bold max-w-[260px] truncate">
                      <Link
                        href={`/events/${event.id}`}
                        className="hover:text-polar-accent-text hover:underline transition-colors flex items-center gap-1.5"
                        title="View Event Details"
                      >
                        <span className="truncate">{eventTitle}</span>
                        <svg
                          className="w-3.5 h-3.5 text-polar-accent-text opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </Link>
                    </td>

                    {/* Status Dropdown */}
                    <td className="p-4 text-center w-36 select-none">
                      <EventStatusSelect
                        eventId={event.id}
                        currentStatus={event.status}
                        onStatusChanged={onStatusUpdated}
                        disabled={!isAdmin}
                      />
                    </td>

                    {/* Score Visibility Toggle */}
                    <td className="p-4 text-center w-36 select-none">
                      <EventScoreVisibilityToggle
                        eventId={event.id}
                        isVisible={event.score_visible_status}
                        onVisibilityChanged={onScoreVisibilityUpdated}
                        disabled={!isAdmin}
                      />
                    </td>

                    {/* Start Date */}
                    <td className="p-4 text-polar-subtle whitespace-nowrap">
                      {formatDate(event.start_date)}
                    </td>

                    {/* End Date */}
                    <td className="p-4 text-polar-subtle whitespace-nowrap">
                      {formatDate(event.end_date)}
                    </td>

                    {/* Organized Datetime */}
                    <td className="p-4 text-polar-subtle whitespace-nowrap">
                      {formatDateTime(event.organized_date)}
                    </td>

                    {/* Location */}
                    <td className="p-4 text-polar-muted max-w-[180px] truncate uppercase">
                      {typeof event.location === "string" && event.location.trim()
                        ? event.location
                        : "NOT SPECIFIED"}
                    </td>

                    {/* Action Column */}
                    <td className="p-4 text-center min-w-[320px] select-none">
                      <div className="flex items-center justify-center gap-1.5 flex-nowrap">
                        {/* View Event Details */}
                        <Link
                          href={`/events/${event.id}`}
                          className="px-2.5 py-1.5 rounded-sm bg-polar-accent hover:brightness-110 text-polar-on-accent font-bold text-[10px] uppercase tracking-wider transition-all"
                          title="View Details"
                        >
                          VIEW
                        </Link>

                        {/* View Event Pitching Groups */}
                        <Link
                          href={`/events/${event.id}/groups`}
                          className="px-2.5 py-1.5 rounded-sm bg-polar-page hover:bg-polar-surface-hover text-polar-muted hover:text-polar-accent-text border border-polar-ink/25 hover:border-polar-accent/40 text-[10px] font-bold uppercase tracking-wider transition-all"
                          title="View Groups"
                        >
                          GROUPS
                        </Link>

                        {/* View Event Result */}
                        <Link
                          href={`/events/${event.id}/result`}
                          className="px-2.5 py-1.5 rounded-sm bg-polar-page hover:bg-polar-surface-hover text-polar-accent-text border border-polar-accent/30 hover:border-polar-accent text-[10px] font-bold uppercase tracking-wider transition-all"
                          title="View Event Result"
                        >
                          RESULT
                        </Link>

                        {/* Scores: Admin always, Judge only when scores are visible */}
                        {(isAdmin || event.score_visible_status) && (
                          <Link
                            href={`/events/${event.id}/admin/scores`}
                            className="px-2.5 py-1.5 rounded-sm bg-polar-page hover:bg-polar-surface-hover text-polar-accent-text border border-polar-accent/30 hover:border-polar-accent text-[10px] font-bold uppercase tracking-wider transition-all"
                            title="View Admin Scores"
                          >
                            SCORES
                          </Link>
                        )}

                        {/* Edit Event (Admin Only) */}
                        {isAdmin && (
                          <Link
                            href={`/events/${event.id}/edit`}
                            className="px-2.5 py-1.5 rounded-sm bg-polar-page hover:bg-polar-surface-hover text-polar-ink border border-polar-ink/25 hover:border-polar-accent/40 text-[10px] font-bold uppercase tracking-wider transition-all"
                            title="Edit Event"
                          >
                            EDIT
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className="p-12 text-center text-polar-subtle select-none text-xs font-mono"
                >
                  NO EVENT REGISTRY ENTRIES MATCHING ACTIVE FILTER PARAMETERS
                </td>
              </tr>
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

export default EventsTable;
