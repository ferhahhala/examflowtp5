import { Link } from "react-router-dom";
import { CalendarDays, ChevronRight, CheckCircle2 } from "lucide-react";
import { Asset } from "../components/ui";
import { alerts, rooms, teachers } from "../data/mock";
import { useExams } from "../data/ExamContext";
import { useAuth } from "../auth/AuthContext";
export function DashboardCard({
  value,
  label,
  icon,
  danger = false,
}: {
  value: number;
  label: string;
  icon: string;
  danger?: boolean;
}) {
  return (
    <div className={`dashboard-card panel ${danger ? "danger" : ""}`}>
      <Asset name={icon} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
export function AlertCard({ alert }: { alert: (typeof alerts)[number] }) {
  return (
    <Link to="/notifications" className={`alert-card ${alert.tone}`}>
      <Asset name={alert.icon} />
      <div>
        <strong>{alert.title}</strong>
        <p>
          {alert.description}
          <br />
          {alert.detail}
        </p>
      </div>
      <span>{alert.date}</span>
    </Link>
  );
}
export function Dashboard() {
  const { exams } = useExams();
  const { user } = useAuth();
  const conflicts = exams.filter((e) => e.status === "Conflit").length;
  const ready = exams.filter((e) => e.status === "Prêt").length;
  const progress = exams.length ? Math.round((ready / exams.length) * 100) : 0;
  const stats = [
    { value: exams.length, label: "examens", icon: "stat-exams" },
    { value: rooms.length, label: "salles", icon: "stat-rooms" },
    { value: teachers.length, label: "enseignants", icon: "stat-teachers" },
    {
      value: conflicts,
      label: "conflits",
      icon: "stat-conflicts",
      danger: true,
    },
  ];
  const actions =
    user?.role === "responsable"
      ? [
          {
            to: "/examens/nouveau",
            icon: "action-create",
            label: "Nouvel examen",
          },
          {
            to: "/examens/nouveau?affectation=auto",
            icon: "action-auto",
            label: "Affectation automatique",
          },
          {
            to: "/modules?import=excel",
            icon: "action-excel",
            label: "Importer Excel",
            className: "excel",
          },
        ]
      : [
          {
            to: "/validation",
            icon: "action-create",
            label: "Valider le planning",
          },
          {
            to: "/planning",
            icon: "action-auto",
            label: "Consulter le planning",
          },
          { to: "/historique", icon: "action-excel", label: "Historique" },
        ];
  return (
    <div className="dashboard-page">
      <div className="dashboard-title">
        <h1>Vue d’ensemble</h1>
        <label className="semester">
          <CalendarDays />
          <select aria-label="Semestre">
            <option>Semestre 1 - 2026/2027</option>
          </select>
        </label>
      </div>
      <section className="stats-grid" aria-label="Statistiques">
        {stats.map((stat) => (
          <DashboardCard key={stat.label} {...stat} />
        ))}
      </section>
      <div className="dashboard-bottom">
        <div className="dashboard-left">
          <section className="progress-card panel">
            <h2>Préparation du planning</h2>
            <strong>{progress} %</strong>
            <progress
              aria-label="Avancement du planning"
              value={progress}
              max={100}
            >
              {progress} %
            </progress>
            <p>
              <CheckCircle2 />
              {ready} examen(s) prêt(s) sur {exams.length}
            </p>
            <Asset name="progress" className="progress-illustration" />
          </section>
          <section className="actions-card panel">
            <h2>Prochaines actions</h2>
            {actions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={"className" in action ? action.className : undefined}
              >
                <Asset name={action.icon} />
                <span>{action.label}</span>
                <ChevronRight aria-hidden="true" />
              </Link>
            ))}
          </section>
        </div>
        <section className="alerts-panel panel">
          <h2>Alertes à traiter</h2>
          {alerts.map((a) => (
            <AlertCard key={a.id} alert={a} />
          ))}
          <Link to="/notifications" className="all-alerts">
            Voir toutes les alertes <ChevronRight size={20} />
          </Link>
        </section>
      </div>
    </div>
  );
}
