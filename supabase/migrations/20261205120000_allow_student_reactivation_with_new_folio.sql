-- Cada edición anual conserva su propio espacio de folios. El historial no se
-- borra: solo deja de bloquear que otro ciclo reutilice el mismo número.
ALTER TABLE public.padron_alumnos
  ADD COLUMN IF NOT EXISTS ciclo integer NOT NULL DEFAULT extract(year FROM now())::integer;

ALTER TABLE public.used_student_folios
  DROP CONSTRAINT IF EXISTS used_student_folios_pkey,
  DROP CONSTRAINT IF EXISTS used_student_folios_matricula_key;

ALTER TABLE public.used_student_folios
  ADD COLUMN IF NOT EXISTS ciclo integer;

UPDATE public.used_student_folios
SET ciclo = extract(year FROM used_at)::integer
WHERE ciclo IS NULL;

ALTER TABLE public.used_student_folios
  ALTER COLUMN ciclo SET NOT NULL,
  ALTER COLUMN ciclo SET DEFAULT extract(year FROM now())::integer,
  ADD CONSTRAINT used_student_folios_pkey PRIMARY KEY (ciclo, folio);

COMMENT ON TABLE public.used_student_folios IS
  'Historial de folios consumidos. Cada folio es único dentro de su ciclo anual y puede reutilizarse en ciclos posteriores.';

-- También se permite que dos padrones de ciclos distintos conserven el mismo
-- número de folio; dentro de cada ciclo sigue siendo único.
DROP INDEX IF EXISTS public.padron_alumnos_folio_unique_idx;
CREATE UNIQUE INDEX padron_alumnos_folio_cycle_unique_idx
  ON public.padron_alumnos (ciclo, upper(btrim(folio)))
  WHERE folio IS NOT NULL;

CREATE OR REPLACE FUNCTION public.normalize_and_guard_student_folio()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_actor text := coalesce(auth.role(), current_user);
BEGIN
  NEW.folio := nullif(regexp_replace(upper(btrim(coalesce(NEW.folio, ''))), '[[:space:]]+', '', 'g'), '');

  IF NEW.ciclo IS NULL OR NEW.ciclo < 2000 OR NEW.ciclo > 2200 THEN
    RAISE EXCEPTION 'Indica un ciclo válido entre 2000 y 2200.';
  END IF;
  IF NEW.folio IS NOT NULL AND NEW.folio !~ '^[A-Z0-9-]{1,64}$' THEN
    RAISE EXCEPTION 'El folio solo puede incluir letras, números y guiones (máximo 64 caracteres).';
  END IF;

  IF NEW.folio IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.folio IS DISTINCT FROM OLD.folio OR NEW.ciclo IS DISTINCT FROM OLD.ciclo)
     AND EXISTS (
       SELECT 1 FROM public.used_student_folios
       WHERE ciclo = NEW.ciclo AND folio = NEW.folio
     ) THEN
    RAISE EXCEPTION 'Este folio ya se utilizó en este ciclo. Puedes asignar otro número.' USING ERRCODE = '23505';
  END IF;

  IF TG_OP = 'INSERT' AND NEW.folio_usado AND v_actor NOT IN ('postgres', 'service_role', 'supabase_auth_admin') THEN
    RAISE EXCEPTION 'Un folio solo se marca como utilizado durante la activación de una cuenta.';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.folio_usado AND (NEW.folio IS DISTINCT FROM OLD.folio OR NEW.ciclo IS DISTINCT FROM OLD.ciclo OR NEW.folio_usado IS DISTINCT FROM true) THEN
      RAISE EXCEPTION 'Un folio validado no se puede cambiar ni mover a otro ciclo.';
    END IF;
    IF OLD.folio IS NOT NULL AND NEW.ciclo IS DISTINCT FROM OLD.ciclo THEN
      RAISE EXCEPTION 'No se puede cambiar de ciclo un alumno que ya tiene folio. Elimina y vuelve a importar el registro en el ciclo correcto.';
    END IF;
    IF NEW.folio_usado IS DISTINCT FROM OLD.folio_usado
       AND v_actor NOT IN ('postgres', 'service_role', 'supabase_auth_admin') THEN
      RAISE EXCEPTION 'El estado del folio solo cambia al activar una cuenta.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Conserva el límite de intentos, pero valida el folio consumido dentro del
