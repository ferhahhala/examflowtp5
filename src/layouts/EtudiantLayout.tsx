import { LayoutShell, Sidebar } from "../components/LayoutShell";
import type { NavItem, SidebarProps } from "../components/LayoutShell";

const etudiantNavigation: readonly NavItem[] = [
  ["Mes examens", "/etudiant", "nav-exams"],
  ["Calendrier", "/planning", "nav-planning"],
  ["Notifications", "/notifications", "nav-notifications"],
  ["Mon profil", "/profil", "nav-teachers"],
];

export function EtudiantSidebar(props: SidebarProps) {
  return (
    <Sidebar {...props} title="Espace étudiant" nav={etudiantNavigation} />
  );
}

export function EtudiantLayout() {
  return (
    <LayoutShell
      role="etudiant"
      renderSidebar={(props) => <EtudiantSidebar {...props} />}
    />
  );
}
