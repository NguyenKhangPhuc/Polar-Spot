-- Migration unit: add_order_to_groups
-- Transaction mode: transactional
--
-- groups."order" sets the display order of groups (ascending).
-- Existing groups are numbered 1, 2, 3... within each event by creation date.

ALTER TABLE public.groups
  ADD COLUMN "order" integer NOT NULL DEFAULT 0;

UPDATE public.groups g
SET "order" = ranked.position
FROM (
    SELECT id, row_number() OVER (PARTITION BY event_id ORDER BY created_at, id) AS position
    FROM public.groups
) ranked
WHERE ranked.id = g.id;

CREATE INDEX IF NOT EXISTS idx_groups_event_id_order
  ON public.groups (event_id, "order");
