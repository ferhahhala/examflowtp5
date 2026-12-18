import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, FileDown, FileSpreadsheet } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Calendar, calendarDates, dateKey } from "../components/Calendar";
import { DataTable } from "../components/DataTable";
import { Filters } from "../components/Filters";
import { Button, ExamDetails, Modal } from "../components/ui";
import { useExams } from "../data/ExamContext";
import {
  appliquerCorrections,
  emptyFilters,
  filterExams,
  findConflicts,
  proposerCorrections,
} from "../services/api";
import type { PropositionCorrections } from "../services/api";
import { exportExcel, exportPDF } from "../services/export";
import type { Exam } from "../types";

type ViewMode = "day" | "week" | "month" | "table";

const viewModes = [
  ["day", "Jour"],
  ["week", "Semaine"],
  ["month", "Mois"],
  ["table", "Tableau"],
] as const;

export function Planning() {
  const { exams, refresh } = useExams();
  const { user } = useAuth();

  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [exportError, setExportError] = useState("");
  const [mode, setMode] = useState<ViewMode>("week");

  const [published, setPublished] = useState(
    () => localStorage.getItem("examflow.published") === "true",
  );
  const [publicationOpen, setPublicationOpen] = useState(false);
  const [envoyerEmails, setEnvoyerEmails] = useState(false);
  const [publicationEnCours, setPublicationEnCours] = useState(false);
  const [publicationMessage, setPublicationMessage] = useState("");
  const [publicationErreur, setPublicationErreur] = useState("");

  const [corrections, setCorrections] = useState<PropositionCorrections | null>(
    null,
  );
  const [correctionEnCours, setCorrectionEnCours] = useState(false);
  const [messageCorrection, setMessageCorrection] = useState("");
  const [erreurCorrection, setErreurCorrection] = useState("");

  const isResponsable = user?.role === "responsable";
  const isChef = user?.role === "chef";

  const permitted =
    user?.role === "etudiant"
      ? exams.filter((exam) => exam.group === user.group)
      : user?.role === "enseignant"
        ? exams.filter(
            (exam) =>
              exam.teacher === user.name ||
              exam.invigilators.includes(user.name),
          )
        : exams;

  const withStatus = permitted.map((exam): Exam => {
    const autres = exams.filter((other) => other.id !== exam.id);

    if (findConflicts(exam, autres).length > 0) {
      return { ...exam, status: "Conflit" };
    }

    return exam;
  });

  const filtered = filterExams(withStatus, filters);
  const conflicts = withStatus.filter((exam) => exam.status === "Conflit");

  const publicationBloquee =
    exams.length === 0 ||
    conflicts.length > 0 ||
    publicationEnCours ||
    correctionEnCours;

  const correctionsApplicables =
    corrections !== null &&
    (corrections.deplacements.length > 0 || corrections.statutsCorriges > 0);

  const [date, setDate] = useState(
    () => permitted.map((exam) => exam.date).sort()[0] || dateKey(new Date()),
  );

  const dates = calendarDates(date, mode === "table" ? "week" : mode);

  function move(direction: number) {
    const next =
      mode === "month" ? new Date(dates[0]) : new Date(`${date}T12:00:00`);

    if (mode === "month") {
      next.setMonth(next.getMonth() + direction);
    } else {
      next.setDate(next.getDate() + direction * (mode === "week" ? 7 : 1));
    }

    setDate(dateKey(next));
  }

  async function download(type: "pdf" | "excel") {
    setExportError("");

    try {
      await (type === "pdf" ? exportPDF(filtered) : exportExcel(filtered));
    } catch {
      setExportError("L’export a échoué. Veuillez réessayer.");
    }
  }

  function ouvrirConflits() {
    setCorrections(null);
    setErreurCorrection("");
    setConflictOpen(true);
  }

  async function enregistrerCorrections() {
    if (
      !isResponsable ||
      !corrections ||
      !correctionsApplicables ||
      correctionEnCours ||
      publicationEnCours
    ) {
      return;
    }

    setCorrectionEnCours(true);
    setErreurCorrection("");
    setMessageCorrection("");

    try {
      appliquerCorrections(corrections);
    } catch (error) {
      setErreurCorrection(
        error instanceof Error ? error.message : "Enregistrement impossible.",
      );
      setCorrectionEnCours(false);
      return;
    }

    setPublished(false);
    setPublicationMessage("");
    setCorrections(null);
    setMessageCorrection(
      `${corrections.deplacements.length} examen(s) déplacé(s). ` +
        `${corrections.statutsCorriges} statut(s) actualisé(s). ` +
        `${corrections.restants.length} examen(s) encore en conflit.`,
    );

    try {
      await refresh();
      setConflictOpen(false);
    } catch {
      setErreurCorrection(
        "Les corrections sont enregistrées. Rechargez la page pour les afficher.",
      );
    } finally {
      setCorrectionEnCours(false);
    }
  }

  async function publierPlanning() {
    if (!isResponsable || publicationBloquee) return;

    setPublicationEnCours(true);
    setPublicationErreur("");
    setPublicationMessage("");

    try {
      const response = await fetch("/api/plannings/publier/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ envoyer_emails: envoyerEmails }),
      });

      const resultat = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof resultat?.detail === "string"
            ? resultat.detail
            : `La publication a échoué (HTTP ${response.status}).`,
        );
      }

      if (resultat?.published !== true) {
        throw new Error("Le serveur n’a pas confirmé la publication.");
      }

      setPublished(true);
      setPublicationMessage(
        typeof resultat.message === "string"
          ? resultat.message
          : "Le planning a été publié.",
      );
      setPublicationOpen(false);
    } catch (error) {
      setPublicationErreur(
        error instanceof Error ? error.message : "La publication a échoué.",
      );
    } finally {
      setPublicationEnCours(false);
    }
  }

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

          <Button variant="outline" onClick={() => download("excel")}>
            <FileSpreadsheet />
            Exporter Excel
          </Button>

          {isResponsable && (
            <Button
              disabled={publicationBloquee}
              onClick={() => {
                setPublicationErreur("");
                setEnvoyerEmails(false);
                setPublicationOpen(true);
              }}
            >
              Publier le planning
            </Button>
          )}
        </div>
      </div>

      <details className="compact-filters">
        <summary>Filtres des examens</summary>
        <Filters exams={permitted} value={filters} onChange={setFilters} />
      </details>

      {messageCorrection && <p role="status">{messageCorrection}</p>}
      {publicationMessage && <p role="status">{publicationMessage}</p>}
      {exportError && <p role="alert">{exportError}</p>}

      {conflicts.length > 0 && (
        <div className="conflict-banner">
          <AlertCircle />
          <span>{conflicts.length} examen(s) en conflit</span>
          <Button variant="danger" onClick={ouvrirConflits}>
            Voir les conflits
          </Button>
        </div>
      )}

      <div className="tp5-toolbar">
        {viewModes.map(([value, label]) => (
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
                onChange={(event) => {
                  if (event.target.value) setDate(event.target.value);
                }}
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

      {isChef && (
        <div className="planning-footer">
          <Link className="btn btn-primary" to="/validation">
            Vérifier et valider le planning
          </Link>
        </div>
      )}

      {publicationOpen && (
        <Modal
          title="Publier le planning"
          onClose={() => {
            if (!publicationEnCours) setPublicationOpen(false);
          }}
        >
          <p>La publication concerne tous les examens du planning global.</p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void publierPlanning();
            }}
          >
            <label>
              <input
                type="checkbox"
                checked={envoyerEmails}
                disabled={publicationEnCours}
                onChange={(event) => setEnvoyerEmails(event.target.checked)}
              />{" "}
              Envoyer les convocations par e-mail aux enseignants affectés
            </label>

            {publicationErreur && <p role="alert">{publicationErreur}</p>}

            <div className="heading-actions">
              <Button
                type="button"
                variant="outline"
                disabled={publicationEnCours}
                onClick={() => setPublicationOpen(false)}
              >
                Annuler
              </Button>

              <Button type="submit" disabled={publicationBloquee}>
                {publicationEnCours ? "Publication en cours…" : "Confirmer"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}

      {conflictOpen && (
        <Modal
          title="Conflits à résoudre"
          onClose={() => {
            if (!correctionEnCours) setConflictOpen(false);
          }}
        >
          <ul className="conflict-list">
            {conflicts.map((exam) => (
              <li key={exam.id}>
                <button
                  type="button"
                  disabled={correctionEnCours}
                  onClick={() => {
                    setConflictOpen(false);
                    setSelected(exam);
                  }}
                >
                  {exam.module} — {exam.date}, {exam.time} — Salle {exam.room}
                </button>
              </li>
            ))}
          </ul>

          {isResponsable && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={correctionEnCours || publicationEnCours}
                onClick={() => {
                  setErreurCorrection("");
                  setCorrections(proposerCorrections());
                }}
              >
                Proposer des corrections
              </Button>

              {corrections && (
                <section aria-label="Corrections proposées">
                  {corrections.deplacements.length > 0 && (
                    <ul>
                      {corrections.deplacements.map(({ avant, apres }) => (
                        <li key={avant.id}>
                          <strong>
                            {avant.module} · {avant.group}
                          </strong>
                          {" — "}
                          {avant.date} à {avant.time}
                          {" → "}
                          {apres.date} à {apres.time}
                        </li>
                      ))}
                    </ul>
                  )}

                  {corrections.statutsCorriges > 0 && (
                    <p>
                      {corrections.statutsCorriges} statut(s) de conflit à
                      actualiser.
                    </p>
                  )}

                  {corrections.restants.length > 0 && (
                    <>
                      <p>Examens à corriger manuellement</p>
                      <ul>
                        {corrections.restants.map((exam) => (
                          <li key={exam.id}>
                            <Link
                              to={`/examens/${encodeURIComponent(exam.id)}/modifier`}
                            >
                              {exam.module} · {exam.group} · {exam.date} à{" "}
                              {exam.time}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {correctionsApplicables ? (
                    <Button
                      type="button"
                      disabled={correctionEnCours || publicationEnCours}
                      onClick={() => void enregistrerCorrections()}
                    >
                      {correctionEnCours
                        ? "Enregistrement en cours…"
                        : "Appliquer les corrections"}
                    </Button>
                  ) : (
                    <p>Aucune correction automatique trouvée.</p>
                  )}
                </section>
              )}

              {erreurCorrection && <p role="alert">{erreurCorrection}</p>}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
