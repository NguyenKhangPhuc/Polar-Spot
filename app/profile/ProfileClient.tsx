"use client";

import React, { useState } from "react";
import BackButton from "@/app/components/BackButton";
import { tw } from "@/app/constants/design-tokens";
import { Profile } from "@/app/types/profile";
import { PROFILE_ROLE } from "@/app/types/enum";
import EditProfileModal from "./components/EditProfileModal";

interface ProfileClientProps {
  initialProfile: Profile;
}

const ROLE_LABELS: Record<PROFILE_ROLE, string> = {
  [PROFILE_ROLE.ADMIN]: "ADMIN",
  [PROFILE_ROLE.JUDGES]: "JUDGE",
  [PROFILE_ROLE.STUDENT]: "STUDENT",
};

function getInitials(profile: Profile) {
  const source = profile.full_name?.trim() || profile.email || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(value: string | null) {
  if (!value) return "N/A";
  return new Date(value)
    .toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" })
    .toUpperCase();
}

export function ProfileClient({ initialProfile }: ProfileClientProps) {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const roleLabel = ROLE_LABELS[(profile.role as PROFILE_ROLE) ?? PROFILE_ROLE.STUDENT] ?? "STUDENT";

  const details = [
    { label: "FULL NAME", value: profile.full_name || "NOT SET" },
    { label: "EMAIL ADDRESS", value: profile.email || "NO EMAIL ADDRESS" },
    { label: "SYSTEM ROLE", value: roleLabel, isBadge: true },
    { label: "MEMBER SINCE", value: formatDate(profile.created_at) },
  ];

  return (
    <div className="w-full flex flex-col gap-8 select-text">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <BackButton fallbackHref="/" label="BACK" className="mb-0" />
        <div className="flex gap-4 items-stretch border-b border-polar-ink/20 pb-8 mb-2 select-none">
          <div className={`w-[3px] ${tw.bg.accentBar}`} />
          <h1 className={`text-2xl md:text-3xl font-extrabold ${tw.text.primary} tracking-tight uppercase leading-tight font-mono`}>
            MY PROFILE
          </h1>
        </div>
      </div>

      {/* Profile Card */}
      <div className={`${tw.bg.surfacePanel} ${tw.radius.card} p-5 sm:p-6 md:p-8 flex flex-col gap-6`}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider select-none">
          <div className={`w-[3px] h-3 ${tw.bg.accentBar}`} />
          <span className={tw.text.primary}>01 ACCOUNT INFORMATION</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* Avatar */}
          <div className={`w-20 h-20 shrink-0 ${tw.radius.avatar} ${tw.bg.avatarFallback} flex items-center justify-center text-2xl font-black select-none self-center md:self-start`}>
            {getInitials(profile)}
          </div>

          {/* Details */}
          <dl className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 min-w-0">
            {details.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5 min-w-0">
                <dt className={`text-[10px] font-bold uppercase tracking-widest ${tw.text.subMuted}`}>
                  {item.label}
                </dt>
                <dd className={`text-sm font-bold ${tw.text.primary} break-words`}>
                  {item.isBadge ? (
                    <span className={`inline-block px-2.5 py-1 text-[10px] tracking-widest ${tw.radius.pill} ${tw.bg.badgeAccent}`}>
                      {item.value}
                    </span>
                  ) : (
                    item.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Actions */}
        <div className="pt-5 border-t border-polar-ink/20 flex justify-stretch md:justify-end">
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className={`w-full md:w-auto min-h-11 px-6 py-3 text-xs ${tw.radius.button} ${tw.bg.buttonPrimary} cursor-pointer`}
          >
            EDIT PROFILE
          </button>
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditOpen}
        currentFullName={profile.full_name ?? ""}
        onClose={() => setIsEditOpen(false)}
        onProfileUpdated={(updated) => setProfile(updated)}
      />
    </div>
  );
}

export default ProfileClient;
