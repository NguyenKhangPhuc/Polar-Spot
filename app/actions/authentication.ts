'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '../utils/supabase/server'
import { createAdminClient } from '../utils/supabase/admin'
import { CreateUserForm, LoginForm, ResetPasswordForm, SignupForm, VerifyAccountForm } from '../types/authentication'
import { AUTH_ERROR_CODE, PROFILE_ROLE } from '../types/enum'
import { Profile } from '../types/profile'

export async function getUser() {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.getUser()
    return { data, error }
}

export async function login(formData: LoginForm) {
    const supabase = await createClient()

    const data = {
        email: formData.email,
        password: formData.password,
    }

    const { error } = await supabase.auth.signInWithPassword(data)

    if (error) {
        return { error: error.code || error.message }
    }

    // Redirect on the server so the client loader stays open until the home page arrives.
    redirect('/')
}

export async function signup(formData: SignupForm, origin: string) {
    const supabase = await createClient()

    const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
            data: { full_name: formData.fullName, email: formData.email },
            emailRedirectTo: `${origin}/auth/callback`,
        }
    })

    if (error) {
        return { error: error.code || error.message }
    }

    if (data?.user && data.user.identities && data.user.identities.length === 0) {
        return { error: AUTH_ERROR_CODE.EXISTED_USER }
    }

    return { success: true, email: formData.email }
}

export async function signout() {
    const supabase = await createClient()

    const { error } = await supabase.auth.signOut()

    if (error) {
        return { error: error.code }
    }
    redirect('/login')
}

export async function resendVerificationCode(email: string, origin: string) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
            emailRedirectTo: `${origin}/auth/callback`
        }
    })

    if (error) {
        return { data, error: error.code }
    }

    return { data }
}

export async function verifySignUpAccount(verifyAccount: VerifyAccountForm) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.verifyOtp(
        {
            email: verifyAccount.email,
            token: verifyAccount.otp,
            type: 'signup'
        }
    )
    if (error) {
        return { error: 'Fail to verify the OTP' }
    }
    if (data.session == null) {
        return { error: 'Fail to verify the OTP' }
    }
    return { data, error: null }
}

export async function resetPassword(resetPasswordData: ResetPasswordForm) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.verifyOtp(
        {
            email: resetPasswordData.email,
            token: resetPasswordData.otp,
            type: 'email'
        }
    )
    if (error) {
        return { error: 'Fail to verify the OTP' }
    }

    if (data.session == null) {
        return { error: 'Fail to update the user password' }
    }
    const { error: userError } = await supabase.auth.updateUser({ password: resetPasswordData.newPassword })
    if (userError) {
        return { error: 'Fail to update the user password' }
    }
    await supabase.auth.signOut({ scope: 'global' });

    return { error: null }
}

/**
 * PURPOSE:
 * Checks that the current session belongs to an admin. Server actions can be
 * called directly with a POST request, so every admin-only action calls this first.
 *
 * CONTEXT/PARENT FILE:
 * Used by createUserAccount, sendLoginLink and generateLoginLink below.
 *
 * INPUTS / PARAMETERS:
 * None.
 */
async function isCurrentUserAdmin() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

    return data?.role === PROFILE_ROLE.ADMIN
}

/**
 * PURPOSE:
 * Looks up the auth email of a user, so login links always target the real account email.
 *
 * CONTEXT/PARENT FILE:
 * Used by sendLoginLink and generateLoginLink below.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 */
async function getAuthEmail(userId: string) {
    const admin = createAdminClient()
    const { data, error } = await admin.auth.admin.getUserById(userId)
    if (error || !data.user?.email) return null
    return data.user.email
}

/**
 * PURPOSE:
 * Creates a confirmed account without a password. The on_auth_user_created trigger
 * copies full_name and email from the metadata into profiles; the role is set afterwards.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/components/CreateUserModal.tsx.
 *
 * INPUTS / PARAMETERS:
 * - form (CreateUserForm, Required): Email, full name and role of the new user.
 */
export async function createUserAccount(form: CreateUserForm) {
    if (!(await isCurrentUserAdmin())) {
        return { data: null, error: 'You are not allowed to create users' }
    }

    const email = form.email.trim().toLowerCase()
    const fullName = form.fullName.trim()
    const admin = createAdminClient()

    const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: { full_name: fullName, email },
    })

    if (createError || !created.user) {
        if (createError?.code === 'email_exists' || createError?.code === 'user_already_exists') {
            return { data: null, error: 'A user with this email already exists' }
        }
        console.error('Failed to create user:', createError)
        return { data: null, error: 'Failed to create user' }
    }

    const { data: profile, error: profileError } = await admin
        .from('profiles')
        .update({ role: form.role })
        .eq('id', created.user.id)
        .select()
        .single()

    if (profileError || !profile) {
        console.error('Failed to set role for new user:', profileError)
        return { data: null, error: 'User created, but failed to set the role' }
    }

    return { data: profile as Profile, error: null }
}

/**
 * PURPOSE:
 * Emails a one-time login link to an existing user (Supabase "Magic Link" template).
 * shouldCreateUser: false ensures no new account is ever created here.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/UserManagementClient.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 */
export async function sendLoginLink(userId: string) {
    if (!(await isCurrentUserAdmin())) {
        return { error: 'You are not allowed to send login links' }
    }

    const email = await getAuthEmail(userId)
    if (!email) {
        return { error: 'User not found' }
    }

    // The admin client keeps no session or PKCE cookie, so the link works in any browser.
    const admin = createAdminClient()
    const { error } = await admin.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
    })

    if (error) {
        if (error.code === 'over_email_send_rate_limit' || error.status === 429) {
            return { error: 'Please wait a minute before sending another link to this user' }
        }
        console.error('Failed to send login link:', error)
        return { error: 'Failed to send login link' }
    }

    return { error: null }
}

/**
 * PURPOSE:
 * Creates a one-time login link without sending an email, so the admin can share it manually.
 * The link points to /auth/confirm, the same route used by the emailed link.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/UserManagementClient.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 * - origin (string, Required): Site origin used to build the link (window.location.origin).
 */
export async function generateLoginLink(userId: string, origin: string) {
    if (!(await isCurrentUserAdmin())) {
        return { data: null, error: 'You are not allowed to create login links' }
    }

    // Checking the user first matters: generateLink('magiclink') would create unknown users.
    const email = await getAuthEmail(userId)
    if (!email) {
        return { data: null, error: 'User not found' }
    }

    const admin = createAdminClient()
    const { data, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email })

    if (error || !data.properties?.hashed_token) {
        console.error('Failed to generate login link:', error)
        return { data: null, error: 'Failed to create login link' }
    }

    const link = new URL('/auth/confirm', origin)
    link.searchParams.set('token_hash', data.properties.hashed_token)
    link.searchParams.set('type', 'email')

    return { data: link.toString(), error: null }
}
