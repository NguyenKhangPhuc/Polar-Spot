"use client";

import React from "react";
import { Event } from "../../types/event";

type SortOrder = "order" | "asc" | "desc";

interface GroupFilterControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedEventFilter: string;
  setSelectedEventFilter: (eventId: string) => void;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
  eventsList: Event[];
}

export function GroupFilterControls({
  searchQuery,
  setSearchQuery,
  selectedEventFilter,
  setSelectedEventFilter,
  sortOrder,
  setSortOrder,
  eventsList,
}: GroupFilterControlsProps) {
  const hasActiveFilters =
    searchQuery !== "" || selectedEventFilter !== "all" || sortOrder !== "order";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedEventFilter("all");
    setSortOrder("order");
  };

  return (
    <div className="bg-polar-surface border border-polar-ink/20 rounded-sm p-6 flex flex-col gap-5 select-none shadow-xl">
      {/* Search Input for Group Name */}
      <div className="flex flex-col gap-1.5 w-full">
        <span className="text-[7.5px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
          SEARCH GROUP NAME / DESCRIPTION
        </span>
        <div className="relative flex items-center w-full">
          <input
            type="text"
            autoComplete="off"
            placeholder="Search by group name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-polar-page text-polar-ink border border-polar-ink/20 font-mono text-xs pl-10 pr-3 py-3 rounded-sm outline-none focus:border-polar-accent/50 transition-colors w-full placeholder:text-polar-subtle/50"
          />
          <svg
            className="w-4 h-4 absolute left-3 text-polar-accent-text pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Filter & Sort Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 w-full items-end">
        {/* Event Selector Filter (md:col-span-5) */}
        <div className="flex flex-col gap-1.5 w-full md:col-span-5">
          <span className="text-[7.5px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
            FILTER BY EVENT
          </span>
          <div className="relative flex items-center w-full">
            <select
              value={selectedEventFilter}
              onChange={(e) => setSelectedEventFilter(e.target.value)}
              className="bg-polar-page text-polar-ink border border-polar-ink/20 font-mono text-xs p-3 pr-8 rounded-sm outline-none focus:border-polar-accent/50 transition-colors w-full appearance-none cursor-pointer uppercase"
            >
              <option value="all">ALL EVENTS</option>
              {eventsList.map((event) => {
                const eventTitle =
                  (event as any).title ||
                  event.short_description ||
                  event.location ||
                  event.id;

                return (
                  <option key={event.id} value={event.id}>
                    {eventTitle}
                  </option>
                );
              })}
            </select>
            <svg
              className="w-4 h-4 absolute right-2.5 text-polar-subtle pointer-events-none"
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
        </div>

        {/* Sort Direction Select (md:col-span-5) */}
        <div className="flex flex-col gap-1.5 w-full md:col-span-5">
          <span className="text-[7.5px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
            SORT BY
          </span>
          <div className="relative flex items-center w-full">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="bg-polar-page text-polar-ink border border-polar-ink/20 font-mono text-xs p-3 pr-8 rounded-sm outline-none focus:border-polar-accent/50 transition-colors w-full appearance-none cursor-pointer uppercase"
            >
              <option value="order">ORDER (ASCENDING)</option>
              <option value="asc">NAME: A - Z</option>
              <option value="desc">NAME: Z - A</option>
            </select>
            <svg
              className="w-4 h-4 absolute right-2.5 text-polar-subtle pointer-events-none"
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
        </div>

        {/* Reset Filter Button (md:col-span-2) */}
        <div className="md:col-span-2 flex items-center">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="w-full py-3 px-3 bg-polar-page hover:bg-polar-accent/10 text-polar-accent-text border border-polar-accent/30 font-mono text-xs font-bold uppercase tracking-wider rounded-sm transition-colors text-center cursor-pointer"
            >
              RESET
            </button>
          ) : (
            <div className="w-full py-3 text-center text-[10px] font-mono text-polar-subtle uppercase tracking-widest">
              [DEFAULT]
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GroupFilterControls;
