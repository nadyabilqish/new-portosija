import { FolderKanban, Home, Info, Trophy, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  shortLabel: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export const navItems: NavItem[] = [
  { label: "Home", shortLabel: "Home", to: "/", icon: Home, end: true },
  {
    label: "Discover Students",
    shortLabel: "Students",
    to: "/students",
    icon: Users,
  },
  {
    label: "Projects",
    shortLabel: "Projects",
    to: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Leaderboard",
    shortLabel: "Ranking",
    to: "/leaderboard",
    icon: Trophy,
  },
  { label: "About", shortLabel: "About", to: "/about", icon: Info },
];

export const loginItem = {
  label: "Login",
  to: "/login",
};
