import { getAllGroupsWithMembersWithEvent } from "../actions/groups";
import { getAllEvents } from "../actions/events";
import GroupManagementClient from "./GroupManagementClient";
import Link from "next/link";

export const metadata = {
  title: "Groups Management | POLAR SPOT",
  description: "Admin portal for managing Polar Bear Pitching teams, pitching groups, events, and member rosters.",
};

export default async function GroupsManagementPage() {
  // Concurrently fetch groups with joins and events list
  const [groupsRes, eventsRes] = await Promise.all([
    getAllGroupsWithMembersWithEvent(),
    getAllEvents(),
  ]);

  const initialGroups = groupsRes.data;
  const groupsError = groupsRes.error;
  const eventsList = eventsRes.data;
  const eventsError = eventsRes.error;

  const serverError = groupsError || eventsError;

  // Handle server-side data loading error directly in page.tsx
  if (serverError || !initialGroups || !eventsList) {
    return (
      <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono py-24 px-6 md:px-16 flex flex-col items-center justify-center select-none">
        <div className="bg-polar-surface border border-red-500/30 rounded-sm p-8 sm:p-12 max-w-lg w-full text-center space-y-6 shadow-2xl">
          <div className="w-14 h-14 rounded-sm bg-red-50 border border-red-500/40 text-red-600 flex items-center justify-center mx-auto text-xl font-black shadow-lg">
            !
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-polar-ink tracking-tight">
              Failed to Load Groups
            </h2>
            <p className="text-xs text-polar-muted leading-relaxed">
              {serverError || "An error occurred while connecting to the database server."}
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <Link
              href="/groups-management"
              className="px-5 py-2.5 rounded-sm text-xs font-mono font-bold text-polar-on-accent bg-polar-accent hover:brightness-110 uppercase tracking-wider transition-all"
            >
              Retry Loading
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono px-6 md:px-16 py-24">
      <div className="max-w-7xl mx-auto flex flex-col">
        <GroupManagementClient
          initialGroups={initialGroups}
          eventsList={eventsList}
          isAdmin={true}
        />
      </div>
    </div>
  );
}
