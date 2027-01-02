CREATE OR REPLACE FUNCTION public.verify_student_activation_claim(
  p_token text,
  p_matricula text,
  p_folio text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.student_activation_claims c
    JOIN public.padron_alumnos a
      ON upper(trim(a.matricula)) = c.matricula
     AND upper(btrim(a.folio)) = c.folio
     AND a.fecha_nacimiento = c.fecha_nacimiento
    WHERE c.token_hash = digest(p_token, 'sha256')
      AND c.matricula = upper(trim(p_matricula))
      AND c.folio = upper(regexp_replace(trim(coalesce(p_folio, '')), '[[:space:]]+', '', 'g'))
      AND c.expires_at > now()
      AND NOT a.registrado
      AND NOT a.folio_usado
      AND NOT EXISTS (
        SELECT 1
        FROM public.used_student_folios u
        WHERE u.ciclo = a.ciclo
          AND u.folio = c.folio
      )
  );
$$;

REVOKE ALL ON FUNCTION public.verify_student_activation_claim(text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_student_activation_claim(text, text, text)
  TO service_role;