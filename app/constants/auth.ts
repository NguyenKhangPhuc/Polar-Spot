/**
 * Shared auth form rules, used by client-side forms and server actions so both
 * enforce the same limits. MIN_PASSWORD_LENGTH matches
 * auth.minimum_password_length in supabase/config.toml.
 */
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_FULL_NAME_LENGTH = 100;
export const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
