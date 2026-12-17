import { LayoutShell, Sidebar } from "../components/LayoutShell";
import type { NavItem, SidebarProps } from "../components/LayoutShell";

const chefNavigation: readonly NavItem[] = [
  ["Tableau de bord", "/dashboard", "nav-dashboard"],
  ["Validation", "/validation", "nav-exams"],
  ["Plannings", "/planning", "nav-planning"],
  ["Convocations", "/convocations", "nav-notifications"],
  ["Examens", "/examens", "nav-exams"],
  ["Historique", "/historique", "nav-history"],
  ["Notifications", "/notifications", "nav-notifications"],
  ["Mon profil", "/profil", "nav-teachers"],
];

export function ChefSidebar(props: SidebarProps) {
  return (
    <Sidebar {...props} title="Chef de département" nav={chefNavigation} />
  );
}

export function ChefLayout() {
  return (
    <LayoutShell
      role="chef"
      renderSidebar={(props) => <ChefSidebar {...props} />}
    />
  );
}
