-- Configuración de Ajustes y avatares:
-- - Alumnos: solo avatares  
-- - Admins: avatares O foto propia en Storage ('avatars/<uid>/...')

-- 1) Asegurar columnas en profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS grado text,
  ADD COLUMN IF NOT EXISTS grupo text,
  ADD COLUMN IF NOT EXISTS avatar_url text;

-- 2) Crear bucket público "avatars" (máx. 2 MB, solo JPG/PNG/WEBP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3) Políticas de Storage para "avatars":
--    - Lectura pública para mostrar la imagen en <img>
--    - Subir/actualizar/borrar SOLO administradores y SOLO en su carpeta <uid>/
DROP POLICY IF EXISTS "avatars: lectura pública" ON storage.objects;
CREATE POLICY "avatars: lectura pública" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars: usuario sube su propia foto" ON storage.objects;
DROP POLICY IF EXISTS "avatars: admin sube su propia foto" ON storage.objects;
CREATE POLICY "avatars: admin sube su propia foto" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND public.current_user_is_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "avatars: usuario actualiza su propia foto" ON storage.objects;
DROP POLICY IF EXISTS "avatars: admin actualiza su propia foto" ON storage.objects;
CREATE POLICY "avatars: admin actualiza su propia foto" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND public.current_user_is_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND public.current_user_is_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "avatars: usuario elimina su propia foto" ON storage.objects;
DROP POLICY IF EXISTS "avatars: admin elimina su propia foto" ON storage.objects;
CREATE POLICY "avatars: admin elimina su propia foto" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND public.current_user_is_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 4) Permitir a usuarios autenticados actualizar SOLO su propia columna avatar_url
GRANT UPDATE (avatar_url) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Los usuarios pueden actualizar su propio perfil" ON public.profiles;
CREATE POLICY "Los usuarios pueden actualizar su propio perfil" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.prevent_profile_locked_fields_self_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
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

DROP TRIGGER IF EXISTS prevent_profile_locked_fields_self_change ON public.profiles;
CREATE TRIGGER prevent_profile_locked_fields_self_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_locked_fields_self_change();

-- 5) Función RPC para que Ajustes lea el perfil completo en solo lectura
--    (oculta el correo interno a alumnos y trae grado/grupo actualizados del padrón).
CREATE OR REPLACE FUNCTION public.get_my_settings_profile()
RETURNS TABLE (
  id uuid,
  email text,
  role text,
  is_primary_admin boolean,
  matricula text,
  nombre text,
  apellido_paterno text,
  apellido_materno text,
  carrera text,
  grado text,
  grupo text,
  avatar_url text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión para consultar tu perfil.';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    CASE WHEN p.role = 'admin' THEN p.email ELSE NULL END AS email,
    p.role,
    p.is_primary_admin,
    p.matricula,
    COALESCE(a.nombre, p.nombre) AS nombre,
    COALESCE(a.apellido_paterno, p.apellido_paterno) AS apellido_paterno,
    COALESCE(a.apellido_materno, p.apellido_materno) AS apellido_materno,
    COALESCE(a.carrera, p.carrera) AS carrera,
    COALESCE(a.grado, p.grado) AS grado,
    COALESCE(a.grupo, p.grupo) AS grupo,
    p.avatar_url
  FROM public.profiles AS p
  LEFT JOIN public.padron_alumnos AS a
    ON p.role = 'student'
   AND upper(trim(a.matricula)) = upper(trim(coalesce(p.matricula, '')))
  WHERE p.id = v_uid
  LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_settings_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_settings_profile() TO authenticated;