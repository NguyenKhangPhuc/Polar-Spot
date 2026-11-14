"use client";

import React from "react";
import { motion } from "framer-motion";
import { GroupWithMembersAndEvent } from "@/app/types/groups";
import GroupCard from "./GroupCard";
import GroupRow from "./GroupRow";

interface GroupGridProps {
  groups: GroupWithMembersAndEvent[];
  onResetFilters: () => void;
  canGrade?: boolean;
  canGiveFeedback?: boolean;
  isAdmin?: boolean;
  viewMode?: "card" | "row";
  currentPage?: number;
  onSelectGroup: (group: GroupWithMembersAndEvent) => void;
  onOpenGiveFeedback: (group: GroupWithMembersAndEvent) => void;
}

export function GroupGrid({
  groups,
  onResetFilters,
  canGrade = true,
  canGiveFeedback = true,
  isAdmin = false,
  viewMode = "card",
  currentPage = 1,
  onSelectGroup,
  onOpenGiveFeedback,
}: GroupGridProps) {
  if (groups.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        className="bg-polar-surface border border-polar-ink/10 rounded-sm p-12 text-center space-y-4 shadow-xl font-mono text-xs w-full"
      >
        <div className="w-12 h-12 rounded-sm bg-polar-page border border-polar-ink/15 flex items-center justify-center mx-auto text-polar-subtle">
          <svg className="w-6 h-6 text-polar-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <p className="text-sm text-polar-ink font-bold font-sans">
          No pitching groups found matching your search or sort criteria.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-4 py-2 rounded-sm bg-polar-page hover:bg-polar-accent/10 text-polar-accent-text border border-polar-accent/40 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer inline-block"
        >
          CLEAR ALL FILTERS
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={`${viewMode}-${currentPage}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-full"
    >
      {viewMode === "row" ? (
        <div className="flex flex-col gap-3 w-full">
          {groups.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              canGrade={canGrade}
              canGiveFeedback={canGiveFeedback}
              isAdmin={isAdmin}
              onSelectGroup={onSelectGroup}
              onOpenGiveFeedback={onOpenGiveFeedback}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6 w-full">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              canGrade={canGrade}
              canGiveFeedback={canGiveFeedback}
              isAdmin={isAdmin}
              onSelectGroup={onSelectGroup}
              onOpenGiveFeedback={onOpenGiveFeedback}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default GroupGrid;
