import React from "react";
import { getSingleEventById } from "@/app/actions/events";
import { getGroupsByEventId } from "@/app/actions/groups";
import { getUser } from "@/app/actions/authentication";
import EventGroupsClient from "./components/EventGroupsClient";
import BackButton from "@/app/components/BackButton";
import { getProfileById } from "@/app/actions/profile";
import { PROFILE_ROLE } from "@/app/types/enum";

interface EventGroupsPageProps {
  params: Promise<{ id: string }>;
}

export default async function EventGroupsPage({ params }: EventGroupsPageProps) {
  const { id } = await params;

  // Execute independent data requests concurrently to eliminate sequential network latency
  const [authRes, eventRes, groupsRes] = await Promise.all([
    getUser(),
    getSingleEventById(id),
    getGroupsByEventId(id),
  ]);

  const user = authRes.data.user;
  const { data: profile, error: profileError } = user
    ? await getProfileById(user.id)
    : { data: null, error: "User session not found" };

  if (profileError || !profile) {
    return (
      <div className="w-full min-h-screen bg-polar-page text-polar-ink font-montserrat overflow-x-hidden py-24 px-6 md:px-16 flex flex-col items-center justify-center select-none">
        <div className="bg-polar-surface border border-red-500/30 rounded-sm p-8 sm:p-12 max-w-lg w-full text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 rounded-sm bg-red-50 border border-red-500/40 text-red-600 flex items-center justify-center mx-auto text-xl font-black font-mono shadow-lg">
            !
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-polar-ink tracking-tight uppercase font-sans">
              User Profile Not Found
            </h2>
            <p className="text-xs text-polar-subtle leading-relaxed font-mono">
              {profileError || "Your user profile could not be loaded. Please log in again."}
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <BackButton fallbackHref={`/events/${id}`} label="BACK" />
          </div>
        </div>
      </div>
    );
  }

  const event = eventRes.data;
  const groups = groupsRes.data;
  const serverError = eventRes.error || groupsRes.error;

  if (serverError || !event) {
    return (
      <div className="w-full min-h-screen bg-polar-page text-polar-ink font-montserrat overflow-x-hidden py-24 px-6 md:px-16 flex flex-col items-center justify-center select-none">
        <div className="bg-polar-surface border border-red-500/30 rounded-sm p-8 sm:p-12 max-w-lg w-full text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 rounded-sm bg-red-50 border border-red-500/40 text-red-600 flex items-center justify-center mx-auto text-xl font-black font-mono shadow-lg">
            !
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-polar-ink tracking-tight uppercase font-sans">
              Event Groups Not Found
            </h2>
            <p className="text-xs text-polar-subtle leading-relaxed font-mono">
              {serverError || "The event record or registered groups could not be loaded."}
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <BackButton fallbackHref={`/events/${id}`} label="BACK" />
          </div>
        </div>
      </div>
    );
  }

  const roleStr = profile?.role ? String(profile.role).toLowerCase() : "";
  const isAdmin = roleStr === PROFILE_ROLE.ADMIN || roleStr === "admin";

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-montserrat overflow-x-hidden py-24 px-6 md:px-16 select-none">
      <div className="max-w-7xl mx-auto flex flex-col">
        <EventGroupsClient
          event={event}
          groups={groups || []}
          canGrade={true}
          canGiveFeedback={true}
          isAdmin={isAdmin}
          profile={profile}
        />
      </div>
    </div>
  );
}
