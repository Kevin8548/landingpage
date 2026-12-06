-- Let each admin see whether a matrícula in their own roster has already
-- consumed an activation folio. This preserves the one-time activation rule
-- while preventing the UI from offering a folio that the database must reject.
CREATE OR REPLACE FUNCTION public.get_roster_folio_history()
RETURNS TABLE(matricula text, folio text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT DISTINCT ON (upper(btrim(student.matricula)))
         student.matricula,
         used.folio
  FROM public.padron_alumnos AS student
  JOIN public.used_student_folios AS used
    ON upper(btrim(used.matricula)) = upper(btrim(student.matricula))
  WHERE student.admin_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS profile
      WHERE profile.id = auth.uid()
        AND profile.role = 'admin'
    )
  ORDER BY upper(btrim(student.matricula)), used.used_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_roster_folio_history() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_roster_folio_history() TO authenticated;
