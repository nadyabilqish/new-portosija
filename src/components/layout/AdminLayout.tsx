import {
  Flag,
  FolderKanban,
  LayoutDashboard,
  Mail,
  Star,
  Users,
} from "lucide-react";
import { Suspense } from "react";
import { Outlet } from "react-router";
import { PageLoader } from "../common/Spinner";
import { WorkspaceShell, type WorkspaceGroup } from "./WorkspaceShell";

const groups: WorkspaceGroup[] = [
  {
    label: "Overview",
    links: [{ to: "/admin", label: "Platform overview", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Management",
    links: [
      { to: "/admin/students", label: "Students", icon: Users },
      { to: "/admin/invitations", label: "Invitations", icon: Mail },
      { to: "/admin/reports", label: "Reports", icon: Flag },
      { to: "/admin/featured", label: "Featured content", icon: Star },
      { to: "/admin/projects", label: "Project monitor", icon: FolderKanban },
    ],
  },
];

export function AdminLayout() {
  return (
    <WorkspaceShell
      kind="admin"
      groups={groups}
      previewTo="/"
      previewLabel="View public site"
      status={{ label: "Environment", value: "Mock API · local data", tone: "amber" }}
    >
      <Suspense fallback={<PageLoader label="Loading admin workspace" />}>
        <Outlet />
      </Suspense>
    </WorkspaceShell>
  );
}
