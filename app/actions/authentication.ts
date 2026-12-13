'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '../utils/supabase/server'
import { createAdminClient } from '../utils/supabase/admin'
import { CreateUserForm, LoginForm, ResetPasswordForm, SignupForm, UpdateUserForm, VerifyAccountForm } from '../types/authentication'
import { EMAIL_PATTERN, MAX_FULL_NAME_LENGTH, MIN_PASSWORD_LENGTH } from '../constants/auth'
import { type AdminUserAttributes } from '@supabase/supabase-js'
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
 * Returns the caller's session client when the caller is an admin, otherwise null.
 * Server actions can be called directly with a POST request, so every admin-only
 * action calls this first. Profile writes use this session client (RLS applies and
 * the admin UPDATE policy allows them); the service role has no table grants on
 * profiles and is only used for auth.admin APIs.
 *
 * CONTEXT/PARENT FILE:
 * Used by createUserAccount, updateUserAccount and generateLoginLink below.
 *
 * INPUTS / PARAMETERS:
 * None.
 */
async function getAdminSessionClient() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

    return data?.role === PROFILE_ROLE.ADMIN ? supabase : null
}

/**
 * PURPOSE:
 * Validates the fields shared by the create and edit user forms.
 * Returns an error message, or null when the input is valid.
 *
 * CONTEXT/PARENT FILE:
 * Used by createUserAccount and updateUserAccount below.
 *
 * INPUTS / PARAMETERS:
 * - form (CreateUserForm | UpdateUserForm, Required): Trimmed form values.
 */
function validateUserForm(form: { email: string, fullName: string, role: PROFILE_ROLE, password?: string }) {
    if (!form.fullName || form.fullName.length > MAX_FULL_NAME_LENGTH) {
        return `Full name must be 1 to ${MAX_FULL_NAME_LENGTH} characters`
    }
    if (!EMAIL_PATTERN.test(form.email)) {
        return 'Invalid email address format'
    }
    if (!Object.values(PROFILE_ROLE).includes(form.role)) {
        return 'Invalid role'
    }
    if (form.password && form.password.length < MIN_PASSWORD_LENGTH) {
        return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    }
    return null
}

/**
 * PURPOSE:
 * Looks up the auth email of a user, so login links always target the real account email.
 *
 * CONTEXT/PARENT FILE:
 * Used by generateLoginLink below.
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
 * Creates a confirmed account, with a password when one is given (otherwise the
 * user logs in with a login link). The on_auth_user_created trigger copies
 * full_name and email from the metadata into profiles; the role is set afterwards.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/components/CreateUserModal.tsx.
 *
 * INPUTS / PARAMETERS:
 * - form (CreateUserForm, Required): Email, full name, role and optional password.
 */
export async function createUserAccount(form: CreateUserForm) {
    const supabase = await getAdminSessionClient()
    if (!supabase) {
        return { data: null, error: 'You are not allowed to create users' }
    }

    const email = form.email.trim().toLowerCase()
    const fullName = form.fullName.trim()
    const password = form.password || undefined
    const validationError = validateUserForm({ email, fullName, role: form.role, password })
    if (validationError) {
        return { data: null, error: validationError }
    }

    const admin = createAdminClient()
    const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, email },
    })

    if (createError || !created.user) {
        if (createError?.code === 'email_exists' || createError?.code === 'user_already_exists') {
            return { data: null, error: 'A user with this email already exists' }
        }
        if (createError?.code === 'weak_password') {
            return { data: null, error: 'Password is too weak' }
        }
        console.error('Failed to create user:', createError)
        return { data: null, error: 'Failed to create user' }
    }

    const { data: profile, error: profileError } = await supabase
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
 * Updates another user's account: full name, email, role and optionally the password.
 * Login email and password live in Supabase Auth (service role); full name, email and
 * role live in profiles (admin session, so RLS and the profiles trigger apply).
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/components/EditUserModal.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 * - form (UpdateUserForm, Required): New values; an empty password keeps the current one.
 */
export async function updateUserAccount(userId: string, form: UpdateUserForm) {
    const supabase = await getAdminSessionClient()
    if (!supabase) {
        return { data: null, error: 'You are not allowed to edit users' }
    }

    const email = form.email.trim().toLowerCase()
    const fullName = form.fullName.trim()
    const password = form.password || undefined
    const validationError = validateUserForm({ email, fullName, role: form.role, password })
    if (validationError) {
        return { data: null, error: validationError }
    }

    const admin = createAdminClient()
    const { data: authData, error: getUserError } = await admin.auth.admin.getUserById(userId)
    if (getUserError || !authData.user) {
        return { data: null, error: 'User not found' }
    }

    const authUpdates: AdminUserAttributes = {}
    if (email !== authData.user.email?.toLowerCase()) {
        // Supabase Auth answers a duplicate email with a generic 500 error, so check first.
        const { data: existing } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', email)
            .neq('id', userId)
            .limit(1)
        if (existing && existing.length > 0) {
            return { data: null, error: 'A user with this email already exists' }
        }
        authUpdates.email = email
        authUpdates.email_confirm = true
    }
    if (password) {
        authUpdates.password = password
    }

    const hasAuthUpdates = Object.keys(authUpdates).length > 0
    if (hasAuthUpdates) {
        const { error: authError } = await admin.auth.admin.updateUserById(userId, authUpdates)
        if (authError) {
            if (authError.code === 'email_exists' || authError.code === 'user_already_exists') {
                return { data: null, error: 'A user with this email already exists' }
            }
            if (authError.code === 'weak_password') {
                return { data: null, error: 'Password is too weak' }
            }
            console.error('Failed to update auth user:', authError)
            return { data: null, error: 'Failed to update login details' }
        }
    }

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: fullName, email, role: form.role })
        .eq('id', userId)
        .select()
        .single()

    if (profileError || !profile) {
        console.error('Failed to update profile:', profileError)
        return {
            data: null,
            error: hasAuthUpdates
                ? 'Login details updated, but failed to update the profile'
                : 'Failed to update user',
        }
    }

    return { data: profile as Profile, error: null }
}

/**
 * PURPOSE:
 * Creates a one-time login link without sending an email, so the admin can share it manually.
 * The link points to /auth/confirm, which verifies it and logs the user in.
 *
 * CONTEXT/PARENT FILE:
 * Called by app/users-management/UserManagementClient.tsx.
 *
 * INPUTS / PARAMETERS:
 * - userId (string, Required): Target user UUID.
 * - origin (string, Required): Site origin used to build the link (window.location.origin).
 */
export async function generateLoginLink(userId: string, origin: string) {
    if (!(await getAdminSessionClient())) {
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
