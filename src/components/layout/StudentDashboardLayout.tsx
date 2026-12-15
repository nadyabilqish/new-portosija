import {
  Award,
  Briefcase,
  Eye,
  FolderKanban,
  LayoutDashboard,
  Palette,
  Settings,
  UserRound,
  Wrench,
} from "lucide-react";
import { Suspense } from "react";
import { Outlet } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { PageLoader } from "../common/Spinner";
import { WorkspaceShell, type WorkspaceGroup } from "./WorkspaceShell";

const groups: WorkspaceGroup[] = [
  {
    label: "Workspace",
    links: [
      { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/dashboard/profile", label: "Profile", icon: UserRound },
    ],
  },
  {
    label: "Portfolio content",
    links: [
      { to: "/dashboard/projects", label: "Projects", icon: FolderKanban },
      { to: "/dashboard/skills", label: "Skills & interests", icon: Wrench },
      { to: "/dashboard/experience", label: "Experience", icon: Briefcase },
      { to: "/dashboard/achievements", label: "Achievements", icon: Award },
    ],
  },
  {
    label: "Portfolio",
    links: [
      { to: "/dashboard/editor", label: "Visual editor", icon: Palette },
      { to: "/dashboard/visibility", label: "Visibility", icon: Eye },
    ],
  },
  {
    label: "Account",
    links: [{ to: "/dashboard/settings", label: "Settings", icon: Settings }],
  },
];

export function StudentDashboardLayout() {
  const { user } = useAuth();
  const { student } = useStudentProfile(user?.username);
  const published = student?.published ? "Published to directory" : "Private draft";

  return (
    <WorkspaceShell
      kind="student"
      groups={groups}
      previewTo={`/u/${user?.username ?? ""}?preview=1`}
      previewLabel="Preview portfolio"
      status={{
        label: "Portfolio status",
        value: published,
        tone: student?.published ? "green" : "amber",
      }}
    >
      <Suspense fallback={<PageLoader label="Loading workspace" />}>
        <Outlet />
      </Suspense>
    </WorkspaceShell>
  );
}
