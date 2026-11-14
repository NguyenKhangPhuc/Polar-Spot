import { notFound, redirect } from "next/navigation";
import { getUser } from "@/app/actions/authentication";
import { getGroupByGroupId } from "@/app/actions/groups";
import { getSingleEventById } from "@/app/actions/events";
import { getEventCriteriaByEventId } from "@/app/actions/event_grading_criteria";
import { getUserGroupGradingByGroupAndUserId } from "@/app/actions/user_group_grading";
import { getGroupFeedbacksByGroupId } from "@/app/actions/group_feedbacks";
import { getProfileById } from "@/app/actions/profile";
import GroupGradingClient from "./GroupGradingClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;
  const groupId = resolvedParams.id;

  // 1. Concurrently authenticate user and fetch group by ID
  const [{ data: userData }, { data: group, error: groupError }] = await Promise.all([
    getUser(),
    getGroupByGroupId(groupId),
  ]);

  if (!userData?.user) {
    redirect("/login");
  }
  const userId = userData.user.id;

  if (groupError || !group) {
    notFound();
  }

  // 2. Concurrently fetch event, criteria, existing gradings, existing feedback, and user profile
  const [
    { data: event },
    { data: criteriaData },
    { data: existingGradings },
    { data: initialFeedback },
    { data: profile },
  ] = await Promise.all([
    group.event_id
      ? getSingleEventById(group.event_id)
      : Promise.resolve({ data: null, error: null }),
    group.event_id
      ? getEventCriteriaByEventId(group.event_id)
      : Promise.resolve({ data: [], error: null }),
    getUserGroupGradingByGroupAndUserId(group.id, userId),
    getGroupFeedbacksByGroupId(groupId, userId),
    getProfileById(userId),
  ]);

  return (
    <div className="w-full min-h-screen bg-polar-page text-polar-ink font-mono px-6 md:px-16 py-24">
      <div className="max-w-7xl mx-auto flex flex-col">
        <GroupGradingClient
          group={group}
          event={event || null}
          criteriaList={criteriaData || []}
          existingGradings={existingGradings || []}
          userId={userId}
          initialFeedback={initialFeedback || null}
          profile={profile || null}
        />
      </div>
    </div>
  );
}

