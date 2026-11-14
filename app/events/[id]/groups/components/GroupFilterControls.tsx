"use client";

import React from "react";

export type GroupSortOrder = "newest" | "oldest" | "name_asc" | "name_desc";

interface GroupFilterControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortOrder: GroupSortOrder;
  setSortOrder: (order: GroupSortOrder) => void;
  onResetFilters: () => void;
}

export function GroupFilterControls({
  searchQuery,
  setSearchQuery,
  sortOrder,
  setSortOrder,
  onResetFilters,
}: GroupFilterControlsProps) {
  const isFilterActive = Boolean(searchQuery.trim()) || sortOrder !== "newest";

  return (
    <div className="bg-polar-surface border border-polar-accent/30 rounded-sm flex flex-col select-none shadow-lg shadow-polar-ink/10 w-full overflow-hidden">
      {/* Header strip */}
      <div className="flex items-center justify-between px-6 py-4 bg-polar-navy">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-4 bg-polar-accent" />
          <span className="text-sm font-mono font-bold text-polar-on-navy uppercase tracking-wider">
            FILTER &amp; SEARCH
          </span>
        </div>
        {isFilterActive && (
          <span className="text-[10px] font-mono text-polar-on-accent font-bold uppercase tracking-widest bg-polar-accent px-2.5 py-1 rounded-sm">
            ACTIVE
          </span>
        )}
      </div>

      <div className="p-6 sm:p-8 flex flex-col gap-7">
        {/* Search Input */}
        <div className="flex flex-col gap-2 w-full">
          <span className="text-xs font-mono text-polar-muted uppercase tracking-widest font-bold">
            SEARCH GROUPS
          </span>
          <div className="relative flex items-center w-full">
            <input
              type="text"
              autoComplete="off"
              placeholder="Search by name or pitch..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-polar-page text-polar-ink border border-polar-ink/30 font-mono text-sm pl-11 pr-4 py-4 rounded-sm outline-none focus:border-polar-accent focus:ring-2 focus:ring-polar-accent/30 transition-colors w-full placeholder:text-polar-subtle"
            />
            <svg
              className="w-5 h-5 absolute left-3.5 text-polar-accent-text pointer-events-none"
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

        {/* Sort Order Select */}
        <div className="flex flex-col gap-2 w-full">
          <span className="text-xs font-mono text-polar-muted uppercase tracking-widest font-bold">
            SORT ORDER
          </span>
          <div className="relative flex items-center w-full">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as GroupSortOrder)}
              className="bg-polar-page text-polar-ink border border-polar-ink/30 font-mono text-sm px-4 py-4 pr-10 rounded-sm outline-none focus:border-polar-accent focus:ring-2 focus:ring-polar-accent/30 transition-colors w-full appearance-none cursor-pointer uppercase"
            >
              <option value="newest">CREATED DATE: NEWEST FIRST</option>
              <option value="oldest">CREATED DATE: OLDEST FIRST</option>
              <option value="name_asc">GROUP NAME: A TO Z</option>
              <option value="name_desc">GROUP NAME: Z TO A</option>
            </select>
            <svg
              className="w-5 h-5 absolute right-3 text-polar-muted pointer-events-none"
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

        {/* Reset Action */}
        <div className="pt-6 border-t border-polar-ink/20">
          {isFilterActive ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="w-full py-3.5 px-4 bg-polar-accent hover:bg-polar-accent-hover text-polar-on-accent font-mono text-sm font-bold uppercase tracking-wider rounded-sm transition-colors text-center cursor-pointer"
            >
              RESET ALL FILTERS
            </button>
          ) : (
            <div className="w-full py-3 text-center text-xs font-mono text-polar-subtle uppercase tracking-widest border border-dashed border-polar-ink/30 rounded-sm">
              ALL FILTERS DEFAULT
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GroupFilterControls;
