import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import {
  FileText,
  GraduationCap,
  ShieldCheck,
  Shuffle,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import {
  getAnimalFromAvatarUrl,
  getRandomAnimalId,
  isCustomPhotoUrl,
  type AnimalAvatarId,
} from "../../lib/animalAvatars";
import { userFacingError } from "../../lib/userFacingErrors";
import {
  getMySettingsProfile,
  saveAnimalAvatar,
  uploadAdminAvatarPhoto,
  type SettingsAudience,
  type SettingsProfile,
} from "../../services/profileSettings";
import UserAvatar from "../ui/UserAvatar";
import "./ProfileSettingsModal.css";

type ProfileSettingsModalProps = {
  open: boolean;
  audience: SettingsAudience;
  onClose: () => void;
  onAvatarUpdated?: (nextAvatarUrl: string) => void;
};

export default function ProfileSettingsModal({
  open,
  audience,
  onClose,
  onAvatarUpdated,
}: ProfileSettingsModalProps) {
  const [tab, setTab] = useState<"profile" | "terms">("profile");
  const [profile, setProfile] = useState<SettingsProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open) return;
        let active = true;

        void (async () => {
        setLoading(true);
        setError("");
        setNotice("");
        try {
            const data = await getMySettingsProfile(audience);
            if (active) setProfile(data);
        } catch (reason) {
            if (active) {
            setError(
                userFacingError(
                reason,
                "No se pudo cargar tu información de perfil."
                )
            );
            }
        } finally {
            if (active) setLoading(false);
        }
        })();

        return () => {
        active = false;
        };
    }, [open, audience]);

    useEffect(() => {
        if (!open) return;
        const oldOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEscape);

        return () => {
        document.documentElement.style.overflow = oldOverflow;
        document.removeEventListener("keydown", handleEscape);
        };
    }, [open, onClose]);

  if (!open) return null;

  const fullName =
    [profile?.nombre, profile?.apellido_paterno, profile?.apellido_materno]
      .filter(Boolean)
      .join(" ") || (audience === "admin" ? "Administrador UTT" : "Alumno UTT");

  const currentAnimal = getAnimalFromAvatarUrl(profile?.avatar_url, profile?.id);
  const hasPhoto = isCustomPhotoUrl(profile?.avatar_url);

  const handleSelectAnimal = async (animalId: AnimalAvatarId) => {
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const nextUrl = await saveAnimalAvatar(audience, animalId);
      setProfile((prev) => (prev ? { ...prev, avatar_url: nextUrl } : prev));
      onAvatarUpdated?.(nextUrl);
      setNotice("Avatar actualizado.");
    } catch (reason) {
      setError(
        userFacingError(reason, "No se pudo guardar tu avatar. Inténtalo de nuevo.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRandomAnimal = () => {
    const nextId = getRandomAnimalId(hasPhoto ? undefined : currentAnimal.id);
    void handleSelectAnimal(nextId);
  };

  const handleUploadPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || audience !== "admin") return;

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const nextUrl = await uploadAdminAvatarPhoto(file);
      setProfile((prev) => (prev ? { ...prev, avatar_url: nextUrl } : prev));
      onAvatarUpdated?.(nextUrl);
      setNotice("Foto de perfil actualizada.");
    } catch (reason) {
      setError(
        userFacingError(reason, "No se pudo subir la foto. Inténtalo de nuevo.")
      );
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className={`profile-settings-backdrop ${audience === "student" ? "dark" : ""}`}
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="profile-settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-settings-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="profile-settings-header">
          <div>
            <h2 id="profile-settings-title">Ajustes de cuenta</h2>
            <p>
              {audience === "admin"
                ? "Personaliza tu avatar y consulta los lineamientos de la plataforma."
                : "Elige tu animalito de perfil y consulta tus datos escolares."}
            </p>
          </div>
          <button
            type="button"
            className="profile-settings-close"
            onClick={onClose}
            aria-label="Cerrar ajustes"
          >
            <X size={18} />
          </button>
        </header>

        <div className="profile-settings-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "profile"}
            className={`profile-settings-tab ${tab === "profile" ? "is-active" : ""}`}
            onClick={() => setTab("profile")}
          >
            <UserRound size={15} />
            Mi perfil
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "terms"}
            className={`profile-settings-tab ${tab === "terms" ? "is-active" : ""}`}
            onClick={() => setTab("terms")}
          >
            <FileText size={15} />
            Términos y condiciones
          </button>
        </div>

        <div className="profile-settings-body">
          {tab === "profile" ? (
            loading ? (
              <p className="profile-settings-note">Cargando tu perfil…</p>
            ) : (
              <>
                {error && (
                  <p role="alert" className="profile-settings-alert profile-settings-alert--error">
                    {error}
                  </p>
                )}
                {notice && (
                  <p role="status" className="profile-settings-alert profile-settings-alert--ok">
                    {notice}
                  </p>
                )}

                <div className="profile-settings-hero">
                  <UserAvatar
                    avatarUrl={profile?.avatar_url}
                    userId={profile?.id}
                    name={fullName}
                    size={72}
                  />
                  <div className="profile-settings-hero__info">
                    <h3>{fullName}</h3>
                    <span className="profile-settings-badge">
                      {audience === "admin" ? (
                        <>
                          <ShieldCheck size={13} />
                          {profile?.is_primary_admin
                            ? "Administrador principal"
                            : "Administrador"}
                        </>
                      ) : (
                        <>
                          <GraduationCap size={13} />
                          Alumno UTT
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="profile-settings-section">
                    <div className="profile-settings-section__top">
                        <div>
                        <h4>
                            {audience === "admin"
                            ? "Foto o avatar de perfil"
                            : "Avatar de perfil"}
                        </h4>
                        <p className="profile-settings-note">
                            {hasPhoto
                            ? "Usando foto personalizada"
                            : `Avatar actual: ${currentAnimal.label}`}
                        </p>
                        </div>

                        <div className="profile-settings-actions">
                        <button
                            type="button"
                            className="profile-settings-btn"
                            disabled={saving}
                            onClick={handleRandomAnimal}
                        >
                            <Shuffle size={14} />
                            {saving ? "Cambiando…" : "Cambiar al azar"}
                        </button>

                        {audience === "admin" && (
                            <>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                hidden
                                onChange={(event) => void handleUploadPhoto(event)}
                            />
                            <button
                                type="button"
                                className="profile-settings-btn profile-settings-btn--primary"
                                disabled={saving}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload size={14} />
                                {saving ? "Guardando…" : "Subir foto"}
                            </button>
                            </>
                        )}
                        </div>
                    </div>
                </div>

                <div className="profile-settings-section">
                  <h4>Datos de tu cuenta</h4>
                  <div className="profile-settings-grid">
                    <div className="profile-settings-field profile-settings-field--full">
                      <span>Nombre completo</span>
                      <strong>{fullName}</strong>
                    </div>

                    {audience === "student" ? (
                      <>
                        <div className="profile-settings-field">
                          <span>Matrícula</span>
                          <strong>{profile?.matricula || "Sin asignar"}</strong>
                        </div>
                        <div className="profile-settings-field">
                          <span>Grado y grupo</span>
                          <strong>
                            {[profile?.grado, profile?.grupo].filter(Boolean).join(" · ") ||
                              "Sin asignar"}
                          </strong>
                        </div>
                        <div className="profile-settings-field profile-settings-field--full">
                          <span>Carrera</span>
                          <strong>{profile?.carrera || "Sin asignar"}</strong>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="profile-settings-field profile-settings-field--full">
                          <span>Correo institucional</span>
                          <strong>{profile?.email || "No disponible"}</strong>
                        </div>
                      </>
                    )}
                  </div>

                  <p className="profile-settings-note">
                    {audience === "student"
                      ? "Tus datos escolares son de solo lectura y provienen del padrón registrado por tu tutor. Si detectas algún error, repórtalo con tu tutor."
                      : "El cambio de contraseña estará disponible próximamente."}
                  </p>
                </div>
              </>
            )
          ) : (
        <div className="profile-settings-terms">
            <article>
                <h4>1. Finalidad académica de la plataforma</h4>
                <p>
                Esta plataforma pertenece a la División de Tecnologías de la Información
                de la Universidad Tecnológica de Tlaxcala (UTT). Su uso está destinado
                exclusivamente a la difusión de eventos, la administración académica y la
                inscripción a talleres y actividades del congreso universitario.
                </p>
            </article>

            <article>
                <h4>2. Acceso y vigencia de las cuentas de alumnos</h4>
                <p>
                Las cuentas de alumnos se habilitan únicamente durante el periodo activo
                de eventos y congresos, mediante el padrón y el folio asignado por tu
                tutor. Al concluir dicho periodo y depurarse el padrón escolar, tu cuenta
                y tu acceso a la plataforma serán eliminados de forma permanente.
                </p>
            </article>

            <article>
                <h4>3. Datos que se utilizan</h4>
                <p>
                La plataforma utiliza tu correo institucional, matrícula, nombre
                completo, carrera, grado y grupo, así como tu rol dentro del sistema.
                Estos datos se usan únicamente para validar tu identidad, organizar
                listas de asistencia y gestionar el cupo de los talleres. Tus datos
                escolares son de solo lectura; si detectas un error, repórtalo con tu
                tutor.
                </p>
            </article>

            <article>
                <h4>4. Responsabilidad sobre tus credenciales</h4>
                <p>
                Eres responsable de resguardar tu contraseña y de no compartirla con
                terceros. Cualquier actividad realizada desde tu cuenta se considerará
                hecha por ti. Si sospechas que alguien más accedió a tu cuenta, avisa a
                la brevedad.
                </p>
            </article>

            <article>
                <h4>5. Inscripciones a talleres</h4>
                <p>
                La inscripción a talleres está sujeta a disponibilidad de cupo y a las
                reglas establecidas por la organización del evento. La organización puede
                modificar horarios, sedes o cupos por causas justificadas, y los cambios
                se avisarán dentro de la plataforma.
                </p>
            </article>

            <article>
                <h4>6. Imagen de perfil y conducta</h4>
                <p>
                La fotografía de perfil es opcional y, si decides subirla, debe ser
                respetuosa e institucional. Solo se aceptan imágenes JPG, PNG o WEBP de
                hasta 3 MB. Está prohibido usar la plataforma para actividades ajenas a su
                finalidad académica, o para suplantar la identidad de otra persona.
                </p>
            </article>

            <article>
                <h4>7. Protección de datos y baja de cuenta</h4>
                <p>
                Tus datos se almacenan en un servicio en la nube con acceso restringido
                y no se venden ni se comparten con terceros ajenos a la institución. El
                personal administrador autorizado puede consultarlos solo para gestionar
                la plataforma. Puedes solicitar acceso, corrección o eliminación de tus
                datos escribiendo a <strong>CORREO_DE_CONTACTO</strong>; la baja se
                realiza en un plazo máximo de 7 días hábiles.
                </p>
            </article>

            <article>
                <h4>8. Cambios a estos términos</h4>
                <p>
                La UTT puede actualizar estos términos cuando sea necesario. Cualquier
                cambio se publicará en esta misma sección de la plataforma.
                </p>
            </article>
            </div>
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}
