import { useState } from "react";
import type { Exam } from "../types";
import { StatusBadge } from "./ui";
export function DataTable({
  exams,
  onSelect,
}: {
  exams: Exam[];
  onSelect: (e: Exam) => void;
}) {
  const [page, setPage] = useState(1);
  const maxPage = Math.max(1, Math.ceil(exams.length / 10));
  const current = Math.min(page, maxPage);
  return (
    <div className="table-container panel">
      <table className="exam-table">
        <thead>
          <tr>
            {[
              "Module/Session",
              "Groupe",
              "Date/Heure",
              "Salle",
              "Surveillants",
              "Statut",
            ].map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {exams.slice((current - 1) * 10, current * 10).map((e) => (
            <tr key={e.id}>
              <td>
                <button className="table-module" onClick={() => onSelect(e)}>
                  {e.module}
                </button>
                <br />
                <StatusBadge type={e.type} />
              </td>
              <td>{e.group}</td>
              <td>
                {e.time} – {endTime(e)}
                <small>
                  {new Intl.DateTimeFormat("fr-FR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(e.date + "T12:00:00"))}
                </small>
              </td>
              <td>{e.room}</td>
              <td>
                {e.teacher}
                <small>{e.invigilators.join(", ")}</small>
              </td>
              <td
                className={
                  e.status === "Prêt"
                    ? "text-success"
                    : e.status === "Conflit"
                      ? "text-danger"
                      : "text-warning"
                }
              >
                {e.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!exams.length && (
        <p className="empty-state">Aucun examen ne correspond aux filtres.</p>
      )}
      {maxPage > 1 && (
        <nav className="tp5-pagination" aria-label="Pagination des examens">
          <button
            type="button"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            Précédent
          </button>
          <span>
            Page {current} / {maxPage}
          </span>
          <button
            type="button"
            disabled={current === maxPage}
            onClick={() => setPage(current + 1)}
          >
            Suivant
          </button>
        </nav>
      )}
    </div>
  );
}
export function endTime(e: Pick<Exam, "time" | "duration">) {
  const m =
    Number(e.time.slice(0, 2)) * 60 + Number(e.time.slice(3, 5)) + e.duration;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
