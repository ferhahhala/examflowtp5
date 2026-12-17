import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, FileDown } from "lucide-react";
import { useExams } from "../data/ExamContext";
import { useAuth } from "../auth/AuthContext";
import { Asset, Button, ExamDetails, StatusBadge } from "../components/ui";
import { endTime } from "../components/DataTable";
import { exportPDF } from "../services/export";
import type { Exam } from "../types";
export function Student() {
  const { exams } = useExams();
  const { user } = useAuth();
  const [selected, setSelected] = useState<Exam | null>(null);
  const [error, setError] = useState("");
  const mine = exams
    .filter((e) => e.group === user?.group)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const featured = mine.find((e) => e.id === "e1") || mine[0];
  const others = mine.filter(
    (e) => e.id !== featured?.id && ["e18", "e19"].includes(e.id),
  );
  const date = (e: Exam) =>
    new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(e.date + "T12:00:00"));
  return (
    <div className="student-page">
      <h2>Mes prochains examens</h2>
      {featured ? (
        <>
          <button
            className="student-featured"
            onClick={() => setSelected(featured)}
          >
            <StatusBadge type={featured.type} />
            <h3>{featured.module}</h3>
            <p>
              <CalendarDays />
              {date(featured)}
            </p>
            <p>
              <Clock3 />
              {featured.time} – {endTime(featured)}
            </p>
            <p>
              <MapPin />
              Salle {featured.room}
            </p>
            <div className="student-art">
              <Asset name="student-bg" className="student-bg" />
              <Asset name="student-leaves" className="student-leaves" />
              <Asset name="student-books" className="student-books" />
            </div>
          </button>
          <section className="student-list">
            {others.map((e) => (
              <button key={e.id} onClick={() => setSelected(e)}>
                <Asset name={e.type === "TP" ? "code" : "database"} />
                <div>
                  <h3>
                    {e.module}
                    {e.type === "TP" ? " · TP" : ""}
                  </h3>
                  <div className="student-exam-meta">
                    <span>
                      <CalendarDays />
                      {date(e)}
                    </span>
                    <span>
                      <Clock3 />
                      {e.time} – {endTime(e)}
                    </span>
                    <span>
                      <MapPin />
                      {e.room.startsWith("Amphi") ? "" : "Salle "}
                      {e.room}
                    </span>
                  </div>
                </div>
                <StatusBadge type={e.type} />
              </button>
            ))}
          </section>
        </>
      ) : (
        <p className="empty-state">Aucun examen programmé pour votre groupe.</p>
      )}
      <div className="student-actions">
        <Button
          onClick={async () => {
            try {
              await exportPDF(mine, "Planning personnel — Djahida Bendellaa");
            } catch {
              setError("Impossible de générer le PDF. Réessayez.");
            }
          }}
        >
          <FileDown />
          Télécharger mon planning PDF
        </Button>
        <Link to="/planning" className="btn btn-outline">
          <CalendarDays />
          Voir le planning complet
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
