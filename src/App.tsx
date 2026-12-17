import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  Link,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./auth/AuthContext";
import { ExamProvider } from "./data/ExamContext";

import { ChefLayout } from "./layouts/ChefLayout";
import { ResponsableLayout } from "./layouts/ResponsableLayout";
import { EnseignantLayout } from "./layouts/EnseignantLayout";
import { EtudiantLayout } from "./layouts/EtudiantLayout";

import { Login } from "./pages/Login.tsx";
import { Dashboard } from "./pages/Dashboard";
import { CreateExam } from "./pages/CreateExam";
import { Planning } from "./pages/Planning";
import { Convocations } from "./pages/Convocations";
import { Validation } from "./pages/Validation";
import { Student } from "./pages/Student";
import { Etudiants } from "./pages/admin/Etudiants";
import { ExamList, Supporting } from "./pages/Supporting";
import { Salles } from "./pages/admin/Salles";
import { GestionGenerale } from "./pages/admin/GestionGenerale";
import { Enseignants } from "./pages/admin/Enseignants";
import { Modules } from "./pages/admin/Modules";

import type { Role } from "./types";

// Sélection du layout selon le rôle
function RoleLayout() {
  const { user } = useAuth();

  switch (user?.role) {
    case "chef":
      return <ChefLayout />;

    case "responsable":
      return <ResponsableLayout />;

    case "enseignant":
      return <EnseignantLayout />;

    case "etudiant":
      return <EtudiantLayout />;

    default:
      return <Navigate to="/login" replace />;
  }
}

// Protection des routes
function Guard({ roles }: { roles?: Role[] }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <Navigate
        to={
          user.role === "etudiant"
            ? "/etudiant"
            : user.role === "enseignant"
              ? "/enseignant"
              : "/dashboard"
        }
        replace
      />
    );
  }

  return <Outlet />;
}

// Redirection après connexion
function Home() {
  const { user } = useAuth();

  return (
    <Navigate
      to={
        !user
          ? "/login"
          : user.role === "etudiant"
            ? "/etudiant"
            : user.role === "enseignant"
              ? "/enseignant"
              : "/dashboard"
      }
      replace
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ExamProvider>
          <Routes>

            {/* Routes publiques */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />

            {/* Routes protégées */}
            <Route element={<Guard />}>
              <Route element={<RoleLayout />}>

                {/* Chef et Responsable */}
                <Route
                  element={<Guard roles={["chef", "responsable"]} />}
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/convocations" element={<Convocations />} />
                  <Route path="/modules" element={<Modules />} />
                  <Route path="/salles" element={<Salles />} />
                  <Route path="/historique" element={<Supporting />} />
                </Route>

                {/* Responsable uniquement */}
                <Route element={<Guard roles={["responsable"]} />}>

                  <Route
                    path="/gestion-generale"
                    element={<GestionGenerale />}
                  />

                  <Route
                    path="/enseignants"
                    element={<Enseignants />}
                  />
                  <Route path="/etudiants"
                   element={<Etudiants />} />
                  <Route
                    path="/examens/nouveau"
                    element={<CreateExam key="new" />}
                  />

                  <Route
                    path="/examens/:id/modifier"
                    element={<CreateExam />}
                  />

                </Route>

                {/* Chef uniquement */}
                <Route element={<Guard roles={["chef"]} />}>
                  <Route
                    path="/validation"
                    element={<Validation />}
                  />
                </Route>

                {/* Étudiant uniquement */}
                <Route element={<Guard roles={["etudiant"]} />}>
                  <Route
                    path="/etudiant"
                    element={<Student />}
                  />
                </Route>

                {/* Chef, Responsable et Enseignant */}
                <Route
                  element={
                    <Guard roles={["chef", "responsable", "enseignant"]} />
                  }
                >
                  <Route path="/examens" element={<ExamList />} />
                  <Route path="/enseignant" element={<ExamList />} />
                  <Route path="/modules" element={<Modules />} />
                  <Route path="/surveillants" element={<Supporting />} />
                </Route>

                {/* Routes communes */}
                <Route path="/planning" element={<Planning />} />
                <Route path="/notifications" element={<Supporting />} />
                <Route path="/profil" element={<Supporting />} />

                {/* Page introuvable */}
                <Route
                  path="*"
                  element={
                    <section className="panel supporting">
                      <h1>Page introuvable</h1>

                      <Link className="btn btn-primary" to="/">
                        Retour à l’accueil
                      </Link>
                    </section>
                  }
                />

              </Route>
            </Route>

          </Routes>
        </ExamProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
