import { LayoutShell, Sidebar } from "../components/LayoutShell";
import type { NavItem, SidebarProps } from "../components/LayoutShell";

const responsableNavigation: readonly NavItem[] = [
  ["Tableau de bord", "/dashboard", "nav-dashboard"],
  ["Examens", "/examens", "nav-exams"],
  ["Nouvel examen", "/examens/nouveau", "nav-exams"],
  ["Plannings", "/planning", "nav-planning"],
  ["Convocations", "/convocations", "nav-notifications"],
  ["Modules", "/modules", "nav-groups"],
  ["Salles", "/salles", "nav-rooms"],
  ["Surveillants", "/surveillants", "nav-teachers"],
  ["Notifications", "/notifications", "nav-notifications"],
  ["Historique", "/historique", "nav-history"],
  ["Gestion générale", "/gestion-generale", "nav-groups"],
  ["Enseignants", "/enseignants", "nav-teachers"],
  ["Étudiants", "/etudiants", "nav-groups"],
];

export function ResponsableSidebar(props: SidebarProps) {
  return (
    <Sidebar
      {...props}
      title="Responsable de planification"
      nav={responsableNavigation}
    />
  );
}

export function ResponsableLayout() {
  return (
    <LayoutShell
      role="responsable"
      renderSidebar={(props) => <ResponsableSidebar {...props} />}
    />
  );
}
