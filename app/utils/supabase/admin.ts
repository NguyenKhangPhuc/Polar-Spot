import { createClient } from '@supabase/supabase-js'
import { Database } from '@/app/types/database.types'

/**
 * PURPOSE:
 * Creates a Supabase client authenticated with the service role key.
 * It bypasses RLS and can call auth.admin.* APIs, so it must only be used
 * inside server actions after the caller has been verified as an admin.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/actions/authentication.ts (user creation and login links).
 *
 * INPUTS / PARAMETERS:
 * None. Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * The key has no NEXT_PUBLIC_ prefix, so Next.js never sends it to the browser.
 */
export function createAdminClient() {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) {
        throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
    }

    return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    })
}
