-- Performance migration
-- 1. Evaluate auth.uid() once per query (initPlan) inside is_admin().
-- 2. Add indexes for the columns that the app filters, joins and sorts on.
--
-- All statements are idempotent. Indexes already covered by existing unique
-- constraints are intentionally not duplicated:
--   user_group_grading UNIQUE (user_id, group_id, criteria_id)
--   group_feedbacks    UNIQUE (group_id, user_id)

-- 1. is_admin(): same signature and security settings, scalar subquery for auth.uid()
CREATE OR REPLACE FUNCTION public.is_admin()
  RETURNS boolean
  LANGUAGE plpgsql
  STABLE
  SECURITY DEFINER
  AS $function$
DECLARE
    v_is_authorized BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM profiles p
        WHERE p.id = (SELECT auth.uid() AS uid)
          AND p.role IN ('admin')
    ) INTO v_is_authorized;

    RETURN v_is_authorized;
END;
$function$;

-- 2. Indexes

-- Groups of an event, newest first (event groups page, groups embedded in events)
CREATE INDEX IF NOT EXISTS idx_groups_event_id_created_at
  ON public.groups (event_id, created_at DESC);

-- Members embedded in a group (groups.select('..., group_members(...)'))
CREATE INDEX IF NOT EXISTS idx_group_members_group_id
  ON public.group_members (group_id);

-- Grading criteria of an event (criteria list and score views)
CREATE INDEX IF NOT EXISTS idx_event_grading_criteria_event_id
  ON public.event_grading_criteria (event_id);

-- Score views aggregate grades per group and criterion
CREATE INDEX IF NOT EXISTS idx_user_group_grading_group_id_criteria_id
  ON public.user_group_grading (group_id, criteria_id);

-- Grading page loads one user's grades for one group
CREATE INDEX IF NOT EXISTS idx_user_group_grading_group_id_user_id
  ON public.user_group_grading (group_id, user_id);

-- Evaluator feedback list filters by user
CREATE INDEX IF NOT EXISTS idx_group_feedbacks_user_id
  ON public.group_feedbacks (user_id);

-- Events list is sorted by newest first
CREATE INDEX IF NOT EXISTS idx_events_created_at
  ON public.events (created_at DESC);
