import { LayoutShell, Sidebar } from "../components/LayoutShell";
import type { NavItem, SidebarProps } from "../components/LayoutShell";

const responsableNavigation: readonly NavItem[] = [
  ["Tableau de bord", "/dashboard", "nav-dashboard"],
  ["Examens", "/examens", "nav-exams"],
  ["Plannings", "/planning", "nav-planning"],
  ["Convocations", "/convocations", "nav-notifications"],
  ["Surveillants", "/surveillants", "nav-teachers"],
];

const references: readonly NavItem[] = [
  ["Gestion générale", "/gestion-generale", "nav-groups"],
  ["Modules", "/modules", "nav-groups"],
  ["Salles", "/salles", "nav-rooms"],
  ["Enseignants", "/enseignants", "nav-teachers"],
  ["Étudiants", "/etudiants", "nav-groups"],
  ["Historique", "/historique", "nav-history"],
];

export function ResponsableSidebar(props: SidebarProps) {
  return (
    <Sidebar
      {...props}
      title="Responsable de planification"
      nav={responsableNavigation}
      references={references}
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
