import { SlideCraftApp } from "@/components/SlideCraftApp";
import { auth } from "@/lib/auth";
import { DEFAULT_MOCK_COMMUNITY_USER } from "@/lib/templateBuilder";
import { getDataMode } from "@/services/templateService";
import { CommunityUser } from "@/types/template";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dataMode = getDataMode();
  let initialUser: CommunityUser = DEFAULT_MOCK_COMMUNITY_USER;

  if (dataMode === "remote") {
    try {
      const session = await auth();
      if (session?.user?.email) {
        const name = session.user.name?.trim() || session.user.email.split("@")[0];
        const initials = name
          .split(/\s+/)
          .map((s) => s[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        initialUser = {
          name,
          handle: `@${session.user.email.split("@")[0]}`,
          role: "Google AI Community Member",
          avatarInitials: initials || "GU",
          badge: "Google Connected",
          email: session.user.email,
          image: session.user.image ?? undefined,
          isAuthenticated: true,
        };
      } else {
        initialUser = {
          ...DEFAULT_MOCK_COMMUNITY_USER,
          name: "ゲスト",
          handle: "未ログイン",
          avatarInitials: "?",
          badge: "Sign in required for Drive I/O",
          isAuthenticated: false,
        };
      }
    } catch {
      initialUser = {
        ...DEFAULT_MOCK_COMMUNITY_USER,
        isAuthenticated: false,
      };
    }
  }

  return <SlideCraftApp initialUser={initialUser} initialDataMode={dataMode} />;
}
