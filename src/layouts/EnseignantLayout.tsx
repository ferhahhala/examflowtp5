import { LayoutShell, Sidebar } from "../components/LayoutShell";
import type { NavItem, SidebarProps } from "../components/LayoutShell";

const enseignantNavigation: readonly NavItem[] = [
  ["Mes examens", "/enseignant", "nav-exams"],
  ["Plannings", "/planning", "nav-planning"],
  ["Mes surveillances", "/surveillants", "nav-teachers"],
  ["Notifications", "/notifications", "nav-notifications"],
  ["Mon profil", "/profil", "nav-teachers"],

];

export function EnseignantSidebar(props: SidebarProps) {
  return (
    <Sidebar {...props} title="Espace enseignant" nav={enseignantNavigation} />
  );
}

export function EnseignantLayout() {
  return (
    <LayoutShell
      role="enseignant"
      renderSidebar={(props) => <EnseignantSidebar {...props} />}
    />
  );
}
