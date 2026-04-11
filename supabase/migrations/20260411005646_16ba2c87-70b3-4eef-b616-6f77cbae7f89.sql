-- Remove old seed/test rows from user_bets
-- These are rows with id 1-4, created on 2026-04-08, with no game/team fields
-- They are duplicated test data that pollutes analytics
DELETE FROM public.user_bets
WHERE created_at = '2026-04-08 03:46:26.715846+00'
  AND game IS NULL
  AND team IS NULL;