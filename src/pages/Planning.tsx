import { useState } from "react";
import { Link } from "react-router-dom";
import { FileDown, FileSpreadsheet, AlertCircle } from "lucide-react";
import { useExams } from "../data/ExamContext";
import { Filters } from "../components/Filters";
import { Calendar, calendarDates, dateKey } from "../components/Calendar";
import { DataTable } from "../components/DataTable";
import { Button, ExamDetails, Modal } from "../components/ui";
import { emptyFilters, filterExams, findConflicts } from "../services/api";
import { exportExcel, exportPDF } from "../services/export";
import type { Exam } from "../types";
import { useAuth } from "../auth/AuthContext";
export function Planning() {
  const { exams } = useExams();
  const { user } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [exportError, setExportError] = useState("");
  const [mode, setMode] = useState<"day" | "week" | "month" | "table">("week");
  const permitted =
    user?.role === "etudiant"
      ? exams.filter((e) => e.group === user.group)
      : user?.role === "enseignant"
        ? exams.filter(
            (e) =>
              e.teacher === user.name || e.invigilators.includes(user.name),
          )
        : exams;
  const published = localStorage.getItem("examflow.published") === "true";
  const withStatus = permitted.map((exam): Exam =>
    exam.status !== "Conflit" &&
    findConflicts(
      exam,
      exams.filter((other) => other.id !== exam.id),
    ).length
      ? { ...exam, status: "Conflit" }
      : exam,
  );
  const filtered = filterExams(withStatus, filters);
  const [date, setDate] = useState(
    () => permitted.map((exam) => exam.date).sort()[0] || dateKey(new Date()),
  );
  const dates = calendarDates(date, mode === "table" ? "week" : mode);
  const move = (direction: number) => {
    const next =
      mode === "month" ? new Date(dates[0]) : new Date(date + "T12:00:00");
    if (mode === "month") next.setMonth(next.getMonth() + direction);
    else next.setDate(next.getDate() + direction * (mode === "week" ? 7 : 1));
    setDate(dateKey(next));
  };
  const conflicts = withStatus.filter((e) => e.status === "Conflit");
  const download = async (type: "pdf" | "excel") => {
    try {
      await (type === "pdf" ? exportPDF(filtered) : exportExcel(filtered));
    } catch {
      setExportError("L’export a échoué. Veuillez réessayer.");
    }
  };
  return (
    <div className="planning-page">
      <div className="page-heading">
        <div className="flex items-center gap-6">
          <h1>Planning global</h1>
          <span className="pending-tag">
            {published ? "Publié" : "En validation"}
          </span>
        </div>
        <div className="heading-actions">
          <Button variant="outline" onClick={() => download("pdf")}>
            <FileDown />
            Exporter PDF
          </Button>
          <Button onClick={() => download("excel")}>
            <FileSpreadsheet />
            Exporter Excel
          </Button>
        </div>
      </div>
      <Filters exams={permitted} value={filters} onChange={setFilters} />
      {exportError && <p role="alert">{exportError}</p>}
      {conflicts.length > 0 && (
        <div className="conflict-banner">
          <AlertCircle />
          <span>{conflicts.length} conflits à résoudre</span>
          <Button variant="danger" onClick={() => setConflictOpen(true)}>
            Voir les conflits
          </Button>
        </div>
      )}
      <div className="tp5-toolbar">
        {(
          [
            ["day", "Jour"],
            ["week", "Semaine"],
            ["month", "Mois"],
            ["table", "Tableau"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            variant={mode === value ? "primary" : "outline"}
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
          >
            {label}
          </Button>
        ))}
        {mode !== "table" && (
          <>
            <Button
              variant="outline"
              aria-label="Période précédente"
              onClick={() => move(-1)}
            >
              ‹
            </Button>
            <label>
              Date{" "}
              <input
                type="date"
                value={date}
                onChange={(event) =>
                  event.target.value && setDate(event.target.value)
                }
              />
            </label>
            <Button
              variant="outline"
              aria-label="Période suivante"
              onClick={() => move(1)}
            >
              ›
            </Button>
          </>
        )}
      </div>
      {mode === "table" ? (
        <DataTable
          key={JSON.stringify(filters)}
          exams={filtered}
          onSelect={setSelected}
        />
      ) : (
        <Calendar
          exams={filtered}
          dates={dates}
          month={mode === "month"}
          onSelect={setSelected}
        />
      )}
      {user?.role === "chef" && (
        <div className="planning-footer">
          <Link className="btn btn-primary" to="/validation">
            Vérifier et valider le planning
          </Link>
        </div>
      )}
      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}
      {conflictOpen && (
        <Modal
          title="Conflits à résoudre"
          onClose={() => setConflictOpen(false)}
        >
          <p>
            Vérifiez les salles, groupes et enseignants indiqués avant de
            publier.
          </p>
          <ul className="conflict-list">
            {conflicts.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => {
                    setConflictOpen(false);
                    setSelected(e);
                  }}
                >
                  {e.module} — {e.date}, {e.time} — Salle {e.room}
                </button>
              </li>
            ))}
          </ul>
          {user?.role === "responsable" && (
            <Link className="btn btn-primary" to="/examens/nouveau">
              Choisir un créneau disponible
            </Link>
          )}
        </Modal>
      )}
    </div>
  );
}
