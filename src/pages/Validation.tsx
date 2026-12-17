import { useState } from "react";
import { Link } from "react-router-dom";
import { useExams } from "../data/ExamContext";
import { Filters } from "../components/Filters";
import { DataTable } from "../components/DataTable";
import { Button, ExamDetails, Modal } from "../components/ui";
import { emptyFilters, filterExams, examService } from "../services/api";
import type { Exam } from "../types";
export function Validation() {
  const { exams } = useExams();
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [published, setPublished] = useState(
    localStorage.getItem("examflow.published") === "true",
  );
  const review = exams.filter(
    (e) =>
      ["e1", "e2", "e7", "e17"].includes(e.id) ||
      (e.status === "En validation" && !e.id.startsWith("e")),
  );
  const rows = filterExams(review, filters);
  const conflicts = exams.filter((e) => e.status === "Conflit").length;
  const publish = async () => {
    try {
      await examService.publish();
      setPublished(true);
      setConfirm(false);
      setMessage("Le planning a été validé et publié.");
    } catch (error) {
      setMessage((error as Error).message);
      setConfirm(false);
    }
  };
  return (
    <div className="validation-page">
      <h1>Validation du planning</h1>
      <p className="session-subtitle">Semestre 1. Session janvier 2027</p>
      <span className="pending-tag">
        {published
          ? "Planning publié"
          : `${review.length} élément(s) à vérifier`}
      </span>
      <Filters exams={exams} value={filters} onChange={setFilters} />
      <DataTable exams={rows} onSelect={setSelected} />
      <div className="validation-footer">
        <Button
          onClick={() => {
            setMessage("");
            setConfirm(true);
          }}
          disabled={published}
        >
          {published ? "Planning publié" : "Valider et publier le planning"}
        </Button>
      </div>
      {message && (
        <div
          role="status"
          className={published ? "notice success" : "notice danger"}
        >
          {message}
          {!published && <Link to="/planning"> Consulter les conflits</Link>}
        </div>
      )}
      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}
      {confirm && (
        <Modal title="Publier le planning" onClose={() => setConfirm(false)}>
          <p>
            {conflicts
              ? `${conflicts} conflits subsistent dans le planning global. La publication est bloquée.`
              : "Le planning sera rendu disponible aux étudiants et aux enseignants."}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Annuler
            </Button>
            <Button onClick={publish}>Vérifier et publier</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
