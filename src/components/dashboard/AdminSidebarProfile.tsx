import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAdminName } from "../../lib/useAdminName";
import ProfileSettingsModal from "../settings/ProfileSettingsModal";
import UserAvatar from "../ui/UserAvatar";

type AdminSidebarProfileProps = {
  subtitle: string;
};

type CachedAdminAvatar = {
  userId: string;
  avatarUrl: string | null;
};

const CACHE_KEY = "utt_admin_avatar_cache_v1";
let memoryCache: CachedAdminAvatar | null = null;

function readCachedAvatar(): CachedAdminAvatar | null {
  if (memoryCache) return memoryCache;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAdminAvatar>;
    if (typeof parsed.userId === "string" && parsed.userId.length > 0) {
      memoryCache = {
        userId: parsed.userId,
        avatarUrl: typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : null,
      };
      return memoryCache;
    }
  } catch {
    // Ignora si sessionStorage no está disponible
  }
  return null;
}

function writeCachedAvatar(next: CachedAdminAvatar | null) {
  memoryCache = next;
  try {
    if (next) {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(next));
    } else {
      sessionStorage.removeItem(CACHE_KEY);
    }
  } catch {
    // Ignora si sessionStorage no está disponible
  }
}

export default function AdminSidebarProfile({ subtitle }: AdminSidebarProfileProps) {
  const { fullName } = useAdminName();
  const [profile, setProfile] = useState<{
    userId: string | null;
    avatarUrl: string | null;
    loaded: boolean;
  }>(() => {
    const cached = readCachedAvatar();
    return cached
      ? { userId: cached.userId, avatarUrl: cached.avatarUrl, loaded: true }
      : { userId: null, avatarUrl: null, loaded: false };
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        writeCachedAvatar(null);
        if (active) {
          setProfile({ userId: null, avatarUrl: null, loaded: false });
        }
      }
    });

    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        writeCachedAvatar(null);
        setProfile({ userId: null, avatarUrl: null, loaded: true });
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;

      const nextAvatarUrl = data?.avatar_url ?? null;
      writeCachedAvatar({ userId: user.id, avatarUrl: nextAvatarUrl });
      setProfile((prev) =>
        prev.loaded && prev.userId === user.id && prev.avatarUrl === nextAvatarUrl
          ? prev
          : { userId: user.id, avatarUrl: nextAvatarUrl, loaded: true },
      );
    })();

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="dashboard-profile"
        title="Abrir ajustes de cuenta"
        style={{
          width: "100%",
          borderLeft: 0,
          borderRight: 0,
          borderBottom: 0,
          background: "transparent",
          textAlign: "left",
          cursor: "pointer",
          color: "inherit",
        }}
      >
        {profile.loaded ? (
          <UserAvatar
            avatarUrl={profile.avatarUrl}
            userId={profile.userId}
            name={fullName}
            size={35}
          />
        ) : (
          <span
            aria-hidden="true"
            style={{
              width: 35,
              height: 35,
              borderRadius: "9999px",
              flexShrink: 0,
              background: "rgba(255, 255, 255, 0.08)",
            }}
          />
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <strong>{fullName ?? " "}</strong>
          <small>{subtitle}</small>
        </div>
        <Settings size={15} style={{ flexShrink: 0, opacity: 0.65 }} />
      </button>

      <ProfileSettingsModal
        open={open}
        audience="admin"
        onClose={() => setOpen(false)}
        onAvatarUpdated={(nextUrl) => {
          setProfile((prev) => {
            if (prev.userId) {
              writeCachedAvatar({ userId: prev.userId, avatarUrl: nextUrl });
            }
            return { ...prev, avatarUrl: nextUrl, loaded: true };
          });
        }}
      />
    </>
  );
}
