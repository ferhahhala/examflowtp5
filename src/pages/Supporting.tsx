import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Plus, Upload } from "lucide-react";
import { useExams } from "../data/ExamContext";
import { useAuth } from "../auth/AuthContext";
import { Filters } from "../components/Filters";
import { DataTable } from "../components/DataTable";
import { Asset, Button, ExamDetails } from "../components/ui";
import { emptyFilters, filterExams } from "../services/api";
import {
  alerts,
  modules,
  groups,
  teachers,
  rooms,
  roleLabels,
} from "../data/mock";
import type { Exam } from "../types";
import { readLocalList } from "../data/referentiels";
import { examNoticesKey } from "./Convocations";
import type { ExamNotice } from "./Convocations";
export function ExamList() {
  const { exams } = useExams();
  const { user } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [params] = useSearchParams();
  const rows =
    user?.role === "enseignant"
      ? exams.filter(
          (e) => e.teacher === user.name || e.invigilators.includes(user.name),
        )
      : exams;
  return (
    <>
      <div className="page-heading">
        <h1>{user?.role === "enseignant" ? "Mes examens" : "Examens"}</h1>
        {user?.role === "responsable" && (
          <Link to="/examens/nouveau" className="btn btn-primary">
            <Plus />
            Nouvel examen
          </Link>
        )}
      </div>
      {(params.has("created") || params.has("updated")) && (
        <p role="status" className="notice success">
          {params.has("updated") ? "Examen modifié." : "Examen créé."} Le
          planning et les statistiques ont été mis à jour.
        </p>
      )}
      <details className="compact-filters">
        <summary>Filtres des examens</summary>
        <Filters exams={rows} value={filters} onChange={setFilters} />
      </details>
      <DataTable exams={filterExams(rows, filters)} onSelect={setSelected} />
      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
export function Supporting() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { exams } = useExams();
  const [notice, setNotice] = useState("");
  const [importRows, setImportRows] = useState<Record<string, unknown>[]>([]);
  const [params] = useSearchParams();
  if (pathname === "/profil")
    return (
      <section className="panel supporting">
        <h1>Mon profil</h1>
        <dl className="details-grid">
          {Object.entries({
            Nom: user!.name,
            Rôle: roleLabels[user!.role],
            Département: "Informatique",
            Établissement: "Université Abou Bekr Belkaïd de Tlemcen",
            ...(user?.role === "etudiant"
              ? {
                  Niveau: user.level,
                  Spécialité: user.specialty,
                  Groupe: user.group,
                }
              : {}),
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>Session de démonstration — données locales.</p>
      </section>
    );
  if (pathname === "/notifications")
    return (
      <>
        <h1>Notifications</h1>
        <section className="panel supporting notification-list">
          {readLocalList<ExamNotice>(examNoticesKey)
            .filter(
              (notice) =>
                notice.recipient === user?.name ||
                user?.role === "responsable" ||
                user?.role === "chef",
            )
            .reverse()
            .map((notice) => (
              <article key={notice.id}>
                <Asset name="nav-notifications" />
                <div>
                  <h2>Convocation · {notice.recipient}</h2>
                  <p>{notice.text}</p>
                  <small>
                    {new Date(notice.createdAt).toLocaleString("fr-FR")}
                  </small>
                </div>
              </article>
            ))}
          {alerts.map((a) => (
            <article key={a.id}>
              <Asset name={a.icon} />
              <div>
                <h2>{a.title}</h2>
                <p>
                  {a.description} · {a.detail}
                </p>
                <small>{a.date}</small>
              </div>
            </article>
          ))}
        </section>
      </>
    );
  if (pathname === "/historique")
    return (
      <>
        <h1>Historique</h1>
        <section className="panel supporting">
          <p>Session janvier 2027 — planning en préparation.</p>
          {exams
            .filter((e) => !e.id.startsWith("e") && e.id !== "occupied")
            .map((e) => (
              <p key={e.id}>
                Examen ajouté : {e.module} — {e.date} à {e.time}.
              </p>
            ))}
          {exams.every((e) => e.id.startsWith("e") || e.id === "occupied") && (
            <p>Aucune modification effectuée dans cette démonstration.</p>
          )}
        </section>
      </>
    );
  if (pathname === "/surveillants" && user?.role === "enseignant")
    return (
      <>
        <h1>Mes surveillances</h1>
        <section className="panel supporting">
          {exams
            .filter((e) => e.invigilators.includes(user.name))
            .map((e) => (
              <p key={e.id}>
                {e.module} — {e.date} à {e.time} · {e.room}
              </p>
            ))}
          {!exams.some((e) => e.invigilators.includes(user.name)) && (
            <p>Aucune surveillance affectée.</p>
          )}
        </section>
      </>
    );
  const title =
    pathname === "/salles"
      ? "Salles"
      : pathname === "/surveillants"
        ? "Surveillants"
        : "Modules & groupes";
  const importExcel = async (file?: File) => {
    if (!file) return;
    try {
      const XLSX = await import("xlsx");
      const book = XLSX.read(await file.arrayBuffer());
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        book.Sheets[book.SheetNames[0]],
      );
      if (!rows.length) throw Error("Le fichier ne contient aucune ligne.");
      setImportRows(rows);
      setNotice(
        `${rows.length} lignes lues. Aperçu local : aucune donnée n’a été envoyée au serveur.`,
      );
    } catch (error) {
      setNotice(`Import impossible : ${(error as Error).message}`);
    }
  };
  return (
    <>
      <div className="page-heading">
        <h1>{title}</h1>
        {title === "Modules & groupes" && user?.role === "responsable" && (
          <label className="btn btn-outline upload-label">
            <Upload />
            Importer Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => importExcel(e.target.files?.[0])}
            />
          </label>
        )}
      </div>
      {params.has("import") && !notice && (
        <p className="notice info">
          Choisissez un fichier Excel pour en afficher l’aperçu.
        </p>
      )}
      {notice && (
        <p role="status" className="notice info">
          {notice}
        </p>
      )}
      {importRows.length > 0 && (
        <div className="panel supporting table-container">
          <h2>Aperçu Excel</h2>
          <table>
            <thead>
              <tr>
                {Object.keys(importRows[0]).map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {importRows.slice(0, 20).map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((v, j) => (
                    <td key={j}>{String(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            variant="outline"
            onClick={() => {
              setImportRows([]);
              setNotice("");
            }}
          >
            Fermer l’aperçu
          </Button>
        </div>
      )}
      <section className="panel supporting table-container">
        {title === "Salles" ? (
          <table>
            <thead>
              <tr>
                <th>Salle</th>
                <th>Capacité</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.capacity}</td>
                  <td>{r.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : title === "Surveillants" ? (
          <table>
            <thead>
              <tr>
                <th>Enseignant</th>
                <th>Surveillances affectées</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t}>
                  <td>{t}</td>
                  <td>
                    {exams.filter((e) => e.invigilators.includes(t)).length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="reference-columns">
            <div>
              <h2>Modules</h2>
              {modules.map((m) => (
                <p key={m}>{m}</p>
              ))}
            </div>
            <div>
              <h2>Groupes</h2>
              {groups.map((g) => (
                <p key={g}>{g}</p>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
