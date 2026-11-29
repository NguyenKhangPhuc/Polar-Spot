"use client";

import React from "react";

export type GroupSortOrder = "order" | "newest" | "oldest" | "name_asc" | "name_desc";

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
  const isFilterActive = Boolean(searchQuery.trim()) || sortOrder !== "order";

  return (
    <div className="bg-polar-surface border border-polar-ink/20 rounded-sm flex flex-col select-none shadow-xl w-full overflow-hidden">
      {/* Header strip */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-polar-ink/20">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-3 bg-polar-accent" />
          <span className="text-xs font-mono font-bold text-polar-ink uppercase tracking-wider">
            FILTER &amp; SEARCH
          </span>
        </div>
        {isFilterActive && (
          <span className="text-[10px] font-mono text-polar-accent-text font-bold uppercase tracking-widest bg-polar-accent/10 px-2 py-0.5 border border-polar-accent/30 rounded-sm">
            ACTIVE
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col gap-6">
        {/* Search Input */}
        <div className="flex flex-col gap-1.5 w-full">
          <span className="text-[9px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
            SEARCH GROUPS
          </span>
          <div className="relative flex items-center w-full">
            <input
              type="text"
              autoComplete="off"
              placeholder="Search by name or pitch..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-polar-page text-polar-ink border border-polar-ink/25 font-mono text-xs pl-10 pr-3 py-3 rounded-sm outline-none focus:border-polar-accent transition-colors w-full placeholder:text-polar-subtle"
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

        {/* Sort Order Select */}
        <div className="flex flex-col gap-1.5 w-full">
          <span className="text-[9px] font-mono text-polar-subtle uppercase tracking-widest font-bold">
            SORT ORDER
          </span>
          <div className="relative flex items-center w-full">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as GroupSortOrder)}
              className="bg-polar-page text-polar-ink border border-polar-ink/25 font-mono text-xs p-3 pr-8 rounded-sm outline-none focus:border-polar-accent transition-colors w-full appearance-none cursor-pointer uppercase"
            >
              <option value="order">DISPLAY ORDER: ASCENDING</option>
              <option value="newest">CREATED DATE: NEWEST FIRST</option>
              <option value="oldest">CREATED DATE: OLDEST FIRST</option>
              <option value="name_asc">GROUP NAME: A TO Z</option>
              <option value="name_desc">GROUP NAME: Z TO A</option>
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

        {/* Reset Action */}
        <div className="pt-2 border-t border-polar-ink/20">
          {isFilterActive ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="w-full py-2.5 px-3 bg-polar-accent/10 hover:bg-polar-accent/20 text-polar-accent-text border border-polar-accent/30 font-mono text-xs font-bold uppercase tracking-wider rounded-sm transition-colors text-center cursor-pointer"
            >
              RESET ALL FILTERS
            </button>
          ) : (
            <div className="w-full py-2 text-center text-[10px] font-mono text-polar-subtle uppercase tracking-widest border border-dashed border-polar-ink/25 rounded-sm">
              ALL FILTERS DEFAULT
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GroupFilterControls;
