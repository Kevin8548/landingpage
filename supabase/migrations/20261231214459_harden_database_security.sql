-- 1. CRÍTICO: Eliminar la función vieja validate_padron que filtraba folios y datos sin límite
DROP FUNCTION IF EXISTS public.validate_padron(text, date);
DROP FUNCTION IF EXISTS public.validate_padron(text, text);

-- 2. ALTO: Corregir regresión en list_event_workshops (cerrar acceso a anon y viewers)
CREATE OR REPLACE FUNCTION public.list_event_workshops(p_event_id uuid)
RETURNS TABLE (
  id uuid, event_id uuid, titulo text, descripcion text, ponente text, lugar text,
  inicia_en timestamptz, termina_en timestamptz, capacidad integer, ocupados bigint, mi_inscripcion uuid
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_is_admin boolean := public.current_user_is_admin();
BEGIN
  IF NOT v_is_admin AND NOT public.student_roster_access_valid() THEN
    RAISE EXCEPTION 'La agenda de talleres es privada para alumnos autorizados.';
  END IF;

  RETURN QUERY
  SELECT w.id, w.event_id, w.titulo, w.descripcion, w.ponente, w.lugar,
    w.inicia_en, w.termina_en, w.capacidad,
    (SELECT count(*) FROM public.workshop_registrations r WHERE r.workshop_id = w.id),
    (SELECT r.id FROM public.workshop_registrations r
      WHERE r.workshop_id = w.id AND r.student_id = auth.uid())
  FROM public.event_workshops w
  WHERE w.event_id = p_event_id
    AND (w.published OR v_is_admin)
    AND (
      v_is_admin
      OR EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = w.event_id AND e.is_archived = false
      )
    )
  ORDER BY w.inicia_en;
END;
$$;

REVOKE ALL ON FUNCTION public.list_event_workshops(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_event_workshops(uuid) TO authenticated;

-- 3. ALTO: Revocar privilegios peligrosos (TRUNCATE, TRIGGER, REFERENCES) a anon y authenticated
REVOKE TRUNCATE, TRIGGER, REFERENCES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLES FROM anon, authenticated;

-- 4. MEDIO: Impedir inscripción a talleres de eventos archivados
CREATE OR REPLACE FUNCTION public.enroll_in_workshop(p_workshop_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_student uuid := auth.uid();
  v_workshop public.event_workshops%ROWTYPE;
  v_registration uuid;
BEGIN
  IF v_student IS NULL OR NOT public.student_roster_access_valid() THEN
    RAISE EXCEPTION 'Inicia sesión con una cuenta de alumno validada en el padrón.';
  END IF;

  SELECT w.* INTO v_workshop
  FROM public.event_workshops w
  JOIN public.events e ON e.id = w.event_id
  WHERE w.id = p_workshop_id
    AND w.published = true
    AND e.is_archived = false
  FOR UPDATE OF w;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Este taller ya no está disponible.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.workshop_registrations
    WHERE event_id = v_workshop.event_id AND student_id = v_student
  ) THEN
    RAISE EXCEPTION 'Ya tienes una inscripción para este evento.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.workshop_registrations r
    JOIN public.event_workshops w ON w.id = r.workshop_id
    WHERE r.student_id = v_student
      AND tstzrange(w.inicia_en, w.termina_en, '[)') &&
          tstzrange(v_workshop.inicia_en, v_workshop.termina_en, '[)')
  ) THEN
    RAISE EXCEPTION 'Este horario se cruza con otro taller en el que ya estás inscrito.';
  END IF;

  IF (SELECT count(*) FROM public.workshop_registrations WHERE workshop_id = p_workshop_id)
     >= v_workshop.capacidad THEN
    RAISE EXCEPTION 'El taller ya llegó a su capacidad.';
  END IF;

  INSERT INTO public.workshop_registrations(workshop_id, event_id, student_id)
    VALUES (p_workshop_id, v_workshop.event_id, v_student)
    RETURNING id INTO v_registration;

  RETURN v_registration;
END;
$$;

REVOKE ALL ON FUNCTION public.enroll_in_workshop(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enroll_in_workshop(uuid) TO authenticated;

-- 5. BAJO / ENDURECIMIENTO: Fijar search_path en trigger, acotar avatar_url y limpiar política duplicada
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.prevent_profile_locked_fields_self_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF current_user NOT IN ('postgres', 'service_role', 'supabase_auth_admin') THEN
    IF NEW.email IS DISTINCT FROM OLD.email
       OR NEW.role IS DISTINCT FROM OLD.role
       OR NEW.is_primary_admin IS DISTINCT FROM OLD.is_primary_admin
       OR NEW.matricula IS DISTINCT FROM OLD.matricula
       OR NEW.nombre IS DISTINCT FROM OLD.nombre
       OR NEW.apellido_paterno IS DISTINCT FROM OLD.apellido_paterno
       OR NEW.apellido_materno IS DISTINCT FROM OLD.apellido_materno
       OR NEW.carrera IS DISTINCT FROM OLD.carrera
       OR NEW.grado IS DISTINCT FROM OLD.grado
       OR NEW.grupo IS DISTINCT FROM OLD.grupo THEN
      RAISE EXCEPTION 'Solo puedes modificar tu avatar de perfil.';
    END IF;

    IF NEW.avatar_url IS NOT NULL THEN
      IF char_length(NEW.avatar_url) > 500 THEN
        RAISE EXCEPTION 'La referencia del avatar es demasiado larga.';
      END IF;
      IF OLD.role = 'admin' THEN
        IF NEW.avatar_url !~ '^(avatar:[a-z0-9_-]{1,32}|https?://.+)$' THEN
          RAISE EXCEPTION 'Formato de avatar no válido.';
        END IF;
      ELSE
        IF NEW.avatar_url !~ '^avatar:[a-z0-9_-]{1,32}$' THEN
          RAISE EXCEPTION 'Los alumnos solo pueden seleccionar avatares de la galería.';
        END IF;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Permitir lectura a usuarios autenticados" ON public.profiles;