-- ciclo de la fila actual del padrón.
CREATE OR REPLACE FUNCTION public.prepare_student_activation(p_matricula text, p_folio text, p_fecha_nacimiento date)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_token text := encode(gen_random_bytes(32), 'hex');
  v_attempts integer;
  v_matricula text := upper(trim(p_matricula));
  v_folio text := upper(regexp_replace(trim(coalesce(p_folio, '')), '[[:space:]]+', '', 'g'));
BEGIN
  IF v_matricula !~ '^[A-Z0-9-]{4,24}$' OR v_folio !~ '^[A-Z0-9-]{1,64}$' THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.student_activation_attempts(matricula, window_started_at, attempts)
    VALUES (v_matricula, now(), 1)
    ON CONFLICT (matricula) DO UPDATE SET
      attempts = CASE WHEN student_activation_attempts.window_started_at < now() - interval '1 hour'
        THEN 1 ELSE student_activation_attempts.attempts + 1 END,
      window_started_at = CASE WHEN student_activation_attempts.window_started_at < now() - interval '1 hour'
        THEN now() ELSE student_activation_attempts.window_started_at END
    RETURNING attempts INTO v_attempts;

  IF v_attempts > 6 THEN
    RAISE EXCEPTION 'ACTIVATION_RATE_LIMITED' USING ERRCODE = 'P0001';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.padron_alumnos AS student
    WHERE upper(trim(student.matricula)) = v_matricula
      AND upper(regexp_replace(trim(coalesce(student.folio, '')), '[[:space:]]+', '', 'g')) = v_folio
      AND student.fecha_nacimiento = p_fecha_nacimiento
      AND NOT student.registrado
      AND NOT student.folio_usado
      AND NOT EXISTS (
        SELECT 1 FROM public.used_student_folios AS used
        WHERE used.ciclo = student.ciclo AND used.folio = v_folio
      )
  ) THEN RETURN NULL; END IF;

  DELETE FROM public.student_activation_claims WHERE expires_at < now();
  INSERT INTO public.student_activation_claims(token_hash, matricula, folio, fecha_nacimiento, expires_at)
    VALUES (digest(v_token, 'sha256'), v_matricula, v_folio, p_fecha_nacimiento, now() + interval '15 minutes');
  RETURN v_token;
END;
$$;
GRANT EXECUTE ON FUNCTION public.prepare_student_activation(text, text, date) TO anon, authenticated;

-- Actualiza también el camino donde el trigger de auth.users termina la
-- activación antes de que la Edge Function invoque complete_student_activation.
CREATE OR REPLACE FUNCTION public.sync_padron_on_user_create()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_matricula text := upper(trim(NEW.raw_user_meta_data->>'matricula'));
  v_folio text := upper(regexp_replace(trim(coalesce(NEW.raw_user_meta_data->>'folio', '')), '[[:space:]]+', '', 'g'));
  v_token text := NEW.raw_user_meta_data->>'activation_token';
  v_claim public.student_activation_claims%ROWTYPE;
  v_padron public.padron_alumnos%ROWTYPE;
BEGIN
  IF v_matricula IS NULL OR v_folio = '' OR v_token IS NULL THEN RETURN NEW; END IF;

  SELECT * INTO v_claim
  FROM public.student_activation_claims
  WHERE token_hash = digest(v_token, 'sha256')
    AND matricula = v_matricula AND folio = v_folio AND expires_at > now()
  FOR UPDATE;
  IF NOT FOUND THEN RETURN NEW; END IF;

  SELECT * INTO v_padron
  FROM public.padron_alumnos
  WHERE upper(trim(matricula)) = v_matricula
    AND upper(btrim(folio)) = v_folio
    AND fecha_nacimiento = v_claim.fecha_nacimiento
    AND NOT registrado AND NOT folio_usado
  FOR UPDATE;
  IF NOT FOUND THEN RETURN NEW; END IF;

  INSERT INTO public.used_student_folios(folio, matricula, activated_profile_id, ciclo)
  VALUES (v_folio, v_matricula, NEW.id, v_padron.ciclo);

  UPDATE public.profiles
  SET role = 'student', matricula = v_padron.matricula,
      nombre = v_padron.nombre, apellido_paterno = v_padron.apellido_paterno,
      apellido_materno = v_padron.apellido_materno, carrera = v_padron.carrera
  WHERE id = NEW.id;

  UPDATE public.padron_alumnos
  SET registrado = true, profile_id = NEW.id, folio_usado = true, updated_at = now()
  WHERE id = v_padron.id;

  DELETE FROM public.student_activation_claims WHERE token_hash = v_claim.token_hash;
  RETURN NEW;
