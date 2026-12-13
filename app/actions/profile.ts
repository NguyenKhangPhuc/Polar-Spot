'use server';

import { PROFILE_ROLE } from "../types/enum";
import { Profile, ProfileUpdate } from "../types/profile";
import { createClient } from "../utils/supabase/server";
import { MAX_FULL_NAME_LENGTH } from "../constants/auth";

/**
 * PURPOSE:
 * Fetches a user profile record from the database by user ID.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/components/Navbar.tsx or user profile pages.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Unique identifier of target user.
 */
export async function getProfileById(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        return { data: null, error: "Failed to fetch user profile" };
    }
    return { data: data as (Profile & { role?: string | null }) | null, error: null };
}

/**
 * PURPOSE:
 * Updates an existing user profile record in the database.
 *
 * CONTEXT/PARENT FILE:
 * Called by profile edit components.
 *
 * INPUTS / PARAMETERS:
 * - profile (ProfileUpdate & { id: string }, Required): Profile payload containing target id.
 */
export async function updateProfile(profile: ProfileUpdate & { id: string }) {
    const supabase = await createClient();
    const { error } = await supabase.from('profiles').update(profile).eq('id', profile.id);

    if (error) {
        return { error: "Failed to update profile" };
    }
    return error;
}

/**
 * PURPOSE:
 * Fetches all user profile records from the database ordered by creation date with total count.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/page.tsx Server Component.
 *
 * INPUTS / PARAMETERS:
 * None.
 */
export async function getAllUserProfiles() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Failed to fetch all user profiles:", error);
        return { data: null, error: "Failed to fetch user profiles" };
    }
    return { data: data as Profile[], error: null };
}

/**
 * PURPOSE:
 * Updates a user's role in their profile record.
 *
 * CONTEXT/PARENT FILE:
 * Called by UserManagementClient in app/users-management/UserManagementClient.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 * - role (string, Required): Target role value (e.g. 'admin', 'judge', 'student').
 */
export async function updateProfileRole(userId: string, role: PROFILE_ROLE) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('profiles')
        .update({ role: role })
        .eq('id', userId)
        .select()
        .single();

    if (error) {
        console.error("Failed to update profile role:", error);
        return { data: null, error: "Failed to update user role" };
    }
    return { data: data as Profile, error: null };
}

/**
 * PURPOSE:
 * Fetches only the role field of a specific user profile for lightweight permission checks.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/events/[id]/page.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Unique identifier of target user.
 */
export async function getUserRole(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();

    if (error || !data) {
        return null;
    }
    return data.role;
}

/**
 * PURPOSE:
 * Updates the full name of the currently logged-in user only.
 * The user id comes from the session, never from the client, and the session
 * client keeps RLS active ("Users can update their own profile").
 *
 * CONTEXT/PARENT FILE:
 * Called by app/profile/components/EditProfileModal.tsx.
 *
 * INPUTS / PARAMETERS:
 * - fullName (string, Required): New full name, 1 to 100 characters after trimming.
 */
export async function updateOwnFullName(fullName: string) {
    const name = fullName.trim();
    if (!name || name.length > MAX_FULL_NAME_LENGTH) {
        return { data: null, error: `Full name must be 1 to ${MAX_FULL_NAME_LENGTH} characters` };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { data: null, error: "You must be logged in to edit your profile" };
    }

    const { data, error } = await supabase
        .from('profiles')
        .update({ full_name: name })
        .eq('id', user.id)
        .select()
        .single();

    if (error || !data) {
        console.error("Failed to update own full name:", error);
        return { data: null, error: "Failed to update your profile" };
    }
    return { data: data as Profile, error: null };
}
