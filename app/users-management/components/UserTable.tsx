"use client";

import React from "react";
import { AnimatePresence } from "framer-motion";
import { Profile } from "@/app/types/profile";
import { PROFILE_ROLE } from "@/app/types/enum";

interface UserTableProps {
  paginatedUsers: Profile[];
  startIndex: number;
  handleRoleChange: (userId: string, newRole: string) => Promise<void>;
  onGetLoginLink: (user: Profile) => void;
  onEditUser: (user: Profile) => void;
}

export default function UserTable({
  paginatedUsers,
  startIndex,
  handleRoleChange,
  onGetLoginLink,
  onEditUser,
}: UserTableProps) {
  return (
    <div className="bg-polar-surface border border-polar-ink/20 rounded-sm overflow-x-auto shadow-xl">
      <table className="w-full border-collapse font-mono text-[10px] text-polar-muted text-left min-w-[880px]">
        <thead>
          <tr className="border-b border-polar-ink/20 bg-polar-page text-polar-subtle select-none text-[8.5px] uppercase tracking-wider font-bold">
            <th className="p-4 font-bold text-center w-14">NO</th>
            <th className="p-4 font-bold min-w-[180px]">FULL NAME</th>
            <th className="p-4 font-bold min-w-[200px]">EMAIL ADDRESS</th>
            <th className="p-4 font-bold min-w-[140px]">CREATED AT</th>
            <th className="p-4 font-bold text-center w-36">SYSTEM ROLE</th>
            <th className="p-4 font-bold text-center w-32">LOGIN LINK</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence mode="wait">
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((user, index) => {
                const userRole = user.role
                  ? String(user.role).toLowerCase()
                  : PROFILE_ROLE.STUDENT;
                const createdAtStr = user.created_at
                  ? new Date(user.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                    }).toUpperCase()
                  : "N/A";

                return (
                  <tr
                    key={user.id}
                    tabIndex={0}
                    aria-label={`Edit ${user.full_name || user.email || "user"}`}
                    onClick={() => onEditUser(user)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && e.target === e.currentTarget) onEditUser(user);
                    }}
                    className="border-b border-polar-ink/20 last:border-0 hover:bg-polar-ink/[0.04] focus:bg-polar-ink/[0.04] focus:outline-none transition-colors cursor-pointer"
                  >
                    {/* Index */}
                    <td className="p-4 text-center font-bold text-polar-subtle">
                      {String(startIndex + index + 1).padStart(3, "0")}
                    </td>

                    {/* Full Name */}
                    <td className="p-4 text-polar-ink font-bold whitespace-nowrap">
                      {user.full_name || "UNREGISTERED USER"}
                    </td>

                    {/* Email */}
                    <td className="p-4 text-polar-subtle whitespace-nowrap">
                      {user.email || "NO EMAIL ADDRESS"}
                    </td>

                    {/* Created Date */}
                    <td className="p-4 text-polar-subtle whitespace-nowrap">
                      {createdAtStr}
                    </td>

                    {/* System Role Dropdown */}
                    <td
                      className="p-4 text-center w-36 select-none cursor-default"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="relative flex items-center w-full">
                        <select
                          value={userRole}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="bg-polar-page text-polar-ink border border-polar-ink/20 font-mono text-[10px] p-2 pr-6 rounded-sm outline-none focus:border-polar-accent/50 transition-colors w-full appearance-none cursor-pointer text-center uppercase font-bold"
                        >
                          <option value={PROFILE_ROLE.STUDENT}>STUDENT</option>
                          <option value={PROFILE_ROLE.JUDGES}>JUDGE</option>
                          <option value={PROFILE_ROLE.ADMIN}>ADMIN</option>
                        </select>
                        <svg
                          className="w-3.5 h-3.5 absolute right-2 text-polar-subtle pointer-events-none"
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
                    </td>

                    {/* Login Link Actions */}
                    <td
                      className="p-4 text-center w-32 select-none cursor-default"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onGetLoginLink(user)}
                          className="px-3 py-2 rounded-sm text-[9px] font-bold uppercase tracking-wider border border-polar-ink/20 text-polar-ink hover:border-polar-accent/60 hover:text-polar-accent-text transition-colors cursor-pointer whitespace-nowrap"
                        >
                          GET LINK
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="p-12 text-center text-polar-subtle select-none text-xs font-mono"
                >
                  NO USER REGISTRY ENTRIES MATCHING ACTIVE FILTER PARAMETERS
                </td>
              </tr>
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