END;
$$;

-- El segundo camino de finalización (reintento de la Edge Function) escribe
-- el mismo ciclo y reconoce una activación ya completada por el trigger.
CREATE OR REPLACE FUNCTION public.complete_student_activation(
  p_token text, p_matricula text, p_folio text, p_user_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  v_matricula text := upper(trim(p_matricula));
  v_folio text := upper(regexp_replace(trim(coalesce(p_folio, '')), '[[:space:]]+', '', 'g'));
  v_claim public.student_activation_claims%ROWTYPE;
  v_student public.padron_alumnos%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
BEGIN
  IF auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  IF v_profile.role = 'student'
     AND upper(trim(coalesce(v_profile.matricula, ''))) = v_matricula
     AND EXISTS (
       SELECT 1 FROM public.padron_alumnos AS a
       JOIN public.used_student_folios AS u
         ON u.matricula = v_matricula AND u.folio = v_folio
        AND u.ciclo = a.ciclo AND u.activated_profile_id = p_user_id
       WHERE a.profile_id = p_user_id AND upper(trim(a.matricula)) = v_matricula
         AND upper(btrim(a.folio)) = v_folio AND a.registrado AND a.folio_usado
     ) THEN RETURN true; END IF;

  SELECT * INTO v_claim
  FROM public.student_activation_claims
  WHERE token_hash = digest(p_token, 'sha256') AND matricula = v_matricula
    AND folio = v_folio AND expires_at > now()
  FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  SELECT * INTO v_student
  FROM public.padron_alumnos
  WHERE upper(trim(matricula)) = v_matricula AND upper(btrim(folio)) = v_folio
    AND fecha_nacimiento = v_claim.fecha_nacimiento AND NOT registrado AND NOT folio_usado
  FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  IF EXISTS (SELECT 1 FROM public.padron_alumnos WHERE profile_id = p_user_id AND id <> v_student.id) THEN
    RETURN false;
  END IF;

  INSERT INTO public.used_student_folios(folio, matricula, activated_profile_id, ciclo)
  VALUES (v_folio, v_matricula, p_user_id, v_student.ciclo);

  UPDATE public.profiles
  SET role = 'student', matricula = v_student.matricula, nombre = v_student.nombre,
      apellido_paterno = v_student.apellido_paterno, apellido_materno = v_student.apellido_materno,
      carrera = v_student.carrera
  WHERE id = p_user_id;

  UPDATE public.padron_alumnos
  SET registrado = true, profile_id = p_user_id, folio_usado = true, updated_at = now()
  WHERE id = v_student.id;

  DELETE FROM public.student_activation_claims WHERE token_hash = v_claim.token_hash;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_student_activation(text, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_student_activation(text, text, text, uuid) TO service_role;

-- Solo enseña al administrador los folios históricos de la misma edición que
-- el registro visible en su padrón.
CREATE OR REPLACE FUNCTION public.get_roster_folio_history()
RETURNS TABLE(matricula text, folio text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT DISTINCT ON (upper(btrim(student.matricula))) student.matricula, used.folio
  FROM public.padron_alumnos AS student
  JOIN public.used_student_folios AS used
    ON upper(btrim(used.matricula)) = upper(btrim(student.matricula))
   AND used.ciclo = student.ciclo
  WHERE student.admin_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles AS profile WHERE profile.id = auth.uid() AND profile.role = 'admin')
  ORDER BY upper(btrim(student.matricula)), used.used_at DESC, used.folio DESC;
$$;
REVOKE ALL ON FUNCTION public.get_roster_folio_history() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_roster_folio_history() TO authenticated;
