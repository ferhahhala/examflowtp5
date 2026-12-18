import { useId, useState } from "react";
import { Bell, FileDown, Mail } from "lucide-react";
import { Button } from "../components/ui";
import { endTime } from "../components/DataTable";
import { useExams } from "../data/ExamContext";
import {
  belongsToGroup,
  readLocalList,
  teacherName,
} from "../data/referentiels";
import type { StudentRecord, TeacherRecord } from "../data/referentiels";

export interface ExamNotice {
  id: string;
  recipient: string;
  text: string;
  createdAt: string;
}

export const examNoticesKey = "examflow.convocations.v1";

export function Convocations() {
  const { exams } = useExams();
  const suggestions = useId();
  const [examId, setExamId] = useState("");
  const [search, setSearch] = useState("");
  const [recipient, setRecipient] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [students] = useState(() => readLocalList<StudentRecord>("etudiants"));
  const [staff] = useState(() => readLocalList<TeacherRecord>("enseignants"));
  const exam = exams.find((entry) => entry.id === examId) ?? exams[0];
  const recipients = exam
    ? [...new Set([exam.teacher, ...exam.invigilators])]
    : [];
  const destination = recipients.includes(recipient)
    ? recipient
    : recipients[0];
  const email = staff.find(
    (entry) => teacherName(entry) === destination,
  )?.email;
  const group = exam
    ? students.filter((student) => belongsToGroup(student, exam.group))
    : [];
  const filtered = group.filter((student) =>
    `${student.nom} ${student.prenom} ${student.matricule}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const current = Math.min(page, pageCount);
  if (!exam)
    return (
      <p className="empty-state">
        Créez un examen pour préparer une convocation.
      </p>
    );

  const lines = [
    `Destinataire : ${destination}`,
    `Module : ${exam.module} (${exam.type})`,
    `Date : ${exam.date}`,
    `Horaire : ${exam.time} – ${endTime(exam)}`,
    `Salle : ${exam.room}`,
    `Groupe : ${exam.group}`,
    `Fonction : ${destination === exam.teacher ? "Enseignant responsable" : "Surveillant"}`,
  ];
  const notify = () => {
    const id = JSON.stringify([exam.id, destination, ...lines]);
    const records = readLocalList<ExamNotice>(examNoticesKey);
    setError(false);
    if (records.some((item) => item.id === id)) {
      setMessage(
        "Cette convocation figure déjà dans les notifications locales.",
      );
      return;
    }
    try {
      localStorage.setItem(
        examNoticesKey,
        JSON.stringify([
          ...records,
          {
            id,
            recipient: destination,
            text: lines.slice(1).join(" · "),
            createdAt: new Date().toISOString(),
          },
        ]),
      );
      setMessage(`Notification locale ajoutée pour ${destination}.`);
    } catch {
      setError(true);
      setMessage("Impossible d’enregistrer la notification.");
    }
  };
  const download = async () => {
    setDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      doc.setFontSize(19);
      doc.text("Convocation à un examen", 20, 24);
      doc.setFontSize(12);
      doc.text(doc.splitTextToSize(lines.join("\n"), 170), 20, 39, {
        lineHeightFactor: 1.6,
      });
      doc.save(`convocation-${exam.date}.pdf`);
    } catch {
      setError(true);
      setMessage("Impossible de télécharger la convocation.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="academic-page convocations-page">
      <h1>Convocations</h1>
      <section
        className="panel tp5-panel convocation-fields"
        aria-label="Choix du destinataire"
      >
        <div className="tp5-toolbar">
          <label>
            Examen{" "}
            <select
              value={exam.id}
              onChange={(event) => {
                setExamId(event.target.value);
                setRecipient("");
                setPage(1);
                setSearch("");
                setMessage("");
              }}
            >
              {exams.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.module} · {item.date} · {item.group}
                </option>
              ))}
            </select>
          </label>
          <label>
            Enseignant{" "}
            <select
              value={destination ?? ""}
              onChange={(event) => {
                setRecipient(event.target.value);
                setMessage("");
              }}
            >
              {recipients.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section
        className="panel tp5-panel convocation-preview"
        aria-labelledby="convocation-preview"
      >
        <h2 id="convocation-preview">Aperçu de la convocation</h2>
        <ul className="tp5-summary">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="tp5-toolbar">
          <Button variant="outline" onClick={download} disabled={downloading}>
            <FileDown size={17} />{" "}
            {downloading ? "Génération…" : "Télécharger PDF"}
          </Button>
          <Button onClick={notify}>
            <Bell size={17} /> Notifier
          </Button>
          {email && (
            <a
              className="btn btn-outline"
              href={`https://mail.google.com/mail/?${new URLSearchParams({
                view: "cm",
                fs: "1",
                to: email,
                su: `Convocation · ${exam.module}`,
                body: lines.join("\n"),
              }).toString()}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Mail size={17} /> Préparer un e-mail
            </a>
          )}
        </div>
        {!email && (
          <p>
            Ajoutez l’adresse e-mail de cet enseignant dans son référentiel pour
            préparer l’envoi.
          </p>
        )}
        {message && (
          <p
            role={error ? "alert" : "status"}
            className={`notice ${error ? "danger" : "success"}`}
          >
            {message}
          </p>
        )}
      </section>
      <details className="panel tp5-panel convocation-students">
        <summary>
          Étudiants du groupe {exam.group} ({group.length})
        </summary>
        <input
          className="tp5-search"
          aria-label="Rechercher un étudiant"
          placeholder="Nom, prénom ou matricule"
          list={suggestions}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <datalist id={suggestions}>
          {group.map((student) => (
            <option key={student.id} value={student.matricule}>
              {student.nom} {student.prenom}
            </option>
          ))}
        </datalist>
        <div className="table-container">
          <table className="exam-table">
            <thead>
              <tr>
                <th>Matricule</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>E-mail</th>
              </tr>
            </thead>
            <tbody>
              {filtered
                .slice((current - 1) * 10, current * 10)
                .map((student) => (
                  <tr key={student.id}>
                    <td>{student.matricule}</td>
                    <td>{student.nom}</td>
                    <td>{student.prenom}</td>
                    <td>{student.email}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <p className="empty-state">
            {group.length
              ? "Aucun résultat."
              : "Ajoutez les étudiants de ce groupe dans Gestion des étudiants."}
          </p>
        )}
        {pageCount > 1 && (
          <nav className="tp5-pagination" aria-label="Pagination des étudiants">
            <Button
              variant="outline"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Précédent
            </Button>
            <span>
              Page {current} / {pageCount}
            </span>
            <Button
              variant="outline"
              disabled={current === pageCount}
              onClick={() => setPage(current + 1)}
            >
              Suivant
            </Button>
          </nav>
        )}
      </details>
    </div>
  );
}
