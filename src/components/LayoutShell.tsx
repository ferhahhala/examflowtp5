// Structure visuelle commune, sans décision de navigation par rôle.
import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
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
}: SidebarProps & { nav: readonly NavItem[]; title: string }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <button
        className={`sidebar-backdrop ${open ? "visible" : ""}`}
        aria-label="Fermer le menu"
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <Asset name="sidebar-logo" />
          <strong>
            Université
            <br />
            Abou Bekr Belkaïd
            <br />
            de Tlemcen
          </strong>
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
          {nav.map(([label, to, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/examens"}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={onClose}
            >
              <Asset name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <Asset name="sidebar-city" className="sidebar-city" />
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
      ) : pathname === "/dashboard" ? null : (
        <div className="header-brand">
          <Asset name="header-logo" />
          <div>
            <strong>Université Abou Bekr Belkaïd</strong>
            <br />
            de Tlemcen
          </div>
        </div>
      )}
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
          aria-label="Notifications, 3 non lues"
        >
          <Asset name="notifications" />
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
