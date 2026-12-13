import { type EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/app/utils/supabase/server'

const ALLOWED_TYPES: EmailOtpType[] = ['email', 'magiclink']

/**
 * PURPOSE:
 * Logs a user in from a one-time login link (emailed or copied by an admin).
 * Verifies the token hash, which sets the session cookies in this browser.
 * Each token works once and expires after the configured OTP expiry (1 hour).
 *
 * CONTEXT/PARENT FILE:
 * Linked from supabase/templates/magic_link.html and from generateLoginLink
 * in app/actions/authentication.ts.
 *
 * INPUTS / PARAMETERS:
 * - token_hash (query, Required): Hashed one-time token.
 * - type (query, Required): OTP type, 'email' or 'magiclink'.
 */
export async function GET(request: NextRequest) {
    const { searchParams } = request.nextUrl
    const tokenHash = searchParams.get('token_hash')
    const type = searchParams.get('type') as EmailOtpType | null

    if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
        const supabase = await createClient()
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })

        if (!error) {
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('error', 'link_expired')
    return NextResponse.redirect(loginUrl)
}
