import { cache } from "react";
import { getUser } from "@/app/actions/authentication";
import { getProfileById } from "@/app/actions/profile";

/**
 * PURPOSE:
 * Request-scoped (React cache) versions of the auth and profile lookups.
 *
 * CONTEXT:
 * The root layout (NavbarServer) and the page both need the current user and
 * profile. Wrapping the lookups in React `cache()` makes them run once per
 * server request and share the result. The cache is discarded when the request
 * ends, so nothing is shared across requests or users and role changes apply on
 * the next page load.
 *
 * USAGE:
 * Import these in Server Components only. Server Actions and mutations should
 * keep using the original functions so they always read fresh data.
 */
export const getCachedUser = cache(getUser);
export const getCachedProfileById = cache(getProfileById);

/**
 * Derives the role from the cached profile so a request that needs both the
 * profile (navbar) and the role (page) runs a single profiles query.
 * Returns null when the profile is missing or the lookup failed, like getUserRole.
 */
export const getCachedUserRole = cache(async (userId: string) => {
  const { data } = await getCachedProfileById(userId);
  return data?.role ?? null;
});
