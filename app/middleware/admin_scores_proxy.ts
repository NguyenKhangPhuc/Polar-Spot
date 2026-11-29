import { NextResponse, type NextRequest } from "next/server";
import { type SupabaseClient, type User } from "@supabase/supabase-js";
import { Database } from "../types/database.types";
import { PROFILE_ROLE } from "../types/enum";

/**
 * PURPOSE:
 * Route proxy for the Admin Scores page (/events/:id/admin/scores).
 * Admins can always access it. Judges can access it only when the event's
 * score_visible_status is true. Everyone else is redirected.
 *
 * CONTEXT/PARENT FILE:
 * Invoked by proxy.ts at project root when the pathname matches /events/:id/admin/scores.
 *
 * INPUTS / PARAMETERS:
 * - params: Object containing request, user, and shared supabase client.
 */
export async function adminScoresRouteProxy({
    request,
    user,
    supabase,
}: {
    request: NextRequest;
    user: User | null;
    supabase: SupabaseClient<Database>;
}) {
    const redirectTo = (pathname: string) => {
        const url = request.nextUrl.clone();
        url.pathname = pathname;
        return NextResponse.redirect(url);
    };

    if (user == null) return redirectTo("/login");

    const eventId = request.nextUrl.pathname.split("/")[2];

    const [{ data: profile, error: profileError }, { data: event, error: eventError }] =
        await Promise.all([
            supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
            supabase.from("events").select("score_visible_status").eq("id", eventId).maybeSingle(),
        ]);

    if (profileError) return redirectTo("/");

    if (profile?.role === PROFILE_ROLE.ADMIN) {
        return NextResponse.next({ request });
    }

    if (profile?.role === PROFILE_ROLE.JUDGES) {
        if (eventError || !event?.score_visible_status) {
            return redirectTo(`/events/${eventId}`);
        }
        return NextResponse.next({ request });
    }

    return redirectTo("/");
}
