import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAdminName } from "../../lib/useAdminName";
import ProfileSettingsModal from "../settings/ProfileSettingsModal";
import UserAvatar from "../ui/UserAvatar";

type AdminSidebarProfileProps = {
  subtitle: string;
};

export default function AdminSidebarProfile({ subtitle }: AdminSidebarProfileProps) {
  const { fullName } = useAdminName();
  const [userId, setUserId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      setUserId(user.id);
      const { data } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      if (active) setAvatarUrl(data?.avatar_url ?? null);
    })();
    return () => {
      active = false;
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
        <UserAvatar
          avatarUrl={avatarUrl}
          userId={userId}
          name={fullName}
          size={35}
        />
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
        onAvatarUpdated={(nextUrl) => setAvatarUrl(nextUrl)}
      />
    </>
  );
}