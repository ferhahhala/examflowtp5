// Structure visuelle commune, sans décision de navigation par rôle.
import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Bell, ChevronDown, FolderOpen, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { roleLabels } from "../data/mock";
import { Asset, Button } from "./ui";
export type NavItem = readonly [label: string, path: string, icon: string];
export type SidebarProps = { open: boolean; onClose: () => void };
export function Sidebar({
  open,
  onClose,
  nav,
  title,
  references,
}: SidebarProps & {
  nav: readonly NavItem[];
  title: string;
  references?: readonly NavItem[];
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState<boolean | null>(null);
  const inReferences = references?.some(([, to]) => to === pathname);
  const showReferences = expanded ?? Boolean(inReferences);
  const renderLink = ([label, to, icon]: NavItem) => (
    <NavLink key={to} to={to} onClick={onClose}>
      <Asset name={icon} />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <>
      <button
        className={`sidebar-backdrop ${open ? "visible" : ""}`}
        aria-hidden={!open}
        tabIndex={-1}
        aria-label="Fermer le menu"
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <Asset name="sidebar-logo" />
          <strong>ExamFlow</strong>
        </div>
        <Button
          className="mobile-close"
          variant="plain"
          onClick={onClose}
          aria-label="Fermer le menu"
        >
          <X />
        </Button>
        <p className="sidebar-role">{title}</p>
        <nav aria-label="Navigation principale">
          {nav.map(renderLink)}
          {references && (
            <>
              <button
                type="button"
                className="sidebar-group"
                aria-expanded={showReferences}
                aria-controls="sidebar-references"
                onClick={() => setExpanded(!showReferences)}
              >
                <FolderOpen size={19} />
                <span>Référentiels</span>
                <ChevronDown size={16} />
              </button>
              <div
                className="sidebar-subnav"
                id="sidebar-references"
                hidden={!showReferences}
              >
                {references.map(renderLink)}
              </div>
            </>
          )}
        </nav>
        <button
          className="logout"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <LogOut size={19} />
          <span>Déconnexion</span>
        </button>
      </aside>
    </>
  );
}
export function Header({ onMenu }: { onMenu: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const student = user?.role === "etudiant";
  return (
    <header
      className={`header ${student && pathname === "/etudiant" ? "student-header" : ""} ${pathname === "/dashboard" ? "dashboard-header" : ""}`}
    >
      <Button
        className="mobile-menu"
        variant="plain"
        onClick={onMenu}
        aria-label="Ouvrir le menu"
      >
        <Menu />
      </Button>
      {student && pathname === "/etudiant" ? (
        <div className="student-greeting">
          <h1>Bonjour, {user?.name.split(" ")[0]}</h1>
          <div>
            <Asset name="nav-groups" />
            {user?.level} {user?.specialty}
          </div>
        </div>
      ) : null}
      <div className="header-account">
        <div>
          <strong>
            {user?.role === "chef" ? "Mr. " : ""}
            {user?.name}
          </strong>
          <small>{user ? roleLabels[user.role] : ""}</small>
        </div>
        <button
          onClick={() => navigate("/notifications")}
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>
        <button onClick={() => navigate("/profil")} aria-label="Mon profil">
          {user?.role === "chef" ? (
            <span className="avatar-initials">MH</span>
          ) : (
            <Asset name="avatar" />
          )}
        </button>
      </div>
    </header>
  );
}
export function LayoutShell({
  role,
  renderSidebar,
}: {
  role: string;
  renderSidebar: (props: SidebarProps) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`app-layout layout-${role}`} data-layout={role}>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>
      {renderSidebar({ open, onClose: () => setOpen(false) })}
      <div className="app-main">
        <Header onMenu={() => setOpen(true)} />
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
