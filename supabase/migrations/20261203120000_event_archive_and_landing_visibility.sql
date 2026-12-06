ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS is_archived boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS show_on_landingpage boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS events_public_listing_idx
  ON public.events (fecha_inicio)
  WHERE is_archived = false AND show_on_landingpage = true;

CREATE OR REPLACE FUNCTION public.list_event_workshops(p_event_id uuid)
RETURNS TABLE (
  id uuid, event_id uuid, titulo text, descripcion text, ponente text, lugar text,
  inicia_en timestamptz, termina_en timestamptz, capacidad integer, ocupados bigint, mi_inscripcion uuid
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT w.id, w.event_id, w.titulo, w.descripcion, w.ponente, w.lugar,
    w.inicia_en, w.termina_en, w.capacidad,
    (SELECT count(*) FROM public.workshop_registrations r WHERE r.workshop_id = w.id),
    (SELECT r.id FROM public.workshop_registrations r
      WHERE r.workshop_id = w.id AND r.student_id = auth.uid())
  FROM public.event_workshops w
  WHERE w.event_id = p_event_id
    AND (w.published OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    ))
    AND (
      EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
      OR EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = w.event_id AND e.is_archived = false
      )
    )
  ORDER BY w.inicia_en;
$$;
GRANT EXECUTE ON FUNCTION public.list_event_workshops(uuid) TO anon, authenticated;
