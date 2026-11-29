-- Migration unit: add_score_visible_status_to_events
-- Transaction mode: transactional
--
-- 1. events.score_visible_status controls whether judges can see the
--    per-judge scores (admin scores page). Hidden by default.
-- 2. user_group_final_scores only returns rows to admins, or to judges when
--    the event's scores are visible. Columns are unchanged.

SET check_function_bodies = false;

ALTER TABLE public.events
  ADD COLUMN score_visible_status boolean NOT NULL DEFAULT false;

CREATE OR REPLACE VIEW public.user_group_final_scores WITH (security_invoker=true) AS
SELECT
    g.id AS group_id,
    g.group_name,
    g.event_id,
    e.title AS event_title,
    u.id AS user_id,
    u.full_name,
    avg(ugg.grade) AS user_group_final_score,
    COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'criteria_id', ugg.criteria_id,
                'criteria_name', egc.name,
                'user_grade', ugg.grade
            ) ORDER BY ugg.criteria_id
        ),
        '[]'::jsonb
    ) AS grading_details
FROM public.user_group_grading ugg
JOIN public.groups g ON g.id = ugg.group_id
JOIN public.profiles u ON u.id = ugg.user_id
JOIN public.event_grading_criteria egc ON egc.id = ugg.criteria_id
LEFT JOIN public.events e ON e.id = g.event_id
WHERE public.is_admin()
   OR (public.is_admin_or_judge() AND COALESCE(e.score_visible_status, false))
GROUP BY g.id, g.group_name, g.event_id, e.title, u.id, u.full_name;
