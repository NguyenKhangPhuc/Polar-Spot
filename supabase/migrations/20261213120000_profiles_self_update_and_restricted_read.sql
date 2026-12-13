-- Profiles: let users edit their own profile, keep privileged columns admin-only,
-- and hide admin/judge profiles from logged-out visitors.

-- 1. Users can update their own row. The existing admin-only UPDATE policy stays,
--    so admins can still update any profile (policies are combined with OR).
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- 2. RLS works per row, not per column, so a trigger stops non-admins from
--    changing privileged columns on their own row (for example promoting
--    themselves to admin). Allowed callers:
--    - admins (public.is_admin())
--    - the service role (server-side admin client)
--    - database sessions without a user, such as migrations and the SQL editor
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_change()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
AS $function$
BEGIN
    IF (SELECT auth.uid()) IS NULL
       OR (SELECT auth.role()) = 'service_role'
       OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.role IS DISTINCT FROM OLD.role
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
        RAISE EXCEPTION 'Only admins can change id, role, email or created_at of a profile'
            USING ERRCODE = '42501';
    END IF;

    RETURN NEW;
END;
$function$;

CREATE TRIGGER prevent_profile_privilege_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_change();

-- 3. Replace the open read policy: logged-out visitors can only read student
--    profiles; logged-in users keep reading all profiles (the app and the
--    security_invoker score views rely on that).
DROP POLICY "Enable read access for all users" ON public.profiles;

CREATE POLICY "Anonymous users can read student profiles" ON public.profiles
  FOR SELECT
  TO anon
  USING (role IS NULL OR role = 'student'::public."PROFILE_ROLE");

CREATE POLICY "Authenticated users can read all profiles" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);
